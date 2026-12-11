# ENIGMA · Especificação v1.1

Status: substitui a v1. Muda o protocolo (seção 4) e a definição da inibição (seção 5).
Itens [MANTENEDOR] pendentes estão na seção 11. Nenhuma tarefa de implementação deve
usar o protocolo da v1, porque ele assumia um transitório que não decai.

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

4.1 Integrador de produção: ponto médio, h = 0,2 UT. A referência RK4 (h = 0,01) é
usada apenas como verificação.

4.2 Aquecimento: a partir de E(0) = I(0) = 0, integrar 3000 UT com parâmetros nominais,
sem alteração e sem controle. Como 3000 é múltiplo de T = 100, o estado em t = 3000 tem
a mesma fase de P(t) que t = 0.

4.3 Estado inicial oficial do protocolo: o estado obtido em 4.2. Esse estado é o
ponto de partida em t = 0 da simulação de protocolo.

4.4 Duração da simulação de protocolo: 400 UT, de t = 0 a t = 400.

4.5 Alteração: exatamente a partir de t = 200 (amostra 1000 de 2001).

4.6 Janela de avaliação de RMS e fase: [200, 400].

4.7 Convenção de referência. Uma varredura de 36 condições iniciais (grade 6 × 6 com
valores {0; 0,1; 0,2; 0,3; 0,5; 0,8}) encontrou dois atratores periódicos de período T:
- atrator A, alcançado por 20 pontos, incluindo (0; 0): E = 0,43856182, I = 0,32347193;
- atrator B, alcançado por 16 pontos, incluindo (0,1; 0,1): E = 0,17823759, I = 0,17714442.

A referência do projeto é o atrator A, definido pela bacia de (0; 0). Essa escolha é
uma convenção declarada, não uma otimização. Nenhum resultado pode ser apresentado
como "a dinâmica do modelo" sem indicar que existe o atrator B.

4.8 Verificação de robustez: H1 e H2 devem ser executados também a partir do atrator B
e reportados separadamente. A referência continua sendo A.

4.9 Limitação: a grade 6 × 6 não é exaustiva. A afirmação "dois atratores" vale para os
pontos testados. A bacia completa não foi mapeada e não deve ser descrita como tal.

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

- RMS: raiz da média quadrática de E − média(E) na janela [200, 400].
- Fase: fase do coeficiente de Fourier de E na janela [200, 400], no bin de frequência 1/T.
  A diferença entre a fase da alteração e a da referência é circular, em radianos, no
  intervalo (−π, π].
- Fase indefinida, exibida como "não definida", quando a potência do bin 1/T for menor
  que 10% da potência total da janela.

## 7. Tolerâncias (fixadas antes de qualquer teste da T1)

- Ponto médio (h = 0,2) contra RK4 (h = 0,01), máximo absoluto de |E| e |I| em [0; 400]:
  ≤ 0,005. Não alterar após a medição. Registro: 5,1 × 10⁻⁵ em t = 3000, no aquecimento.
- Convergência do aquecimento: |estado(2000) − estado(3000)| ≤ 1 × 10⁻⁴.
  Registro: 8,3 × 10⁻⁶.
- Invariância b − θE: diferença ≤ 1 × 10⁻¹² em todo o tempo, com e sem alteração.
  Registro: diferença exata, 0, nos dois casos.

## 8. Critérios de aceitação da T1

1. Aquecimento a partir de (0; 0) reproduz o atrator A dentro da tolerância da seção 7.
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

- T1a (`core/model.mjs`): revisada. Não aprovada. Correções obrigatórias:
  (a) C2 deve usar NOMINAL.wEI como base;
  (b) substituir o comentário "condição inicial obrigatória" pela convenção da seção 4;
  (c) criar `warmUp()` separado de `simulate()`, conforme a seção 4.2.
- T1b (`tools/gerar_fixture.py` + HANDOFF.md): script independente.
- T1c (`tests/fixtures/reference.json` + HANDOFF.md): fixture gerada pelo script.
- T1d (`tests/model.test.mjs` + HANDOFF.md): testes persistentes da seção 8.
- T2 a T7: como na v1, sem alteração. T2 só começa após T1 aprovada.

## 11. Decisões [MANTENEDOR] pendentes

1. Destino da v1: este repositório é o destino e o canal de comunicação?
5. Reconstruir na v1 é estático?
10. Os commits de implementação serão feitos pela outra IA, uma tarefa por commit?
12. O legado permanece no repositório privado, e a produção Vercel não muda sem aprovação?
13. Aprovar a convenção do atrator A (seção 4.7) e a verificação com o atrator B (seção 4.8).

## 12. Registro de observações

- Varredura 6 × 6: 36 condições iniciais convergidas; dois atratores periódicos de período T.
- De (0; 0), a convergência ocorre por volta de t ≈ 1600.
- Erro ponto médio contra RK4 em t = 3000: 5,1 × 10⁻⁵.

Estes são registros de observação, não aprovações de critério.
