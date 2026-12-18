import test from 'node:test';
import assert from 'node:assert/strict';
import { derivarIdentidade, PROTOCOLO } from '../tools/h1.sementes.mjs';
import { createPcg32 } from '../core/pcg32.mjs';

// Chave e posições fictícias para teste. Não são sementes experimentais.
const key = Buffer.alloc(32, 7);
const req = { phase: 'A', partition: 'desenvolvimento', position: 0 };

test('derivação é reprodutível e aceita pelo PCG32', () => {
  const a = derivarIdentidade(key, req);
  assert.equal(PROTOCOLO, 'h1-sementes-hmac-sha256-v1');
  assert.deepEqual(derivarIdentidade(key, req), a);
  assert.equal(createPcg32(a.seed, a.stream).nextUint32(), createPcg32(a.seed, a.stream).nextUint32());
});

test('domínios, fase, conjunto, posição e tentativa alteram identidade no exemplo', () => {
  const values = [req, { ...req, phase: 'B' }, { ...req, partition: 'teste' },
    { ...req, partition: 'calibracao' }, { ...req, position: 1 }, { ...req, attempt: 1 }];
  const derived = values.map(x => derivarIdentidade(key, x));
  assert.equal(new Set(derived.map(x => x.seed.toString())).size, values.length);
  assert.equal(new Set(derived.map(x => x.stream.toString())).size, values.length);
  assert.ok(derived.every(x => x.stream < (1n << 63n)));
});

test('rejeita configurações malformadas, sem codificar rótulo na derivação', () => {
  assert.throws(() => derivarIdentidade(Buffer.alloc(31), req), RangeError);
  assert.throws(() => derivarIdentidade(key, { ...req, position: -1 }), RangeError);
  assert.throws(() => derivarIdentidade(key, { ...req, partition: 'outro' }), RangeError);
  // Campos privados não entram na tupla; o chamador não deve fornecê-los ao identificador.
  assert.deepEqual(derivarIdentidade(key, { ...req, trueMechanism: 'C1' }),
    derivarIdentidade(key, { ...req, trueMechanism: 'C3' }));
});
