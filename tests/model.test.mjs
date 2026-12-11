import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  NOMINAL, PROTOCOL, makeParameters, alteredParameters,
  midpointStep, rk4Step, warmUp, simulate,
} from '../core/model.mjs';

const OFFICIAL_INITIAL = Object.freeze([
  0.4385618150806919, 0.32347193171140726,
]);
const EXPECTED_A = [0.43856182, 0.32347193];
const MAX_ERROR = 0.005;
const WARMUP_ERROR = 1e-4;
const INVARIANCE_ERROR = 1e-12;
const SAMPLE_COUNT = 2001;
const fixture = JSON.parse(readFileSync(
  new URL('./fixtures/reference.json', import.meta.url), 'utf8',
));

function maxDifference(a, b) {
  assert.equal(a.length, b.length);
  assert.ok(a.every(Number.isFinite) && b.every(Number.isFinite));
  return Math.max(...a.map((value, i) => Math.abs(value - b[i])));
}

function compareTrajectories(a, b) {
  assert.equal(a.length, SAMPLE_COUNT);
  assert.equal(b.length, SAMPLE_COUNT);
  let error = 0;
  for (let i = 0; i < a.length; i += 1) {
    assert.equal(a[i].t, b[i].t);
    error = Math.max(error, maxDifference(
      [a[i].E, a[i].I], [b[i].E, b[i].I],
    ));
  }
  return error;
}

test('1: aquecimento nominal reproduz A e converge', (t) => {
  assert.deepEqual(PROTOCOL, { duration: 400, onset: 200, step: 0.2 });
  assert.deepEqual(NOMINAL, {
    tauE: 10, tauI: 20, wEE: 10, wEI: 10, wIE: 10, wII: 2,
    thetaE: 2.5, thetaI: 3, P0: 1.5, A: 0.35, T: 100, b: 0,
  });
  const start = [0, 0];
  const final = warmUp(start);
  assert.deepEqual(start, [0, 0]);
  const errorA = maxDifference(final, EXPECTED_A);
  assert.ok(errorA <= MAX_ERROR);
  assert.ok(maxDifference(final, OFFICIAL_INITIAL) <= MAX_ERROR);
  let at2000 = [0, 0];
  for (let n = 0; n < 10000; n += 1) {
    at2000 = midpointStep(at2000, n * 0.2, 0.2, NOMINAL, 0);
  }
  const convergence = maxDifference(final, at2000);
  t.diagnostic(`Erro A: ${errorA}; convergencia: ${convergence}`);
  assert.ok(convergence <= WARMUP_ERROR);
});

test('2: invariancia b - thetaE sem e com alteracao', (t) => {
  let largest = 0;
  for (const method of ['midpoint', 'rk4']) {
    for (const [mechanism, intensity] of [
      ['reference', 0], ['drive', 0.5], ['inhibition', 0.5],
    ]) {
      const options = { initial: OFFICIAL_INITIAL, method, mechanism, intensity };
      const a = simulate(options);
      const b = simulate({ ...options, parameters: { b: 0.5, thetaE: 3 } });
      const error = compareTrajectories(a, b);
      largest = Math.max(largest, error);
      assert.ok(error <= INVARIANCE_ERROR, `${method}/${mechanism}: ${error}`);
    }
  }
  t.diagnostic(`Maior erro de invariancia: ${largest}`);
});

test('3: fixture tem grade, metadados e primeira amostra oficiais', () => {
  assert.equal(fixture.metadata.spec_version, '1.1');
  assert.equal(fixture.metadata.integrator, 'RK4');
  assert.equal(fixture.metadata.integration_step_ut, 0.01);
  assert.equal(fixture.metadata.sample_step_ut, 0.2);
  assert.equal(fixture.metadata.duration_ut, 400);
  assert.deepEqual(fixture.metadata.protocol_initial, OFFICIAL_INITIAL);
  assert.ok(Array.isArray(fixture.values));
  assert.equal(fixture.values.length, SAMPLE_COUNT);
  assert.deepEqual(fixture.values[0], OFFICIAL_INITIAL);
  for (const pair of fixture.values) {
    assert.ok(Array.isArray(pair) && pair.length === 2);
    assert.ok(pair.every(Number.isFinite));
  }
});

test('3: ponto medio concorda com RK4 em todas as amostras', (t) => {
  const series = simulate({ initial: OFFICIAL_INITIAL });
  assert.equal(series.length, SAMPLE_COUNT);
  assert.deepEqual([series[0].E, series[0].I], OFFICIAL_INITIAL);
  let maxE = 0;
  let maxI = 0;
  for (let n = 0; n < SAMPLE_COUNT; n += 1) {
    const { t: time, E, I } = series[n];
    const [refE, refI] = fixture.values[n];
    assert.equal(time, n * 0.2);
    assert.ok([E, I, refE, refI].every(Number.isFinite));
    maxE = Math.max(maxE, Math.abs(E - refE));
    maxI = Math.max(maxI, Math.abs(I - refI));
  }
  t.diagnostic(`Maximo E: ${maxE}; maximo I: ${maxI}`);
  assert.ok(Math.max(maxE, maxI) <= MAX_ERROR);
});

test('4: parametros e estados invalidos sao rejeitados', () => {
  for (const overrides of [
    null, [], { unknown: 1 }, { tauE: 0 }, { tauI: -1 }, { T: 0 },
    { wEE: -1 }, { wEI: -1 }, { wIE: -1 }, { wII: -1 },
    { b: NaN }, { thetaE: Infinity }, { A: '0.35' },
  ]) {
    assert.throws(() => makeParameters(overrides));
  }
  for (const initial of [null, [], [NaN, 0], [-0.1, 0], [0, 1.1]]) {
    assert.throws(() => warmUp(initial));
    assert.throws(() => simulate({ initial }));
  }
  for (const h of [0, -0.2, NaN, Infinity, 0.3]) {
    assert.throws(() => simulate({ initial: OFFICIAL_INITIAL, h }));
  }
  assert.throws(() => simulate({ initial: OFFICIAL_INITIAL, method: 'euler' }));
  for (const step of [midpointStep, rk4Step]) {
    assert.throws(() => step([NaN, 0], 0, 0.2));
    assert.throws(() => step([0, 0], 0, 0));
  }
});

test('4: intensidades e mecanismos invalidos sao rejeitados', () => {
  for (const intensity of [-1, NaN, Infinity, '0.5']) {
    assert.throws(() => alteredParameters(NOMINAL, 'drive', intensity));
    assert.throws(() => alteredParameters(NOMINAL, 'inhibition', intensity));
  }
  assert.throws(() => alteredParameters(NOMINAL, 'reference', 0.5));
  assert.throws(() => alteredParameters(NOMINAL, 'inhibition', 2.23));
  assert.throws(() => alteredParameters(NOMINAL, 'unknown', 0.5));
  assert.throws(() => simulate({
    initial: OFFICIAL_INITIAL, mechanism: 'inhibition', intensity: 2.23,
  }));
});

test('5: C2 usa peso nominal mesmo com wEI de entrada diferente', () => {
  const base = makeParameters({ wEI: 16 });
  for (const k of [0.25, 0.5, 0.75, 1]) {
    const changed = alteredParameters(base, 'inhibition', k);
    assert.equal(changed.wEI, 10 * (1 - 0.45 * k));
    assert.equal(base.wEI, 16);
    assert.equal(NOMINAL.wEI, 10);
    assert.deepEqual(changed, { ...base, wEI: changed.wEI });
  }
});

test('protocolo: alteracao aplicada no passo que parte de t=200', () => {
  const baseline = simulate({ initial: OFFICIAL_INITIAL });
  const altered = simulate({
    initial: OFFICIAL_INITIAL, mechanism: 'inhibition', intensity: 0.5,
  });
  assert.deepEqual(altered.slice(0, 1001), baseline.slice(0, 1001));
  const { E, I } = baseline[1000];
  const p = alteredParameters(NOMINAL, 'inhibition', 0.5);
  const next = midpointStep([E, I], 200, 0.2, p, 0);
  assert.deepEqual([altered[1001].E, altered[1001].I], next);
  assert.notEqual(altered[1001].E, baseline[1001].E);
});
