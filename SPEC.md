# ENIGMA · Especificação v1.2 (proposta)

Status: substitui a v1.1. Muda a descrição do objeto dinâmico (seção 4.7), a verificação
de robustez (4.8), a definição de fase (seção 6), a apresentação das tolerâncias (seção 7)
e o estado das tarefas (seção 10). As seções 4.1–4.6 e as tolerâncias numéricas da seção 7
permanecem inalteradas.

Esta versão é uma **proposta submetida ao mantenedor**. Ela só entra em vigor quando o
mantenedor a aprovar formalmente (merge do PR correspondente). Até então, vale a v1.1.

Origem da revisão: AUDIT-01 (pasta `AUDIT/`), que mediu independentemente o objeto
dinâmico descrito na seção 4.7 e encontrou divergência factual.

Convenção desta revisão: o texto da v1.1 **não é apagado**. Onde uma afirmação foi
corrigida, ela permanece marcada com `[v1.1: …]`, seguida da redação vigente. Isso permite
reconstruir o histórico e impede que uma correção se apresente como se sempre tivesse
existido.

Status da v1.1: substituía a v1, mudando o protocolo (seção 4) e a definição da inibição
(seção 5). Itens [MANTENEDOR] pendentes estão na seção 11. Nenhuma tarefa de implementação
deve usar o protocolo da v1, porque ele assumia um transitório que não decai.

## 1. Tese e natureza do projeto

Tese: "Quando o sinal não permite distinguir mecanismos, o sistema deve dizer 'não sei'."

- Projeto científico independente. Sem afiliação ao ENIGMA Consortium (USC).
- Dados sintéticos. Sem uso clínico, diagnóstico ou tratamento.
- Arquitetura neuro-simbólica hierárquica: proposta de longo prazo, não implementada.
- Modelo: taxas com duas populações (E, I), inspirado em Wilson–Cowan, simplificado e
  sem refratariedade. Não é de neurônios individuais nem de doença específica.
- Tempo em UT (unidades arbitrárias do modelo), nunca em milissegundos.

## 2. Escopo da v1 (inalterado em relação à v1)

Entra: início com tese, figura da referência e três cartões (Identificar, Reconstruir,
Controlar); laboratório H1 (quatro classes, abstenção); laboratório H2 (PI vs LQR com
acesso completo ao estado, declarado como hipótese de simulação); metodologia e limites;
referências.

Fora da v1: rede neural no navegador e retreino; Fisher e perfis de verossimilhança;
ADMM e MPC; observador EKF; H3 (transferência); reconstrução espacial e esferas
condutoras; visualização 3D; exportação de JSON complexa; rótulos de revisão; notas de
ambiente.

## 3. Modelo de referência

τE·dE/dt = −E + σ(wEE·E − wEI·I + P(t) + b + u − θE)
τI·dI/dt = −I + σ(wIE·E − wII·I − θI)
σ(z) = 1/(1 + exp(−z)),  P(t) = P0 + A·sen(2πt/T)
Nominais (UT): τE=10, τI=20, wEE=10, wEI=10, wIE=10, wII=2, θE=2.5, θI=3,
P0=1.5, A=0.35, T=100, b=0.

## 4. Protocolo (alterado na v1.1)

[v1.1: "Integrador de produção: ponto médio, h = 0,2 UT. A referência RK4 (h = 0,01) é
usada apenas como verificação."]

4.1 Redação vigente (v1.2), harmonizada com §6.7 — **contradição interna corrigida no
REVIEW-03 (13/12/2026).** Durante algum tempo o documento teve duas regras incompatíveis:
esta seção dizia que ponto médio h = 0,2 era o integrador de **produção** e que RK4 h = 0,01
servia "apenas como verificação"; enquanto isso, §6.7, escrito depois da medição de
convergência, dizia que ponto médio h = 0,2 serve para **visualização** e que a referência
**científica** é RK4 h = 0,01. As duas afirmações não podem valer juntas.

Regra única:

- **visualização interativa e exploração preliminar:** ponto médio, h = 0,2 UT;
- **referência científica, e todo número que sustente conclusão:** RK4, h = 0,01 UT,
  com verificação independente em h = 0,005;
- a fixture `tests/fixtures/reference.json` foi gerada com RK4 h = 0,01 e permanece a
  referência canônica — a correção desta seção **confirma** a procedência dela em vez de
  invalidá-la (§10, T1c).

Motivo de a regra ser esta e não a inversa: o erro de discretização do ponto médio h = 0,2
na métrica de fase em 1/T é 1,65 × 10⁻⁴ rad no nominal, mas 1,04 × 10⁻³ rad em C1 k = 1 —
6,3× a mais justamente nas condições alteradas, que são o objeto do projeto (§6.7). Um
integrador cuja precisão se degrada exatamente onde o experimento acontece não pode ser o
de produção.

4.2 Aquecimento: a partir de E(0) = I(0) = 0, integrar 3000 UT com parâmetros nominais,
sem alteração e sem controle. Como 3000 é múltiplo de T = 100, o estado em t = 3000 tem
a mesma fase de P(t) que t = 0.

4.3 Estado inicial oficial do protocolo: o estado obtido em 4.2. Esse estado é o
ponto de partida em t = 0 da simulação de protocolo.

4.4 Duração da simulação de protocolo: 400 UT, de t = 0 a t = 400.

4.5 Alteração: exatamente a partir de t = 200 (amostra 1000 de 2001).

4.6 Janela de avaliação de RMS e fase: [200, 400].

4.7 Convenção de referência.

[v1.1: "Uma varredura de 36 condições iniciais (grade 6 × 6 com valores
{0; 0,1; 0,2; 0,3; 0,5; 0,8}) encontrou dois atratores periódicos de período T:
- atrator A, alcançado por 20 pontos, incluindo (0; 0): E = 0,43856182, I = 0,32347193;
- atrator B, alcançado por 16 pontos, incluindo (0,1; 0,1): E = 0,17823759, I = 0,17714442.
A referência do projeto é o atrator A, definido pela bacia de (0; 0). Essa escolha é
uma convenção declarada, não uma otimização. Nenhum resultado pode ser apresentado
como "a dinâmica do modelo" sem indicar que existe o atrator B."]

Redação vigente (v1.2), baseada em medição independente — ver AUDIT-01 §A-1.

**Redação normativa aprovada pelo revisor independente (REVIEW-02, 13/12/2026):**

> "Para os parâmetros nominais e as condições iniciais investigadas, as simulações
> apresentam evidência numérica de uma resposta assintótica de período 2T = 200 UT.
> As referências A e B correspondem a duas fases da mesma órbita periódica, separadas
> por T = 100 UT. A permanece como referência experimental principal. B será utilizada
> para avaliar a sensibilidade dos resultados ao deslocamento de fase da dinâmica
> nominal. Os experimentos realizados não estabelecem unicidade global da órbita,
> inexistência de outros atratores ou estabilidade global do sistema."

Restrições interpretativas que acompanham essa redação:

- não apresentar A e B como atratores independentes;
- não apresentar as 236 condições iniciais como prova de unicidade global;
- **não afirmar bifurcação de duplicação de período** sem investigação paramétrica e
  análise de estabilidade. Identificar periodicidade 2T não é demonstrar bifurcação.

A varredura de 36 condições iniciais (grade 6 × 6 com valores {0; 0,1; 0,2; 0,3; 0,5; 0,8})
encontrou **uma única órbita-limite de período 200 UT = 2T**. As contagens 20 e 16 da
varredura permanecem válidas e reproduzíveis; o que a v1.1 não podia distinguir era que
elas contam **duas amostragens de fase da mesma órbita**, e não duas bacias distintas.

Evidência da medição (reproduzível, ver AUDIT-01):

- |s(t+100) − s(t)| = 2,986 × 10⁻¹ ao longo da órbita — o período **não** é T = 100;
- |s(t+200) − s(t)| = 7,5 × 10⁻⁹ (t=3000), 6,9 × 10⁻¹² (t=4000), 6,6 × 10⁻¹⁵ (t=5000);
- |s_B(t) − s_A(t+100)| ≤ 1,12 × 10⁻⁸, enquanto |s_B(t) − s_A(t)| ≈ 3,7 × 10⁻¹;
- todo estado da trajetória iniciada em B dista ≤ 2,2 × 10⁻⁸ da curva-limite de A.

Definições vigentes:

- **Referência de fase A** — ponto da órbita em fase do estímulo igual a zero, alcançado
  pelo aquecimento de 3000 UT a partir de (0; 0). É a **referência oficial** do projeto.
  Valores: E = 0,4385618150806919, I = 0,32347193171140726 (constante congelada; ver §7.4).
- **Referência de fase B** — o **mesmo** ponto da órbita deslocado de T = 100 UT,
  alcançado por aquecimento a partir de (0,1; 0,1). Valores: E ≈ 0,17823759,
  I ≈ 0,17714442. **Não é uma segunda bacia e não é um objeto dinâmico independente.**

Essa escolha é uma convenção declarada, não uma otimização. Nenhum resultado pode ser
apresentado como "a dinâmica do modelo" sem indicar que a órbita é 2T-periódica e que A e
B são fases dela.

4.8 Verificação de robustez.

[v1.1: "H1 e H2 devem ser executados também a partir do atrator B e reportados
separadamente. A referência continua sendo A."]

Redação vigente (v1.2): H1 e H2 devem ser executados também a partir de B, com resultado
reportado separadamente. **O que essa verificação testa é a sensibilidade a um deslocamento
de fase de T** — não a existência de um segundo regime dinâmico, que não foi encontrado.
O relatório deve dizer isso explicitamente, para não sugerir robustez entre atratores
distintos.

4.9 Limitação: a grade 6 × 6 não é exaustiva.

[v1.1: "A afirmação 'dois atratores' vale para os pontos testados. A bacia completa não
foi mapeada e não deve ser descrita como tal."]

Redação vigente (v1.2): a afirmação de que todas as 36 condições iniciais convergem para a
órbita descrita em 4.7 vale para os pontos testados. A bacia de atração completa não foi
mapeada e não deve ser descrita como tal. Uma amostragem adicional de 200 condições
quase-aleatórias em [0,1]² não encontrou outros regimes dentro da tolerância de 2 × 10⁻³
(AUDIT-01), o que aumenta a confiança mas **não** constitui mapeamento exaustivo nem prova
de unicidade global.

## 5. Mecanismos (corrigidos na v1.1)

Intensidades de avaliação: k ∈ {0,25; 0,5; 0,75; 1}. Referência: b = 0, wEI = 10.

- C0, sem alteração: parâmetros nominais.
- C1, entrada/limiar: b = 0 + k. θE não muda.
  Como só b − θE importa, C1 é indistinguível de uma redução de θE de magnitude k.
  Esse é um resultado do projeto, não uma limitação a esconder.
- C2, inibição: wEI = NOMINAL.wEI · (1 − 0,45·k). O 10 vem da constante nominal, não do
  parâmetro de entrada. Se a entrada tiver wEI diferente, a inibição ainda usa 10 como base.
- C3, excitação: wEE = NOMINAL.wEE · (1 + 0,45·k). Implementar na T3.

Intensidades que levam wEI a valor negativo são rejeitadas (para C2, k > 2,22).

## 6. RMS e fase

[v1.1: "RMS: raiz da média quadrática de E − média(E) na janela [200, 400].
Fase: fase do coeficiente de Fourier de E na janela [200, 400], no bin de frequência 1/T.
A diferença entre a fase da alteração e a da referência é circular, em radianos, no
intervalo (−π, π]. Fase indefinida quando a potência do bin 1/T for menor que 10% da
potência total da janela."]

Esta definição estava incompleta e, testada numericamente, **não é estável o suficiente
para H1** (AUDIT-01 §A-2). Os pontos abaixo a tornam executável. Cada escolha é declarada
**antes** de qualquer medição de H1/H2 e não pode ser reajustada depois de ver resultados.

6.1 Janela de avaliação — semiaberta **[200, 400)**, com **1000** amostras na grade de
0,2 UT (n = 1000 a 1999). A convenção fechada [200, 400] inclui a extremidade e produz
1001 amostras; a diferença altera o RMS em 9,1 × 10⁻⁵ e a fase em 2,8 × 10⁻³ rad. A janela
semiaberta é a convenção adotada em análise de Fourier e evita contar o instante final duas
vezes.

6.2 Média e RMS — média aritmética simples de E na janela (sem pesos, amostras
igualmente espaçadas). RMS = raiz da média quadrática de (E − média).

6.3 Potência. Duas normalizações são possíveis e **não** são equivalentes:

- potência **AC**: (2/N)Σ(E−média)², isto é, a variância amostral da janela;
- potência **DC + AC**: (2/N)ΣE² = média(E)² + potência AC.

A convenção vigente é **AC**, porque a DC varia de forma quase degenerada entre condições
(C1 desloca o nível médio diretamente) e incluí-la faria o critério de indefinição depender
de um canal que não é o da periodicidade.

Fração de potência de um harmônico = (A²/2) / potência AC, em que A é a amplitude do
harmônico. **A definição de amplitude importa**: usar Re, Im sem o fator 2/N subestima a
potência em fator 4. Valores de referência (janela semiaberta, nominal, h = 0,2):

| frequência | amplitude | fração AC | fração DC+AC |
|---|---|---|---|
| 1/(2T) = 0,005 | 2,0651 × 10⁻² | 1,32% | 0,29% |
| 1/T = 0,010 | 1,0419 × 10⁻¹ | 33,52% | 7,35% |
| 3/(2T) = 0,015 | 1,2825 × 10⁻¹ | 50,79% | 11,14% |

6.4 Frequências avaliadas e a distinção que a v1.2 errava.

**Frequência fundamental** é a menor frequência do espectro da órbita e vale 1/(2T), porque
o período é 2T (§4.7). **Componente de maior amplitude** é outra coisa: no nominal é 3/(2T),
com 50,8% da potência AC. A fundamental tem apenas 1,32%. As duas grandezas **não** devem
ser confundidas, e o SPEC v1.2 proposto as confundiu.

A decomposição em harmônicos de 1/(2T) **não é esparsa**: os 20 primeiros somam 100% da
potência AC. Não há, portanto, um pequeno conjunto de harmônicos que descreva o sinal.

Resolução espectral: com janela de 200 UT, a resolução é 1/200 = 0,005 UT⁻¹. Logo 1/(2T)
é o **bin k = 1** e 1/T é o **bin k = 2** — ambos caem exatamente sobre bins. A avaliação
em frequência exata continua sendo o método adotado, por um motivo diferente do alegado na
v1.2 proposta: ela é **independente da contagem de amostras e da paridade da janela**, e
não exige que o comprimento da janela seja múltiplo do período.

6.5 Convenção de fase — θ(f) = atan2(−Im, Re), com
Re = (2/N)Σ(E−média)cos(2πf(t−200)) e Im = (2/N)Σ(E−média)sin(2πf(t−200)), t em UT.
A diferença de fase entre condição alterada e referência é circular, em (−π, π]. A
convenção de sinal deve ser mantida em qualquer reimplementação; invertê-la troca o sinal
de todas as diferenças.

6.6a Fase indefinida, não resolvida e resolvida (decisão 14).

**Status único da decisão 14 em todo este documento:** proposta técnica, revisada no
REVIEW-03 (aprovação parcial), **pendente de aprovação formal do mantenedor**. Nenhuma IA
aprova em nome do mantenedor. Enquanto a decisão 14 não for formalmente aprovada, vale a
regra operacional de 6.6 e de 11.14: **reportar todos os componentes do vetor e não
classificar a fase** como definida ou indefinida. O limiar de 10% da potência **não é
aplicado**, porque está demonstrado que ele declararia indefinida até a referência nominal
(1,32% da potência AC em 1/(2T), §6.4).

O limiar universal de 10% da potência é **substituído**, se a decisão 14 for aprovada,
pelo critério abaixo, que combina as alternativas (a) e (c) do parecer de 13/12/2026:

Seja Z_f = (2/N)Σ(E_n − média) exp(−i2πft_n), A_f = |Z_f|, θ_f = arg(Z_f).

Três situações distintas:

1. **Matematicamente indefinida** — Z_f é exatamente nulo.
2. **Estatisticamente não resolvida** — a região de confiança de Z_f contém a origem.
3. **Estatisticamente resolvida** — a região não contém a origem.

Sob ruído gaussiano independente, variância conhecida, amostragem uniforme:
Var(Re Z_f) = Var(Im Z_f) = 2σ²/N, e o raio de confiança é
r_α = σ√(2χ²_(2,1−α)/N), que para 95% marginal vale r_0,05 ≈ 3,462σ/√N.

Se A_f ≤ r_α → fase não resolvida. Se A_f > r_α → reportar θ_f com semiabertura
Δθ = arcsin(r_α/A_f).

**Condições de validade, que limitam o uso:** ruído gaussiano independente,
frequência fixada a priori (não escolhida a partir dos dados), amostragem regular,
janela compatível, variância conhecida ou estimada apropriadamente. Não aplicar a
ruído correlacionado nem a seleção adaptativa de frequência. Inferência simultânea
sobre vários harmônicos exige declaração de multiplicidade.

Em simulações determinísticas (σ = 0) este critério não se aplica: investiga-se a
resolução numérica por refinamento do integrador. **Nunca usar σ = 0 para tratar
resíduo de ponto flutuante como coeficiente cientificamente significativo.**

O vetor (RMS, A(1/(2T)), A(1/T), θ(1/(2T)), θ(1/T)) é preservado e as amplitudes
são sempre reportadas, mesmo quando as fases não estiverem resolvidas. Não substituir
silenciosamente uma frequência por outra conforme a amplitude observada.

Exigência de teste correspondente (§6.8): verificar os três casos, não apenas a
indefinição.

Referência metodológica: Cornelissen, G. (2014), *Cosinor-based rhythmometry*,
Theoretical Biology and Medical Modelling 11:16.

6.6 Descritor: vetor, não escalar. A medição mostra que **nenhuma fase isolada serve**:

- a fase em 1/(2T) tem 1,32% da potência AC no nominal, de modo que **qualquer limiar de
  10% a declararia indefinida mesmo na referência**;
- a fase em 1/T é **degenerada entre A e B**: as duas condições, fisicamente distintas,
  têm fase em 1/T idêntica a 4,9 × 10⁻⁹ rad e amplitude idêntica a 2,0 × 10⁻¹⁰. Um
  descritor assim não distingue duas condições que o experimento precisa distinguir.

Portanto o descritor de H1 é o **vetor** (RMS, A(1/(2T)), A(1/T), θ(1/(2T)), θ(1/T)), com
todos os componentes reportados.

O critério com base estatística está redigido em **6.6a** e tem, em todo este documento,
o **mesmo status**: proposta técnica revisada no REVIEW-03, **pendente de aprovação formal
do mantenedor** (decisão 14). Ver 11.14. Enquanto pendente, não se classifica a fase; o
limiar de 10% não é aplicado (6.6a).

6.7 Precisão numérica exigida pela métrica. O erro de discretização do ponto médio h = 0,2
na métrica de fase em 1/T é **1,65 × 10⁻⁴ rad** (não 2,53 × 10⁻³ rad, como afirmou a
primeira versão deste adendo; ver AUDIT-01-adendo §2). A ordem do ponto médio é 2, medida
por refinamento de passo. Regras:

- **visualização interativa e exploração preliminar:** ponto médio h = 0,2;
- **referência científica:** RK4 h = 0,01; verificação independente em RK4 h = 0,005;
- a precisão nominal **não caracteriza** as condições alteradas: medido em C1 k=1,
  Δfase(1/T) = 1,04e-3 rad, 6,3× o erro nominal. Toda conclusão deve ser verificada
  também nas condições alteradas;
- para dois resíduos R₁ < R₂ com erro numérico limitado por ε cada, a ordenação só
  está garantida se R₂ − R₁ > 2ε. Decisões de abstenção e rejeição próximas do
  limiar precisam do mesmo teste de estabilidade;
- **custo corrigido:** o ponto médio faz 2 avaliações de derivada por passo; o RK4
  faz 4. De h=0,2 para h=0,01 são ~40× mais avaliações, não 20×;
- catálogo determinístico deve ser pré-computado, evitando reintegração por realização
  de ruído;
- toda métrica de fase usada em conclusão deve ser calculada com **RK4 h = 0,01** ou com
  ponto médio e extrapolação de Richardson a partir de h = 0,2 e h = 0,1;
- qualquer comparação entre séries de passos diferentes deve ser feita **por coordenada
  temporal**, nunca por posição no array, com verificação de que a diferença de tempo é
  ≤ 10⁻⁹ UT. O descumprimento desta regra produziu o erro de 1682× registrado no adendo;
- o número de amostras da janela depende de h: 1000 em h = 0,2; 20000 em h = 0,01. A janela
  continua sendo o intervalo [200, 400) em UT; o que muda é a densidade.

6.8 Critério de aceitação da métrica — antes de H1, deve existir teste que verifique:
(a) que o descritor **distingue A de B** (teste de não degenerescência), o que é objetivo;
(b) que os **três casos** de 6.6a são distinguidos corretamente, e não apenas o antigo caso
de queda de potência: (i) indefinida por Z_f exatamente nulo; (ii) **não resolvida** por
A_f ≤ r_α, com r_α do ruído e não de uma convenção de limiar; (iii) **resolvida**, com a
semiabertura Δθ = arcsin(r_α/A_f) reportada. O teste deve usar ruído sintético de variância
conhecida para separar os três casos, e não apenas verificar que "não é indefinida";
(c) que a métrica é estável a uma mudança de h dentro da tolerância de 6.7.
**Não** se exige monotonicidade da fase em k: sistemas não lineares admitem relações não
monotônicas, e um requisito de monotonicidade poderia mascarar resultado negativo. A
monotonicidade é registrada como observação, não como critério.

## 7. Tolerâncias (fixadas antes de qualquer teste da T1)

[v1.1: "Ponto médio (h = 0,2) contra RK4 (h = 0,01), máximo absoluto de |E| e |I| em
[0; 400]: ≤ 0,005. Não alterar após a medição. Registro: 5,1 × 10⁻⁵ em t = 3000, no
aquecimento."]

7.1 Concordância entre integradores: ponto médio (h = 0,2) contra RK4 (h = 0,01), máximo
absoluto de |E| e |I| em [0, 400]: **≤ 0,005**, inalterado. Medido na condição nominal:
**1,574 × 10⁻⁴** (abaixo, portanto).

7.2 A mesma verificação deve ser feita **também nas condições alteradas** (C1 e C2, em
todas as intensidades de §5), com comparação **por coordenada temporal** (§6.7). Medição
vigente, com alinhamento correto: erro máximo entre 3,07 × 10⁻⁵ e 6,58 × 10⁻⁴ — isto é,
entre 0,003% e 0,152% do efeito do próprio mecanismo. O limite de 0,005 é respeitado com
folga em todos os oito casos.

[Correção de registro: a primeira versão desta seção, baseada no AUDIT-01, afirmava erro de
65% a 256% do efeito. Esse número era artefato de comparação entre índices de grades
diferentes, com inflação de 1682×. A afirmação é retirada. Ver AUDIT-01-adendo §1.]

7.3 Registros corrigidos de atribuição. A v1.1 atribuía "5,1 × 10⁻⁵ em t = 3000, no
aquecimento". Medições independentes:

| grandeza | valor |
|---|---|
| aquecimento ponto médio → 3000 UT, distância a A | **3,68 × 10⁻⁵** |
| RK4(3000) − A (ponto médio) | 3,68 × 10⁻⁵ |
| RK4(3000) − RK4(4000) | **5,12 × 10⁻⁵** |
| aquecimento ponto médio → 6000 UT, distância a A | 2,3 × 10⁻⁹ |

Nenhuma variante legítima do aquecimento produz 5,1 × 10⁻⁵. O número provavelmente se
refere a RK4(3000) − RK4(4000), que não é o critério do §7.1. A tolerância **não** é
alterada; altera-se apenas a atribuição do registro.

7.4 Estado inicial congelado. A constante `OFFICIAL_INITIAL` usada pelo gerador e pela
fixture não é idêntica bit a bit ao retorno de `warmUp()` em todos os ambientes: no
Node v22.22.3, `warmUp()` devolve 0.4385618150806916, 0.32347193171140676, enquanto a
constante é 0.4385618150806919, 0.32347193171140726 (diferença de 1,5 e 2 ulp; efeito na
trajetória de 400 UT: 9,4 × 10⁻¹⁶). A constante é legítima como valor congelado, mas o
texto deve dizer "≈ warmUp(), dentro de 4 ulp" e não "= warmUp()". Qualquer verificador
deve usar tolerância de 4 ulp ou 1 × 10⁻¹⁵, nunca igualdade exata.

7.5 Convergência do aquecimento: |estado(2000) − estado(3000)| ≤ 1 × 10⁻⁴, inalterado.
Registro: 8,3 × 10⁻⁶.

7.6 Invariância b − θE: diferença ≤ 1 × 10⁻¹² em todo o tempo, com e sem alteração,
inalterado. Registro: diferença exata, 0, nos dois casos — verificado também para pares
não exatamente representáveis (b = 0,1/θE = 2,6; b = 0,3/θE = 2,8; b = 0,7/θE = 3,2).

## 8. Critérios de aceitação da T1

1. Aquecimento a partir de (0; 0) reproduz a referência de fase A dentro da tolerância da
   seção 7. [v1.1: "reproduz o atrator A".] Observação (AUDIT-01 §A-3): como a tolerância
   de 0,005 é muito maior que a diferença entre integradores (3,7 × 10⁻⁵), este critério
   sozinho não distingue ponto médio de RK4; a verificação do integrador oficial deve ser
   complementada por teste de ordem de convergência.
2. Invariância b − θE verificada no arquivo real.
3. Ponto médio contra RK4 dentro de 0,005, com a fixture gerada na T1c.
4. Parâmetros e intensidades inválidos são rejeitados.
5. C2 usa NOMINAL.wEI como base, comprovado por teste com wEI de entrada diferente.
6. Testes em `tests/`, executados com `node --test`, sem dependências, importando o
   arquivo do repositório (não uma cópia).

## 9. Fixture (T1c)

- Gerada por script independente, em `tools/`, escrito em Python com RK4 explícito
  (h = 0,01), sem importar `core/`.
- O aquecimento é recalculado pelo script com seu próprio RK4, a partir de (0; 0) durante
  3000 UT, e o estado resultante é comparado ao valor da seção 4.7.
- Saída em `tests/fixtures/reference.json`: grade de 0,2 UT, 2001 pares E e I, metadados
  (parâmetros, condição de aquecimento, versão do SPEC, data, SHA-256 dos valores).
- A regra de ~300 linhas se aplica a código legível. Dados numéricos ficam fora dela.

## 10. Tarefas e estado

[v1.1: "T1a revisada. Não aprovada. Correções obrigatórias: (a) C2 deve usar NOMINAL.wEI
como base; (b) substituir o comentário 'condição inicial obrigatória' pela convenção da
seção 4; (c) criar warmUp() separado de simulate()."]

Redação vigente (v1.2). A tabela abaixo é a fonte de verdade do estado; o texto da v1.1
é mantido acima apenas como histórico.

| Tarefa | Arquivos | Implementação | Evidência | Estado |
|---|---|---|---|---|
| T1a | `core/model.mjs` (217 linhas) | correções (a), (b), (c) aplicadas | ordens locais 2 e 4 confirmadas; `node --test` 8/8 | **aprovada** como artefato computacional (2 aprovações no HANDOFF) |
| T1b | `tools/gerar_fixture.py` (156 linhas) | script Python independente | concordância JS↔Python em 10⁻¹⁶ | **aprovada** |
| T1c | `tests/fixtures/reference.json` | fixture RK4 h = 0,01 | blobs, tamanho e SHA-256 conferem; regeneração idêntica, exceto `generated_at` | **aprovada** quanto a integridade, procedência e reprodutibilidade |
| T1d-1 | `tests/model.test.mjs` (169 linhas) | 8 testes originais | reproduzido em clone limpo: 8/8 | **reprovada** como suficiência — ver AUDIT-01 §A-7 |
| T1d-2 | `tests/model.numerico.test.mjs` (novo) | 6 testes numéricos | `29a658f`→`d3e8dec`; `node --test` **21/21**; bateria de 9 mutações isoladas, **9/9 detectadas** | **aprovada** quanto a suficiência numérica |
| T1d-3 | `tests/model.contrato.test.mjs` (+130 linhas) | 5 testes de contrato (4.1–4.5) | `58d1512`; 12/12 no arquivo; captura **M10, M11, M12, M13**, que sobreviviam aos 21 | **aprovada** quanto a mutações de contrato |
| T1d-4 | `tests/model.numerico.test.mjs` | correção de ULP, janela completa de 2T, simetria complexa, `comparaAlinhado` | `58d1512`; **28/28**; **13/13 mutações detectadas** | **aprovada** |
| T1 (etapa) | — | — | `58d1512` | **aprovada** quanto ao artefato computacional; a aprovação formal de encerramento é do mantenedor |
| E1, E2 | `SPEC.md`, `HANDOFF.md`, `AUDIT/` | esta revisão | AUDIT-01 | propostas; dependem de aprovação do mantenedor |
| E3 | `tests/model.test.mjs` sobrescrito | **não necessário** | ver nota abaixo | **fechada** |
| T2 a T7 | — | não iniciadas | — | **bloqueadas** até aprovação da T1 revisada |

A divergência entre o §10 da v1.1 ("não aprovada") e o HANDOFF (duas aprovações da T1a)
fica registrada aqui de forma explícita, sem apagar nenhum dos dois textos.

**Estado verificável da suíte (13/12/2026, commit `58d1512`):** 28 testes, 28 aprovados,
em três arquivos — `model.test.mjs` (8 originais, preservados intactos), `model.numerico.test.mjs`
(8) e `model.contrato.test.mjs` (12). A T1d-2 do REVIEW-02 foi reproduzida independentemente:
os 21 testes do commit `d3e8dec` foram reexecutados e passaram 21/21.

**Retirada do achado A-3.** O AUDIT-01 §A-3 afirmava que, nas condições alteradas, o erro do
integrador excedia o efeito do mecanismo (razões de 65% a 256%), o que tornaria a métrica
inutilizável. O achado foi **retirado integralmente** em AUDIT-01-adendo §1: a comparação era
**por posição no array**, entre grades com passos diferentes — o mesmo erro que a auditoria
apontava no implementador. Comparada por coordenada temporal, a razão real é
4,227666 × 10⁻¹ contra 2,513314 × 10⁻⁴, isto é, **1682×** — o erro do integrador é cerca de
mil e seiscentas vezes **menor** que o efeito do mecanismo, não maior. **A-3 não é achado.**
O que permanece dele é uma **lacuna de teste** (comparação alinhada nas condições alteradas),
hoje coberta pelo teste 1.3 e pela função `comparaAlinhado` (`58d1512`).

**Sobre E3:** a tarefa consistiria em reescrever `tests/model.test.mjs`. Não foi executada
e **não precisa ser**: os 8 testes originais continuam válidos e passando, e a cobertura nova
entrou em arquivos separados, o que preserva o histórico em vez de sobrescrevê-lo. E3 é
**fechada por decisão técnica**, não por omissão.

**Mutações M10–M13 (todas corrigidas em `58d1512`):**

| mutação | teste de regressão | resultado antes | resultado agora |
|---|---|---|---|
| **M10** — sinal do controle `u` invertido | 4.1 (`u` entra só em dE/dt, sinal positivo, monotônico) | sobrevivia aos 21 | **detectada** |
| **M11** — C1 altera `b` **e** `P0` | 4.2 (`deepEqual` do objeto inteiro; intensidade efetiva = k, não 2k) | sobrevivia aos 21 | **detectada** |
| **M12** — `wIE` trocado por `wEE` em dI/dt | 4.3 (wEE não afeta dI/dt; parâmetros assimétricos) | sobrevivia aos 21 | **detectada** |
| **M13** — `b = b0 + k²` aplicado no simulador | 4.5 (intensidade correta em n = 1000, 1200 e 1800) | sobrevivia aos 21 | **detectada** |

## 11. Decisões [MANTENEDOR] pendentes

1. Destino da v1: este repositório é o destino e o canal de comunicação?
5. Reconstruir na v1 é estático?
10. Os commits de implementação serão feitos pela outra IA, uma tarefa por commit?
12. O legado permanece no repositório privado, e a produção Vercel não muda sem aprovação?
13. **Revisada na v1.2.** A v1.1 pedia aprovar "a convenção do atrator A e a verificação
    com o atrator B". A medição independente mostrou que A e B são fases da mesma órbita
    de período 2T (§4.7). A proposta vigente é: **A permanece referência oficial; B é uma
    referência de fase deslocada de T, usada para verificar sensibilidade a deslocamento
    de fase.** Requer aprovação explícita do mantenedor, porque muda o objeto da decisão
    original. Não há aprovação tácita.

    Redação ajustada após a contrarrevisão: a versão anterior deste item dizia "não existe
    segundo atrator", o que é mais forte do que a evidência permite. O que está demonstrado
    é que **A e B não são atratores distintos** — são fases da mesma órbita. Se existam
    outros atratores no espaço de estados é questão aberta (§4.9). A hipótese de trabalho é
    uma única órbita; a afirmação de unicidade global não é feita.

14. **Critério de "fase indefinida" (novo, pendente).** O limiar de 10% herdado da v1.1
    não tem fundamentação derivada e, aplicado a 1/(2T), declararia a fase indefinida até
    na referência nominal (1,32% da potência AC). Duas alternativas estão em avaliação:
    (a) substituir o limiar por critério baseado no erro padrão da estimativa do coeficiente
    (amplitude do harmônico contra amplitude dividida por sqrt(N) da janela);
    (b) manter um limiar, mas calculá-lo sobre a componente de maior amplitude disponível,
    não sobre a fundamental.
    O REVIEW-03 (13/12/2026) deu **aprovação parcial** a uma terceira formulação, que
    combina (a) e (c) e está redigida em **6.6a**: distingue fase matematicamente indefinida
    (Z_f = 0), estatisticamente **não resolvida** (a região de confiança de raio
    r_α ≈ 3,462σ/√N contém a origem) e estatisticamente **resolvida**.
    **Nenhuma das formulações está formalmente aprovada.** Aprovação técnica no parecer
    **não é** aprovação formal do mantenedor.
    Enquanto não houver decisão formal, o sistema **reporta todos os componentes do vetor de
    descritores** (§6.6) sem classificar a fase, e **não aplica** o limiar de 10%.

17. **Estatuto deste documento e local da especificação de H1 (decidido pelo mantenedor).**
    Fica estabelecido: (a) o `SPEC.md` é o único documento normativo; material de contexto,
    histórico intelectual e visão de longo prazo não altera especificação e não obriga
    implementação; (b) a especificação de H1 vive no próprio `SPEC.md`, em seção própria a
    ser criada (proposta: §13), **antes** de qualquer código de identificação; (c) nenhuma
    tarefa de H1 começa enquanto essa seção não existir e não for aprovada.

## 12. Registro de observações

[v1.1: "Varredura 6 × 6: 36 condições iniciais convergidas; dois atratores periódicos de
período T. De (0; 0), a convergência ocorre por volta de t ≈ 1600.
Erro ponto médio contra RK4 em t = 3000: 5,1 × 10⁻⁵."]

Redação vigente (v1.2):

- Varredura 6 × 6: 36 condições iniciais convergidas para **uma** órbita-limite de período
  200 UT; as contagens 20 e 16 correspondem a duas fases dessa órbita (§4.7).
  **Não se afirma unicidade global:** 236 condições testadas (36 da grade + 200
  quase-aleatórias) não mapeiam o espaço de estados. A afirmação correta é "A e B não são
  atratores distintos", e não "existe um único atrator".
- De (0; 0), a convergência ocorre por volta de t ≈ 1600.
- Erro ponto médio contra RK4 no aquecimento em t = 3000: **3,68 × 10⁻⁵**; a distância
  RK4(3000) − RK4(4000) é 5,12 × 10⁻⁵ (§7.3).
- Amostragem adicional de 200 condições quase-aleatórias em [0,1]²: nenhum outro regime
  encontrado, dentro da tolerância de 2 × 10⁻³ (AUDIT-01 §A-1).
- Escala de tempo da órbita: 2T = 200 UT. O primeiro harmônico de E na janela tem
  amplitude 0,104 em 1/T e 0,051 em 1/(2T) — a sub-harmônica **não** é desprezível.

Estes são registros de observação, não aprovações de critério.

## 13. Especificação de H1 — identificação mecanística por resíduos

Status: **proposta**. Esta seção existe porque a decisão 17 exige especificação normativa
antes de código. Nenhuma implementação de H1 começa enquanto esta seção não for aprovada.
Ela incorpora o Bloco C do REVIEW-02, com três pontos decididos pelo mantenedor
(documentados em 13.11).

### 13.1 Natureza do experimento e sua limitação mais séria

O gerador dos dados e o modelo usado pelo identificador são **o mesmo**. Isso é o que a
literatura chama de *inverse crime*. É aceitável como primeiro experimento controlado,
mas apenas sob declaração explícita, e apenas na etapa H1-A.

Conclusão científica admissível, no máximo:

> "Nas condições sintéticas investigadas, com um modelo Wilson–Cowan simplificado, um
> catálogo definido a priori e observações parciais sob ruído gaussiano, avaliou-se a
> capacidade de discriminar classes mecanísticas e de reconhecer ambiguidade."

É vedado afirmar: identificação de neurônios humanos, descoberta de mecanismos
neurológicos reais, solução geral do problema inverso, validação clínica, ou superioridade
neuro-simbólica sem comparação correspondente.

### 13.2 Observação

y_n = E(t_n) + ε_n,  ε_n ~ N(0, σ²), amostras independentes.

σ = ρ · S_ref, com S_ref = √[(1/N)ΣE_ref,n²] calculado na **referência nominal A**,
fixa, pública, independente do mecanismo verdadeiro.

Níveis: ρ ∈ {0 · 0,01 · 0,025 · 0,05 · 0,10 · 0,20}, rotulados R0–R5.

Estes são níveis **sintéticos experimentais**. Não representam níveis fisiológicos de
ruído e não podem ser apresentados como tal.

A população I permanece oculta ao identificador. Não se recorta y para [0,1]: o recorte
altera a distribuição do ruído e introduz viés. Estado simulado e observação ruidosa são
contratos distintos.

### 13.3 Gerador pseudoaleatório

PCG32, implementação versionada, ou alternativa equivalente declarada. Registrar:
algoritmo, versão, semente principal, identificador de fluxo, derivação de sementes,
transformação uniforme→gaussiana, ordem de consumo, commit.

Proibido depender de `Math.random()`. Sementes de calibração e de teste devem ser
disjuntas, e a partição não pode permitir inferir o rótulo pela semente.

Testes exigidos: reprodutibilidade bit a bit com mesma semente; disjunção de sementes;
independência da ordem de execução; sanidade de média e variância.

### 13.4 Resíduo e catálogo

R_j = √[(1/N)Σ(y_n − Ê_j,n)²] / S_ref, janela [200,400), N = 1000.

Sob ruído gaussiano independente de variância comum, minimizar R_j tem a mesma ordenação
que maximizar a verossimilhança. A distância **não** é probabilidade e não pode ser
apresentada como tal.

Catálogo: C0 com 1 candidato (k=0); C1, C2 e C3 com 4 intensidades cada; total **13
candidatos**. R_c = min_k R_c,k.

**Assimetria registrada:** classes com 4 candidatos têm vantagem de ajuste sobre C0 por
construção. Isso deve aparecer na calibração e na matriz de confusão, e não ser
compensado por escolha posterior de limiar.

O identificador não recebe a intensidade verdadeira nem o mecanismo verdadeiro.

### 13.5 Decisão: três estados, dois limiares

R_(1) = menor resíduo entre classes; R_(2) = menor resíduo de uma **classe diferente**
da vencedora. Duas intensidades da mesma classe **não** são mecanismos concorrentes.

- se R_(1) > τ_fit → **NO_COMPATIBLE_MODEL**;
- se R_(2) − R_(1) ≤ τ_margin → **AMBIGUOUS**;
- caso contrário → **IDENTIFIED**.

`NO_COMPATIBLE_MODEL` **não** prova a existência de um mecanismo desconhecido. Um ajuste
ruim pode vir de ruído excessivo, intensidade fora da grade, estado inicial incorreto,
erro numérico, alterações simultâneas ou discrepância de modelo. Afirmar "mecanismo
desconhecido" exige descartar essas alternativas.

### 13.6 Calibração seletiva — executável

Cobertura C = N_aceitos/N_total; risco seletivo R = N_erros_aceitos/N_aceitos.
Se N_aceitos = 0, R é **indefinido** — não zero.

Meta inicial proposta: risco seletivo ≤ 5% com confiança de 95%, maximizando cobertura.
Estes são **escolhas metodológicas**, não constantes universais.

**Sobre o mínimo de 59:** para zero erros em n resultados independentes aceitos, com
procedimento congelado, o limite superior binomial exato é p_sup = 1 − 0,05^(1/n).
Com n = 59, p_sup ≈ 4,95%. **Este número vale exclusivamente para o caso "nenhum erro"**
e não pode ser citado como garantia geral nem como margem de erro de uma porcentagem
observada. A cobertura tem intervalo de confiança próprio; cerca de 385 observações
independentes dão ±5 pontos percentuais a 95% no pior caso binomial.

A meta de risco ≤ 5% **não é atingível por construção**: ela é uma exigência empírica que
a calibração pode ou não satisfazer. Se não satisfizer, o resultado é negativo e registrado.

#### 13.6.1 Objeto da busca e forma funcional

A busca é sobre **dois escalares**, (τ_fit, τ_margin) ∈ T_fit × T_margin, com

- T_fit = {0,00; 0,01; …; 0,50} — passo 0,01, 51 valores; unidade: R normalizado por S_ref;
- T_margin = {0,00; 0,0025; 0,005; 0,010; 0,020} — 5 valores.

Grade declarada **antes** de qualquer execução de H1, no código, versionada, e não
ajustável após ver resultados. Total de configurações: 255.

**Limiares globais, não por nível de ruído.** Justificativa: um limiar por nível daria 5
graus de liberdade adicionais por escalar e permitiria que a calibração "comprasse" risco
baixo em níveis difíceis à custa de cobertura nula ali, sem que o relatório mostrasse isso
como escolha. Um limiar global é mais conservador e mais honesto: força a mesma regra em
todo o domínio. Se, ao final, a regra global tiver cobertura insuficiente, a conclusão
correta é que **o catálogo não separa as classes nesse domínio** — não que o limiar deva
ser reajustado.

#### 13.6.2 Tratamento de R0 (sem ruído)

Em R0 a variância é zero e a região de confiança de 13.6a colapsa a um ponto. Consequências:

- **r_α = 0**, de modo que a fase é sempre "resolvida" por 6.6a. Isso é artefato, não
  resultado: sem ruído, qualquer Z_f ≠ 0 passa o critério. R0 **não** pode ser usado para
  demonstrar que o critério de fase funciona.
- A repetição de uma execução idêntica em R0 **não** produz observação independente. Por
  isso R0 é avaliado **deterministicamente uma única vez por candidato** (13 execuções), e
  essa execução entra na calibração como **um** ponto, não como 800.
- Em R0, σ = 0 e a identificação é um problema de ajuste exato: qualquer erro de
  intensidade produz R > 0 detectável, e não há abstenção por margem devida a ruído.
- **R0 permanece no protocolo** porque é o controle que verifica se o pipeline recupera a
  verdade quando a verdade é perfeitamente observável. Falha em R0 é bug, não resultado
  estatístico.

#### 13.6.3 População que sustenta a meta

A meta de risco seletivo ≤ 5% é sustentada **exclusivamente pelo conjunto de calibração**,
e a certificação é feita **exclusivamente pelo conjunto de teste final**, com os limiares
congelados (13.6.5). População: **200 realizações de calibração por par (candidato, nível)**
em A, para R1–R5; R0 entra como 1 execução determinística por candidato.

Contagem efetiva da calibração: 13 candidatos × 5 níveis × 200 = 13.000 realizações,
mais 13 em R0. Total 13.013.

**Ressalva obrigatória:** essas realizações usam as **mesmas 13 trajetórias** do catálogo.
Elas medem incerteza estatística condicional ao catálogo; **não** medem generalização
(13.7). Também **não** são independentes entre níveis: o mesmo ruído não é reutilizado, mas
a trajetória é a mesma.

#### 13.6.4 Busca com controle de multiplicidade — e por que ela não basta

A busca avalia **255 configurações** sobre o mesmo conjunto de calibração. Escolher o máximo
de 255 coberturas (ou o mínimo de 255 riscos) e reportar aquele número como se fosse uma
única estimativa é **otimismo de seleção**: 255 tentativas sobreajustam o conjunto de
calibração, e o risco reportado será menor que o risco verdadeiro.

Tratamento, em três camadas, todas declaradas antes:

1. **Correção de multiplicidade na escolha.** O critério de seleção **não** maximiza
   cobertura bruta. Seleciona a configuração que maximiza o **limite inferior** do intervalo
   de confiança de 95% para cobertura, sujeita a que o **limite superior** de 95% para o
   risco seletivo seja ≤ 5%. Intervalos por método binomial exato (Clopper–Pearson).
   Usar o limite desfavorável, e não a estimativa pontual, absorve parte do otimismo de
   seleção.
2. **Certificação fora da amostra.** Os limiares escolhidos são **congelados** e aplicados
   ao conjunto de teste final, que não participou da busca. É o teste que **certifica**; a
   calibração apenas **escolhe**. Se o desempenho no teste for compatível com a meta, a meta
   é certificada; se não, o resultado é negativo.
3. **Declaração de que a correção é conservadora, não exata.** As três camadas não
   substituem um procedimento formal de controle de taxa de falsas descobertas. A escolha
   por intervalos desfavoráveis é **conservadora por construção** mas **não tem garantia
   de cobertura exata** sob seleção. Isso deve constar do relatório, na mesma seção dos
   números, e não em nota de rodapé.

**Proibido:** ajustar a grade de limiares depois de ver o conjunto de teste; reabrir a busca
porque o teste não confirmou; escolher entre as 255 configurações aquela que foi melhor no
teste. Qualquer uma dessas invalida a certificação.

#### 13.6.5 Congelamento e registro

Antes do teste final, registrar em artefato versionado: os 255 pares avaliados, as métricas
de cada um, a configuração escolhida e a semente. O conjunto de teste usa **sementes
disjuntas** das da calibração (13.3). O relatório apresenta, para a configuração
congelada: cobertura com IC 95% **no teste**, risco seletivo com IC 95% **no teste**, e a
diferença calibração − teste com seu IC. Uma diferença sistemática grande é **evidência de
sobreajuste de seleção** e deve ser reportada como tal, não explicada.

### 13.7 Partição: três dimensões, não uma

As 236 condições iniciais **não** são 236 sistemas independentes: elas convergem para a
mesma órbita (§4.7). Separá-las aleatoriamente em treino e teste produz
**pseudorreplicação**. A partição distingue:

1. **condições iniciais** — robustez dinâmica;
2. **mecanismos e intensidades** — discriminação;
3. **realizações de ruído** — incerteza estatística condicional.

Referência A para desenvolvimento e calibração. Referência B para avaliação separada da
sensibilidade à fase, com limiares **congelados**.

Desenvolvimento 100 / calibração 200 / teste final 500 realizações por candidato e nível.
Total em A: 13 × 5 × 800 = **52.000 observações**.

**Ressalva obrigatória (decisão do mantenedor, 13/12/2026):** 52.000 realizações de ruído
sobre as mesmas trajetórias medem incerteza estatística, **não generalização**. Nenhum
relatório pode apresentar esse volume como evidência de generalização para outros
mecanismos, outras condições iniciais ou outros modelos. Custo computacional medido:
≈ 28 s com catálogo pré-computado (13.2 ms por simulação completa; 0,54 ms por
realização de ruído). O fator limitante é o desenho, não o tempo de máquina.

A condição sem ruído (R0) é avaliada deterministicamente; repetições idênticas sem ruído
não contam como evidência independente.

### 13.8 Não vazamento — por código, não por disciplina

Fluxo: configuração verdadeira → simulador → operador de observação → dados públicos →
identificador → predição → avaliador independente. A configuração verdadeira chega ao
avaliador **sem passar pelo identificador**.

Contrato: `identify({ observations, samplingTimes, publicCatalog, calibration })`.

O identificador não pode receber `trueMechanism`, `trueIntensity`, `trueParameters`,
`hiddenInhibitoryState` ou `groundTruth`. A referência nominal A é conhecimento prévio
público declarado; o estado oculto daquela execução **não** é.

Testes exigidos:
- **NV-01** permutar rótulos verdadeiros preservando observações → predições idênticas;
- **NV-02** alterar só metadados privados de intensidade → predições idênticas;
- **NV-03** remover/alterar a trajetória de I → identificador funciona igual;
- **NV-04** executar o identificador em processo separado, com mensagem serializada
  contendo apenas dados públicos;
- **NV-05** permutar nomes de arquivo, identificadores e sementes → decisões preservadas;
- **NV-06** permutar a ordem do catálogo → classe vencedora preservada quando houver
  separação; empates viram abstenção.

Estes testes são evidência **contra vazamento acidental**. Uma função pura isolada não
prova ausência absoluta de dependências indevidas, e isso deve constar do relatório.

### 13.9 Etapas experimentais

- **H1-A** — especificação correta (mesmo modelo, mesmo catálogo). Primeira etapa
  obrigatória; sujeita ao *inverse crime* declarado em 13.1.
- **H1-B** — independência numérica: gerador e catálogo com integradores distintos.
- **H1-C** — generalização entre **intensidades ausentes da grade** (interpolação dentro da
  família mecanística conhecida): o mecanismo é um de C0–C3, mas k ∉ {0,25; 0,5; 0,75; 1}.
  Pergunta: o identificador generaliza entre intensidades, ou apenas memoriza a grade?
- **H1-C2** — **mecanismos fora do catálogo**. Ver 13.9.1 e 13.9.2: são **dois experimentos
  distintos**, e devem ser relatados sob títulos separados, mesmo que compartilhem a
  estatística de avaliação.

#### 13.9.1 Discrepância paramétrica

O mecanismo **pertence** a uma classe do catálogo (por exemplo, é C1), mas o valor do
parâmetro **não** é o da grade de intensidades — nem um valor intermediário de 13.9 —, ou o
valor de um parâmetro estrutural difere do nominal (τE, τI, wII, θI).

Perguntas próprias:
- o identificador reconhece a **classe** correta, admitindo erro de intensidade, ou se
  abstém?
- a taxa de acerto cai com a **distância** entre o parâmetro verdadeiro e a grade?
- o resíduo R_(1) cresce de forma **monótona** com essa distância? (registrado como
  observação, não como critério — §6.8)
- **acoplamento com a intensidade:** uma discrepância fraca pode ser absorvida por uma
  intensidade vizinha da grade, e isso é um **erro de intensidade**, não de classe.

Neste experimento existe uma **classe verdadeira** e ela é do catálogo. A abstenção aqui é
uma **falha de generalização**, não uma resposta correta.

#### 13.9.2 Mecanismos fora do catálogo

O mecanismo **não pertence** a nenhuma classe de C0–C3: combinação simultânea de duas
alterações, mecanismo estruturalmente diferente, ou discrepância de modelo.

Perguntas próprias:
- a abstenção (`NO_COMPATIBLE_MODEL`) é **correta** aqui? Neste experimento a abstenção é o
  **acerto**, e identificá-lo como uma classe do catálogo é **falso positivo**.
- o resíduo R_(1) é maior que em 13.9.1? Isso separa "mecanismo errado" de "intensidade
  errada".
- **taxa de falsa identificação confiante** — a métrica principal desta etapa: com que
  frequência o sistema aponta uma classe do catálogo com margem ampla quando a verdade não
  está no catálogo?

**Assimetria obrigatória de avaliação:** em 13.9.1 a abstenção conta como erro; em 13.9.2
conta como acerto. **As duas taxas não podem ser somadas** numa única "taxa de abstenção",
porque têm significados opostos. Este é o erro de relato mais provável desta etapa e fica
proibido por esta seção.

**Contraexemplo obrigatório em H1-C2:** uma redução de θE equivalente a um aumento de b
tem trajetória estruturalmente idêntica a C1. O sistema **não** deve rejeitá-la como
desconhecida só porque o rótulo interno é diferente — deve reconhecer a classe de
equivalência. Isso é a tese central aplicada ao próprio catálogo.

### 13.10 Fase: a variável de confusão descoberta

A e B são fases da mesma órbita (§4.7). Uma observação gerada a partir de B difere de
candidatos iniciados em A **sem qualquer alteração mecanística**. Isso é uma variável de
confusão que pode produzir falso positivo em C0.

Experimentos previstos (declarados, **fora do escopo imediato** — decisão do mantenedor):
- **H1-P1** fase conhecida (referência correta);
- **H1-P2** fase desconhecida: R_c = min_{k,φ} R_c,k,φ com φ ∈ {A,B};
- **H1-P3** fase incorretamente especificada (gerador em B, identificador supõe A);
- **H1-P4** estimar a fase usando apenas a janela [0,200) e identificar em [200,400).

Sinais de alarme a reportar em todos: falsos positivos em C0, confusão entre mecanismos,
taxa de abstenção, cobertura, risco seletivo e ganho informacional da janela pré-alteração.

### 13.11 Decisões do mantenedor incorporadas (13/12/2026)

1. **Custo:** não há objeção de custo computacional. Medição: ≈ 28 s para 52.000
   realizações. A primeira objeção da auditoria (inflação de custo) foi **retirada**.
2. **Mínimo de 59:** entra com a ressalva de 13.6 — vale apenas para zero erros com
   procedimento congelado.
3. **H1-P:** entra como experimento futuro **declarado**, não como requisito desta seção.

