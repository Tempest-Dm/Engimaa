// Verificação combinada local. Não autentica hash, commit, ambiente, acesso ou anterioridade.
import { verificarPlano } from './h1.plano.mjs';
import { verificarCatalogosCanonicos } from './h1.vinculo.catalogo.mjs';

export function verificarPlanoParaExecucao(input) {
  const resultado = verificarPlano(input);
  verificarCatalogosCanonicos(input.catalogoBytes);
  return resultado;
}
