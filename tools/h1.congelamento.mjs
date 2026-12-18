// Estrutura do artefato de 13.6.5; não executa a busca nem escreve arquivos.
// Validação estrutural não prova disjunção de sementes, integridade ou aprovação do protocolo.
const MARGENS = [0, 0.0025, 0.005, 0.01, 0.02];
const FITS = Array.from({ length: 51 }, (_, i) => i / 100);
const PAIRS = new Set(FITS.flatMap(fit => MARGENS.map(margin => `${fit}|${margin}`)));

export function serializarCongelamento(artifact) {
  if (!artifact || typeof artifact !== 'object' || Array.isArray(artifact)) throw new TypeError('Artefato inválido.');
  const { pares, escolhido, sementes, criterio, commit } = artifact;
  if (typeof commit !== 'string' || !/^[0-9a-f]{40}$/.test(commit)) throw new RangeError('Commit deve ser um hash completo.');
  if (typeof criterio !== 'string' || !criterio.trim()) throw new RangeError('Registre critério e desempate.');
  // A estrutura pública não aceita sementes nem associação a rótulos: ambos ficam no manifesto privado.
  if (!sementes || typeof sementes !== 'object' || Array.isArray(sementes) ||
      Object.keys(sementes).sort().join('|') !== 'algoritmo|hashManifesto|protocolo' ||
      typeof sementes.protocolo !== 'string' || !sementes.protocolo.trim() ||
      typeof sementes.algoritmo !== 'string' || !sementes.algoritmo.trim() ||
      typeof sementes.hashManifesto !== 'string' || !/^[0-9a-f]{64}$/.test(sementes.hashManifesto)) {
    throw new RangeError('Informe apenas protocolo, algoritmo e hash SHA-256 do manifesto privado.');
  }
  if (!Array.isArray(pares) || pares.length !== 255) throw new RangeError('São necessários 255 pares.');
  const seen = new Set();
  const withCounts = pares.every(p => p && Number.isSafeInteger(p.aceitos) && Number.isSafeInteger(p.erros) && Number.isSafeInteger(p.total));
  if (!withCounts && pares.some(p => p && ('aceitos' in p || 'erros' in p || 'total' in p))) {
    throw new RangeError('Contagens devem estar presentes em todos os pares ou em nenhum.');
  }
  for (const p of pares) {
    if (!p || typeof p !== 'object' || !Number.isFinite(p.fit) || !Number.isFinite(p.margin)) {
      throw new RangeError('Métrica ou limiar numérico inválido.');
    }
    const key = `${p.fit}|${p.margin}`;
    if (!PAIRS.has(key) || seen.has(key)) throw new RangeError('Grade incompleta ou par duplicado.');
    seen.add(key);
    if (!Number.isFinite(p.cobertura) || p.cobertura < 0 || p.cobertura > 1 ||
        (p.cobertura === 0 ? p.risco !== null : !Number.isFinite(p.risco) || p.risco < 0 || p.risco > 1)) {
      throw new RangeError('Cobertura ou risco inválidos.');
    }
    if (withCounts && (p.total !== 6500 || p.aceitos < 0 || p.aceitos > p.total || p.erros < 0 || p.erros > p.aceitos ||
        p.cobertura !== p.aceitos / p.total || p.risco !== (p.aceitos ? p.erros / p.aceitos : null))) {
      throw new RangeError('Contagens de desenvolvimento inconsistentes.');
    }
  }
  const eligible = pares.filter(p => withCounts ? p.aceitos > 0 && p.erros * 20 <= p.aceitos : p.cobertura > 0 && p.risco <= 0.05);
  if (eligible.length === 0) {
    if (escolhido !== null) throw new RangeError('Sem par elegível, escolhido deve ser null.');
  } else {
    if (!escolhido || !Number.isFinite(escolhido.fit) || !Number.isFinite(escolhido.margin) ||
        !seen.has(`${escolhido.fit}|${escolhido.margin}`)) throw new RangeError('Par escolhido ausente ou não numérico.');
    const selected = pares.find(p => p.fit === escolhido.fit && p.margin === escolhido.margin);
    if (selected.cobertura === 0 || selected.risco > 0.05) throw new RangeError('Par escolhido não é elegível.');
    for (const p of eligible) {
      let comparison;
      if (withCounts) {
        const a = BigInt(p.aceitos), b = BigInt(selected.aceitos), n = BigInt(p.total);
        const lhs = (a * a - BigInt(p.erros) * n) * b;
        const rhs = (b * b - BigInt(selected.erros) * n) * a;
        comparison = lhs > rhs ? 1 : lhs < rhs ? -1 : 0;
      } else {
        comparison = Math.sign((p.cobertura - p.risco) - (selected.cobertura - selected.risco));
      }
      if (comparison > 0 || (comparison === 0 &&
          (p.margin > selected.margin || (p.margin === selected.margin && p.fit < selected.fit)))) {
        throw new RangeError('Par escolhido não segue o critério e desempate do SPEC.');
      }
    }
  }
  // Sem seleção, etapas posteriores não estão autorizadas por este registro.
  return JSON.stringify({ versao: 1, commit, criterio, sementes,
    pares: pares.map(({ fit, margin, cobertura, risco, aceitos, erros, total }) =>
      withCounts ? { fit, margin, cobertura, risco, aceitos, erros, total } : { fit, margin, cobertura, risco }),
    escolhido: escolhido === null ? null : { fit: escolhido.fit, margin: escolhido.margin },
    status: eligible.length ? 'PAR_ESCOLHIDO' : 'SEM_PAR_ELEGIVEL' }, null, 2) + '\n';
}
