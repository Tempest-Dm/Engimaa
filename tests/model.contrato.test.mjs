// T1d-2 · Testes de contrato: o que o núcleo garante além de "não quebrar".
// Cada teste aqui corresponde a uma mutação que a suíte original não detectava
// (AUDIT-01 §A-7). Ver AUDIT/PROPOSTA-T1d-2.md.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NOMINAL, simulate, warmUp, alteredParameters, makeParameters,
} from '../core/model.mjs';
import { readFileSync } from 'node:fs';

const OFFICIAL_INITIAL = Object.freeze([
  0.4385618150806919, 0.32347193171140726,
]);
const fixture = JSON.parse(readFileSync(
  new URL('./fixtures/reference.json', import.meta.url), 'utf8',
));

const maxDiff = (a, b) => Math.max(
  ...a.map((v, i) => Math.abs(v - b[i])),
);

test('3.1: warmUp() reproduz a constante oficial dentro de 4 ulp', (t) => {
  // A constante congelada difere de warmUp() em 1,5-2 ulp (AUDIT-01 §A-4).
  // Este teste impede a troca silenciosa do integrador do aquecimento: com
  // rk4Step o desvio seria de 3,7e-5, muito acima de 4 ulp.
  const w = warmUp();
  const d = maxDiff(w, OFFICIAL_INITIAL);
  const ulps = d / Number.EPSILON;
  t.diagnostic(`desvio: ${d.toExponential(3)} (${ulps.toFixed(2)} ulp)`);
  assert.ok(d <= 4 * Number.EPSILON,
    `warmUp() desviou ${ulps.toFixed(1)} ulp do oficial; integrador trocado?`);
  // e deve ser MUITO mais próximo que a tolerância de concordância
  assert.ok(d < 1e-14);
});

test('3.2: C1 altera b e produz efeito não nulo, sem agir antes de t=200', (t) => {
  // Corrige a lacuna que permitia C1 virar no-op passando na suíte.
  const ref = simulate({ initial: OFFICIAL_INITIAL });
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const p = alteredParameters(NOMINAL, 'drive', k);
    assert.equal(p.b, NOMINAL.b + k, 'C1 deve deslocar b em k');
    assert.equal(p.thetaE, NOMINAL.thetaE, 'C1 não deve alterar thetaE');
    const alt = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'drive', intensity: k });
    // antes de t=200: identidade bit a bit
    for (let n = 0; n <= 1000; n += 1) {
      assert.equal(alt[n].E, ref[n].E);
      assert.equal(alt[n].I, ref[n].I);
    }
    let efeito = 0;
    for (let n = 1001; n < ref.length; n += 1) {
      efeito = Math.max(efeito, Math.abs(alt[n].E - ref[n].E));
    }
    assert.ok(efeito > 1e-2, `C1 k=${k} sem efeito: ${efeito}`);
  }
});

test('3.3: C2 altera wEI e produz efeito não nulo, sem agir antes de t=200', (t) => {
  const ref = simulate({ initial: OFFICIAL_INITIAL });
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const p = alteredParameters(NOMINAL, 'inhibition', k);
    assert.equal(p.wEI, NOMINAL.wEI * (1 - 0.45 * k));
    const alt = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'inhibition', intensity: k });
    for (let n = 0; n <= 1000; n += 1) {
      assert.equal(alt[n].E, ref[n].E, `C2 k=${k} alterou antes de t=200`);
    }
    let efeito = 0;
    for (let n = 1001; n < ref.length; n += 1) {
      efeito = Math.max(efeito, Math.abs(alt[n].E - ref[n].E));
    }
    assert.ok(efeito > 1e-2, `C2 k=${k} sem efeito: ${efeito}`);
  }
});

test('3.4: C0 é identidade exata', () => {
  const ref = simulate({ initial: OFFICIAL_INITIAL });
  const c0 = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'reference', intensity: 0 });
  assert.equal(c0.length, ref.length);
  for (let n = 0; n < ref.length; n += 1) {
    assert.equal(c0[n].E, ref[n].E);
    assert.equal(c0[n].I, ref[n].I);
  }
});

test('3.5: equivalência b - thetaE é exata, inclusive fora da representação decimal', (t) => {
  // O exemplo do documento §23: b=0,5/thetaE=2,5 vs b=0/thetaE=2,0.
  const a = simulate({ initial: OFFICIAL_INITIAL, parameters: { b: 0.5, thetaE: 2.5 } });
  const b = simulate({ initial: OFFICIAL_INITIAL, parameters: { b: 0.0, thetaE: 2.0 } });
  let maior = 0;
  for (let n = 0; n < a.length; n += 1) {
    maior = Math.max(maior, Math.abs(a[n].E - b[n].E), Math.abs(a[n].I - b[n].I));
  }
  t.diagnostic(`b-thetaE igual: max|diff|=${maior.toExponential(3)}`);
  assert.ok(maior <= 1e-12, `equivalência violada: ${maior}`);
  // Outros pares que preservam b - thetaE = -2,5 (o nominal).
  // A igualdade deve ser comparada contra b=0/thetaE=2,5, NAO contra
  // o par b=0,5/thetaE=2,5 do exemplo, cujo b-thetaE vale -2,0.
  const nominal = simulate({ initial: OFFICIAL_INITIAL });
  for (const [bb, tt] of [[0.1, 2.6], [0.3, 2.8], [0.7, 3.2], [0.25, 2.75], [1.0, 3.5]]) {
    assert.equal(makeParameters({ b: bb, thetaE: tt }).b - tt, NOMINAL.b - NOMINAL.thetaE,
      `b=${bb}/thetaE=${tt} nao preserva b-thetaE nominal`);
    const c = simulate({ initial: OFFICIAL_INITIAL, parameters: { b: bb, thetaE: tt } });
    let m = 0;
    for (let n = 0; n < nominal.length; n += 1) {
      m = Math.max(m, Math.abs(nominal[n].E - c[n].E), Math.abs(nominal[n].I - c[n].I));
    }
    assert.ok(m <= 1e-12, `b=${bb}/thetaE=${tt}: ${m}`);
  }
  // Pares com b-thetaE diferente devem ser DETECTADOS como distintos: um teste
  // de invariância que aceitasse qualquer par seria vazio.
  const outro = simulate({ initial: OFFICIAL_INITIAL, parameters: { b: 0, thetaE: 2 } });
  let diferente = 0;
  for (let n = 0; n < nominal.length; n += 1) {
    diferente = Math.max(diferente, Math.abs(nominal[n].E - outro[n].E));
  }
  t.diagnostic(`par com b-thetaE=-2,0 difere em ${diferente.toExponential(2)} (deve ser > 0)`);
  assert.ok(diferente > 1e-2, 'pares com b-thetaE distinto deveriam divergir');
});

test('3.6: o descritor de fase distingue A de B, ou não serve para H1', (t) => {
  // Não-degenerescência: A e B são condições fisicamente distintas.
  // Medido no AUDIT-01-adendo §2.3: em 1/T as duas são indistinguíveis.
  const T = NOMINAL.T;
  const janela = (s) => s.filter((p) => p.t >= 200 - 1e-9 && p.t < 400 - 1e-9);
  const coef = (serie, f) => {
    const w = janela(serie);
    const N = w.length;
    const m = w.reduce((acc, p) => acc + p.E, 0) / N;
    let re = 0;
    let im = 0;
    for (const p of w) {
      const ang = 2 * Math.PI * f * (p.t - 200);
      re += (p.E - m) * Math.cos(ang);
      im += (p.E - m) * Math.sin(ang);
    }
    re = (2 * re) / N;
    im = (2 * im) / N;
    return Math.atan2(-im, re);
  };
  const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
  const A = simulate({ initial: OFFICIAL_INITIAL });
  const B = simulate({ initial: warmUp([0.1, 0.1]) });
  const dT = Math.abs(wrap(coef(A, 1 / T) - coef(B, 1 / T)));
  const d2T = Math.abs(wrap(coef(A, 1 / (2 * T)) - coef(B, 1 / (2 * T))));
  t.diagnostic(`|Δfase(1/T)|=${dT.toExponential(2)} |Δfase(1/2T)|=${d2T.toFixed(3)}`);
  // 1/T é degenerado: registra o fato, não o esconde
  assert.ok(dT < 1e-6, `1/T deveria ser degenerado entre A e B: ${dT}`);
  // 1/(2T) separa as duas, por π
  assert.ok(Math.abs(d2T - Math.PI) < 1e-3, `1/(2T) deveria diferir por π: ${d2T}`);
});

test('3.7: a fixture cobre 2001 amostras e é consistente com os metadados', () => {
  assert.equal(fixture.values.length, 2001);
  assert.equal(fixture.metadata.protocol_initial[0], OFFICIAL_INITIAL[0]);
  assert.equal(fixture.metadata.protocol_initial[1], OFFICIAL_INITIAL[1]);
  assert.deepEqual(fixture.values[0], [...OFFICIAL_INITIAL]);
  assert.equal(fixture.metadata.sample_step_ut, 0.2);
  assert.equal(fixture.metadata.integration_step_ut, 0.01);
});
