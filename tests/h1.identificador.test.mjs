import test from 'node:test';
import assert from 'node:assert/strict';
import { identify } from '../core/h1.identificador.mjs';

function entrada() {
  const candidates = [];
  for (const [mechanism, values] of Object.entries({ C0: [0], C1: [1, 2, 3, 4], C2: [5, 6, 7, 8], C3: [9, 10, 11, 12] })) {
    for (const value of values) candidates.push({ mechanism, trajectory: Array(1000).fill(value) });
  }
  return { observations: Array(1000).fill(1),
    samplingTimes: Array.from({ length: 1000 }, (_, i) => 200 + i * 0.2),
    publicCatalog: { referenceScale: 1, candidates }, calibration: { tauFit: 0.5, tauMargin: 0.1 } };
}

test('identifica por classe, usa o segundo resíduo de outra classe e independe da ordem', () => {
  const x = entrada();
  const result = identify(x);
  assert.equal(result.status, 'IDENTIFIED');
  assert.equal(result.mechanism, 'C1');
  assert.equal(result.margin, 1);
  x.publicCatalog.candidates.reverse();
  assert.deepEqual(identify(x), result);
});

test('empate entre classes se abstém; ajuste ruim tem precedência', () => {
  const x = entrada();
  x.observations.fill(0.5);
  assert.equal(identify(x).status, 'AMBIGUOUS');
  x.calibration.tauFit = 0.49;
  const result = identify(x);
  assert.equal(result.status, 'NO_COMPATIBLE_MODEL');
  assert.equal(result.mechanism, null);
});

test('respeita igualdade nos dois limiares', () => {
  const x = entrada();
  x.observations.fill(0.5);
  x.calibration = { tauFit: 0.5, tauMargin: 0 };
  assert.equal(identify(x).status, 'AMBIGUOUS');
  x.observations.fill(1);
  x.calibration = { tauFit: 0, tauMargin: 1 };
  assert.equal(identify(x).status, 'AMBIGUOUS');
});

test('recusa dados privados, grades incorretas e catálogos incompletos', () => {
  const x = entrada();
  assert.throws(() => identify({ ...x, groundTruth: 'C1' }), /não permitido/);
  x.samplingTimes[1] = 200.3;
  assert.throws(() => identify(x), /grade/);
  const y = entrada();
  y.publicCatalog.candidates.pop();
  assert.throws(() => identify(y), /13 candidatos/);
});

test('rejeita buracos, não finitos e tempos fora da janela mesmo dentro da tolerância', () => {
  const x = entrada();
  delete x.samplingTimes[0];
  assert.throws(() => identify(x), /números finitos/);
  const y = entrada();
  y.samplingTimes[0] = 200 - 5e-10;
  assert.throws(() => identify(y), /grade/);
  const z = entrada();
  z.samplingTimes[12] = NaN;
  assert.throws(() => identify(z), /números finitos/);
  const w = entrada();
  delete w.observations[10];
  assert.throws(() => identify(w), /números finitos/);
  const v = entrada();
  delete v.publicCatalog.candidates[1].trajectory[10];
  assert.throws(() => identify(v), /números finitos/);
});

test('empate de intensidades da mesma classe não força ambiguidade entre classes', () => {
  const x = entrada();
  x.publicCatalog.candidates[2].trajectory.fill(1);
  const result = identify(x);
  assert.equal(result.status, 'IDENTIFIED');
  assert.equal(result.mechanism, 'C1');
});

test('as fronteiras de ajuste e de margem são respeitadas nos dois lados', () => {
  const x = entrada();
  x.observations.fill(0.5);
  x.calibration = { tauFit: 0.5 - 1e-6, tauMargin: 0 };
  assert.equal(identify(x).status, 'NO_COMPATIBLE_MODEL');
  x.calibration.tauFit = 0.5 + 1e-6;
  assert.equal(identify(x).status, 'AMBIGUOUS');
  x.observations.fill(1);
  x.calibration = { tauFit: 0, tauMargin: 1 - 1e-6 };
  assert.equal(identify(x).status, 'IDENTIFIED');
  x.calibration.tauMargin = 1 + 1e-6;
  assert.equal(identify(x).status, 'AMBIGUOUS');
});
