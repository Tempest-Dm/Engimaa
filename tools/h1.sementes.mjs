// Derivação determinística de identidades PCG. Não cria chave nem manifestos.
// Unicidade global, alocação balanceada e proteção dos manifestos ainda são tarefas separadas.
import { createHmac } from 'node:crypto';

export const PROTOCOLO = 'h1-sementes-hmac-sha256-v1';
const PARTICOES = new Set(['desenvolvimento', 'calibracao', 'teste']);

function digest(key, domain, phase, partition, position, attempt) {
  // JSON de uma tupla fixa: UTF-8, sem ambiguidade de delimitadores entre campos.
  const message = JSON.stringify([PROTOCOLO, domain, phase, partition, position, attempt]);
  return createHmac('sha256', key).update(message, 'utf8').digest();
}

export function derivarIdentidade(key, { phase, partition, position, attempt = 0 }) {
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new RangeError('Chave deve ter 32 bytes.');
  if (!['A', 'B'].includes(phase) || !PARTICOES.has(partition) ||
      !Number.isSafeInteger(position) || position < 0 ||
      !Number.isSafeInteger(attempt) || attempt < 0) throw new RangeError('Identidade de execução inválida.');
  // Primeiros oito bytes em ordem big-endian; fluxo usa os 63 bits menos significativos.
  const seed = digest(key, 'pcg-seed', phase, partition, position, attempt).readBigUInt64BE(0);
  const stream = digest(key, 'pcg-stream', phase, partition, position, attempt).readBigUInt64BE(0) & ((1n << 63n) - 1n);
  return { seed, stream };
}
