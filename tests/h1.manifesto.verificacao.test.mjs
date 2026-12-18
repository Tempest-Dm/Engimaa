import test from 'node:test';
import assert from 'node:assert/strict';
import { serializarManifestoPrivado, verificarManifestoPrivado } from '../tools/h1.manifesto.verificacao.mjs';

// Chave fictícia e operações apenas em memória, sem gerar observações experimentais.
const key = Buffer.alloc(32, 0x42);

test('serialização privada é reproduzível e valida bytes vinculados à chave', () => {
  const bytes = serializarManifestoPrivado(key);
  assert.equal(bytes.at(-1), 10);
  assert.equal(verificarManifestoPrivado(key, bytes), true);
  const manifest = JSON.parse(bytes.toString('utf8'));
  assert.equal(manifest.executions.length, 84500);
});

test('rejeita manifesto adulterado, truncado e chave diferente', () => {
  const bytes = serializarManifestoPrivado(key);
  const changed = Buffer.from(bytes);
  changed[1000] ^= 1;
  for (const [k, value] of [[key, changed], [key, bytes.subarray(0, bytes.length - 1)], [Buffer.alloc(32, 0x43), bytes]]) {
    assert.throws(() => verificarManifestoPrivado(k, value), /inválido/);
  }
  assert.throws(() => verificarManifestoPrivado(key, 'não é buffer'), TypeError);
});
