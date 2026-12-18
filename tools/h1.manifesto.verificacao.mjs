// Serialização e validação determinísticas do manifesto PRIVADO.
// Nunca grava, publica, gera chave ou produz observações; buffers contêm dados sensíveis.
import { timingSafeEqual } from 'node:crypto';
import { criarManifestoPrivado } from './h1.manifesto.mjs';

export function serializarManifestoPrivado(key) {
  // JSON compacto com ordem de campos da implementação versionada, UTF-8 e LF final.
  return Buffer.from(JSON.stringify(criarManifestoPrivado(key)) + '\n', 'utf8');
}

export function verificarManifestoPrivado(key, bytes) {
  if (!Buffer.isBuffer(bytes)) throw new TypeError('O manifesto deve ser fornecido em bytes.');
  const esperado = serializarManifestoPrivado(key);
  // Comparação de bytes também rejeita truncamento, reordenação e campos extras.
  if (bytes.length !== esperado.length || !timingSafeEqual(bytes, esperado)) {
    throw new Error('Manifesto privado inválido ou divergente da chave e do protocolo.');
  }
  return true;
}
