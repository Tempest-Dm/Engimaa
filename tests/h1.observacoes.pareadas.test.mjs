import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarParObservacoes } from '../tools/h1.observacoes.pareadas.mjs';
import { createPcg32 } from '../core/pcg32.mjs';

function fixture() {
  const candidates = [];
  for (const [mechanism, values] of Object.entries({ C0: [0], C1: [1,2,3,4], C2: [5,6,7,8], C3: [9,10,11,12] })) {
    for (const v of values) candidates.push({ mechanism, trajectory: Array(1000).fill(v) });
  }
  const canonical = { referenceScale: 0.5, candidates };
  const refined = structuredClone(canonical);
  refined.referenceScale = 999; // deve ser ignorada para isolar a resolução.
  refined.candidates[1].trajectory.fill(1.25);
  return { registro: { phase: 'A', partition: 'teste', position: 0, seed: '000000000000002a', stream: '0000000000000036', mechanism: 'C1', intensity: 0.25, level: 2 }, canonical, refined };
}

test('ambas versões usam mesma identidade, escala canônica e consumo de ruído', () => {
  const input = fixture();
  const output = gerarParObservacoes(input);
  const rng = createPcg32(42n, 54n);
  for (let i = 0; i < 1000; i++) {
    const noise = 0.025 * 0.5 * rng.normal();
    assert.equal(output.observations[i], 1 + noise);
    assert.equal(output.refinedObservations[i], 1.25 + noise);
  }
  assert.deepEqual(gerarParObservacoes(input), output);
  assert.deepEqual(Object.keys(output).sort(), ['observations', 'refinedObservations']);
});

test('rejeita identidade, intensidade e classe inválidas', () => {
  const a = fixture(); a.registro.seed = 'x';
  assert.throws(() => gerarParObservacoes(a), /identidade/i);
  const b = fixture(); b.registro.intensity = 0.3;
  assert.throws(() => gerarParObservacoes(b), /identidade/i);
  const c = fixture(); c.refined.candidates[1].mechanism = 'C2';
  assert.throws(() => gerarParObservacoes(c), /correspondem/);
  const d = fixture(); d.registro.seed = 1234567890123456;
  assert.throws(() => gerarParObservacoes(d), /identidade/i);
  for (const change of [{ phase: 'INVALID' }, { partition: 'INVALID' }, { position: -1 }, { phase: 'B', partition: 'calibracao' }]) {
    const x = fixture(); Object.assign(x.registro, change);
    assert.throws(() => gerarParObservacoes(x), /identidade/i);
  }
});

test('o mesmo vetor Z alimenta as duas versões em todos os cinco níveis', () => {
  for (const [level, rho] of [0.01, 0.025, 0.05, 0.1, 0.2].entries()) {
    const input = fixture(); input.registro.level = level + 1;
    const output = gerarParObservacoes(input);
    const rng = createPcg32(42n, 54n);
    for (let i = 0; i < 1000; i++) {
      const noise = rho * 0.5 * rng.normal();
      assert.equal(output.observations[i], 1 + noise);
      assert.equal(output.refinedObservations[i], 1.25 + noise);
    }
  }
});
