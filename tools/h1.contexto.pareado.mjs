// Contexto PRIVADO, construído apenas após verificações locais. Não constitui sandbox,
// custódia persistente, atestado de código/tempo, nem autorização de H1-A.
import { verificarPlanoParaExecucao } from './h1.verificacao.execucao.mjs';
import { verificarCatalogosCanonicos } from './h1.vinculo.catalogo.mjs';
import { gerarParObservacoes } from './h1.observacoes.pareadas.mjs';
import { verificarPreCalibracao } from './h1.compromissos.mjs';
import { compararGeradorECatalogo } from '../core/h1.estabilidade.mjs';

function freezeDeep(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const v of Object.values(value)) freezeDeep(v);
    Object.freeze(value);
  }
  return value;
}

export function criarContextoPareado({ phase, partition, key, manifestoBytes, catalogoBytes,
  refinadoBytes, registroBytes, registroHash, codigoCommit, congelamento, congelamentoHash }) {
  if (!['A', 'B'].includes(phase) || !['desenvolvimento', 'calibracao', 'teste'].includes(partition) ||
      (phase === 'B' && partition !== 'teste')) throw new RangeError('Fase ou conjunto inválido.');
  if (partition !== 'desenvolvimento' && (!congelamento || typeof congelamentoHash !== 'string' ||
      !/^[0-9a-f]{64}$/.test(congelamentoHash))) throw new Error('Conjunto reservado exige congelamento verificado.');
  // Tomar cópias ANTES da verificação para evitar trocar buffers em posse do chamador.
  const manifest = Buffer.from(manifestoBytes), catalog = Buffer.from(catalogoBytes);
  const refined = Buffer.from(refinadoBytes), plan = Buffer.from(registroBytes), secret = Buffer.from(key);
  const comprovante = verificarPlanoParaExecucao({ key: secret, manifestoBytes: manifest, catalogoBytes: catalog,
    registroBytes: plan, registroHash, codigoCommit });
  let calibration = null;
  if (partition !== 'desenvolvimento') {
    // O hash esperado deve ser obtido de compromisso confiável anterior, fora deste módulo.
    const frozen = structuredClone(congelamento);
    const result = verificarPreCalibracao({ comprovante, registroHashAnterior: registroHash, congelamento: frozen });
    if (result.congelamentoHash !== congelamentoHash) throw new Error('Hash do congelamento divergente.');
    calibration = Object.freeze({ tauFit: frozen.escolhido.fit, tauMargin: frozen.escolhido.margin });
  }
  verificarCatalogosCanonicos(refined, 0.005);
  const canonical = freezeDeep(JSON.parse(catalog.toString('utf8'))[phase]);
  const refinado = freezeDeep(JSON.parse(refined.toString('utf8'))[phase]);
  const records = JSON.parse(manifest.toString('utf8')).executions.filter(x => x.phase === phase && x.partition === partition);
  const byPosition = new Map(records.map(x => [x.position, freezeDeep(x)]));
  if (!records.length || byPosition.size !== records.length) throw new Error('Posições de manifesto inválidas.');
  const generated = new Map(), consumed = new Set();
  function gerar(position) {
    const record = byPosition.get(position);
    if (!record || generated.has(position)) throw new RangeError('Posição ausente ou já gerada.');
    const pair = freezeDeep(gerarParObservacoes({ registro: record, canonical: canonical.publicCatalog,
      refined: refinado.publicCatalog }));
    generated.set(position, pair);
    return pair;
  }
  function consumir(position, payload) {
    if (!generated.has(position) || generated.get(position) !== payload || consumed.has(position)) {
      throw new Error('Payload ausente, substituído ou já consumido.');
    }
    consumed.add(position);
    return payload;
  }
  function diagnosticar(position, payload) {
    if (!calibration || !generated.has(position) || generated.get(position) !== payload || consumed.has(position)) {
      throw new Error('Diagnóstico exige payload reservado válido e não consumido.');
    }
    return compararGeradorECatalogo({ observations: payload.observations, refinedObservations: payload.refinedObservations,
      samplingTimes: canonical.samplingTimes, calibration, canonical: canonical.publicCatalog, refined: refinado.publicCatalog });
  }
  function verificarCompleto() {
    if (consumed.size !== records.length) throw new Error('Conjunto incompleto.');
    return true;
  }
  // O identificador deve receber apenas observação, tempos, catálogo público e calibração.
  return Object.freeze({ gerar, consumir, diagnosticar, verificarCompleto, samplingTimes: canonical.samplingTimes,
    publicCatalog: canonical.publicCatalog, calibration, total: records.length });
}
