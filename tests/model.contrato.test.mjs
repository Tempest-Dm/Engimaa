// T1d-2· Contract tests: what the core guarantees besides "not breaking".
// Each test here corresponds to a mutation that the original suite did not detect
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

// Distance in ULP. ULP(x) =2^(exponent(x) −52); Number.EPSILON =2^-52
// only coincides with ULP(x) when x ∈ [1,2). Corrected according to REVIEW-02§B2:
// the previous version measured "multiples of Number.EPSILON" and called them "ulp",
// which underestimated the real distance by a factor of2^exponent.
function ulpDistancia(valor, referencia) {
  const expoente = Math.floor(Math.log2(Math.abs(referencia)));
  const ulp = 2 ** (expoente - 52);
  return Math.abs(valor - referencia) / ulp;
}

test('3.1: warmUp() reproduces the official constant within 16 local ULPs', (t) => {
  // Medido: E = 6 ULP locais, I = 9 ULP locais (coordenadas em [0,25;0,5), ULP = 2^-54).
  // The local16ULP tolerance is equivalent to the old4*Number.EPSILON and is
  // justified: absorbs differences in the order of operations between environments,
  // but a swapped integrator produces3,7e-5, which is ~10^11ULP.
  const w = warmUp();
  const uE = ulpDistancia(w[0], OFFICIAL_INITIAL[0]);
  const uI = ulpDistancia(w[1], OFFICIAL_INITIAL[1]);
  const d = maxDiff(w, OFFICIAL_INITIAL);
  t.diagnostic(`deviation: E=${uE.toFixed(2)}ULP, I=${uI.toFixed(2)}ULP (${d.toExponential(3)};${(d / Number.EPSILON).toFixed(2)}× Number.EPSILON)`);
  assert.ok(uE <= 16, `E desviou ${uE.toFixed(1)} ULP locais; integrador trocado?`);
  assert.ok(uI <= 16, `I desviou ${uI.toFixed(1)} ULP locais; integrador trocado?`);
  // separation of orders of magnitude in relation to an integrator change
  assert.ok(d < 1e-14, 'absolute deviation incompatible with the same implementation');
});

test('3.2: C1 changes b and produces a non-zero effect, without acting before t=200', (t) => {
  // Fixes the gap that allowed C1 to become no-op by passing through the suite.
  const ref = simulate({ initial: OFFICIAL_INITIAL });
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const p = alteredParameters(NOMINAL, 'drive', k);
    assert.equal(p.b, NOMINAL.b + k, 'C1 must shift b by k');
    assert.equal(p.thetaE, NOMINAL.thetaE, 'C1 should not change thetaE');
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
    assert.ok(efeito > 1e-2, `C1 k=${k}no effect:${efeito}`);
  }
});

test('3.3: C2 changes wEI and produces a non-zero effect, without acting before t=200', (t) => {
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
    assert.ok(efeito > 1e-2, `C2 k=${k}no effect:${efeito}`);
  }
});

test('3.4: C0 is exact identity', () => {
  const ref = simulate({ initial: OFFICIAL_INITIAL });
  const c0 = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'reference', intensity: 0 });
  assert.equal(c0.length, ref.length);
  for (let n = 0; n < ref.length; n += 1) {
    assert.equal(c0[n].E, ref[n].E);
    assert.equal(c0[n].I, ref[n].I);
  }
});

test('3.5: b - thetaE equivalence is exact, even outside of decimal representation', (t) => {
  // O exemplo do documento §23: b=0,5/thetaE=2,5 vs b=0/thetaE=2,0.
  const a = simulate({ initial: OFFICIAL_INITIAL, parameters: { b: 0.5, thetaE: 2.5 } });
  const b = simulate({ initial: OFFICIAL_INITIAL, parameters: { b: 0.0, thetaE: 2.0 } });
  let maior = 0;
  for (let n = 0; n < a.length; n += 1) {
    maior = Math.max(maior, Math.abs(a[n].E - b[n].E), Math.abs(a[n].I - b[n].I));
  }
  t.diagnostic(`b-thetaE equals: max|diff|=${maior.toExponential(3)}`);
  assert.ok(maior <= 1e-12, `equivalence violated:${maior}`);
  // Other pairs that preserve b - thetaE = -2,5(the nominal).
  // Equality must be compared against b=0/thetaE=2,5, NOT against
  // o par b=0,5/thetaE=2,5 do exemplo, cujo b-thetaE vale -2,0.
  const nominal = simulate({ initial: OFFICIAL_INITIAL });
  for (const [bb, tt] of [[0.1, 2.6], [0.3, 2.8], [0.7, 3.2], [0.25, 2.75], [1.0, 3.5]]) {
    assert.equal(makeParameters({ b: bb, thetaE: tt }).b - tt, NOMINAL.b - NOMINAL.thetaE,
      `b=${bb}/thetaE=${tt}does not preserve nominal b-thetaE`);
    const c = simulate({ initial: OFFICIAL_INITIAL, parameters: { b: bb, thetaE: tt } });
    let m = 0;
    for (let n = 0; n < nominal.length; n += 1) {
      m = Math.max(m, Math.abs(nominal[n].E - c[n].E), Math.abs(nominal[n].I - c[n].I));
    }
    assert.ok(m <= 1e-12, `b=${bb}/thetaE=${tt}: ${m}`);
  }
  // Pairs with different b-thetaE should be DETECTED as distinct: a test
  // of invariance that accepted any pair would be empty.
  const outro = simulate({ initial: OFFICIAL_INITIAL, parameters: { b: 0, thetaE: 2 } });
  let diferente = 0;
  for (let n = 0; n < nominal.length; n += 1) {
    diferente = Math.max(diferente, Math.abs(nominal[n].E - outro[n].E));
  }
  t.diagnostic(`pair with b-thetaE=-2,0differs in${diferente.toExponential(2)}(must be >0)`);
  assert.ok(diferente > 1e-2, 'pairs with distinct b-thetaE should diverge');
});

test('3.6: the phase descriptor distinguishes A from B, or is not used for H1', (t) => {
  // Non-degeneracy: A and B are physically distinct conditions.
  // Measured in AUDIT-01- addendum §2.3: in1/T the two are indistinguishable.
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
  t.diagnostic(`|Δphase(1/T)|=${dT.toExponential(2)} |Δphase(1/2T)|=${d2T.toFixed(3)}`);
  // 1/T is degenerate: it records the fact, does not hide it
  assert.ok(dT < 1e-6, `1/T should be degenerate between A and B:${dT}`);
  // 1/(2T) separa as duas, por π
  assert.ok(Math.abs(d2T - Math.PI) < 1e-3, `1/(2T) should differ by π:${d2T}`);
});

test('3.7: fixture covers 2001 samples and is metadata consistent', () => {
  assert.equal(fixture.values.length, 2001);
  assert.equal(fixture.metadata.protocol_initial[0], OFFICIAL_INITIAL[0]);
  assert.equal(fixture.metadata.protocol_initial[1], OFFICIAL_INITIAL[1]);
  assert.deepEqual(fixture.values[0], [...OFFICIAL_INITIAL]);
  assert.equal(fixture.metadata.sample_step_ut, 0.2);
  assert.equal(fixture.metadata.integration_step_ut, 0.01);
});

// ─────────────────────────────────────────────────────────────────────────────
// T1d-3· Surviving mutations identified in REVIEW-02(M10–M13).
// Each test below corresponds to a mutation that passed the previous21tests.
// ─────────────────────────────────────────────────────────────────────────────

import { derivative, midpointStep } from '../core/model.mjs';

test('4.1: control u only enters the excitatory equation, with a positive sign (M10)', (t) => {
  // If the sign of u is reversed, no previous test fails: all
  // Audited integrations use u =0. Future severity: P0 to H2.
  const state = [0.2, 0.3];
  const neg = derivative(state, 0, NOMINAL, -0.5);
  const neu = derivative(state, 0, NOMINAL, 0);
  const pos = derivative(state, 0, NOMINAL, 0.5);
  t.diagnostic(`dE/dt: u=-0,5 ${neg[0].toFixed(9)} | u=0 ${neu[0].toFixed(9)} | u=+0,5 ${pos[0].toFixed(9)}`);
  assert.ok(neg[0] < neu[0], 'negative u should reduce dE/dt');
  assert.ok(neu[0] < pos[0], 'positive u should increase dE/dt');
  assert.equal(neg[1], neu[1], 'u cannot affect dI/dt');
  assert.equal(pos[1], neu[1], 'u cannot affect dI/dt');
  // monotonicity throughout the entire range, not just at three points
  let anterior = -Infinity;
  for (const u of [-1, -0.5, 0, 0.5, 1]) {
    const d = derivative(state, 0, NOMINAL, u)[0];
    assert.ok(d > anterior, `dE/dt non-monotonic at u=${u}`);
    anterior = d;
  }
});

test('4.2: each mechanism changes exactly one parameter (M11)', (t) => {
  // C1 that changed b AND P0 would have a 2k effect but would pass: the3.2test would only
  // checks b and the existence of an effect. Here the entire object is compared.
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const c1 = alteredParameters(NOMINAL, 'drive', k);
    assert.deepEqual(c1, { ...NOMINAL, b: NOMINAL.b + k },
      `C1 k=${k}changed parameter besides b`);
    const c2 = alteredParameters(NOMINAL, 'inhibition', k);
    assert.deepEqual(c2, { ...NOMINAL, wEI: NOMINAL.wEI * (1 - 0.45 * k) },
      `C2 k=${k}changed parameter besides wEI`);
    const c0 = alteredParameters(NOMINAL, 'reference', 0);
    assert.deepEqual(c0, { ...NOMINAL }, 'C0 changed some parameter');
  }
  // the effective intensity of C1 is k, not 2k: measure the derivative at the instant
  // of the change with the expected parameter and with the 2k parameter
  const s = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'drive', intensity: 0.5 });
  const estado200 = [s[1000].E, s[1000].I];
  const correto = midpointStep(estado200, 200, 0.2, { ...NOMINAL, b: NOMINAL.b + 0.5 }, 0);
  const dobrado = midpointStep(estado200, 200, 0.2, { ...NOMINAL, b: NOMINAL.b + 1.0 }, 0);
  assert.deepEqual([s[1001].E, s[1001].I], correto, 'simulator did not use b = b0 + k');
  assert.notDeepEqual([s[1001].E, s[1001].I], dobrado);
});

test('4.3: wIE and wEE are independent in equations (M12)', (t) => {
  // wIE = wEE =10in nominal: numerical equality masks the exchange.
  // For C3 (which changes wEE) the exchange would change dI/dt unduly.
  const state = [0.2, 0.3];
  const pA = makeParameters({ wIE: 7, wEE: 12 });
  const pB = makeParameters({ wIE: 7, wEE: 15 });
  const dA = derivative(state, 0, pA);
  const dB = derivative(state, 0, pB);
  t.diagnostic(`wEE 12->15: dE/dt ${dA[0].toFixed(9)} -> ${dB[0].toFixed(9)}; dI/dt ${dA[1].toFixed(9)} -> ${dB[1].toFixed(9)}`);
  assert.notEqual(dA[0], dB[0], 'wEE should affect dE/dt');
  assert.equal(dA[1], dB[1], 'wEE cannot affect dI/dt');
});

test('4.4: matrix of instantaneous dependences of the equations', (t) => {
  // Property: with fixed state and out of saturation, each parameter affects
  // exactly one equation. This is about instantaneous derivatives; changes
  // They spread between populations over time, which is expected.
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
    assert.equal(mudouE, afeta[0], `${nome}: effect on dE/dt should be${afeta[0]}`);
    assert.equal(mudouI, afeta[1], `${nome}: effect in dI/dt should be${afeta[1]}`);
  }
  // expected signs of influences
  const maiorE = derivative(state, 0, makeParameters({ wEE: NOMINAL.wEE + 1 }), 0);
  assert.ok(maiorE[0] > base[0], 'increasing wEE should increase dE/dt (out of saturation state)');
  const maiorEI = derivative(state, 0, makeParameters({ wEI: NOMINAL.wEI + 1 }), 0);
  assert.ok(maiorEI[0] < base[0], 'increasing wEI should reduce dE/dt');
  const maiorIE = derivative(state, 0, makeParameters({ wIE: NOMINAL.wIE + 1 }), 0);
  assert.ok(maiorIE[1] > base[1], 'increasing wIE should increase dI/dt');
  const maiorII = derivative(state, 0, makeParameters({ wII: NOMINAL.wII + 1 }), 0);
  assert.ok(maiorII[1] < base[1], 'increasing wII should reduce dI/dt');
});

test('4.5: the simulator applies the correct intensity in all steps, not just the first (M13)', (t) => {
  // C1: b(t) = b0 + k from t=200. An implementation that uses k^2only
  // in the simulator (with correct alteredParameters) it would pass the3.2test.
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const s = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'drive', intensity: k });
    const p = { ...NOMINAL, b: NOMINAL.b + k };
    // checks three distributed steps, not just the first
    for (const n of [1000, 1200, 1800]) {
      const esperado = midpointStep([s[n].E, s[n].I], n * 0.2, 0.2, p, 0);
      assert.ok(Math.abs(s[n + 1].E - esperado[0]) < 1e-15,
        `k=${k}n=${n}: dE/dt does not correspond to b=b0+k`);
      assert.ok(Math.abs(s[n + 1].I - esperado[1]) < 1e-15,
        `k=${k}n=${n}: dI/dt does not correspond to b=b0+k`);
    }
    // and the same for C2
    const s2 = simulate({ initial: OFFICIAL_INITIAL, mechanism: 'inhibition', intensity: k });
    const p2 = { ...NOMINAL, wEI: NOMINAL.wEI * (1 - 0.45 * k) };
    for (const n of [1000, 1200, 1800]) {
      const esperado = midpointStep([s2[n].E, s2[n].I], n * 0.2, 0.2, p2, 0);
      assert.ok(Math.abs(s2[n + 1].E - esperado[0]) < 1e-15,
        `C2 k=${k} n=${n}: wEI efetivo incorreto`);
    }
  }
});
