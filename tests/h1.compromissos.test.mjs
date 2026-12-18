import test from 'node:test';
import assert from 'node:assert/strict';
import { sha256, verificarVinculosHashLimitado, verificarPreCalibracao } from '../tools/h1.compromissos.mjs';

// Bytes e métricas fictícios: nenhuma chave ou observação experimental é gerada.
function exemplo() {
  const manifestoBytes = Buffer.from('manifesto fictício\n');
  const catalogoBytes = Buffer.from('catálogo fictício\n');
  const codigoCommit = 'a'.repeat(40);
  const registroBytes = Buffer.from(JSON.stringify({ versao: 1, codigoCommit,
    manifestoHash: sha256(manifestoBytes), catalogoHash: sha256(catalogoBytes) }));
  const pares = [];
  for (let i = 0; i <= 50; i++) for (const margin of [0, 0.0025, 0.005, 0.01, 0.02]) {
    pares.push({ fit: i / 100, margin, cobertura: 0, risco: null, aceitos: 0, erros: 0, total: 6500 });
  }
  Object.assign(pares[4], { cobertura: 0.4, risco: 0.02, aceitos: 2600, erros: 52 });
  return { registroBytes, registroHash: sha256(registroBytes), manifestoBytes, catalogoBytes, codigoCommit,
    congelamento: { commit: codigoCommit, criterio: 'fictício',
      sementes: { protocolo: 'fictício', algoritmo: 'fictício', hashManifesto: sha256(manifestoBytes) },
      pares, escolhido: { fit: 0, margin: 0.02 } } };
}

test('duas etapas validam vínculo entre compromissos sintéticos', () => {
  const x = exemplo();
  const comprovante = verificarVinculosHashLimitado(x);
  const final = verificarPreCalibracao({ comprovante, registroHashAnterior: x.registroHash, congelamento: x.congelamento });
  assert.match(final.congelamentoHash, /^[0-9a-f]{64}$/);
  assert.equal(final.registroHashAnterior, x.registroHash);
});

test('alterações, truncamento, hash e commit divergentes impedem transição', () => {
  const x = exemplo();
  for (const override of [
    { registroHash: '0'.repeat(64) }, { registroBytes: x.registroBytes.subarray(0, 5) },
    { manifestoBytes: Buffer.from('alterado') }, { catalogoBytes: Buffer.from('alterado') },
    { codigoCommit: 'b'.repeat(40) },
  ]) {
    let geracoes = 0;
    assert.throws(() => { verificarVinculosHashLimitado({ ...x, ...override }); geracoes++; });
    assert.equal(geracoes, 0);
  }
});

test('ausência de seleção ou divergência de manifesto impede calibração', () => {
  const x = exemplo();
  const comprovante = verificarVinculosHashLimitado(x);
  assert.throws(() => verificarPreCalibracao({ comprovante, registroHashAnterior: '0'.repeat(64), congelamento: x.congelamento }));
  const changed = structuredClone(x.congelamento);
  changed.sementes.hashManifesto = '1'.repeat(64);
  assert.throws(() => verificarPreCalibracao({ comprovante, registroHashAnterior: x.registroHash, congelamento: changed }), /Manifesto/);
  const none = structuredClone(x.congelamento);
  for (const p of none.pares) { p.cobertura = 0; p.risco = null; p.aceitos = 0; p.erros = 0; }
  none.escolhido = null;
  assert.throws(() => verificarPreCalibracao({ comprovante, registroHashAnterior: x.registroHash, congelamento: none }), /bloqueada/);
});

test('sem contagens exatas a calibração é bloqueada mesmo com formato legado', () => {
  const x = exemplo();
  const comprovante = verificarVinculosHashLimitado(x);
  const payload = structuredClone(x.congelamento);
  for (const p of payload.pares) { delete p.aceitos; delete p.erros; delete p.total; }
  assert.throws(() => verificarPreCalibracao({ comprovante, registroHashAnterior: x.registroHash, congelamento: payload }), /Contagens completas/);
});

test('limiares aceitos na pré-calibração satisfazem o contrato do identificador', async () => {
  const { identify } = await import('../core/h1.identificador.mjs');
  const x = exemplo();
  const proof = verificarVinculosHashLimitado(x);
  verificarPreCalibracao({ comprovante: proof, registroHashAnterior: x.registroHash, congelamento: x.congelamento });
  const candidates = [];
  for (const [mechanism, values] of Object.entries({ C0: [0], C1: [1,2,3,4], C2: [5,6,7,8], C3: [9,10,11,12] })) {
    for (const v of values) candidates.push({ mechanism, trajectory: Array(1000).fill(v) });
  }
  const { fit, margin } = x.congelamento.escolhido;
  assert.doesNotThrow(() => identify({ observations: Array(1000).fill(1),
    samplingTimes: Array.from({ length: 1000 }, (_, i) => 200 + 0.2 * i),
    publicCatalog: { referenceScale: 1, candidates }, calibration: { tauFit: fit, tauMargin: margin } }));
  x.congelamento.escolhido.margin = String(margin);
  assert.throws(() => verificarPreCalibracao({ comprovante: proof, registroHashAnterior: x.registroHash, congelamento: x.congelamento }), /numérico/);
});
