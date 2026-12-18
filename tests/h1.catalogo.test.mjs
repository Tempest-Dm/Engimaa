import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../core/h1.catalogo.mjs';
import { NOMINAL, makeParameters, rk4Step, warmUp } from '../core/model.mjs';

// Referência independente da função de catálogo: calcula C3 diretamente no onset.
function c3Independent(k) {
  let state = warmUp();
  const p = makeParameters({ ...NOMINAL, wEE: NOMINAL.wEE * (1 + 0.45 * k) });
  for (let i = 0; i < 30000; i++) {
    state = rk4Step(state, i * 0.01, 0.01, i < 20000 ? NOMINAL : p);
  }
  return state[0];
}

test('catálogo público tem 13 candidatos, grade correta e C3 segue fórmula do SPEC', () => {
  const { samplingTimes, publicCatalog } = createCatalog();
  const { candidates, referenceScale } = publicCatalog;
  assert.equal(samplingTimes.length, 1000);
  assert.equal(samplingTimes[0], 200);
  assert.equal(samplingTimes.at(-1), 399.8);
  assert.deepEqual(['C0', 'C1', 'C2', 'C3'].map(c => candidates.filter(x => x.mechanism === c).length), [1, 4, 4, 4]);
  assert.ok(candidates.every(c => c.trajectory.length === 1000 && c.trajectory.every(Number.isFinite)));
  assert.equal(referenceScale, Math.sqrt(candidates[0].trajectory.reduce((s, x) => s + x*x, 0) / 1000));
  assert.ok(Math.abs(candidates[12].trajectory[500] - c3Independent(1)) < 1e-12);
  assert.ok(Math.abs(candidates[12].trajectory[500] - candidates[0].trajectory[500]) > 1e-4);
});

test('catálogo em B usa a escala nominal A e rejeita configuração indevida', () => {
  const a = createCatalog();
  const b = createCatalog({ phase: 'B' });
  assert.equal(a.publicCatalog.referenceScale, b.publicCatalog.referenceScale);
  assert.notEqual(a.publicCatalog.candidates[0].trajectory[0], b.publicCatalog.candidates[0].trajectory[0]);
  assert.throws(() => createCatalog({ phase: 'C' }), RangeError);
  assert.throws(() => createCatalog({ h: 0.2 }), RangeError);
});

test('refinamento RK4 alinha tempos e verifica trajetórias de todos os candidatos', () => {
  const a = createCatalog();
  const refined = createCatalog({ h: 0.005 });
  assert.deepEqual(a.samplingTimes, refined.samplingTimes);
  let max = 0;
  for (let j = 0; j < 13; j++) {
    for (let i = 0; i < 1000; i++) {
      max = Math.max(max, Math.abs(a.publicCatalog.candidates[j].trajectory[i] - refined.publicCatalog.candidates[j].trajectory[i]));
    }
  }
  assert.ok(max <= 0.005, `diferença máxima ${max}`);
});
