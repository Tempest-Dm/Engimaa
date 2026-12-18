import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../core/h1.catalogo.mjs';
import { serializarManifestoPrivado } from '../tools/h1.manifesto.verificacao.mjs';
import { construirPlano } from '../tools/h1.plano.mjs';
import { sha256 } from '../tools/h1.compromissos.mjs';
import { criarContextoPareado } from '../tools/h1.contexto.pareado.mjs';

// Chave fictícia: somente teste de contrato; não é execução experimental.
test('contexto vincula cópias verificadas, rejeita substituição e duplicação', () => {
  const key = Buffer.alloc(32, 0x42);
  const manifestoBytes = serializarManifestoPrivado(key);
  const production = { A: createCatalog({ phase: 'A' }), B: createCatalog({ phase: 'B' }) };
  const refinement = { A: createCatalog({ phase: 'A', h: 0.005 }), B: createCatalog({ phase: 'B', h: 0.005 }) };
  const catalogoBytes = Buffer.from(JSON.stringify(production));
  const refinadoBytes = Buffer.from(JSON.stringify(refinement));
  const codigoCommit = 'a'.repeat(40);
  const registroBytes = construirPlano({ key, manifestoBytes, catalogoBytes, codigoCommit,
    referenceScale: production.A.publicCatalog.referenceScale, environment: 'teste fictício' });
  const params = { phase: 'A', partition: 'desenvolvimento', key, manifestoBytes, catalogoBytes, refinadoBytes,
    registroBytes, registroHash: sha256(registroBytes), codigoCommit };
  const ctx = criarContextoPareado(params);
  assert.throws(() => criarContextoPareado({ ...params, registroHash: '0'.repeat(64) }), /Hash/);
  const swapped = structuredClone(refinement);
  [swapped.A.publicCatalog.candidates[1], swapped.A.publicCatalog.candidates[2]] =
    [swapped.A.publicCatalog.candidates[2], swapped.A.publicCatalog.candidates[1]];
  assert.throws(() => criarContextoPareado({ ...params, refinadoBytes: Buffer.from(JSON.stringify(swapped)) }), /diferem/);
  assert.equal(ctx.total, 6500);
  assert.ok(Object.isFrozen(ctx.publicCatalog.candidates[1].trajectory));
  assert.throws(() => { ctx.publicCatalog.candidates[1].trajectory[0] = 123; }, TypeError);
  // Alterar bytes recebidos depois de construir o contexto não troca seus dados.
  catalogoBytes.fill(0); refinadoBytes.fill(0);
  const pair = ctx.gerar(0);
  assert.ok(Object.isFrozen(pair.observations));
  assert.throws(() => ctx.gerar(0), /já gerada/);
  assert.throws(() => ctx.consumir(0, structuredClone(pair)), /substituído/);
  assert.equal(ctx.consumir(0, pair), pair);
  assert.throws(() => ctx.consumir(0, pair), /já consumido/);
  assert.throws(() => ctx.verificarCompleto(), /incompleto/);
});

test('falha anterior à geração para fase inválida', () => {
  assert.throws(() => criarContextoPareado({ phase: 'X', partition: 'teste' }), /Fase/);
});
