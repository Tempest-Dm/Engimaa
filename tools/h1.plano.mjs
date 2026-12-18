// Primeiro compromisso: apenas construção de bytes públicos em memória, sem gravação ou chave gerada.
import { createHash } from 'node:crypto';
import { PROTOCOLO } from './h1.sementes.mjs';
import { PCG32_VERSION } from '../core/pcg32.mjs';
import { verificarManifestoPrivado } from './h1.manifesto.verificacao.mjs';

const FIT = Array.from({ length: 51 }, (_, i) => i / 100);
const MARGEM = [0, 0.0025, 0.005, 0.01, 0.02];

export function compromissoChave(key) {
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new RangeError('Chave deve ter 32 bytes.');
  // Domínio separado; segurança contra adivinhação depende de chave com alta entropia.
  return createHash('sha256').update('h1-chave-compromisso-v1\0', 'utf8').update(key).digest('hex');
}

export function construirPlano({ key, manifestoBytes, catalogoBytes, codigoCommit, referenceScale, environment }) {
  if (!Buffer.isBuffer(manifestoBytes) || !manifestoBytes.length || !Buffer.isBuffer(catalogoBytes) || !catalogoBytes.length) {
    throw new RangeError('Manifesto e catálogo devem ser bytes não vazios.');
  }
  if (typeof codigoCommit !== 'string' || !/^[0-9a-f]{40}$/.test(codigoCommit) ||
      !Number.isFinite(referenceScale) || referenceScale <= 0 || typeof environment !== 'string' || !environment.trim()) {
    throw new RangeError('Commit, escala ou ambiente inválido.');
  }
  verificarManifestoPrivado(key, manifestoBytes);
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  const plan = { versao: 1, codigoCommit, protocolo: PROTOCOLO, gerador: PCG32_VERSION,
    compromissoChave: compromissoChave(key), manifestoHash: hash(manifestoBytes), catalogoHash: hash(catalogoBytes),
    referenceScale, environment, integrador: { metodo: 'RK4', passo: 0.01, verificacao: 0.005 },
    janela: { inicio: 200, fimExclusivo: 400, passoAmostra: 0.2, amostras: 1000 },
    grade: { fit: FIT, margem: MARGEM },
    reservas: { A: { desenvolvimento: 6500, calibracao: 13000, teste: 32500 }, B: { teste: 32500 } } };
  return Buffer.from(JSON.stringify(plan) + '\n', 'utf8');
}
