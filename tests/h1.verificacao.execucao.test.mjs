import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../core/h1.catalogo.mjs';
import { serializarManifestoPrivado } from '../tools/h1.manifesto.verificacao.mjs';
import { construirPlano } from '../tools/h1.plano.mjs';
import { sha256 } from '../tools/h1.compromissos.mjs';
import { verificarPlanoParaExecucao } from '../tools/h1.verificacao.execucao.mjs';

test('verificador combinado rejeita catálogos alterados mesmo com plano e hashes coerentes', () => {
  const key = Buffer.alloc(32, 0x42); // somente teste
  const manifestoBytes = serializarManifestoPrivado(key);
  const catalogs = { A: createCatalog({ phase: 'A' }), B: createCatalog({ phase: 'B' }) };
  const codigoCommit = 'a'.repeat(40);
  function preparar() {
    const catalogoBytes = Buffer.from(JSON.stringify(catalogs));
    const registroBytes = construirPlano({ key, manifestoBytes, catalogoBytes, codigoCommit,
      referenceScale: catalogs.A.publicCatalog.referenceScale, environment: 'teste' });
    return { registroBytes, registroHash: sha256(registroBytes), key, manifestoBytes, catalogoBytes, codigoCommit };
  }
  assert.equal(verificarPlanoParaExecucao(preparar()).codigoCommit, codigoCommit);
  const candidates = catalogs.A.publicCatalog.candidates;
  [candidates[1], candidates[2]] = [candidates[2], candidates[1]];
  assert.throws(() => verificarPlanoParaExecucao(preparar()), /construção canônica/);
});
