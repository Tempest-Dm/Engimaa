import test from 'node:test';
import assert from 'node:assert/strict';
import { createPcg32, PCG32_VERSION } from '../core/pcg32.mjs';

test('PCG32 reproduz vetor de referência XSH-RR (semente 42, fluxo 54)', () => {
  const rng = createPcg32(42n, 54n);
  assert.equal(PCG32_VERSION, 'pcg-xsh-rr-64-32-box-muller-v1');
  assert.deepEqual(Array.from({ length: 6 }, () => rng.nextUint32()),
    [0xa15c02b7, 0x7b47f409, 0xba1d3330, 0x83d2f293, 0xbfa4784b, 0xcbed606e]);
});

test('sementes iguais reproduzem sequências mistas e instâncias são independentes da ordem', () => {
  const a = createPcg32(42n, 54n);
  const b = createPcg32(42n, 54n);
  const other = createPcg32(43n, 54n);
  const sample = r => [r.normal(), r.uniform(), r.normal(), r.nextUint32(), r.normal()];
  const expected = sample(a);
  sample(other);
  assert.deepEqual(sample(b), expected);
  assert.notDeepEqual(sample(createPcg32(43n, 54n)), expected);
});

test('valida a faixa de sementes e identificadores de fluxo sem colisão por truncamento', () => {
  for (const invalid of [-1n, 1n << 64n, 2, '2']) {
    assert.throws(() => createPcg32(invalid, 0n), RangeError);
  }
  for (const invalid of [-1n, 1n << 63n, 2, '2']) {
    assert.throws(() => createPcg32(0n, invalid), RangeError);
  }
  assert.notEqual(createPcg32(1n, 0n).nextUint32(), createPcg32(1n, 1n).nextUint32());
});

test('uniformes permanecem no intervalo aberto e normais têm média e variância plausíveis', () => {
  const u = createPcg32(123n, 9n);
  for (let i = 0; i < 10000; i++) {
    const x = u.uniform();
    assert.ok(x > 0 && x < 1);
  }
  const r = createPcg32(456n, 10n);
  const n = 100000;
  let sum = 0, sum2 = 0;
  for (let i = 0; i < n; i++) {
    const x = r.normal();
    sum += x;
    sum2 += x * x;
  }
  const mean = sum / n;
  const variance = sum2 / n - mean * mean;
  assert.ok(Math.abs(mean) < 0.02, `média ${mean}`);
  assert.ok(Math.abs(variance - 1) < 0.03, `variância ${variance}`);
});
