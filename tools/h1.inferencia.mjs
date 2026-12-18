// Aproximações numéricas dos limites unilaterais exatos de Clopper–Pearson.
// A validação numérica independente e as salvaguardas de execução permanecem necessárias.
const ALPHA = 0.05 / 130;

function validar(k, n, alpha) {
  if (!Number.isInteger(n) || n < 1 || n > 500 || !Number.isInteger(k) || k < 0 || k > n ||
      !Number.isFinite(alpha) || alpha <= 0 || alpha >= 0.5) throw new RangeError('Contagem ou nível inválido.');
}

function probabilidadeFaixa(n, p, first, last) {
  if (p === 0) return first === 0 ? 1 : 0;
  if (p === 1) return last === n ? 1 : 0;
  // Recorrência logarítmica evita underflow para n<=500. Soma via log-sum-exp.
  let logP = n * Math.log1p(-p);
  let largest = -Infinity;
  let scaled = 0;
  const logOdds = Math.log(p) - Math.log1p(-p);
  for (let i = 0; i <= last; i++) {
    if (i >= first) {
      if (logP > largest) {
        scaled = scaled * Math.exp(largest - logP) + 1;
        largest = logP;
      } else scaled += Math.exp(logP - largest);
    }
    if (i < last) logP += Math.log(n - i) - Math.log(i + 1) + logOdds;
  }
  return Math.min(1, Math.exp(largest) * scaled);
}

export function limiteInferior(k, n, alpha = ALPHA) {
  validar(k, n, alpha);
  if (k === 0) return 0;
  let lo = 0, hi = 1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (probabilidadeFaixa(n, mid, k, n) < alpha) lo = mid; else hi = mid;
  }
  return lo; // Aproximação: o erro da cauda pode impedir conservação rigorosa.
}

export function limiteSuperior(k, n, alpha = ALPHA) {
  validar(k, n, alpha);
  if (k === n) return 1;
  let lo = 0, hi = 1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (probabilidadeFaixa(n, mid, 0, k) > alpha) lo = mid; else hi = mid;
  }
  return hi;
}

export function avaliarEstratos(strata, n) {
  if (![200, 500].includes(n) || !Array.isArray(strata) || strata.length !== 65) {
    throw new RangeError('Exigem-se 65 estratos e n=200 ou n=500.');
  }
  const seen = new Set();
  let lower = 0, upper = 0, accepted = 0, errors = 0;
  const detalhes = [];
  for (const s of strata) {
    if (!s || !Number.isInteger(s.candidato) || s.candidato < 0 || s.candidato > 12 ||
        !Number.isInteger(s.nivel) || s.nivel < 1 || s.nivel > 5 ||
        !Number.isInteger(s.aceitos) || !Number.isInteger(s.erros) ||
        s.aceitos < 0 || s.aceitos > n || s.erros < 0 || s.erros > s.aceitos) {
      throw new RangeError('Contagens de estrato inválidas.');
    }
    const key = `${s.candidato}:${s.nivel}`;
    if (seen.has(key)) throw new RangeError('Estrato duplicado.');
    seen.add(key);
    const l = limiteInferior(s.aceitos, n), u = limiteSuperior(s.erros, n);
    lower += l / 65; upper += u / 65;
    accepted += s.aceitos; errors += s.erros;
    const detalhe = { candidato: s.candidato, nivel: s.nivel, aceitos: s.aceitos, erros: s.erros,
      n, limiteAceitacao: l, limiteErroConjunto: u };
    for (const field of ['ambiguos', 'semModelo', 'discordantes']) {
      if (Object.hasOwn(s, field)) {
        if (!Number.isInteger(s[field]) || s[field] < 0 || s[field] > n) throw new RangeError('Contagem de diagnóstico inválida.');
        detalhe[field] = s[field];
      }
    }
    detalhes.push(detalhe);
  }
  const limiteRisco = lower > 0 ? upper / lower : null;
  return { detalhes, cobertura: accepted / (65 * n), risco: accepted ? errors / accepted : null,
    limiteCobertura: lower, limiteErroConjunto: upper, limiteRisco,
    status: lower > 0 && limiteRisco <= 0.05 ? 'META_DEMONSTRADA' : 'META_NAO_DEMONSTRADA' };
}
