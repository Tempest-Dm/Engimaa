// Contexto PRIVADO, construído apenas após verificações locais. Não constitui sandbox,
// custódia persistente, atestado de código/tempo, nem autorização de H1-A.
import { verificarPlanoParaExecucao } from './h1.verificacao.execucao.mjs';
import { verificarCatalogosCanonicos } from './h1.vinculo.catalogo.mjs';
import { gerarParObservacoes } from './h1.observacoes.pareadas.mjs';

function freezeDeep(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const v of Object.values(value)) freezeDeep(v);
    Object.freeze(value);
  }
  return value;
}

export function criarContextoPareado({ phase, partition, key, manifestoBytes, catalogoBytes,
  refinadoBytes, registroBytes, registroHash, codigoCommit }) {
  if (!['A', 'B'].includes(phase) || !['desenvolvimento', 'calibracao', 'teste'].includes(partition) ||
      (phase === 'B' && partition !== 'teste')) throw new RangeError('Fase ou conjunto inválido.');
  // Tomar cópias ANTES da verificação para evitar trocar buffers em posse do chamador.
  const manifest = Buffer.from(manifestoBytes), catalog = Buffer.from(catalogoBytes);
  const refined = Buffer.from(refinadoBytes), plan = Buffer.from(registroBytes), secret = Buffer.from(key);
  verificarPlanoParaExecucao({ key: secret, manifestoBytes: manifest, catalogoBytes: catalog,
    registroBytes: plan, registroHash, codigoCommit });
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
  function verificarCompleto() {
    if (consumed.size !== records.length) throw new Error('Conjunto incompleto.');
    return true;
  }
  // O identificador deve receber apenas observação, tempos, catálogo público e calibração.
  return Object.freeze({ gerar, consumir, verificarCompleto, samplingTimes: canonical.samplingTimes,
    publicCatalog: canonical.publicCatalog, total: records.length });
}
