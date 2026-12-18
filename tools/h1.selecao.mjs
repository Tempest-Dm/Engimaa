// Busca heurística de 13.6.2; não acessa manifesto, dados reservados ou arquivos.
const MARGINS = [0, 0.0025, 0.005, 0.01, 0.02];
const CLASS_BY_CANDIDATE = ['C0', ...Array(4).fill('C1'), ...Array(4).fill('C2'), ...Array(4).fill('C3')];

function better(a, b, total) {
  if (!b) return true;
  // J = a/total - e/a; comparação racional exata, inclusive desempates.
  const t = BigInt(total), aa = BigInt(a.aceitos), ab = BigInt(b.aceitos);
  const lhs = (aa * aa - BigInt(a.erros) * t) * ab;
  const rhs = (ab * ab - BigInt(b.erros) * t) * aa;
  if (lhs !== rhs) return lhs > rhs;
  return a.margin !== b.margin ? a.margin > b.margin : a.fit < b.fit;
}

export function selecionarDesenvolvimento(strata) {
  if (!Array.isArray(strata) || strata.length !== 65) throw new RangeError('São exigidos 65 estratos.');
  const seen = new Set();
  const records = [];
  for (const s of strata) {
    if (!s || !Number.isInteger(s.candidato) || s.candidato < 0 || s.candidato > 12 ||
        !Number.isInteger(s.nivel) || s.nivel < 1 || s.nivel > 5 ||
        !Array.isArray(s.realizacoes) || s.realizacoes.length !== 100) throw new RangeError('Estrato inválido.');
    const key = `${s.candidato}:${s.nivel}`;
    if (seen.has(key)) throw new RangeError('Estrato duplicado.');
    seen.add(key);
    for (const r of s.realizacoes) {
      if (!r || !Number.isFinite(r.melhor) || r.melhor < 0 || !Number.isFinite(r.margem) || r.margem < 0 ||
          !CLASS_BY_CANDIDATE.includes(r.classe)) throw new RangeError('Resíduo ou classe inválidos.');
      records.push({ ...r, verdade: CLASS_BY_CANDIDATE[s.candidato] });
    }
  }
  const total = records.length;
  const pares = [];
  let escolhido = null;
  for (let f = 0; f <= 50; f++) for (const margin of MARGINS) {
    const fit = f / 100;
    let aceitos = 0, erros = 0;
    for (const r of records) if (r.melhor <= fit && r.margem > margin) {
      aceitos++;
      if (r.classe !== r.verdade) erros++;
    }
    const p = { fit, margin, aceitos, erros, total, cobertura: aceitos / total,
      risco: aceitos ? erros / aceitos : null };
    pares.push(p);
    if (aceitos && erros * 20 <= aceitos && better(p, escolhido, total)) escolhido = p;
  }
  return { pares, escolhido: escolhido ? { fit: escolhido.fit, margin: escolhido.margin } : null };
}
