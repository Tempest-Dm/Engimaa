# AUDIT — Trilha de auditoria do ENIGMA

Esta pasta registra as revisões técnicas independentes do projeto. Ela não substitui o `SPEC.md`
(que define o que deve ser feito) nem o `HANDOFF.md` (que registra o que foi feito). Registra o
que foi **verificado**, com que evidência e com que veredito.

## Convenção de nomes

`AUDIT-NN.md`, numerado em sequência, nunca renumerado. Um relatório é imutável depois de
publicado: correções entram como `AUDIT-NN-addendum.md` ou como novo relatório que o referencia.

## Estrutura de cada relatório

1. Identificação: commit, versão do SPEC, arquivos examinados.
2. Método e capacidades reais (o que foi executado, o que não foi).
3. Achados: `A-NN`, severidade P0–P3, arquivo, local, evidência, consequência, correção, teste.
4. O que está sólido e deve ser preservado.
5. Matriz de rastreabilidade requisito → implementação → teste → evidência → estado.
6. Recomendação e decisões que cabem ao mantenedor.

## Severidade

- **P0** — invalida resultados fundamentais ou produz conclusões falsas.
- **P1** — compromete validade de componente, reprodutibilidade ou interpretação.
- **P2** — localizado; teste, manutenção ou metodologia.
- **P3** — editorial, visual ou organizacional.

## Regras

- Auditoria não aprova decisões reservadas ao mantenedor.
- Achado sem evidência não é publicado como achado; entra como pergunta aberta.
- Resultado não executado não é afirmado como executado.
- Nenhum arquivo de código, fixture ou tolerância é alterado por um relatório de auditoria.
