import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../core/h1.catalogo.mjs';
import { serializarManifestoPrivado } from '../tools/h1.manifesto.verificacao.mjs';
import { construirPlano } from '../tools/h1.plano.mjs';
import { serializarCongelamento } from '../tools/h1.congelamento.mjs';
import { sha256 } from '../tools/h1.compromissos.mjs';
import { criarRotaReservada } from '../tools/h1.rota.reservada.mjs';

test('rota fictícia mantém âncoras, previsão interna e completude vinculadas', () => {
  const key = Buffer.alloc(32, 0x42);
  const manifestoBytes = serializarManifestoPrivado(key);
  const a = { A: createCatalog({ phase: 'A' }), B: createCatalog({ phase: 'B' }) };
  const b = { A: createCatalog({ phase: 'A', h: 0.005 }), B: createCatalog({ phase: 'B', h: 0.005 }) };
  const catalogoBytes = Buffer.from(JSON.stringify(a)), refinadoBytes = Buffer.from(JSON.stringify(b));
  const codigoCommit = 'a'.repeat(40);
  const registroBytes = construirPlano({ key, manifestoBytes, catalogoBytes, codigoCommit,
    referenceScale: a.A.publicCatalog.referenceScale, environment: 'teste fictício' });
  const pares = [];
  for (let i = 0; i <= 50; i++) for (const margin of [0, 0.0025, 0.005, 0.01, 0.02]) {
    pares.push({ fit: i / 100, margin, cobertura: 0, risco: null, aceitos: 0, erros: 0, total: 6500 });
  }
  Object.assign(pares[4], { cobertura: 0.4, risco: 0.02, aceitos: 2600, erros: 52 });
  const congelamento = { commit: codigoCommit, criterio: 'fictício',
    sementes: { protocolo: 'fictício', algoritmo: 'fictício', hashManifesto: sha256(manifestoBytes) },
    pares, escolhido: { fit: 0, margin: 0.02 } };
  const ancora = { plano: sha256(registroBytes), selecao: sha256(Buffer.from(serializarCongelamento(congelamento))) };
  const parametros = { phase: 'A', partition: 'calibracao', key, manifestoBytes, catalogoBytes, refinadoBytes,
    registroBytes, codigoCommit, congelamento };
  const altered = structuredClone(congelamento); altered.criterio = 'alterado';
  assert.throws(() => criarRotaReservada({ ancora, parametros: { ...parametros, congelamento: altered } }), /Hash/);
  const route = criarRotaReservada({ ancora, parametros });
  // Demonstra a limitação: se o próprio chamador troca artefato e âncora, a checagem local aceita.
  const novaAncora = { ...ancora, selecao: sha256(Buffer.from(serializarCongelamento(altered))) };
  assert.doesNotThrow(() => criarRotaReservada({ ancora: novaAncora, parametros: { ...parametros, congelamento: altered } }));
  assert.deepEqual(Object.keys(route).sort(), ['executar', 'finalizar']);
  assert.throws(() => route.executar(0, { status: 'IDENTIFIED', mechanism: 'C0' }), /somente a posição/);
  assert.equal(route.executar(0), undefined);
  assert.throws(() => route.executar(0), /já gerada/);
  assert.throws(() => route.finalizar(), /incompleto/);
});

test('não aceita hash no mesmo objeto dos parâmetros nem desenvolvimento na rota reservada', () => {
  assert.throws(() => criarRotaReservada({ ancora: { plano: 'a'.repeat(64), selecao: 'b'.repeat(64) },
    parametros: { partition: 'calibracao', registroHash: 'a'.repeat(64) } }), /âncoras/);
  assert.throws(() => criarRotaReservada({ ancora: { plano: 'a'.repeat(64), selecao: 'b'.repeat(64) },
    parametros: { partition: 'desenvolvimento' } }), /âncoras/);
});
