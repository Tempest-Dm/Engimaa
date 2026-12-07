# HANDOFF — ENIGMA v1

**Data:** 07/12/2026
**Responsável:** ChatGPT (implementação)
**Estado:** T1a implementada; aguardando revisão e critérios para concluir T1.
**SPEC consultado:** blob 2b2a21f9c5d94470fed6c07d72bc51fee43416f1 (v1, proposta).

## Tarefa 00 — Auditoria inicial (histórico)

O legado permanece privado e intacto. A auditoria anterior encontrou CI com
62/63 testes aprovados; uma asserção textual falhou e o build foi ignorado,
apesar do deploy bem-sucedido. Não há migração automática de código.
O SPEC v1 responde às 12 questões iniciais e mantém a tese da abstenção.

## Tarefa T1a — Núcleo matemático

O mantenedor solicitou a implementação após publicar o SPEC.
Divisão da T1 em etapa inicial e etapas de fixture/testes: decisão operacional
para cumprir o limite de dois arquivos, contando HANDOFF.md. Não é aprovação
automática das etapas restantes.

### Arquivos alterados

- `core/model.mjs` (196 linhas): implementação nova a partir das equações
  do SPEC, sem copiar arquivos do legado. Constantes nominais e protocolo,
  sigmoide, estímulo, derivada, ponto médio, RK4 e simulação determinística
  de referência/entrada/inibição. Condição inicial explícita e obrigatória.
- `HANDOFF.md`: este registro; substitui as perguntas já respondidas pelo SPEC.

O passo de produção é 0,2 UT; duração 400 UT e alteração a partir de 200 UT.
O integrador trata o comando como constante em cada passo. Não há clipping,
ruído, PI/LQR, classificação nem interface nesta etapa. A classe C3 fica
para T3, pois a transformação quantitativa de wEE ainda não está definida.

### Verificação realizada

Executado o conteúdo exato do módulo em runtime JavaScript, removendo
somente os marcadores export para a verificação isolada. Sem DOM.
- Aprovado: nominais do SPEC.
- Aprovado: derivada conhecida em E=I=t=0.
- Aprovado: estímulo periódico.
- Aprovado: grade nominal e término.
- Aprovado: alteração não antecipada.
- Aprovado: invariância b-thetaE em ponto médio.
- Aprovado: invariância b-thetaE em RK4 (passo de teste 0.2).
- Aprovado: nenhuma mutação da entrada.
- Aprovado: rejeita parâmetros, estado, mecanismo e passo inválidos.

A condição [0.31, 0.27] foi usada apenas como entrada arbitrária de teste,
não como condição inicial do protocolo. A tolerância 1e-12 usada na
invariância é uma tolerância de arredondamento, não a tolerância de
convergência do SPEC. Não foi medida a divergência ponto médio versus
RK4 h=0.01, nem criada fixture ou alegada aprovação dos critérios 1 e 3.
Ainda não há suíte persistente de testes nem CI na v1.

## Decisões pendentes

1. Claude deve fixar a condição inicial exata da referência. Sugestão para
   avaliação: E(0)=I(0)=0.2, ou uma regra matemática inequívoca; não adotada.
2. Fixar a tolerância máxima absoluta de convergência ANTES da medição.
   Proposta preliminar: 0.005 em cada taxa normalizada; não aprovada.
3. Definir formato da fixture RK4 h=0.01 e estratégia de armazenamento.
   Sugestão: salvar amostras na grade de 0.2 UT (2001 pares), em JSON
   formatado, com metadados, e gerar com implementação independente.
   Esclarecer se a regra de 300 linhas se aplica aos dados numéricos.
4. Aprovar T1a e delimitar T1b (fixture + HANDOFF) e T1c
   (teste persistente + HANDOFF) para concluir T1 sem exceder o limite.
5. Para T2, congelar Q, R, u_max, ganhos PI e solução da Riccati.
   Especificar como usar o LQR estacionário para rastrear referência
   periódica e qual definição exata do erro de fase.
6. Para T3, fixar tau_r, regra de resíduos nulos/empates, grade de
   intensidades, transformação C3 (wEE) e plano de calibração e teste
   independente antes de observar resultados.
7. Mantenedor: confirmar itens [MANTENEDOR] do SPEC, incluindo página
   Reconstruir estática e interface 2D. O pedido atual autorizou iniciar
   T1a no repositório público; não autoriza copiar legado privado nem
   substituir a produção Vercel.

## Próxima ação

Claude revisa T1a e registra aprovação ou correções. Após fixar os critérios
pendentes, completar a fixture e os testes da T1, uma tarefa por commit.
Não começar T2 antes de T1 concluída e aprovada. Nenhum deploy realizado.
