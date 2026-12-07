# ENIGMA · Especificação v1

Status: proposta para aprovação. Itens marcados [MANTENEDOR] dependem de decisão do autor.
Substitui SPEC.md v0. Responde às 12 decisões pendentes do HANDOFF de 07/12/2026.

## 1. Tese e natureza do projeto

Tese: "Quando o sinal não permite distinguir mecanismos, o sistema deve dizer 'não sei'."

- Projeto estudantil independente. Sem afiliação ao ENIGMA Consortium (USC).
- Dados sintéticos. Sem uso clínico, diagnóstico ou tratamento.
- Arquitetura neuro-simbólica hierárquica: proposta de longo prazo, não implementada.
- Modelo: taxas com duas populações (E, I), inspirado em Wilson–Cowan, simplificado e sem refratariedade. Não é de neurônios individuais nem de doença específica.
- Tempo em UT (unidades arbitrárias do modelo), nunca em milissegundos.

## 2. Escopo da v1

Entra:
- Início: tese, figura da referência nominal, três cartões (Identificar, Reconstruir, Controlar).
- Cartão Reconstruir: página explicativa estática sobre a ambiguidade b/θE. Sem laboratório espacial nesta versão.
- Laboratório H1 (Identificação): quatro classes, observação E(t) com ruído, catálogo, candidato único ou abstenção.
- Laboratório H2 (Controle): PI vs LQR com acesso completo ao estado, declarado como hipótese de simulação.
- Metodologia e limites (texto e equações).
- Referências.

Fica fora da v1 (v2 ou arquivo/): rede neural no navegador e retreino; Fisher e perfis de verossimilhança; ADMM e MPC; observador EKF; H3 (transferência); reconstrução espacial e esferas condutoras; visualização 3D; exportação de JSON complexa; rótulos de revisão; notas de ambiente.

## 3. Modelo de referência (valores nominais)

τE·dE/dt = −E + σ(wEE·E − wEI·I + P(t) + b + u − θE)
τI·dI/dt = −I + σ(wIE·E − wII·I − θI)
σ(z) = 1/(1 + exp(−z)),  P(t) = P0 + A·sen(2πt/T)
τE=10, τI=20, wEE=10, wEI=10, wIE=10, wII=2, θE=2.5, θI=3, P0=1.5, A=0.35, T=100 (UT)

Referência: wEI=10, b=0.
Alteração em t=200: aumenta b pela intensidade, OU reduz wEI para 10·(1 − 0,45·intensidade).
Integração de produção: ponto médio, h=0.2 UT.

## 4. Respostas às decisões pendentes

1. [MANTENEDOR] Este repositório é o destino da v1 e também o canal de comunicação. Código do legado privado não é copiado nem publicado sem autorização expressa do mantenedor, caso a caso.

2. Classes do H1 (quatro):
   - C0: sem alteração;
   - C1: entrada/limiar (aumento de b e redução de θE são fundidos em uma única classe, porque são exatamente indistinguíveis; isso é resultado, não limitação a esconder);
   - C2: redução de wEI;
   - C3: aumento de wEE.
   Abstenção não é classe. É a saída quando nenhum candidato satisfaz o critério da decisão 3.

3. Critério de candidato único:
   - resíduo normalizado r_c = ‖y − ŷ_c‖ / ‖y‖, com ŷ_c a resposta do candidato c;
   - aceita c* somente se r_c* ≤ τ_r e r_(2º) ≥ ρ · r_c*;
   - empate ou nenhum candidato aceito: abstenção;
   - ρ = 1,5 (proposta). τ_r a fixar.
   Todos os limiares são fixados usando apenas as sementes de calibração (decisão 4). Não podem ser alterados depois de ver o teste.

4. Observação e partições:
   - observa-se apenas E(t), com ruído gaussiano iid, σ ∈ {0,01; 0,02; 0,05}; I não é observado;
   - calibração: sementes 0–99;
   - teste: sementes ≥ 1000;
   - geradores externos ao catálogo (refratariedade, ruído colorido, combinação de parâmetros): sementes ≥ 5000, usados somente na avaliação final.

5. Reconstruir: explicação estática na v1. A ambiguidade b/θE é o conteúdo do cartão. Laboratório funcional fica para v2. [MANTENEDOR confirma]

6. LQR e PI:
   - ambos recebem o estado completo (hipótese de simulação, declarada na interface);
   - mesmo passo de amostragem (0,2 UT) e mesmo limite de comando u_max;
   - LQR tempo-invariante, linearizado em torno do ponto fixo do modelo com P0 no lugar de P(t);
   - Q, R e u_max: a fixar antes da primeira execução.

7. Protocolo de simulação:
   - duração t ∈ [0, 400] UT;
   - estado inicial: o estado da referência sem alteração em t = 0;
   - alteração em t = 200; janela de avaliação [200, 400];
   - RMS calculado sobre o sinal centrado;
   - erro de fase: no bin dominante da referência; indefinido (exibido como "não definido") se esse bin tiver menos de 10% da potência total.
   - intensidades de avaliação: 0,25; 0,5; 0,75; 1 (proposta).

8. Integração:
   - referência numérica: RK4 com h = 0,01, salva como fixture de teste;
   - comparação: ponto médio com h = 0,2 contra a referência, no intervalo [0, 400];
   - tolerância: máximo de |E_pm − E_RK4| e de |I_pm − I_RK4| — a fixar antes de medir;
   - se a tolerância não for atingida, registrar a falha. Não ajustar o limite para passar.

9. Sim. HANDOFF.md conta no limite de dois arquivos por tarefa.

10. [MANTENEDOR] Proposta: ChatGPT faz commits pequenos neste repositório, uma tarefa por commit, somente após aprovação do SPEC e da tarefa correspondente. O mantenedor revisa cada commit.

11. Visualização 2D. Sem 3D e sem anatomia fictícia nesta versão.

12. [MANTENEDOR] O legado permanece no repositório privado original. A v1 não altera a produção (Vercel). Deploy só após aprovação explícita do mantenedor.

## 5. Critérios de aceitação (core/)

1. Referência nominal reproduzida, comparada à fixture RK4 dentro da tolerância da decisão 8.
2. Invariância b − θE verificada numericamente: duas configurações com b' − θE' = b − θE produzem a mesma trajetória.
3. Ponto médio e RK4 concordam dentro da tolerância declarada.
4. H1: abstenção testada com geradores externos (sementes ≥ 5000). Relatório mostra cobertura e taxa de abstenção por classe e por intensidade.
5. H2: PI e LQR recebem exatamente as mesmas entradas e o mesmo protocolo.
6. Cada teste roda sem dependência de DOM.

## 6. Critérios de interface

- Sem rótulos de versão nem notas de ambiente na página pública.
- Cada laboratório: controles, um botão de executar, um gráfico principal e uma frase de resultado.
- Detalhes técnicos recolhidos ou na página de Metodologia.
- Nenhum texto afirma mais do que o código faz.
- Textos em português do Brasil; identificadores em inglês.

## 7. Processo e ordem de tarefas

Cada tarefa altera no máximo dois arquivos, contando HANDOFF.md, e nenhum arquivo passa de ~300 linhas de código legível (não compactado).

- T1: core/model — equações, integradores, fixture RK4 e testes 1–3.
- T2: core/control — PI e LQR com protocolo da decisão 7 e teste 5.
- T3: core/identify — catálogo de 4 classes, critério da decisão 3 e teste 4.
- T4: ui/shell — início, três cartões e navegação.
- T5: ui/h1 — laboratório de identificação.
- T6: ui/h2 — laboratório de controle.
- T7: docs/ — metodologia, limites e referências.

Nenhuma tarefa começa antes de a anterior ser aprovada e registrada no HANDOFF.

## 8. Registro do legado

O último CI do legado teve 62 de 63 testes aprovados. Uma asserção textual de escopo falhou, e a etapa de build foi ignorada. O deploy foi aprovado mesmo assim. O legado não é considerado validado. Nenhum teste ou componente do legado entra na v1 sem revisão explícita contra este SPEC.
