import test from 'node:test';
import assert from 'node:assert/strict';
import { criarManifestoPrivado } from '../tools/h1.manifesto.mjs';
import { derivarIdentidade } from '../tools/h1.sementes.mjs';

// Só chave e dados sintéticos; nenhum ruído, resultado ou limiar H1 é gerado.
const key = Buffer.alloc(32, 0x42);

test('manifesto balanceado e disjunto nas fases e partições', () => {
  const { executions } = criarManifestoPrivado(key);
  assert.equal(executions.length, 84500); // A: 52.000; B: 32.500.
  const seeds = new Set(), streams = new Set(), counts = new Map();
  for (const e of executions) {
    assert.equal(seeds.has(e.seed), false);
    assert.equal(streams.has(e.stream), false);
    seeds.add(e.seed); streams.add(e.stream);
    assert.ok(BigInt('0x' + e.stream) < (1n << 63n));
    const k = [e.phase, e.partition, e.mechanism, e.intensity, e.level].join('/');
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  assert.equal(counts.size, 260);
  for (const [k, n] of counts) {
    const expected = k.includes('/desenvolvimento/') ? 100 : k.includes('/calibracao/') ? 200 : 500;
    assert.equal(n, expected, k);
    assert.ok(!k.startsWith('B/desenvolvimento/') && !k.startsWith('B/calibracao/'));
  }
  for (const e of [executions[0], executions[6500], executions.at(-1)]) {
    const d = derivarIdentidade(key, e);
    assert.equal(d.seed.toString(16).padStart(16, '0'), e.seed);
    assert.equal(d.stream.toString(16).padStart(16, '0'), e.stream);
  }
});

test('reprodutibilidade e ordem da alocação são determinísticas; chave é obrigatória', () => {
  const first = criarManifestoPrivado(key);
  const second = criarManifestoPrivado(key);
  assert.deepEqual(second, first);
  assert.throws(() => criarManifestoPrivado(Buffer.alloc(31)), RangeError);
});
