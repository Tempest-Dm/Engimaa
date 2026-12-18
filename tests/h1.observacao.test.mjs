import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarObservacao, NIVEIS_RUIDO } from '../core/h1.observacao.mjs';
import { createPcg32 } from '../core/pcg32.mjs';

const trajectory = Array(1000).fill(0.4);
const base = { trajectory, referenceScale: 0.5, level: 1, seed: 42n, stream: 54n };

test('R0 é uma cópia idêntica sem depender de semente', () => {
  const y = gerarObservacao({ trajectory, referenceScale: 1, level: 0 });
  assert.deepEqual(y, trajectory);
  assert.notEqual(y, trajectory);
});

test('ruído usa escala nominal e consumo normal determinísticos sem recorte', () => {
  const y = gerarObservacao(base);
  const rng = createPcg32(42n, 54n);
  assert.equal(y[0], 0.4 + 0.01 * 0.5 * rng.normal());
  assert.equal(y[1], 0.4 + 0.01 * 0.5 * rng.normal());
  assert.deepEqual(gerarObservacao(base), y);
  assert.deepEqual(NIVEIS_RUIDO, [0, 0.01, 0.025, 0.05, 0.1, 0.2]);
  assert.ok(gerarObservacao({ ...base, trajectory: Array(1000).fill(0), level: 5 }).some(x => x < 0));
});

test('rejeita entrada incompleta, esparsa e valores inválidos', () => {
  const sparse = [...trajectory]; delete sparse[1];
  assert.throws(() => gerarObservacao({ ...base, trajectory: sparse }), RangeError);
  assert.throws(() => gerarObservacao({ ...base, referenceScale: 0 }), RangeError);
  assert.throws(() => gerarObservacao({ ...base, level: 6 }), RangeError);
  assert.throws(() => gerarObservacao({ ...base, seed: 42 }), RangeError);
});
