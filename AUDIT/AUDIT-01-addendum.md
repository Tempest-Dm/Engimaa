# AUDIT-01 · ADENDO — reconciliação após a contrarrevisão do implementador

| Campo | Valor |
|---|---|
| Data | 2026-12-11 |
| Refere-se a | `AUDIT/AUDIT-01.md` (preservado, não editado) |
| Contrarrevisão respondida | contrarrevisão do implementador sobre o PR nº 1 |
| Scripts | `AUDIT/scripts/01`–`04` (`node --test` não é afetado; nada da suíte foi tocado) |
| Veredito do adendo | **A-3 e parte de A-2 retirados. A-1 confirmado e reclassificado. A-2 reduzido.** |
| Impacto na T1 | Continua **reprovada** para encerramento, por escopo documental de A-1 e por lacunas de teste (A-7), **não** por erro numérico do núcleo |

Este adendo não apaga o relatório original. O registro de um erro de auditoria é parte do
valor de uma auditoria. Os números do AUDIT-01 que foram retirados ficam aqui identificados,
com a causa técnica de cada um.

---

## 1. A-3 — RETIRADO. Erro de método da auditoria, não do implementador

**O que o AUDIT-01 afirmou:** erro do integrador entre 65% e 256% do efeito do mecanismo,
nas condições alteradas.

**O que é verdade:** o erro do integrador nas condições alteradas é de **0,003% a 0,152%**
do efeito do mecanismo. A tabela do implementador está correta em todos os oito casos.

**Causa técnica, identificada e medida.** A auditoria comparou **índice i com índice i** entre
duas grades de passo diferente:

- ponto médio h = 0,2 → amostras em t = 200; 200,2; 200,4; …
- RK4 h = 0,01 → amostras em t = 200; 200,01; 200,02; …

A posição *i* no array de uma série corresponde a *20·i* na outra. O índice 500 do ponto
médio está em t = 300; o índice 500 do RK4 está em t = 205. Comparar as duas trajetórias
como se fossem o mesmo instante mede a **diferença da resposta em 95 UT**, não o erro de
discretização.

| comparação | erro máximo em C1 k = 0,25 |
|---|---|
| índice *i* contra índice *i* (método errado) | 4,228 × 10⁻¹ |
| índice *i* contra índice 20*i* (correto) | **2,513 × 10⁻⁴** |
| inflação introduzida | **1682×** |

Reprodução exata da tabela do implementador, com os 7 primeiros dígitos coincidentes nos
oito casos (`AUDIT/scripts/01_reconciliacao_a3.mjs`):

| mecanismo | k | erro máx E | erro máx I |
|---|---|---|---|
| C1 | 0,25 | 2,513314e-4 | 1,839790e-4 |
| C1 | 0,50 | 3,889125e-4 | 2,549670e-4 |
| C1 | 0,75 | 5,542323e-4 | 3,479524e-4 |
| C1 | 1,00 | 6,578390e-4 | 4,118872e-4 |
| C2 | 0,25 | 5,830678e-4 | 4,776113e-4 |
| C2 | 0,50 | 1,737862e-4 | 1,298710e-4 |
| C2 | 0,75 | 4,209189e-5 | 4,730009e-5 |
| C2 | 1,00 | 3,072275e-5 | 4,939226e-5 |

**Erro de raciocínio que acompanhava o erro de índice.** A auditoria também errou a
inferência: mesmo com o número inflado, ele já estaria dentro de 0,005. A conclusão
"o teste é insensível porque a tolerância é frouxa" não se sustentava por esse caminho.

**Teste que teria detectado.** Refinamento de passo (h → h/2), que dispensa alinhamento de
índices e revela a ordem do esquema (`AUDIT/scripts/04_convergencia_passo.mjs`):

| mecanismo | e(h) | e(h/2) | e(h/4) | razão | ordem |
|---|---|---|---|---|---|
| nominal | 1,172e-4 | 3,001e-5 | 7,591e-6 | 3,91 / 3,95 | 2 |
| C1 k=0,5 | 2,888e-4 | 7,471e-5 | 1,899e-5 | 3,87 / 3,93 | 2 |
| C2 k=0,5 | 1,291e-4 | 3,334e-5 | 8,466e-6 | 3,87 / 3,94 | 2 |

Se o erro de 4,2e-1 fosse de discretização, ele cairia ~4× por halving. Ele não cai — a
diferença é de instante físico. **Este é o teste que a T1d-2 deve incorporar.**

**Severidade revisada: A-3 passa de P1 para nenhum achado.** A afirmação é retirada. O que
permanece é uma **lacuna de teste** (o SPEC não exige comparação alinhada nas condições
alteradas), reclassificada dentro de A-7 [P2].

---

## 2. A-2 — PARCIALMENTE RETIRADO. Erro de normalização e convenção de janela

**O que o AUDIT-01 afirmou:** fração de potência em 1/T de 16,79% (AC) ou 3,68% (DC+AC);
drift de fase de 2,53 × 10⁻³ rad; 1/(2T) como "descritor dominante"; 1/T não monotônica.

**Erro 1 — normalização de potência (fator 2).** A auditoria calculou a potência como
(Re² + Im²)/N², que é **A²/4**; a definição correta, com Re e Im normalizados por 2/N, é
**A²/2**. As frações do AUDIT-01 são exatamente **metade** das corretas.

**Erro 2 — janela.** O AUDIT-01 usou a janela fechada [200,400] com 1001 amostras
enquanto discutia uma definição semiaberta.

Valores corretos, reproduzidos com 10 dígitos iguais aos do implementador
(`AUDIT/scripts/02_espectro_e_potencia.mjs`):

| grandeza | AUDIT-01 | correto |
|---|---|---|
| 1/T, fração AC | 16,79% | **33,52%** |
| 1/T, fração DC+AC | 3,68% | **7,35%** |
| 1/(2T), fração AC | 0,63% | **1,32%** |
| drift de fase 1/T, PM h=0,2 vs RK4 h=0,005 | 2,53e-3 rad | **1,65e-4 rad** |
| diferença de fase A vs B em 1/T | 3,62e-3 rad | **4,9e-9 rad** |

O drift de 2,53e-3 rad também era artefato de alinhamento; o valor real, 1,65e-4 rad, é
**16× menor** que a alegação original.

### 2.1 O implementador está certo sobre o limiar de 10% em 1/(2T) — era defeito real da proposta

A proposta v1.2 colocava o limiar de "fase indefinida" sobre 1/(2T). Com 1,32% de potência
AC na componente fundamental, **o limiar de 10% declararia a fase indefinida até na condição
nominal**. A proposta estava errada e é corrigida (ver §4).

### 2.2 Fundamental ≠ maior amplitude — conceitos distintos, como o implementador apontou

Espectro completo da referência nominal (janela semiaberta):

| frequência | amplitude | fração AC |
|---|---|---|
| 1/(4T) = 0,0025 | 2,394e-2 | 1,77% |
| **1/(2T) = 0,0050 (fundamental)** | **2,065e-2** | **1,32%** |
| 3/(4T) = 0,0075 | 8,590e-2 | 22,78% |
| 1/T = 0,0100 | 1,042e-1 | 33,52% |
| 3/(2T) = 0,0150 | 1,283e-1 | 50,79% |
| 2/T = 0,0200 | 5,139e-2 | 8,16% |

A **frequência fundamental** da órbita é 1/(2T); a **componente de maior amplitude** é
3/(2T), com 50,8% da potência. A frequência fundamental é determinada pelo período, não
pela amplitude — e a decomposição em harmônicos de 1/(2T) **não é esparsa** (os 20 primeiros
harmônicos somam 100% da potência AC). O AUDIT-01 tratou os dois conceitos como um só.
Retirada a afirmação de que 1/(2T) é "o descritor dominante".

### 2.3 O que sobra de A-2, e why ainda importa

Duas afirmações sobrevivem, e são independentes de convenção:

**(a) O sinal é par, e isso torna a fase um descritor degenerado.** Medido: a fase em 1/T
de A e de B é idêntica a 4,9 × 10⁻⁹ rad, e as amplitudes idênticas a 2,0 × 10⁻¹⁰. Ou seja,
**A e B são indistinguíveis por amplitude e por fase em 1/T**. A única assinatura que os
separa é a fase em 1/(2T), que difere em π (3,142 rad). Consequência metodológica dura: se
o descritor de H1 for fase em 1/T, o sistema **não consegue distinguir duas condições
fisicamente distintas** — o que contradiz a tese central do projeto.

**(b) A fase em 1/T não é monotônica, e o implementador tem razão sobre o status.**
A auditoria propôs monotonicidade como critério de aceitação. Isso **não tem fundamentação
matemática**: sistemas não lineares admitem relações não monotônicas legítimas, e um
critério de monotonicidade poderia mascarar um resultado negativo real. O critério é
**retirado** e rebaixado a observação experimental.

Medição descritiva (`AUDIT/scripts/03_fase_monotonicidade.mjs`), apresentada sem juízo
normativo: a fase em 1/T e em 1/(2T) exibe inversões em C1 e em C2 ao longo de k, com
mudanças de regime em torno de k = 0,3 (C2). Não há base para exigir monotonicidade.

**Severidade revisada: A-2 passa de P1 para P2**, com o conteúdo restrito aos pontos
2.1–2.3. O erro numérico é retirado.

---

## 3. A-1 — CONFIRMADO, mas com a redação corrigida

O implementador reproduziu os três números de A-1 (0,3733; 1,682e-8; 1,121e-8) e concorda
com a interpretação. A auditoria aceita a objeção — que é correta e que a própria AUDIT-01
já registrava em §4.9 — de que **não há prova de unicidade global**: 36 condições da grade
mais 200 amostras quase-aleatórias não constituem mapeamento exaustivo do espaço de estados.

A redação dos relatórios e do SPEC já foi ajustada nesse sentido na v1.2 proposta
(`SPEC.md` §4.9 e §12). O achado permanece **P0** porque o problema não é a unicidade
global: é que o SPEC v1.1 **afirmava a existência de dois atratores de período T**, e essa
afirmação é **falsa como enunciada** — há uma órbita de período 2T, e A e B são fases dela.
Nenhum grau de certeza sobre unicidade global muda isso.

**A severidade P0 se mantém**, e a razão é documental e científica: uma decisão formal
(13) foi aprovada sobre um objeto descrito incorretamente. A correção é textual, não
numérica.

---

## 4. Erros aritméticos no SPEC v1.2 — aceitos integralmente

O implementador está certo nos dois pontos. Ambos são corrigidos no PR nº 1.

**Contagem de amostras.** A v1.2 escreveu "1001 amostras na grade de 0,2 UT (n = 1000 a
2000, excluindo n = 2001)". Errado: [200,400) contém n = 1000 a 1999, num total de **1000**
amostras. Em h = 0,01, são **20000** amostras (n = 20000 a 39999), não 20001.

**Resolução espectral.** Com janela de 200 UT, a resolução é 1/200 = 0,005 UT⁻¹; logo
1/(2T) é o **bin k = 1** e 1/T é o **bin k = 2**. A justificativa original para avaliar na
frequência exata ("1/T = 10 não é inteiro") era **incorreta**: os bins são múltiplos de
0,005, e 1/(2T) e 1/T caem exatamente sobre bins. A avaliação direta continua preferível,
mas por outro motivo — ela é **independente da contagem de amostras e da paridade da
janela**, e não exige que a janela tenha comprimento múltiplo do período. A justificativa
é reescrita.

---

## 5. O ponto não resolvido: o limiar de 10% e a escolha do descritor

O implementador pediu fundamentação, e não redução arbitrária. A posição da auditoria,
após a revisão:

**Não propor descritor único agora.** A evidência mostra que qualquer escolha de fase
isolada é vulnerável: 1/(2T) tem 1,3% da potência (limiar de 10% falharia no nominal);
1/T é degenerada entre A e B (não distingue) e não é monotônica. **O critério de 10%
herdado da v1.1 não tem justificativa derivada — é um número arbitrário.**

Proposta para decisão do mantenedor, sem fixar ainda:

1. **Substituir "fase" por vetor de descritores** — (RMS, amplitudes em 1/(2T) e 1/T,
   fases em 1/(2T) e 1/T), com todos os componentes reportados. Não há ganho científico em
   colapsar em um escalar antes de saber qual discrimina.
2. **Reformular o critério de "indefinida"** em termos de **razão sinal-ruído de
   estimação**, não de fração de potência: a fase é indefinida quando o erro padrão da
   estimativa do coeficiente é da ordem da própria amplitude (por exemplo, amplitude
   dividida por sqrt(N) da janela supera a amplitude do harmônico). Isso tem base
   estatística e não depende de um limiar arbitrário de 10%.
3. **Testar a degenerescência A/B explicitamente** como teste de sanidade do descritor:
   qualquer métrica que não distinga A de B está descartada por construção, porque A e B são
   condições fisicamente distintas nas simulações.

O item 3 é objetivo e verificável. Os itens 1 e 2 são propostas, não decisões.

---

## 6. Severidade revisada dos achados

| achado | AUDIT-01 | revisado | conteúdo remanescente |
|---|---|---|---|
| A-1 período 2T | P0 | **P0** | enunciado falso no SPEC v1.1; decisão 13 sobre objeto incorreto |
| A-2 métrica de fase | P1 | **P2** | degenerescência A/B em 1/T; limiar de 10% sem fundamentação; fundamental ≠ maior amplitude |
| A-3 sinal/erro | P1 | **retirado** | era erro de alinhamento da auditoria; vira lacuna de teste em A-7 |
| A-4 estado inicial | P2 | **P2** | inalterado (1,5–2 ulp; texto diz "=" em vez de "≈") |
| A-5 SPEC §10 desatualizado | P2 | **P2** | inalterado; já corrigido na v1.2 proposta |
| A-6 rastreabilidade de aprovações | P3 | **P3** | inalterado |
| A-7 lacunas de testes | P2 | **P2** | ampliado: inclui ordem de convergência e efeito de mecanismos |
| A-8 atribuição "5,1e-5" | P2 | **P2** | inalterado |
| A-9 (novo) aritmética do SPEC v1.2 | — | **P2** | contagem de amostras e resolução espectral |

---

## 7. Reprodução exigida: o que o implementador deve fazer

Os scripts estão em `AUDIT/scripts/` e importam `../../core/model.mjs`, sem cópia. Cada um
imprime os valores usados neste adendo.

| script | verifica |
|---|---|
| `01_reconciliacao_a3.mjs` | alinhamento i↔20i, tabela de erro, efeito vs erro |
| `02_espectro_e_potencia.mjs` | amplitudes, fases, normalização de potência, A vs B |
| `03_fase_monotonicidade.mjs` | fase ao longo de k, contagem de inversões |
| `04_convergencia_passo.mjs` | ordem 2 do ponto médio por refinamento, independente de índices |

Comando: `node AUDIT/scripts/01_reconciliacao_a3.mjs` (idem para 02, 03, 04), a partir da
raiz do repositório, no commit da branch `arena/47423194-engimaa`.

---

## 8. Lição metodológica, registrada porque é útil ao projeto

O erro de A-3 não foi de matemática: foi de **comparação entre objetos indexados de forma
diferente**. É exatamente o tipo de falha que o §26 do protocolo prevê ("índices",
"consistência das grades temporais"). Três medidas passam a valer para toda comparação
numérica futura no projeto, inclusive para o implementador:

1. **Nunca comparar por posição em array.** Comparar por coordenada física (tempo), com
   verificação explícita de que a diferença é ≤ 10⁻⁹.
2. **Validar a ferramenta de comparação antes de confiar no resultado**: um teste de
   refinamento de passo deve devolver a ordem esperada do esquema (2 para ponto médio).
3. **Toda divergência grande deve ser investigada como suspeita de bug de medição antes de
   ser reportada como achado** — o que a auditoria não fez na primeira versão.

A auditoria aceita integralmente essas três regras para si.

---

## 9. Estado da T1 após este adendo

**T1 continua reprovada para encerramento**, por dois motivos que **não** dependem de erro
numérico:

1. A-1 [P0]: o SPEC v1.1 enuncia um objeto dinâmico falso, e a decisão 13 foi aprovada sobre
   ele. A correção é textual e já está proposta no PR nº 1.
2. A-7 [P2]: a suíte não cobre ordem de convergência, efeito de mecanismos nem RK4 direto.

**O núcleo computacional está correto** — a auditoria retifica explicitamente a impressão
contrária que o AUDIT-01 poderia ter deixado. As ordens de convergência confirmam ponto
médio de ordem 2 e RK4 de ordem 4; a concordância entre integradores é de 10⁻⁴ no nominal
e de 3e-5 a 6,6e-4 nas condições alteradas, sempre dentro de 0,005.

A auditoria não altera tolerâncias, não altera o núcleo, não altera a fixture e não toca a
suíte nesta etapa.
