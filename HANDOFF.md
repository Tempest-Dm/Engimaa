# HANDOFF — ENIGMA v1.1

**Data:** 11/12/2026
**Responsável:** ChatGPT (implementação)
**Estado:** T1a aprovada pelo revisor; ajuste editorial aplicado. T1b autorizada.
**SPEC consultado:** blob f73e20a4cf3055805bf5c76292d1377c3f3ca769, v1.1.

## T1a — Correções obrigatórias da seção 10

Solicitação do mantenedor: executar somente (a), (b) e (c) da seção 10.
A expressão "não corrija o código da T1a ainda" foi interpretada em conjunto
com a ordem específica de fazer essas três correções: nenhuma outra tarefa
ou alteração de escopo foi iniciada.

Arquivos deste commit (2/2):
- `core/model.mjs` (217 linhas): C2 usa NOMINAL.wEI (10), não p.wEI;
  comentário da condição inicial atualizado conforme seção 4; função
  pura `warmUp(initial = [0, 0])` integra 3000 UT com parâmetros nominais,
  ponto médio h=0.2 e u=0, retornando o par E/I. O argumento opcional
  permite reproduzir B a partir de [0.1, 0.1]. A simulação não aquece
  implicitamente: use `simulate({initial: warmUp()})` para A ou
  `simulate({initial: warmUp([0.1, 0.1])})` para B.
- `HANDOFF.md`: registro das correções e decisões pendentes.

## Verificações isoladas

Executado o conteúdo exato do módulo proposto em JavaScript, retirando
somente marcadores export para avaliação isolada; sem DOM. Ainda não
é a suíte persistente exigida na seção 8, que pertence à T1d.
- C2: entrada wEI=16 e k=0.5 resulta wEI=7.75; entrada não mutada.
- C2: intensidade 2.23 rejeitada por produzir peso negativo.
- A: E=0.438561815081, I=0.323471931711.
  Máxima diferença para o par da seção 4.7: 4.919308e-9.
- B: E=0.178237585423, I=0.177144419999.
  Máxima diferença para o par da seção 4.7: 4.577493e-9.
- Aquecimento A: máximo absoluto entre estados em 2000 e 3000 UT:
  8.326020e-6 (limite 1e-4).
- Protocolo: 2001 amostras, t=0 a 400, alteração não antecipada
  em relação à amostra de t=200.
- Invariância b−thetaE: máxima diferença sem alteração 0,
  com C2 0 (limite 1e-12).
- Verificações acima aprovadas. Nenhuma tolerância foi ajustada.
  As diferenças para os pares da seção 4.7 são observações de comparação,
  não uma validação independente nem aprovação formal da T1.

Não foi criada fixture, não foi executada comparação com a fixture RK4
independente, não foi feita nova varredura de bacias e não foi criada
suíte node --test. Os valores A/B não estabelecem exaustividade de atratores.

## Decisões do mantenedor — seção 11 do SPEC

Permanecem pendentes, sem aprovação implícita:
1. Destino da v1 e canal de comunicação.
5. Reconstruir estático na v1.
10. Autorização e processo de commits de implementação.
12. Preservação do legado privado e deploy somente com autorização.
13. Convenção do atrator A e verificação de robustez com B.

O uso de A/B no módulo implementa a convenção técnica da seção 4,
mas não substitui a confirmação formal do mantenedor.

## Próxima ação

T1a aprovada pelo revisor conforme mensagem encaminhada pelo mantenedor.
T1b (script independente) autorizada; T1c e T1d aguardam entrega e revisão.
T2 permanece bloqueada até T1 aprovada. SPEC.md, legado privado
e produção Vercel não foram alterados.

## Histórico resumido

Tarefa 00: auditoria inicial do legado (CI 62/63, build ignorado,
deploy independente). T1a original: equações e integradores da v1,
nove verificações isoladas, sem fixture. A v1.1 substitui esse protocolo.
Histórico integral nos commits anteriores.

## T1a — Ajuste editorial após aprovação (11/12/2026)

Alterado somente o comentário de `simulate` solicitado pelo revisor: a alteração começa exatamente em t=200, pois o passo que parte desse instante já usa parâmetros alterados. Comparação textual reversível confirmou que nenhuma outra parte do módulo mudou. Não houve nova execução de testes para a alteração de comentário. SPEC preservado. Dois arquivos neste commit: core/model.mjs e HANDOFF.md. T2 permanece bloqueada.
