// Compara seleções sobre dados pareados de desenvolvimento, sem modificar o par canônico.
import { selecionarDesenvolvimento } from './h1.selecao.mjs';

export function compararSelecoes(canonical, refined) {
  // Exigir ordem e correspondência dos estratos; a identidade das realizações pareadas
  // deve ser assegurada pelo chamador a partir do manifesto privado.
  if (!Array.isArray(canonical) || !Array.isArray(refined) || canonical.length !== refined.length ||
      canonical.some((s, i) => s?.candidato !== refined[i]?.candidato || s?.nivel !== refined[i]?.nivel)) {
    throw new RangeError('Estratos não estão pareados na mesma ordem.');
  }
  const a = selecionarDesenvolvimento(canonical);
  const b = selecionarDesenvolvimento(refined);
  let diferencasElegibilidade = 0;
  for (let i = 0; i < a.pares.length; i++) {
    const p = a.pares[i], q = b.pares[i];
    const eligible = x => x.aceitos > 0 && 20 * x.erros <= x.aceitos;
    if (eligible(p) !== eligible(q)) diferencasElegibilidade++;
  }
  return { escolhidoCanonico: a.escolhido, escolhidoRefinadoDiagnostico: b.escolhido,
    escolhaDivergente: JSON.stringify(a.escolhido) !== JSON.stringify(b.escolhido), diferencasElegibilidade };
}
