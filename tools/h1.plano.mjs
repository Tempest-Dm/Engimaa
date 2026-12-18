// Primeiro compromisso: apenas construção de bytes públicos em memória, sem gravação ou chave gerada.
import { createHash } from 'node:crypto';
import { PROTOCOLO } from './h1.sementes.mjs';
import { PCG32_VERSION } from '../core/pcg32.mjs';
import { verificarManifestoPrivado } from './h1.manifesto.verificacao.mjs';
import { identify } from '../core/h1.identificador.mjs';

const FIT = Array.from({ length: 51 }, (_, i) => i / 100);
const MARGEM = [0, 0.0025, 0.005, 0.01, 0.02];
const CLASSES_CANONICAS = ['C0', ...Array(4).fill('C1'), ...Array(4).fill('C2'), ...Array(4).fill('C3')];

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
  let catalogs;
  try { catalogs = JSON.parse(catalogoBytes.toString('utf8')); } catch { throw new RangeError('Catálogos A/B inválidos.'); }
  if (!catalogs || Object.keys(catalogs).sort().join('|') !== 'A|B') throw new RangeError('Informe catálogos A e B.');
  for (const phase of ['A', 'B']) {
    const c = catalogs[phase];
    if (!c || c.publicCatalog?.referenceScale !== referenceScale || c.publicCatalog.candidates?.[0]?.mechanism !== 'C0') {
      throw new RangeError('Escala ou candidato de referência inválido.');
    }
    // Os avaliadores vinculam índice à classe canônica; o identificador segue independente da ordem.
    if (c.publicCatalog.candidates.length !== CLASSES_CANONICAS.length ||
        CLASSES_CANONICAS.some((classe, i) => c.publicCatalog.candidates[i]?.mechanism !== classe)) {
      throw new RangeError('Ordem de classes do catálogo difere do avaliador.');
    }
    // Ainda não prova a identidade das intensidades dentro de cada classe.
    identify({ observations: c.publicCatalog.candidates[0].trajectory, samplingTimes: c.samplingTimes,
      publicCatalog: c.publicCatalog, calibration: { tauFit: 0, tauMargin: 0 } });
  }
  const a = catalogs.A.publicCatalog.candidates[0].trajectory;
  const computedScale = Math.sqrt(a.reduce((sum, x) => sum + x * x, 0) / a.length);
  if (computedScale !== referenceScale || catalogs.A.publicCatalog.candidates.some((c, i) =>
      c.mechanism !== catalogs.B.publicCatalog.candidates[i].mechanism)) throw new RangeError('Catálogos ou escala A inconsistentes.');
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  const plan = { versao: 1, codigoCommit, protocolo: PROTOCOLO, gerador: PCG32_VERSION,
    compromissoChave: compromissoChave(key), manifestoHash: hash(manifestoBytes), catalogoHash: hash(catalogoBytes),
    referenceScale, environment, integrador: { metodo: 'RK4', passo: 0.01, verificacao: 0.005 },
    janela: { inicio: 200, fimExclusivo: 400, passoAmostra: 0.2, amostras: 1000 },
    grade: { fit: FIT, margem: MARGEM },
    reservas: { A: { desenvolvimento: 6500, calibracao: 13000, teste: 32500 }, B: { teste: 32500 } } };
  return Buffer.from(JSON.stringify(plan) + '\n', 'utf8');
}

// Verifica todos os campos fixos reconstruindo o plano com os bytes e chave recebidos.
// A origem confiável e anterior do hash precisa ser assegurada externamente.
export function verificarPlano({ registroBytes, registroHash, key, manifestoBytes, catalogoBytes, codigoCommit }) {
  if (!Buffer.isBuffer(registroBytes) || typeof registroHash !== 'string' || !/^[0-9a-f]{64}$/.test(registroHash) ||
      createHash('sha256').update(registroBytes).digest('hex') !== registroHash) throw new Error('Hash do plano divergente.');
  let parsed;
  try { parsed = JSON.parse(registroBytes.toString('utf8')); } catch { throw new Error('Plano inválido.'); }
  const expected = construirPlano({ key, manifestoBytes, catalogoBytes, codigoCommit,
    referenceScale: parsed.referenceScale, environment: parsed.environment });
  if (!registroBytes.equals(expected)) throw new Error('Plano divergente dos parâmetros congelados.');
  return { registroHash, manifestoHash: parsed.manifestoHash, codigoCommit };
}
