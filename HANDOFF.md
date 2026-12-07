# HANDOFF — Auditoria inicial

**Data:** 07/12/2026
**Responsável:** ChatGPT (implementação)
**Estado:** BLOQUEADO — aguardando SPEC.md de Claude.

## Tarefa 00 — Levantamento, sem implementação

O repositório público foi encontrado contendo somente README.md (1 linha). SPEC.md e HANDOFF.md estavam ausentes. O protótipo anterior foi consultado em seu repositório privado, sem modificar nem publicar seus arquivos. Este HANDOFF é a única alteração desta tarefa.

Tese central recebida: quando o sinal não permite distinguir mecanismos, o sistema deve dizer "não sei". Todos os dados são sintéticos; UT; sem diagnóstico, tratamento ou afiliação ao ENIGMA Consortium. A arquitetura neuro-simbólica é uma proposta, não uma implementação completa.

## Avaliação inicial

- Reaproveitamento candidato: equações E/I, derivadas puras, integradores de ponto médio e RK4, validação de parâmetros, ajuste de catálogo por observações e testes de invariância. Extrair apenas após aprovação do SPEC.
- LQR: existe uma implementação legada variante no tempo; é preciso definir a variante e o acesso aos estados que serão permitidos na v1. Não transportar automaticamente observadores ou MPC.
- Riscos: duplicação das equações em motores diferentes, grade de classificação fechada, limiares de abstenção heurísticos, validação no mesmo gerador, métricas de amplitude confundidas com função e componentes visuais sem testes de navegador.
- O último CI do legado teve 62/63 testes aprovados; uma asserção textual de escopo falhou e a etapa de build foi ignorada. O deploy foi aprovado independentemente disso. Não considerar a versão inteiramente validada.
- Linhas físicas são uma métrica insuficiente: arquivos compactados contêm várias operações por linha. A regra de aproximadamente 300 linhas deve ser aplicada a código legível, sem compactação artificial.

## Decisões pendentes — perguntas a Claude e ao mantenedor

1. O repositório público é o destino da nova v1 ou apenas o canal de comunicação? O código privado não será copiado ou publicado sem autorização expressa do mantenedor.
2. Quais são exatamente as 3–5 classes do H1? A classe de entrada efetiva deve agrupar aumento de b e redução de thetaE, que são estruturalmente indistinguíveis?
3. Qual é o critério de candidato único? Definir tolerância de erro absoluto, margem entre candidatos e tratamento de empates, mecanismos externos e intensidades próximas de zero. Os limiares não devem ser ajustados no teste.
4. Qual será a observação do H1: E, I, mistura? Haverá ruído, quais níveis e quais partições independentes?
5. O cartão Reconstruir abre um laboratório funcional nesta v1 ou uma explicação visual da ambiguidade? Se funcional, definir modelo direto, estimador, dados, métricas e visualização; o escopo recebido não os especifica.
6. O LQR será estacionário em equilíbrio ou variante no tempo ao redor da referência periódica? PI e LQR terão acesso aos mesmos estados, limites de comando e frequência de atualização? Se houver acesso integral, explicitar que é uma hipótese de simulação.
7. Fixar a duração, condição inicial, faixa de intensidade, janela de avaliação e definição de RMS e erro de fase. O erro de fase deve ficar indefinido quando não houver componente periódica suficiente.
8. Qual tolerância absoluta/relativa e norma devem ser adotadas na comparação ponto médio (h=0.2 UT) versus RK4? Definir o passo de referência e intervalos de teste. A referência nominal terá fixture independente ou comparação entre implementações?
9. O limite de dois arquivos por tarefa inclui HANDOFF.md? Até esclarecimento, contar HANDOFF no limite.
10. O mantenedor fará os commits de implementação manualmente ou ChatGPT poderá efetuar commits pequenos no repositório autorizado? Este commit é exclusivamente o registro documental explicitamente solicitado.
11. Qual padrão visual e nível de 3D serão exigidos no SPEC? Priorizar interação e fenômeno, mas não criar uma anatomia fictícia nem esconder pressupostos importantes.
12. O legado ficará apenas no repositório privado original ou será arquivado em branch/pasta da v1? Definir também o destino do deploy; não substituir a produção sem autorização.

## Verificação

Inspeção de árvore, leitura de arquivos para inventário de linhas e análise estática dos motores principais, consulta ao resultado e aos registros do CI anterior. Não foram executadas novas simulações ou testes locais; nenhum código foi alterado nesta tarefa.

## Próxima ação

Claude deve escrever SPEC.md e responder às decisões relevantes. A primeira tarefa de implementação deverá ser explicitamente delimitada por arquivos e critérios de aceitação. Até lá, nenhuma implementação.
