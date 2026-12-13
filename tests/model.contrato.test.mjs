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

// Distância em ULP. ULP(x) = 2^(expoente(x) − 52); Number.EPSILON = 2^-52
// só coincide com ULP(x) quando x ∈ [1,2). Corrigido conforme REVIEW-02 §B2:
// a versão anterior media "múltiplos de Number.EPSILON" e os chamava de "ulp",
// o que subestimava a distância real por um fator de 2^expoente.
function ulpDistancia(valor, referencia) {
  const expoente = Math.floor(Math.log2(Math.abs(referencia)));
  const ulp = 2 ** (expoente - 52);
  return Math.abs(valor - referencia) / ulp;
}

test('3.1: warmUp() reproduz a constante oficial dentro de 16 ULP locais', (t) => {
  // Medido: E = 6 ULP locais, I = 9 ULP locais (coordenadas em [0,25;0,5), ULP = 2^-54).
  // A tolerância de 16 ULP locais equivale ao antigo 4*Number.EPSILON e é
  // justificada: absorve diferenças de ordem de operações entre ambientes,
  // mas um integrador trocado produz 3,7e-5, que é ~10^11 ULP.
  const w = warmUp();
  const uE = ulpDistancia(w[0], OFFICIAL_INITIAL[0]);
  const uI = ulpDistancia(w[1], OFFICIAL_INITIAL[1]);
  const d = maxDiff(w, OFFICIAL_INITIAL);
  t.diagnostic(`desvio: E=${uE.toFixed(2)} ULP, I=${uI.toFixed(2)} ULP (${d.toExponential(3)}; ${(d / Number.EPSILON).toFixed(2)} × Number.EPSILON)`);
  assert.ok(uE <= 16, `E desviou ${uE.toFixed(1)} ULP locais; integrador trocado?`);
  assert.ok(uI <= 16, `I desviou ${uI.toFixed(1)} ULP locais; integrador trocado?`);
  // separação de ordens de grandeza em relação a uma troca de integrador
  assert.ok(d < 1e-14, 'desvio absoluto incompatível com a mesma implementação');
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

// ─────────────────────────────────────────────────────────────────────────────
// T1d-3 · Mutações sobreviventes identificadas no REVIEW-02 (M10–M13).
// Cada teste abaixo corresponde a uma mutação que passava nos 21 testes anteriores.
// ─────────────────────────────────────────────────────────────────────────────

import { derivative, midpointStep } from '../core/model.mjs';

test('4.1: o controle u entra apenas na equação excitatória, com sinal positivo (M10)', (t) => {
  // Se o sinal de u for invertido, nenhum teste anterior falha: todas as
  // integrações auditadas usam u = 0. Severidade futura: P0 para H2.
  const state = [0.2, 0.3];
  const neg = derivative(state, 0, NOMINAL, -0.5);
  const neu = derivative(state, 0, NOMINAL, 0);
  const pos = derivative(state, 0, NOMINAL, 0.5);
  t.diagnostic(`dE/dt: u=-0,5 ${neg[0].toFixed(9)} | u=0 ${neu[0].toFixed(9)} | u=+0,5 ${pos[0].toFixed(9)}`);
  assert.ok(neg[0] < neu[0], 'u negativo deveria reduzir dE/dt');
  assert.ok(neu[0] < pos[0], 'u positivo deveria aumentar dE/dt');
  assert.equal(neg[1], neu[1], 'u não pode afetar dI/dt');
  assert.equal(pos[1], neu[1], 'u não pode afetar dI/dt');
  // monotonicidade em toda a faixa, não só em três pontos
  let anterior = -Infinity;
  for (const u of [-1, -0.5, 0, 0.5, 1]) {
    const d = derivative(state, 0, NOMINAL, u)[0];
    assert.ok(d > anterior, `dE/dt não monotônica em u=${u}`);
    anterior = d;
  }
});

test('4.2: cada mecanismo altera exatamente um parâmetro (M11)', (t) => {
  // C1 que alterasse b E P0 teria efeito 2k mas passaria: o teste 3.2 só
  // verifica b e a existência de efeito. Aqui compara-se o objeto inteiro.
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const c1 = alteredParameters(NOMINAL, 'drive', k);
    assert.deepEqual(c1, { ...NOMINAL, b: NOMINAL.b + k },
      `C1 k=${k} alterou parâmetro além de b`);
    const c2 = alteredParameters(NOMINAL, 'inhibition', k);
    assert.deepEqual(c2, { ...NOMINAL, wEI: NOMINAL.wEI * (1 - 0.45 * k) },
      `C2 k=${k} alterou parâmetro além de wEI`);
    const c0 = alteredParameters(NOMINAL, 'reference', 0);
    assert.deepEqual(c0, { ...NOMINAL }, 'C0 alterou algum parâmetro');
  }
  // a intensidade efetiva de C1 é k, não 2k: medir a derivada no instante
  // da alteração com o parâmetro esperado e com o parâmetro de 2k
  const s = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'drive', intensity: 0.5 });
  const estado200 = [s[1000].E, s[1000].I];
  const correto = midpointStep(estado200, 200, 0.2, { ...NOMINAL, b: NOMINAL.b + 0.5 }, 0);
  const dobrado = midpointStep(estado200, 200, 0.2, { ...NOMINAL, b: NOMINAL.b + 1.0 }, 0);
  assert.deepEqual([s[1001].E, s[1001].I], correto, 'simulador não usou b = b0 + k');
  assert.notDeepEqual([s[1001].E, s[1001].I], dobrado);
});

test('4.3: wIE e wEE são independentes nas equações (M12)', (t) => {
  // wIE = wEE = 10 no nominal: a igualdade numérica mascara a troca.
  // Para C3 (que altera wEE) a troca passaria a alterar dI/dt indevidamente.
  const state = [0.2, 0.3];
  const pA = makeParameters({ wIE: 7, wEE: 12 });
  const pB = makeParameters({ wIE: 7, wEE: 15 });
  const dA = derivative(state, 0, pA);
  const dB = derivative(state, 0, pB);
  t.diagnostic(`wEE 12->15: dE/dt ${dA[0].toFixed(9)} -> ${dB[0].toFixed(9)}; dI/dt ${dA[1].toFixed(9)} -> ${dB[1].toFixed(9)}`);
  assert.notEqual(dA[0], dB[0], 'wEE deveria afetar dE/dt');
  assert.equal(dA[1], dB[1], 'wEE NÃO pode afetar dI/dt');
});

test('4.4: matriz de dependências instantâneas das equações', (t) => {
  // Propriedade: com estado fixo e fora de saturação, cada parâmetro afeta
  // exatamente uma equação. Isto é sobre derivadas instantâneas; alterações
  // propagam-se entre populações ao longo do tempo, o que é esperado.
  const state = [0.2, 0.3];
  const base = derivative(state, 0, NOMINAL, 0);
  const casos = [
    ['tauE', NOMINAL.tauE * 1.1, [true, false]],
    ['tauI', NOMINAL.tauI * 1.1, [false, true]],
    ['wEE', NOMINAL.wEE * 1.1, [true, false]],
    ['wEI', NOMINAL.wEI * 1.1, [true, false]],
    ['wIE', NOMINAL.wIE * 1.1, [false, true]],
    ['wII', NOMINAL.wII * 1.1, [false, true]],
    ['thetaE', NOMINAL.thetaE + 0.1, [true, false]],
    ['thetaI', NOMINAL.thetaI + 0.1, [false, true]],
    ['b', NOMINAL.b + 0.1, [true, false]],
  ];
  for (const [nome, valor, afeta] of casos) {
    const d = derivative(state, 0, makeParameters({ [nome]: valor }), 0);
    const mudouE = d[0] !== base[0];
    const mudouI = d[1] !== base[1];
    assert.equal(mudouE, afeta[0], `${nome}: efeito em dE/dt deveria ser ${afeta[0]}`);
    assert.equal(mudouI, afeta[1], `${nome}: efeito em dI/dt deveria ser ${afeta[1]}`);
  }
  // sinais esperados das influências
  const maiorE = derivative(state, 0, makeParameters({ wEE: NOMINAL.wEE + 1 }), 0);
  assert.ok(maiorE[0] > base[0], 'aumentar wEE deveria aumentar dE/dt (estado fora de saturação)');
  const maiorEI = derivative(state, 0, makeParameters({ wEI: NOMINAL.wEI + 1 }), 0);
  assert.ok(maiorEI[0] < base[0], 'aumentar wEI deveria reduzir dE/dt');
  const maiorIE = derivative(state, 0, makeParameters({ wIE: NOMINAL.wIE + 1 }), 0);
  assert.ok(maiorIE[1] > base[1], 'aumentar wIE deveria aumentar dI/dt');
  const maiorII = derivative(state, 0, makeParameters({ wII: NOMINAL.wII + 1 }), 0);
  assert.ok(maiorII[1] < base[1], 'aumentar wII deveria reduzir dI/dt');
});

test('4.5: o simulador aplica a intensidade correta em todos os passos, não só no primeiro (M13)', (t) => {
  // C1: b(t) = b0 + k a partir de t=200. Uma implementação que use k^2 apenas
  // no simulador (com alteredParameters correto) passaria no teste 3.2.
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const s = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'drive', intensity: k });
    const p = { ...NOMINAL, b: NOMINAL.b + k };
    // verifica três passos distribuídos, não apenas o primeiro
    for (const n of [1000, 1200, 1800]) {
      const esperado = midpointStep([s[n].E, s[n].I], n * 0.2, 0.2, p, 0);
      assert.ok(Math.abs(s[n + 1].E - esperado[0]) < 1e-15,
        `k=${k} n=${n}: dE/dt não corresponde a b=b0+k`);
      assert.ok(Math.abs(s[n + 1].I - esperado[1]) < 1e-15,
        `k=${k} n=${n}: dI/dt não corresponde a b=b0+k`);
    }
    // e o mesmo para C2
    const s2 = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'inhibition', intensity: k });
    const p2 = { ...NOMINAL, wEI: NOMINAL.wEI * (1 - 0.45 * k) };
    for (const n of [1000, 1200, 1800]) {
      const esperado = midpointStep([s2[n].E, s2[n].I], n * 0.2, 0.2, p2, 0);
      assert.ok(Math.abs(s2[n + 1].E - esperado[0]) < 1e-15,
        `C2 k=${k} n=${n}: wEI efetivo incorreto`);
    }
  }
});
