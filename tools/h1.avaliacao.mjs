// Avaliador separado do identificador; não seleciona limiares nem gera observações.
import { avaliarEstratos } from './h1.inferencia.mjs';
const CLASS_BY_CANDIDATE = ['C0', ...Array(4).fill('C1'), ...Array(4).fill('C2'), ...Array(4).fill('C3')];

export function avaliarPredicoes(strata, n) {
  if (![200, 500].includes(n) || !Array.isArray(strata) || strata.length !== 65) throw new RangeError('Estratos inválidos.');
  const seen = new Set(), counts = [];
  for (const s of strata) {
    if (!s || !Number.isInteger(s.candidato) || s.candidato < 0 || s.candidato > 12 ||
        !Number.isInteger(s.nivel) || s.nivel < 1 || s.nivel > 5 ||
        !Array.isArray(s.predicoes) || s.predicoes.length !== n) throw new RangeError('Estrato inválido.');
    const key = `${s.candidato}:${s.nivel}`;
    if (seen.has(key)) throw new RangeError('Estrato duplicado.');
    seen.add(key);
    let aceitos = 0, erros = 0, ambiguos = 0, semModelo = 0, discordantes = 0;
    for (const p of s.predicoes) {
      if (!p || typeof p.discordant !== 'boolean') throw new RangeError('Diagnóstico numérico ausente.');
      if (p.status === 'IDENTIFIED' && CLASS_BY_CANDIDATE.includes(p.mechanism)) {
        aceitos++;
        if (p.mechanism !== CLASS_BY_CANDIDATE[s.candidato]) erros++;
      } else if (p.status === 'AMBIGUOUS' && p.mechanism === null) ambiguos++;
      else if (p.status === 'NO_COMPATIBLE_MODEL' && p.mechanism === null) semModelo++;
      else throw new RangeError('Predição inválida.');
      if (p.discordant) discordantes++;
    }
    counts.push({ candidato: s.candidato, nivel: s.nivel, aceitos, erros, ambiguos, semModelo, discordantes });
  }
  const inferencia = avaliarEstratos(counts, n);
  return { ...inferencia, totalDiscordantes: counts.reduce((sum, s) => sum + s.discordantes, 0),
    diagnosticoCatalogo: counts.every(s => s.discordantes === 0) ? 'SEM_DISCORDANCIA_OBSERVADA' : 'NAO_DEMONSTRADA' };
}
