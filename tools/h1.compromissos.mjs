// Verificações locais de compromissos, sem acesso à rede, custódia ou execução de H1.
// A igualdade de hashes não prova anterioridade, publicação remota, correção ou sigilo.
import { createHash } from 'node:crypto';
import { serializarCongelamento } from './h1.congelamento.mjs';

export function sha256(bytes) {
  if (!Buffer.isBuffer(bytes)) throw new TypeError('Esperados bytes exatos em Buffer.');
  return createHash('sha256').update(bytes).digest('hex');
}

function hashEqual(bytes, expected, label) {
  if (!/^[0-9a-f]{64}$/.test(expected) || sha256(bytes) !== expected) {
    throw new Error(`Compromisso divergente: ${label}.`);
  }
}

// Somente vínculos de hash, NÃO valida plano; NÃO usar como autorização de execução.
// O chamador deve obter o hash esperado de registro confiável anterior à execução.
export function verificarVinculosHashLimitado({ registroBytes, registroHash, manifestoBytes, catalogoBytes, codigoCommit }) {
  hashEqual(registroBytes, registroHash, 'registro inicial');
  let record;
  try { record = JSON.parse(registroBytes.toString('utf8')); } catch { throw new Error('Registro inicial inválido.'); }
  if (record.versao !== 1 || !/^[0-9a-f]{40}$/.test(record.codigoCommit) || record.codigoCommit !== codigoCommit) {
    throw new Error('Versão ou commit divergente.');
  }
  hashEqual(manifestoBytes, record.manifestoHash, 'manifesto');
  hashEqual(catalogoBytes, record.catalogoHash, 'catálogo');
  return Object.freeze({ registroHash, codigoCommit, manifestoHash: record.manifestoHash });
}

// O segundo registro é distinto; não grava nem sobrescreve o compromisso inicial.
export function verificarPreCalibracao({ comprovante, registroHashAnterior, congelamento }) {
  if (!comprovante || comprovante.registroHash !== registroHashAnterior ||
      !/^[0-9a-f]{64}$/.test(registroHashAnterior)) throw new Error('Compromisso inicial não corresponde.');
  if (congelamento?.commit !== comprovante.codigoCommit) throw new Error('Commit da seleção divergente.');
  const texto = serializarCongelamento(congelamento);
  const result = JSON.parse(texto);
  if (result.sementes.hashManifesto !== comprovante.manifestoHash) throw new Error('Manifesto da seleção divergente.');
  if (result.status !== 'PAR_ESCOLHIDO') throw new Error('Nenhum par elegível; calibração bloqueada.');
  if (!result.pares.every(p => Number.isSafeInteger(p.aceitos) && Number.isSafeInteger(p.erros) && p.total === 6500)) {
    throw new Error('Contagens completas do desenvolvimento são obrigatórias antes da calibração.');
  }
  return Object.freeze({ registroHashAnterior, congelamentoHash: sha256(Buffer.from(texto, 'utf8')) });
}
