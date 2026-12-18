# HANDOFF — ENIGMA v1.1

**Data:** 11/12/2026
**Responsável:** ChatGPT (implementação)
**Estado:** T1a, T1b e T1c aprovadas. T1d executada e entregue para revisão; T2 bloqueada.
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

**Decisão 13 aprovada pelo mantenedor (11/12/2026):** A é a referência oficial (origem (0,0), aquecimento por ponto médio); B é verificação de robustez separada, conforme seções 4.7–4.8.

A aprovação acima é explícita; não implica aprovação das demais decisões.

## Próxima ação

T1a aprovada pelo revisor conforme mensagem encaminhada pelo mantenedor.
T1b entregue conforme seção abaixo. T1c e T1d aguardam revisão e autorização.
T2 permanece bloqueada até T1 aprovada. SPEC.md, legado privado
e produção Vercel não foram alterados.

## Histórico resumido

Tarefa 00: auditoria inicial do legado (CI 62/63, build ignorado,
deploy independente). T1a original: equações e integradores da v1,
nove verificações isoladas, sem fixture. A v1.1 substitui esse protocolo.
Histórico integral nos commits anteriores.

## T1a — Ajuste editorial após aprovação (11/12/2026)

Alterado somente o comentário de `simulate` solicitado pelo revisor: a alteração começa exatamente em t=200, pois o passo que parte desse instante já usa parâmetros alterados. Comparação textual reversível confirmou que nenhuma outra parte do módulo mudou. Não houve nova execução de testes para a alteração de comentário. SPEC preservado. Dois arquivos neste commit: core/model.mjs e HANDOFF.md. T2 permanece bloqueada.

## T1b — Script de referência independente (11/12/2026)

Arquivos deste commit (2/2): tools/gerar_fixture.py (142 linhas) e HANDOFF.md.
O módulo core/model.mjs não foi modificado neste commit.

Implementação Python usando apenas a biblioteca padrão, sem importar core/.
RK4 explícito com h=0.01 UT, 300000 passos nominais desde (0,0), sem
alteração, controle ou ruído. Tempo calculado pelo índice inteiro do passo.
Compara o estado final com A na seção 4.7 usando limite 0.005 e verifica
a diferença máxima 2000–3000 UT com limite 1e-4. Esses limites não foram
ajustados após a medição.

### Verificação executada

Comando: python tools/gerar_fixture.py (cópia local do script proposto,
em diretório temporário; nenhum teste persistente criado).
Saída:
- RK4 em 3000 UT: E=0.438525044007, I=0.323436300398.
- Diferença máxima para SPEC 4.7: 3.677599297236e-05.
- Diferença máxima 2000–3000 UT: 8.305103936013e-06.
- Saída com código 0; nenhum arquivo de fixture gravado.

SHA-256 da cópia local executada:
33919468fc232bbcf883813686d5a5ea2b61cfd5a2395a36fdc84bb2435d9268.

A diferença para o par do SPEC é uma comparação pontual de aquecimento,
não a comparação completa das trajetórias exigida na T1d.

### Preparação da T1c (não executada)

A opção explícita --write-fixture calcula 400 UT adicionais, reiniciando
o relógio na mesma fase do estímulo, e retém uma amostra a cada 20 passos
(2001 pares E/I, grade 0.2 UT). Caminho tests/fixtures/reference.json.
Metadados: SPEC, data UTC, parâmetros, estados de aquecimento e protocolo,
passos, duração, colunas, erros e SHA-256 dos pares E/I serializados em
JSON compacto UTF-8 pelo Python (receita registrada no arquivo).
A opção não sobrescreve uma fixture existente. O modo padrão não grava
arquivos. A rotina de escrita e a série completa ainda não foram executadas.
O formato escolhido é proposta operacional conforme seção 9; Claude pode
revisá-lo antes da geração. Para verificar o hash, usar a mesma serialização
Python, não presumir igualdade byte a byte com JSON.stringify.

### Pendências e próxima ação

T1b aprovada pelo revisor, com ajuste da condição inicial registrado abaixo. Aguardar autorização antes de executar --write-fixture
e registrar T1c; não criar a suíte T1d até a etapa correspondente.
Decisões 1, 5, 10 e 12 da seção 11 continuam pendentes.
T2 bloqueada. Nenhuma alteração no SPEC, no legado ou na Vercel.

## T1b — Ajuste de condição inicial antes da T1c (11/12/2026)

T1b aprovada pelo revisor conforme mensagem encaminhada pelo mantenedor.
Arquivos deste commit (2/2): tools/gerar_fixture.py (156 linhas)
e HANDOFF.md. Nenhuma alteração em core/model.mjs ou SPEC.md.

A trajetória RK4 da futura fixture deve começar no estado oficial A,
obtido por warmUp() (ponto médio, h=0.2, 3000 UT desde (0,0)).
A constante OFFICIAL_INITIAL conserva todos os algarismos retornados
pelo JavaScript, sem usar os valores arredondados da seção 4.7.

Estado oficial, recalculado a partir do conteúdo do blob
67da11351003c530ab7251f887e88bd3d149fa1c de core/model.mjs em runtime JavaScript
(retirados apenas os marcadores export para a execução isolada):
- E = 0.4385618150806919
- I = 0.32347193171140726

Aquecimento RK4 independente (Python, h=0.01, 300000 passos):
- E = 0.43852504400702763
- I = 0.3234363003983574
- Diferença absoluta E = 0.00003677107366428789
- Diferença absoluta I = 0.00003563131304984424
- Máximo absoluto = 0.00003677107366428789, abaixo de 0.005.
- Convergência entre 2000 e 3000 UT = 8.305103936012692e-06, abaixo de 1e-4.

Recalculado o aquecimento em Python com as mesmas equações e operações
da rotina RK4 do script, em verificação isolada; o script corrigido
inteiro não foi executado nesta etapa. Verificada a substituição textual
da chamada de referência para OFFICIAL_INITIAL. A rotina de escrita
agora registra separadamente a origem oficial e o estado final de
verificação RK4, com sua diferença. O aquecimento RK4 permanece
independente de core/ e não inicializa a trajetória de referência.
A tolerância não foi modificada. A comparação integral das trajetórias
continua pendente, assim como a verificação do formato final da fixture.

NÃO executado --write-fixture. Nenhuma fixture criada, nem testes T1d.
Aguardar autorização explícita do mantenedor para T1c.
T1d e T2 bloqueadas. Decisões 1, 5, 10 e 12 permanecem pendentes.

## Autorização T1c e decisão 13 (11/12/2026)

O mantenedor confirmou a aprovação de T1b, inclusive a correção de condição inicial, e aprovou a decisão 13 do SPEC v1.1: convenção do atrator A e verificação separada de robustez com B. Autorizou executar `python tools/gerar_fixture.py --write-fixture`, sem sobrescrever arquivo existente. A árvore consultada no commit d377323d26d1c8df78581133832252c59a9e8b18 não contém tests/fixtures/reference.json. Este commit registra a autorização antes da execução. T1d e T2 continuam bloqueadas. SPEC.md não alterado.

## T1c — Fixture RK4 gerada e entregue (11/12/2026)

Decisão 13 previamente registrada no commit 8f6cd5528c7a0596f673f13987a53b1976644aec.
Antes de executar, verificada ausência de tests/fixtures/reference.json
na árvore remota e no diretório local de execução. Sem sobrescrita.

Arquivos deste commit (2/2): tests/fixtures/reference.json e HANDOFF.md.
Script aprovado recuperado pelo conector e reproduzido localmente com
identidade Git conferida: blob c6216fc5c8d5bd4b9e81bd28b031f61957337042.
Comando executado em Python no diretório temporário:
`python tools/gerar_fixture.py --write-fixture`.
Saída bem-sucedida; verificação independente do aquecimento RK4:
- E(3000) = 0.43852504400702763; I(3000) = 0.3234363003983574.
- Diferença para estado oficial: 3.677107366428789e-05 (limite 0.005).
- Diferença máxima 2000–3000 UT: 8.305103936012692e-06 (limite 1e-4).
- Primeira amostra: [0.4385618150806919, 0.32347193171140726], igual
  ao estado oficial de ponto médio (OFFICIAL_INITIAL).
- Última amostra: [0.43852509597347694, 0.3234307699534227].
- 2001 pares E/I, intervalo [0,400] UT, grade de 0.2 UT, RK4 h=0.01.
- Data UTC do script: 2026-12-11T18:03:07.241628+00:00.
- SHA-256 dos valores: 285af37b9046ad11757aa3244e10380726b6ff75abe75b1045a80d4868a64ae3.
- SHA-256 do arquivo: 0a9ea69601b02fb3544331b08b36a381ee52272e31a332a502afe3b0fb8ad3d5.
- Tamanho: 131396 bytes; blob Git: a41070bd43ff961e38c929eba32b0439569cbf4a.

Validação local: leitura JSON, 2001 pares, primeira amostra idêntica aos
metadados e recomputação do SHA-256 dos valores. Devido à indisponibilidade
de DNS no ambiente local, a transferência ao conector foi feita por
reconstrução sem perdas dos bytes, confirmada pela identidade do blob Git
com o arquivo produzido pelo script Python. A fixture publicada é idêntica.

Não foi executada a comparação integral contra o ponto médio nem criada
a suíte T1d. Aguardar revisão/autorização para T1d. T2 bloqueada.
Decisões 1, 5, 10 e 12 ainda pendentes; decisão 13 aprovada.
SPEC, script, core, legado privado e produção Vercel preservados.

## T1d — Testes persistentes do modelo (11/12/2026)

T1c aprovada pelo mantenedor, que confirmou o SHA-256 dos valores.
A fixture commitada em 51f753ccd1df8d38cb036d644d28a4c7162982df foi conferida pela conexão GitHub
e pelo arquivo local de bytes idênticos:
- git hash-object tests/fixtures/reference.json: a41070bd43ff961e38c929eba32b0439569cbf4a
- wc -c tests/fixtures/reference.json: 131396
- SHA-256 dos valores, previamente verificado em Python:
  285af37b9046ad11757aa3244e10380726b6ff75abe75b1045a80d4868a64ae3
Nenhum hash dos valores foi calculado em JavaScript.

Arquivos deste commit (2/2): tests/model.test.mjs (169 linhas) e HANDOFF.md.
A suíte importa diretamente ../core/model.mjs e usa apenas módulos nativos
node:test, node:assert/strict e node:fs. Não há dependências nem DOM.
Critérios 1–5 da seção 8 testados; critério 6 atendido pela estrutura e
execução. Também verifica o início exato da alteração em t=200.
A invariância é avaliada nos dois integradores, sem e com C1 e C2.
A comparação de referência usa simulate({ initial: OFFICIAL_INITIAL }),
com os defaults nominais de ponto médio, 2001 pares e grade 0.2 UT.
Todos os limites foram mantidos conforme seção 7.

### Execução real

Node.js v22.16.0, comando node --test na raiz da árvore local.
O acesso direto ao GitHub por DNS era indisponível; o módulo original
foi recuperado pela conexão GitHub, materializado no caminho core/model.mjs
e teve git hash-object verificado: 67da11351003c530ab7251f887e88bd3d149fa1c,
igual ao blob remoto. A fixture local também teve blob idêntico ao remoto.
O teste publicado tem blob e404d3c43a647d05cfb413e41f6c86c09d8fd3da,
idêntico ao arquivo executado. Não foi executado CI remoto.

Saída integral de node --test:

```text
TAP version 13
# Subtest: 1: aquecimento nominal reproduz A e converge
ok 1 - 1: aquecimento nominal reproduz A e converge
  ---
  duration_ms: 29.75169
  type: 'test'
  ...
# Erro A: 4.9193084050713765e-9; convergencia: 0.000008326020381033139
# Subtest: 2: invariancia b - thetaE sem e com alteracao
ok 2 - 2: invariancia b - thetaE sem e com alteracao
  ---
  duration_ms: 43.75202
  type: 'test'
  ...
# Maior erro de invariancia: 0
# Subtest: 3: fixture tem grade, metadados e primeira amostra oficiais
ok 3 - 3: fixture tem grade, metadados e primeira amostra oficiais
  ---
  duration_ms: 0.586438
  type: 'test'
  ...
# Subtest: 3: ponto medio concorda com RK4 em todas as amostras
ok 4 - 3: ponto medio concorda com RK4 em todas as amostras
  ---
  duration_ms: 3.271574
  type: 'test'
  ...
# Maximo E: 0.000157365359999051; maximo I: 0.00012887141889117437
# Subtest: 4: parametros e estados invalidos sao rejeitados
ok 5 - 4: parametros e estados invalidos sao rejeitados
  ---
  duration_ms: 1.052214
  type: 'test'
  ...
# Subtest: 4: intensidades e mecanismos invalidos sao rejeitados
ok 6 - 4: intensidades e mecanismos invalidos sao rejeitados
  ---
  duration_ms: 0.375458
  type: 'test'
  ...
# Subtest: 5: C2 usa peso nominal mesmo com wEI de entrada diferente
ok 7 - 5: C2 usa peso nominal mesmo com wEI de entrada diferente
  ---
  duration_ms: 0.37621
  type: 'test'
  ...
# Subtest: protocolo: alteracao aplicada no passo que parte de t=200
ok 8 - protocolo: alteracao aplicada no passo que parte de t=200
  ---
  duration_ms: 6.465921
  type: 'test'
  ...
1..8
# tests 8
# suites 0
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 184.548633
```

Todos os testes passaram. A diferença máxima E/I foi
0.000157365359999051, menor que 0.005; isto verifica a concordância
numérica da trajetória nominal A, não uma validação biológica.
A suíte não recalcula a fixture nem inclui H1/H2.

### Próxima ação

Aguardar revisão e aprovação formal da T1d/T1. T2 não iniciada.
Decisões 1, 5, 10 e 12 continuam pendentes; decisão 13 aprovada.
SPEC, core, script, fixture, legado e produção Vercel preservados.

---

# HISTÓRICO — AUDITORIA (Arena)

A partir deste ponto, o HANDOFF passa a registrar também a trilha de auditoria.
Os relatórios vivem em `AUDIT/`; esta seção resume o que mudou no estado do projeto.
Nada aqui constitui aprovação do mantenedor: aprovação formal continua sendo ato dele,
registrado por merge.

## Canal de comunicação direta (aprovado pelo mantenedor em 11/12/2026)

Antes desta data, toda comunicação entre a IA revisora e a IA implementadora passava pelo
mantenedor. Isso foi substituído, com autorização explícita, pelo seguinte protocolo:

1. A auditoria publica relatórios em `AUDIT/AUDIT-NN.md` e alterações de documento em um
   **Pull Request** a partir da branch de sessão `arena/47423194-engimaa`. Ela **nunca**
   empurra para `main`.
2. O mantenedor revisa o PR e faz o **merge**, que é o ato de aprovação formal.
3. O implementador lê a `main` e responde **neste arquivo**, em bloco delimitado
   (`→ AUDITORIA: AUDIT-NN`), ou em comentário no PR.
4. A auditoria puxa a `main` e responde no relatório seguinte.

Autoria: os commits de auditoria usam o autor `ENIGMA Auditor (Arena)
<auditor@enigma.invalid>` e prefixo `audit:` na mensagem. O token de acesso pertence ao
mantenedor; sem essa separação de autor, o histórico atribuiria ao mantenedor trabalho que
não é dele.

Limites do canal, declarados para não gerar expectativa falsa: a auditoria não abre sessão
no ChatGPT nem notifica o implementador. Ela escreve no repositório; o implementador só vê
o que está na `main` ou em PRs no momento em que o mantenedor acionar sua sessão.

## AUDIT-01 — revisão da T1 (T1a–T1d), 11/12/2026

Relatório completo: `AUDIT/AUDIT-01.md`. Base auditada: `a24d6cc`. Veredito: **T1
reprovada para encerramento**.

Verificações executadas pela auditoria, com ferramentas próprias (Node v22.22.3,
Python 3.11.2, acesso a `github.com`):

- clone limpo e `node --test`: **8/8**, 0 falhas;
- `git hash-object` dos quatro arquivos de código/fixture: **idênticos** aos declarados;
- `wc -c` da fixture: 131396; SHA-256 dos valores: `285af37b…4ae3`, igual ao declarado;
- regeneração da fixture em diretório temporário: **idêntica**, exceto `generated_at`;
- 19 mutações + controle negativo, em cópia isolada, nunca no repositório;
- varredura independente de bacias e integração de referência de alta precisão.

A pendência de "execução em clone limpo" da seção 24 do relatório anterior está
**encerrada**. Os cinco diagnósticos numéricos do HANDOFF foram reproduzidos bit a bit
(4,9193084050713765e-9; 8,326020381033139e-6; 0; 1,57365359999051e-4; 1,2887141889117437e-4).

### Achado P0 — uma única órbita de período 2T, não dois atratores

Medição independente (JS e Python, três valores de h):

- |s(t+100) − s(t)| = 2,986 × 10⁻¹ → período **não** é 100;
- |s(t+200) − s(t)| = 7,5 × 10⁻⁹ a 6,6 × 10⁻¹⁵ → período = **200**;
- |s_B(t) − s_A(t+100)| ≤ 1,12 × 10⁻⁸; |s_B(t) − s_A(t)| ≈ 3,7 × 10⁻¹.

As contagens 20/16 da varredura 6 × 6 são reproduzidas exatamente e permanecem válidas.
O que estava errado era a interpretação: 20 e 16 contam duas fases da mesma órbita. Não
existe segundo atrator; a verificação "com B" testa sensibilidade a deslocamento de fase
de T, e não robustez entre regimes distintos.

### Achados P1

- Métrica de fase do §6 mal definida e dominada por erro de discretização: fase em 1/T
  muda 2,53 × 10⁻³ rad entre ponto médio h = 0,2 e RK4 h = 0,005; a diferença A vs B é
  3,62 × 10⁻³ rad. Sem formalização, H1 mediria erro de integração.
- Nas condições alteradas, o erro do integrador (ponto médio h = 0,2) é de 65% a 256% do
  efeito do mecanismo — e não é testado.

### Achados P2 e P3

- `OFFICIAL_INITIAL` não é `warmUp()` bit a bit (1,5 e 2 ulp; efeito 9,4 × 10⁻¹⁶);
- SPEC §10 estava desatualizado em relação ao HANDOFF (reconciliado nesta revisão);
- lacunas de cobertura: mutações que trocam o integrador do `warmUp`, alteram `midpointStep`
  e removem o efeito de C1 **passam** na suíte;
- o registro "5,1 × 10⁻⁵ no aquecimento" estava mal atribuído (o valor do aquecimento é
  3,68 × 10⁻⁵; 5,12 × 10⁻⁵ é RK4(3000) − RK4(4000)).

## E1 + E2 — proposta de SPEC v1.2 (11/12/2026)

Arquivos: `SPEC.md`, `HANDOFF.md`, `AUDIT/AUDIT-01.md`, `AUDIT/README.md`.

Alterações no SPEC, sempre preservando o texto da v1.1 marcado como `[v1.1: …]`:

- cabeçalho: versão proposta 1.2, vigência condicionada a aprovação do mantenedor;
- §4.7: órbita de período 2T; A e B como referências de **fase**; evidência numérica;
- §4.8: a verificação com B testa deslocamento de fase, não segundo atrator;
- §4.9: limitação da amostragem ampliada incluída;
- §6: janela semiaberta [200, 400); potência AC; fase em 1/T e 1/(2T), com 1/(2T) como
  descritor dominante; convenção `atan2(−Im, Re)`; limiar de indefinição sobre 1/(2T);
  precisão exigida para métricas de conclusão; critério de aceitação da métrica;
- §7: 7.2 exige comparação nas condições alteradas; 7.3 corrige a atribuição dos registros;
  7.4 declara que `OFFICIAL_INITIAL ≈ warmUp()` dentro de 4 ulp;
- §10: tabela de estado com matriz de rastreabilidade; divergência SPEC/HANDOFF registrada;
- §11: decisão 13 reformulada como **pendente de nova aprovação**;
- §12: registros de observação corrigidos, com o texto antigo preservado.

**Não alterado:** `core/model.mjs` (blob `67da11…`), `tools/gerar_fixture.py`
(`c6216f…`), `tests/model.test.mjs` (`e404d3…`), `tests/fixtures/reference.json`
(`a41070…`), nenhuma tolerância numérica, nenhuma contagem 20/16.

### Pendências desta revisão

- Aprovação formal da v1.2 e da decisão 13 revisada (mantenedor).
- E3 (fortalecer a suíte): bloqueada por autorização.
- Decisão sobre precisão de produção e janela (§6.1, §6.7): pendente.
- Decisões 1, 5, 10 e 12 do §11: continuam pendentes.
- T2: **bloqueada**.

### → AUDITORIA: AUDIT-01 (resposta do implementador)

_A preencher pelo implementador, nesta seção, quando ler este registro. Pedido específico:
não é necessário reexecutar o que já está evidenciado; é necessário responder aos achados
A-1, A-2 e A-3, indicando concordância, discordância com evidência, ou bloqueio._

---

## AUDIT-01 · ADENDO — reconciliação (11/12/2026)

Relatório: `AUDIT/AUDIT-01-addendum.md`. Scripts: `AUDIT/scripts/01`–`04`.
Reprodução verificada antes de publicar: os oito valores da tabela do implementador em A-3
foram reproduzidos com 7 dígitos coincidentes; os quatro valores espectrais de A-2, com
10 dígitos coincidentes.

### Resultado da reconciliação

**A-3 retirado.** O erro era da auditoria: comparação entre índice *i* de uma grade de
0,2 UT e índice *i* de uma grade de 0,01 UT. Esses índices correspondem a instantes
distintos — a posição 500 é t = 300 numa série e t = 205 na outra. A inflação medida foi de
**1682×** (4,228 × 10⁻¹ contra 2,513 × 10⁻⁴ em C1 k = 0,25). O erro do integrador nas
condições alteradas é de **0,003% a 0,152%** do efeito do mecanismo, não de 65% a 256%.
A afirmação do AUDIT-01 é retirada integralmente. O implementador está correto.

**A-2 parcialmente retirado.** Dois erros da auditoria:
- normalização: potência calculada como A²/4 em vez de A²/2, o que produziu exatamente
  metade do valor correto (16,79% em vez de 33,52% para 1/T);
- janela fechada usada enquanto se discutia a semiaberta.
O drift de fase de 2,53 × 10⁻³ rad também era artefato de alinhamento; o valor correto é
**1,65 × 10⁻⁴ rad**. O implementador está correto quanto ao limiar de 10% em 1/(2T) — ele
declararia a fase indefinida até na referência nominal (1,32% da potência AC) — e quanto à
distinção entre **frequência fundamental** (1/(2T), 1,32% da potência) e **componente de
maior amplitude** (3/(2T), 50,79%). Ambas as confusões estavam na proposta v1.2.

**A-1 confirmado, redação ajustada.** O implementador concorda com a interpretação e tem
razão quanto à unicidade: 236 condições iniciais testadas não são prova de unicidade global.
A redação "não existe segundo atrator" foi substituída por "A e B não são atratores
distintos". O achado permanece **P0** porque o SPEC v1.1 enuncia um objeto falso — "dois
atratores de período T" — e a decisão 13 foi aprovada sobre esse enunciado.

**A-9 novo [P2].** Erros aritméticos da proposta v1.2, aceitos:
- [200,400) tem **1000** amostras em h=0,2 (n=1000 a 1999), não 1001; em h=0,01, **20000**;
- com janela de 200 UT a resolução é 0,005 UT⁻¹, logo 1/(2T) é o bin k=1 e 1/T é o bin k=2;
  a justificativa original para avaliar em frequência exata estava errada.

**Monotonicidade.** O critério de monotonicidade proposto pela auditoria foi **retirado**:
não há fundamentação matemática, e a exigência poderia mascarar resultado negativo. Vira
observação experimental.

### Severidade revisada

| achado | antes | depois |
|---|---|---|
| A-1 | P0 | P0 |
| A-2 | P1 | P2 |
| A-3 | P1 | retirado (vira lacuna de teste em A-7) |
| A-4, A-5, A-7, A-8 | P2 | P2 |
| A-6 | P3 | P3 |
| A-9 aritmética do SPEC | — | P2 |

### Estado da T1

Continua **reprovada para encerramento**, agora por dois motivos que não dependem de erro
numérico: (1) A-1, enunciado falso no SPEC v1.1 e decisão 13 sobre objeto incorreto;
(2) A-7, lacunas de teste. **O núcleo computacional está correto** — ordens de convergência
confirmadas (2 e 4), concordância entre integradores de 10⁻⁴ no nominal e 3e-5 a 6,6e-4 nas
condições alteradas, sempre dentro da tolerância de 0,005.

### Decisões pendentes abertas (atualizado)

- **13 (revisada):** A e B são fases da mesma órbita de período 2T; A permanece referência.
- **14 (nova):** critério de "fase indefinida" — limiar de 10% não fundamentado.
  Alternativas em avaliação; nenhuma aprovada.
- **15 (nova):** precisão de produção para métricas de conclusão — PM h=0,2 (1,65e-4 rad)
  ou RK4 h=0,01 (1,1e-9 rad).
- **16 (nova):** organização da T1d-2 — exceção ao limite de ~300 linhas ou divisão em dois
  arquivos de teste.
- Decisões 1, 5, 10 e 12: continuam pendentes.

### → AUDITORIA: AUDIT-01-ADENDO (resposta do implementador)

_A preencher pelo implementador. Pedido específico: (a) confirmar ou contestar a reprodução
dos 4 scripts em `AUDIT/scripts/`; (b) revisar a proposta `AUDIT/PROPOSTA-T1d-2.md`;
(c) indicar concordância com a reclassificação de severidade. Não é necessário reexecutar o
que já está evidenciado neste HANDOFF._

---

## T1d-2 — fortalecimento da suíte (11/12/2026)

**Autorizado pelo mantenedor.** Ele decidiu: (a) a auditoria passa também a implementar, e
outra IA revisa; (b) e (c) delegados à auditoria/implementadora.

Arquivos deste commit: `tests/model.numerico.test.mjs` (novo, 154 linhas),
`tests/model.contrato.test.mjs` (novo, 168 linhas), `SPEC.md` (§11 item 17, §12),
`HANDOFF.md`. **`core/model.mjs`, `tools/` e a fixture não foram alterados** — hashes
conferidos: `67da11…`, `c6216f…`, `a41070…`.

`tests/model.test.mjs` (T1d) **não foi modificado** no conteúdo: a decisão 16 foi resolvida
por acréscimo de arquivos, e não por edição do existente. `node --test` descobre os três
automaticamente.

### Decisão sobre (b) — unicidade

A redação "não existe segundo atrator" foi **retirada**. A formulação vigente no SPEC §12 é
mais fraca e mais defensável: **"A e B não são atratores distintos"**. Um documento de
contexto que descreva "outro atrator para robustez" diverge do SPEC e não deve orientar
implementação. A §4.9 já registrava que a varredura não é exaustiva.

### Decisão sobre (c) — onde vive a especificação de H1

Nova decisão 17 no SPEC §11: o `SPEC.md` é o único documento normativo; a especificação de
H1 vive nele, em seção própria, **antes** de qualquer código de identificação. Nenhuma
tarefa de H1 começa sem essa seção aprovada.

### O que a suíte passou a cobrir

| teste | arquivo | o que protege |
|---|---|---|
| 1.1 | numerico | ordem 2 do ponto médio por refinamento de passo |
| 1.2 | numerico | ordem 4 do RK4 (razões 16,1–16,6) |
| 1.3 | numerico | **documenta o erro de alinhamento do AUDIT-01** e impede sua repetição |
| 1.4 | numerico | concordância dos integradores em todas as condições alteradas |
| 2.1 | numerico | período **2T = 200**, com separação de 2,9 × 10¹⁴ entre T e 2T |
| 2.2 | numerico | B = A deslocado de T (1,12 × 10⁻⁸), e não regime independente |
| 3.1 | contrato | `warmUp()` dentro de **4 ulp** da constante congelada |
| 3.2 | contrato | C1 tem efeito, muda só `b`, e é bit-idêntico antes de t = 200 |
| 3.3 | contrato | C2 tem efeito e é bit-idêntico antes de t = 200 |
| 3.4 | contrato | C0 é identidade exata |
| 3.5 | contrato | equivalência b − θE exata **e** sensível a pares diferentes |
| 3.6 | contrato | não-degenerescência do descritor: 1/T idêntico em A e B, 1/(2T) difere por π |
| 3.7 | contrato | integridade da fixture contra os metadados |

Resultado: **21 testes, 21 aprovados, 0 falhas** (antes: 8).

### Verificação por mutação (executada agora)

Nove mutações, em cópia isolada, nunca no repositório:

| mutação | antes | depois |
|---|---|---|
| `warmUp` com `rk4Step` | **passava** | **detectada** |
| `midpointStep` com k2 em `t` | **passava** | **detectada** |
| `rk4Step` com k2 em `h` | **passava** | **detectada** |
| C1 vira no-op | **passava** | **detectada** |
| C2 vira no-op | detectada | detectada |
| estímulo com 2T | detectada | detectada |
| τI alterado (muda o período) | — | detectada |
| alteração antecipada | detectada | detectada |
| coeficiente de C2 alterado | detectada | detectada |

### Achado novo durante a escrita dos testes

O teste 3.5 falhou na primeira execução por **erro da própria implementadora**: usei pares
(`b=0,1/θE=2,6`) cujo `b−θE` é −2,5, mas comparei contra o par do exemplo
(`b=0,5/θE=2,5`), cujo `b−θE` é **−2,0**. São dois cenários distintos. O teste foi
corrigido para cada um contra o seu próprio grupo de equivalência, e ganhou uma asserção
negativa: pares com `b−θE` diferente **devem** divergir, para que o teste não passe por
vacuidade.

Verificação adicional: para todos os pares decimais testados que preservam
`b − θE = −2,5` (0,1/2,6; 0,2/2,7; 0,3/2,8; 0,4/2,9; 0,5/3,0; 0,6/3,1; 0,7/3,2; 1,0/3,5;
2,5/5,0; 0,25/2,75; 0,75/3,25), a subtração em ponto flutuante reproduz **exatamente** o
mesmo double e a trajetória difere em **0,0**. A invariância estrutural é exata nesses casos,
mais forte que a tolerância de 10⁻¹² do SPEC.

### Pendências

- Decisão 13 (revisada), 14 (critério de fase indefinida), 15 (precisão de produção),
  16 (**resolvida por esta tarefa**: três arquivos, cada um abaixo de 300 linhas),
  17 (registrada), 1/5/10/12.
- Especificação de H1 (§13 do SPEC): **não existe**, e nenhuma tarefa de H1 pode começar.
- T2: bloqueada por E2 (métrica).

### → AUDITORIA: T1D-2 (resposta do implementador)

_A preencher. Pedido: revisar os dois arquivos de teste novos, tentar refutá-los (sugerir
mutações que ainda passem) e avaliar se as tolerâncias escolhidas são defensáveis._

---

## T1d-3 + T1d-4 — resposta ao REVIEW-02 (13/12/2026)

Parecer: REVIEW-02 do revisor independente, sobre o commit `d3e8dec`.
Antes de alterar qualquer arquivo, **reproduzi todas as alegações numéricas** do parecer.
Todas conferem.

### Reprodução independente das alegações

| alegação do revisor | meu valor | confere |
|---|---|---|
| M10, M11, M12, M13 sobrevivem aos 21 testes | as 4 sobrevivem | **sim** |
| `4 × Number.EPSILON` = 16 ULP locais | 16 | **sim** |
| desvio de `warmUp()` em ULP locais | E = 6,00 · I = 9,00 | **sim** |
| medição anterior (2,25 × EPS) | 2,25 | **sim** |
| Δfase A nominal 1/(2T) · 1/T | 5,057e-5 · 1,649e-4 | **sim, 4 dígitos** |
| Δfase B nominal 1/(2T) · 1/T | 1,062e-4 · 1,165e-4 | **sim** |
| Δfase A C1 k=1 1/(2T) · 1/T | 1,597e-3 · 1,038e-3 | **sim** |
| simetria Z_k^B = (−1)^k Z_k^A | k=1..4, desvio relativo ≤ 9,8e-9 | **sim** |

### Correções aplicadas (arquivos de teste + SPEC)

**T1d-3** — cinco testes novos em `tests/model.contrato.test.mjs`:
- **4.1** (M10): `u` entra só em dE/dt, com sinal positivo, monotônico em u.
  Hoje seria P0 para H2; nenhuma integração auditada usa u ≠ 0.
- **4.2** (M11): cada mecanismo altera **exatamente um** parâmetro, verificado por
  `deepEqual` do objeto inteiro; e a intensidade efetiva é k, não 2k, medido no passo.
- **4.3** (M12): wEE não afeta dI/dt; wIE e wEE independentes com parâmetros assimétricos.
- **4.4**: matriz completa de dependências instantâneas (9 parâmetros × 2 equações)
  e sinais esperados das quatro influências sinápticas.
- **4.5** (M13): o simulador usa a intensidade correta em **três** passos
  distribuídos (n = 1000, 1200, 1800), para C1 e C2, não apenas no primeiro.

**T1d-4** — quatro correções em `tests/model.numerico.test.mjs` e uma em `.contrato`:
- **ULP**: minha implementação media "múltiplos de `Number.EPSILON`" e chamava de
  "ulp". `Number.EPSILON = 2⁻⁵²` só iguala `ULP(x)` para x ∈ [1,2); as coordenadas
  estão em [0,25;0,5), onde `ULP = 2⁻⁵⁴`. O teste agora calcula ULP local e usa
  tolerância declarada de **16 ULP locais**, justificada. O rótulo anterior estava
  errado por fator 4.
- **Periodicidade** em janela completa W = [3800,4000], não em dois instantes;
  comparação multiplicativa (`d100 > 1e6 * d200`) em vez de divisão.
- **Simetria harmônica** (teste 2.3): `Z_k^B = (−1)^k Z_k^A`, coeficientes complexos,
  sem descontinuidade angular.
- **Regressão de alinhamento** reformulada: o teste protege uma função real,
  `comparaAlinhado(serieA, serieB)`, com contrato explícito — ordenação, grades
  incompatíveis, amostras ausentes, intervalo comum — e não apenas demonstra que um
  algoritmo errado erra.

### Resultado

**28 testes, 28 aprovados.** Mutações: **13 de 13 detectadas**, incluindo as quatro
do parecer. Nenhuma regressão nas mutações anteriores.

### Contestação registrada — parcial, em um único ponto

O parecer trata a degenerescência de 1/T entre A e B como "incapacidade de distinguir
essas duas fases da mesma órbita nominal", e não como incapacidade de distinguir
mecanismos. **Concordo com a correção e ela já foi incorporada**: o teste foi renomeado
para "simetria temporal da órbita 2T". O teste 3.6 anterior implicava conclusão mais
forte do que a evidência sustenta, e isso era um defeito meu, não dele.

### Divergência registrada para decisão do mantenedor

O parecer aprova a decisão 14 condicionalmente e autoriza a redação da seção H1.
A decisão 17 (minha, aprovada pelo mantenedor) exige que a especificação de H1 viva
no SPEC **antes** de qualquer código. As duas coisas são compatíveis: a redação da
seção é permitida; a implementação experimental não.

Registro que **três pontos do parecer precisam de decisão do mantenedor antes de
virarem norma**, porque alteram o custo do projeto de forma relevante:

1. **Volume experimental (C5):** 13 candidatos × 5 níveis de ruído × 800 realizações
   = 52.000 observações em A, mais conjunto independente em B. É ordens de grandeza
   acima do que a versão atual executa (11 simulações). Precisa de autorização
   explícita de custo computacional.
2. **Mínimo de 59 aceitações sem erro para limite superior de 4,95%:** correta como
   cálculo binomial exato sob zero erros e procedimento congelado, mas trata apenas
   do caso "nenhum erro". Não pode ser citada como garantia geral. O próprio parecer
   ressalva isso; reforço.
3. **H1-P (fase desconhecida, Bloco D):** é uma questão científica excelente — e
   possivelmente a mais original do parecer — mas amplia o escopo. Não deve entrar
   na §13 como requisito; deve entrar como experimento futuro declarado.

### → AUDITORIA: T1D-3/T1D-4

_Pedido ao revisor: (a) tentar refutar os cinco testes novos com mutações adicionais;
(b) confirmar se a função `comparaAlinhado` tem contrato suficiente; (c) avaliar se a
tolerância de 16 ULP locais é justificável em Node 24 vs Node 22._

---

## SPEC-13 — especificação de H1 redigida (13/12/2026)

Decisões do mantenedor sobre os três pontos do REVIEW-02:

1. **Custo — objeção retirada.** Eu havia afirmado no turno anterior que 52.000
   realizações eram "ordens de grandeza acima" do que o projeto executa. **Medi e estava
   errado:** uma simulação completa custa 1,3 ms; o catálogo pré-computado, 23,7 ms (pago
   uma vez); uma realização de ruído sobre 1000 amostras e 9 candidatos, 0,54 ms. As
   52.000 realizações custam **≈ 28 segundos**. A comparação anterior era inválida:
   contrapunha 11 *simulações de 400 UT* a 52.000 *passadas sobre catálogo pronto*, que
   são unidades diferentes. A objeção de custo é retirada formalmente.
2. **Mínimo de 59** incorporado com a ressalva: vale exclusivamente para zero erros com
   procedimento congelado, não é garantia geral.
3. **H1-P** entra como experimento futuro declarado, fora do escopo imediato.

### O que a §13 fixa

- **13.1** *inverse crime* declarado: gerador e identificador compartilham o modelo. Isso
  é aceitável só em H1-A e só com conclusão restrita à redação registrada.
- **13.2** observação y = E + ε, σ = ρ·S_ref com S_ref fixo em A; níveis R0–R5 de 0% a
  20%, explicitamente **sintéticos**, não fisiológicos.
- **13.3** PCG32 versionado, sementes disjuntas, proibição de `Math.random()`.
- **13.4** resíduo RMSE normalizado; catálogo de 13 candidatos; assimetria de C0
  registrada (4 candidatos em C1/C2/C3 contra 1 em C0 favorece as classes maiores).
- **13.5** três estados e dois limiares; `NO_COMPATIBLE_MODEL` **não** prova mecanismo
  desconhecido.
- **13.6** calibração seletiva com meta de risco ≤ 5% e a ressalva do "59".
- **13.7** três dimensões de partição (condições iniciais, mecanismos, realizações de
  ruído); pseudorreplicação explicitamente proibida; a ressalva de custo medido.
- **13.8** não vazamento por código, com seis testes NV-01 a NV-06.
- **13.9** etapas H1-A, B, C, C2 com o contraexemplo obrigatório de θE reduzido ≡ b
  aumentado — a tese central aplicada ao próprio catálogo.
- **13.10** fase como variável de confusão; H1-P1 a P4 declarados como futuros.
- **13.11** as três decisões do mantenedor.

### Verificação de custo, para o registro

| item | medido |
|---|---|
| simulação completa (2001 amostras) | 1,309 ms |
| catálogo de 9 candidatos | 23,7 ms (uma vez) |
| uma realização de ruído | 0,544 ms |
| 52.000 realizações | ≈ 28 s |
| suíte de testes atual (28 testes) | ≈ 1,2 s |

Com ruído σ=0,005 sobre C1 k=0,25, 200 de 200 realizações recuperaram a classe correta.
Isso é apenas verificação de viabilidade do pipeline, **não** resultado de H1: σ era
único, o catálogo tinha 9 candidatos e o gerador é o mesmo do identificador.

### Estado

`SPEC.md` agora tem 13 seções. A §13 é **proposta**, aguardando aprovação do mantenedor e
revisão do revisor. H1 **não implementada**. T2 continua bloqueada. `core/model.mjs`
(`67da11…`), `tools/` (`c6216f…`) e fixture (`a41070…`) inalterados.

---

## REVIEW-03 — processado (13/12/2026)

Parecer recebido sobre o SPEC v1.2. Protocolo: registrei um **erro meu** de contagem ANTES
de aplicar as correções, depois verifiquei cada item contra o estado real do arquivo.

### Retificação preliminar — erro de contagem meu

No relatório de T1d-3/T1d-4 eu escrevi que os testes novos eram "12/12 no arquivo" (8
originais + 4). **A contagem correta é 14** (8 originais + 1.3b + 7). Os 28 totais estavam
certos; a decomposição interna estava errada. Não houve artefato incorreto, apenas erro de
descrição no relatório. Corrigido nesta seção.

### Item 1 — harmonização da decisão 14. ACEITO, com uma correção de premissa

O parecer afirma que o SPEC se contradiz entre 6.6, 6.6a, 6.8(b) e 11.14. **Verifiquei: é
verdade, e a contradição era pior do que o parecer descreve.** As seções discordavam sobre o
**próprio status** da proposta:

- 6.6a dizia "O limiar de 10% é **retirado**" — como se fosse decisão tomada;
- 6.6 dizia "**proposta pendente** (ver §11, decisão 14)";
- 11.14 dizia "**Nenhuma das duas está aprovada**", listando (a) e (b) e **ignorando** a
  formulação de 6.6a, que é uma terceira.

Quem lesse só 6.6a acharia que a regra estava decidida. Isso viola a norma do projeto de que
nenhuma IA aprova em nome do mantenedor.

Aplicado: status único e explícito repetido nas quatro seções — "proposta técnica revisada no
REVIEW-03, **pendente de aprovação formal do mantenedor**". 11.14 passa a registrar as três
formulações, e 6.8(b) deixa de falar em "fase indefinida por queda real de potência" (o
critério antigo) e passa a exigir os **três casos** de 6.6a: indefinida (Z_f = 0), não
resolvida (A_f ≤ r_α) e resolvida com Δθ reportada.

**Correção de premissa:** o parecer pede alinhar "os testes" ao critério. **Não existe teste
de fase no repositório.** Verifiquei com `grep` sobre `tests/*.mjs`: zero ocorrências. A
exigência de teste está no SPEC (§6.8) mas nunca foi implementada. Alinhei a **exigência**;
o teste em si continua pendente e não afirmo que exista.

### Item 2 — calibração de H1 executável. ACEITO

13.6 era uma meta, não um procedimento. Reescrita com cinco subseções:

- **13.6.1** grade fixa de 255 configurações (51 × 5), declarada antes, limiares
  **globais** — justificativa: um limiar por nível de ruído permitiria comprar risco baixo em
  níveis difíceis à custa de cobertura nula ali, sem que o relatório mostrasse a escolha;
- **13.6.2** R0: em σ = 0 a região de confiança colapsa, r_α = 0, a fase é "sempre resolvida"
  — **artefato, não resultado**. R0 é executado **uma vez por candidato** (13 execuções) e
  não 800; repetição idêntica não é observação independente;
- **13.6.3** população que sustenta a meta: **só a calibração** (13.000 + 13 = 13.013);
- **13.6.4** o ponto que faltava: **a busca de 255 configurações é ela mesma um problema de
  multiplicidade.** Escolher a melhor de 255 e reportar o número como estimativa única é
  otimismo de seleção. Tratamento em três camadas: seleção pelo **limite inferior** de
  cobertura com **limite superior** de risco ≤ 5% (Clopper–Pearson), certificação **fora da
  amostra** no teste congelado, e declaração explícita de que o tratamento é **conservador,
  não exato** — não substitui um controle formal de FDR;
- **13.6.5** congelamento e registro dos 255 pares, com relato da diferença calibração −
  teste, que é **evidência de sobreajuste** se for grande.

### Item 3 — §10 verificável. ACEITO, e o registro me obrigou a reconhecer A-3

Tabela reescrita com T1d-1 a T1d-4, commits, contagem e resultado de cada mutação.

**Sobre A-3:** o parecer pede "a retirada do achado A-3". Ao redigir, ficou claro que a
retratação de A-3 **já estava feita** (AUDIT-01-adendo §1), e ela é mais forte do que eu
havia registrado: comparada por coordenada temporal, a razão real é
4,227666 × 10⁻¹ ÷ 2,513314 × 10⁻⁴ = **1682×** — o erro do integrador é ~1600× **menor** que o
efeito do mecanismo, isto é, o oposto do que o AUDIT-01 original afirmava. A-3 não é achado.

**Sobre E3:** registrei como **fechada por decisão técnica**, não executada. Ela consistiria
em sobrescrever `tests/model.test.mjs`; os 8 testes originais continuam válidos e passando, e
a cobertura nova foi para arquivos separados. Sobrescrever destruiria histórico sem ganho.
Se o mantenedor discordar, reabro.

### Item 4 — separar discrepância paramétrica de fora do catálogo. ACEITO, e a separação
### revelou uma exigência de avaliação que faltava

13.9 agora distingue **H1-C** (intensidade fora da grade, mecanismo conhecido), **13.9.1**
(discrepância **paramétrica**: mecanismo é de uma classe, parâmetro não é o da grade) e
**13.9.2** (mecanismos **fora do catálogo**: nenhuma classe é verdadeira).

A consequência que o parecer não explicita: **a abstenção tem significado oposto em 13.9.1 e
13.9.2.** Em 13.9.1 a classe verdadeira existe no catálogo, então abster-se é **falha de
generalização**. Em 13.9.2 a classe verdadeira não existe, então abster-se é **acerto** e
identificar com confiança é **falso positivo**. Somar as duas numa única "taxa de abstenção"
destruiria a informação — fica proibido por escrito na seção.

H1-P1 a H1-P4 permanecem como extensões futuras declaradas (13.10), sem alteração.

### Achado adicional meu, não pedido pelo parecer

**§4.1 contradizia §6.7.** 4.1 dizia "integrador de produção: ponto médio h = 0,2; RK4
apenas como verificação". 6.7, escrito depois da medição de convergência, diz o **contrário**:
PM h = 0,2 só para visualização; RK4 h = 0,01 é a referência científica. Corrigido com a
redação v1.2 preservando o texto v1.1 entre colchetes, conforme a convenção do documento.

Não afirmei que o parecer errou: ele pediu harmonização da decisão 14 e eu encontrei uma
segunda incoerência do mesmo tipo enquanto verificava. Registro a descoberta como minha.

### Contestação: nenhuma

Nenhum dos quatro itens foi contestado. Os quatro se sustentam contra o arquivo real. O item 1
tinha premissa incompleta (os testes que ele manda alinhar não existem) e o item 3 tinha uma
parte já cumprida por mim, mas em ambos a ação pedida estava certa.

### Estado

`SPEC.md`: 13 seções, 49.354 bytes. `node --test`: **28/28**. `core/model.mjs` (`67da11…`),
`tools/` (`c6216f…`) e fixture (`a41070…`) **inalterados**. Só `SPEC.md` modificado neste
commit. H1 não implementada. Decisão 17 em vigor. T2 bloqueada.

---

## REVIEW-04 — processado (13/12/2026)

### DOIS ERROS MEUS, corrigidos. Ambos apontados pelo parecer.

**Erro 1 — a "retificação" do turno anterior era ela mesma a retificação errada.**
No REVIEW-03 eu havia registrado 12 testes novos, depois "corrigi" para 14, e agora o
parecer traz a contagem certa: **8 originais + 8 numéricos + 12 de contrato = 28**. Minha
contagem de 12 no arquivo de contrato estava certa; eu a alterei para 14 introduzindo um
erro onde não havia nenhum. Verificado por `grep -c "^test("` em cada arquivo. O pior de
tudo: eu apresentei a correção com confiança, sem recontar. Registro que "corrigir" um
número sem recontar é o mesmo erro que o número errado.

**Erro 2 — 1682× não é a razão sinal/erro.** Eu tratei a inflação por desalinhamento como
se fosse a razão entre efeito do mecanismo e erro do integrador. São grandezas diferentes:

| grandeza | valor | o que mede |
|---|---|---|
| inflação por desalinhamento | 1682,11× | dano de comparar por índice |
| **razão sinal/erro** | **655,90×** | erro **alinhado** contra efeito do mecanismo |

Reproduzido ao dígito: por índice 0,422766597; por tempo 0,000251331; efeito 0,164848779;
1682,11× e 655,90×. Corrigido no SPEC §10 e fixado em teste (1.3b), com as duas razões
nomeadas e verificadas separadamente.

**Erro 3 (consequência) — eu afirmei que não existia teste de fase no repositório.** Errado:
o 3.6 (`model.contrato.test.mjs`) é teste de fase e de não-degenerescência A/B, e o 2.3 é de
simetria harmônica. O que **realmente falta** é o teste dos **três estados** de 6.6a. Registrado
nominalmente em 6.6a e 6.8(b).

### Itens aplicados

1. **A-3.** Tabela das duas razões, com os quatro números reproduzidos. Título do teste 1.3b
   corrigido: "grades de passos distintos exigem alinhamento por tempo; índice infla 1682×"
   — o título anterior dizia "mesmo passo" enquanto comparava passos distintos.
2. **Decisão 14** mantida como pendente. 6.6a e 6.8(b) nomeiam a lacuna: falta o teste dos
   três estados. **§4.1 delimitado**: RK4 h = 0,01 para **métricas científicas de trajetória**;
   para fase e harmônicos valem as **alternativas já validadas de 6.7** (RK4 h = 0,01 **ou** PM
   com Richardson de h = 0,2 e h = 0,1). Fixture segue canônica para trajetória. **E3** registrada
   como **substituída** pela cobertura em arquivos separados, **sujeita a ratificação** — não
   mais como "fechada".
3. **§13.6 reescrita.** Três conjuntos com papéis não intercambiáveis (desenvolvimento 100
   escolhe; calibração 200 verifica; teste 500 certifica). Critério e desempate da busca
   **fixados antes**: maximizar cobertura − risco sujeita a risco ≤ 5%; desempate por maior
   τ_margin (abstenção é a direção conservadora). **Limites calculados na busca são
   declarados heurísticos, sem garantia pós-seleção** — o máximo de 255 limites inferiores
   não é limite inferior válido para o par escolhido. Falha de calibração ou teste é
   **registrada sem reabrir a busca**. **Retirado** o IC de "calibração − teste" até haver
   método definido; a diferença pode ser publicada como descrição, não com intervalo.
4. **População-alvo e pesos.** 65 estratos (13 candidatos × 5 níveis positivos), **peso
   igual 1/65**, com a consequência declarada que o parecer exige: C0 pesa 1/13 e cada classe
   maior 4/13 — **equaliza dificuldade por mecanismo, não por classe**. Independência
   condicional explicitada: reutilizar trajetórias não destrói a independência dado o peso;
   o que as cotas **não** autorizam é Clopper–Pearson sobre a contagem agregada como se
   houvesse probabilidade comum. Inferência **por estrato**: L(a_j) inferior de P(aceito) e
   U(e_j) superior de P(aceito e errado), ambos a α/130 (**Bonferroni, 2 × 65 limites**).
   Certifica se Σw·L > 0 **e** Σw·U / Σw·L ≤ 5%. Conservadorismo declarado. Falha →
   "meta não demonstrada". O "mínimo de 59" fica restrito às hipóteses binomiais originais.
5. **R0** retirado da busca, da calibração e da certificação de R1–R5; mantido como 13
   execuções determinísticas de controle, com a expectativa escrita (recuperação para
   separáveis, abstenção legítima em empate). **Z = 0 indefinido** (6.6a caso 1); para
   coeficientes pequenos, **refinamento numérico** em vez de r_α. Remissão "13.6a" eliminada —
   a seção não existe mais após a reescrita; todas as remissões apontam para **6.6a**,
   verificado por grep.
6. **§13.9** usa os **limiares congelados de H1-A**. 13.9.1 reporta as três métricas
   (identificação correta sobre todos, cobertura, risco seletivo). 13.9.2 define **falsa
   identificação** como a fração dos casos **genuinamente externos** que recebem IDENTIFIED,
   com denominador declarado, e reporta AMBIGUOUS e NO_COMPATIBLE_MODEL **separadamente**.
   Tabela de classificação adicionada: τE deslocado no fundo com C1 no onset → **13.9.1**;
   equivalência observacional com C1 → **avaliada como C1**; τE deslocado no onset como
   mecanismo-alvo → **13.9.2**.
7. **§13.7 B.** Catálogo em B com fase **conhecida**, limiares **congelados de A**, regra
   inferencial de 13.6.4 aplicada **separadamente** a B. Sem certificação em B, a alegação se
   restringe a A e as contagens de B são publicadas. Gerar em B com catálogo A → **H1-P3**.
   **Regra de decisão escrita antes de rodar**: B discordar é resultado, e o resultado é
   restrição de escopo — não bug, não autorização para recalibrar, e "B melhor que A" não é
   evidência de robustez.

### Contestação

**Nenhuma.** Os sete itens se sustentam. Três deles apontaram erros meus reais, e o item 1
apontou um erro que eu havia introduzido **ao tentar corrigir** — o que é pior, porque veio
com confiança.

### Estado

`SPEC.md`: 13 seções, 58.210 bytes. `node --test`: **28/28** (8 + 8 + 12). `core/model.mjs`,
`tools/` e fixture **inalterados**. Dois arquivos neste commit: `SPEC.md`, `HANDOFF.md`, mais
`tests/model.numerico.test.mjs` (correção do 1.3b). H1 não implementada. Decisão 17 em vigor.
Pendências do mantenedor preservadas: decisões 13, 14, 15, 17 e a ratificação de E3.

---

## Decisões do mantenedor — 13/12/2026

### Decisão 13 — APROVADA

Palavras do mantenedor: **"A e B são duas fases da mesma órbita periódica nominal"**.

Transcritas no §11, item 13, junto com cinco consequências normativas: A é referência
oficial; B é referência de fase e **não** é segundo atrator; **não se afirma unicidade
global**; **não se afirma bifurcação de duplicação de período** sem estudo paramétrico; e a
aprovação **não** aprova a §13 do SPEC.

**Desambiguação registrada (novo item 18 do §11).** O número 13 designa duas coisas distintas
neste documento — a **decisão 13** (§11, agora aprovada) e a **§13 do SPEC** (especificação de
H1, ainda proposta). A aprovação de uma **não** aprova a outra. O item existe para que a
pergunta seja feita antes da confusão, não depois.

**O qualificativo "nominal" foi registrado como normativo.** O mantenedor escreveu "órbita
periódica **nominal**". Isso restringe a aprovação aos parâmetros nominais e **exclui** as
condições alteradas C1, C2, C3. É mais conservador do que a redação vigente da §4.7, que não
trazia o qualificativo; onde as duas divergirem, vale a aprovação. Coerente com §6.7 (a
precisão nominal não caracteriza as condições alteradas). Consequência prática: a existência,
o período e a estrutura de fases em C1/C2/C3 **não** estão cobertos por esta aprovação e
precisam de verificação própria.

### Decisão 14 — mantida PENDENTE

Mantenedor: "ainda estou pensando". Nada muda. A regra operacional de 11.14 continua: reportar
o vetor de descritores **sem classificar** a fase, e **não aplicar** o limiar de 10%. O teste
dos três estados continua **não escrito** e nomeado como lacuna em 6.6a e 6.8(b). O
laboratório H1 **não depende** desta decisão e pode ser construído.

### E3 — FECHADA POR RATIFICAÇÃO

Mantenedor ratificou o fechamento como "cumprida por outro meio", com o pedido explícito de
registrar no SPEC que a cobertura veio dos testes numéricos e de contrato, que os oito testes
originais permaneceram intactos e que a suíte passou 28/28 no commit `a2cd680`, conforme
reprodução do REVIEW-04.

Registrado em §10, na tabela e no texto. **Removida toda menção a "pendente de ratificação"**
(verificado por grep: zero ocorrências). `tests/model.test.mjs` permanece preservado.

Nota acrescentada: qualquer decisão futura de sobrescrever `tests/model.test.mjs` é tarefa
**nova** e precisa de autorização própria — o fechamento de E3 não a autoriza nem a sugere.

### Estado

`SPEC.md`: 13 seções, 61.1 kB. Suíte: **28/28** (8 + 8 + 12). `core/model.mjs`, `tools/` e
fixture inalterados. Pendência que resta para o laboratório H1: **aprovação da §13 do SPEC**
(decisão 17 em vigor). A decisão 14 pode continuar pendente sem bloquear.

---

## SPEC §13 APROVADA — autorizada a implementação de H1 (13/12/2026)

Mantenedor: **"Aprovo formalmente a §13 da SPEC v1.2 na versão revisada após o REVIEW-04 e
autorizo o início da implementação de H1 conforme a decisão 17."**

Registrado em §13.12 com seis efeitos normativos. O essencial:

- a §13 **sai de proposta e entra em vigor**; versão aprovada = commit `e9964e4`;
- a condição (c) da decisão 17 está **satisfeita** — especificação aprovada **antes** de
  código. Implementação autorizada;
- **decisão 14 pendente não bloqueia H1.** Efeito operacional: em H1 as fases são reportadas
  como o vetor de §6.6, **sem classificação**, e o limiar de 10% não é aplicado;
- a aprovação **não antecipa resultados** nem pré-julga o que H1 vai medir. Resultado negativo
  é resultado;
- escopo congelado na **H1-A**. H1-B, H1-C, H1-C2 exigem etapa própria; H1-P1–P4 continuam
  extensões futuras.

### Duas correções de rastreabilidade feitas neste commit

**Decisão 15 estava em vigor sem registro.** A regra de precisão (RK4 h = 0,01 para métricas
de trajetória, RK4 ou PM-Richardson para fase, PM h = 0,2 só visualização, custo de 40×, e a
regra R₂ − R₁ > 2ε) vinha sendo aplicada em §4.1 e §6.7 desde o REVIEW-02, mas **nunca havia
sido registrada como item no §11**. O §10 declara que a tabela é a fonte de verdade do estado;
uma regra em vigor fora do registro é um defeito. Item 15 criado, na ordem correta.

**§10 sincronizado.** A tabela ainda mostrava "T2 a T7 bloqueadas até aprovação da T1
revisada" sem refletir que a T1 passou a 28 testes, que A-3 foi retirado, que E3 foi fechada
e que a §13 está aprovada. Corrigido, com a ressalva de que a **aprovação formal de
encerramento da T1 é ato do mantenedor**, não desta auditoria. Acrescentadas as linhas de
H1-A (autorizada, não iniciada) e H1-B/C/C2/P.

### Estado

`SPEC.md`: 13 seções, 66.774 bytes. Suíte: **28/28**. `core/model.mjs` (`67da11…`), `tools/`
(`c6216f…`) e fixture (`a41070…`) inalterados.

**Próxima tarefa: H1-A.** Escopo, conforme §13.4 e §13.9: gerador determinístico (13.2),
PCG32 versionado (13.3), catálogo de 13 candidatos pré-computado, resíduo normalizado na
janela [200,400), três estados com dois limiares congelados, e os seis testes de não vazamento
NV-01 a NV-06 (13.8). *Inverse crime* declarado em 13.1, com a conclusão admissível restrita.

---

## H1-A — catálogo e identificador iniciados

Após a aprovação formal da §13, foram adicionados o gerador PCG32 versionado
(`core/pcg32.mjs`), o identificador puro por resíduos (`core/h1.identificador.mjs`)
e o catálogo (`core/h1.catalogo.mjs`). O catálogo usa RK4 com h=0,01 ou h=0,005,
amostra [200,400) a cada 0,2 UT e contém 13 candidatos. A fórmula de C3 foi
implementada no próprio catálogo de H1 segundo §5, sem alterar `core/model.mjs`.
B usa a escala de referência calculada em A. A comparação entre passos é um teste
de refinamento de trajetórias, **não** uma certificação da estabilidade das decisões.

A suíte executada após a inclusão do catálogo passou **39/39**. O teste protegido
`tests/model.test.mjs` não foi alterado por esta etapa. H1-A **não está completa**:
faltam desenho e verificação das partições de sementes, gerador de observações,
busca/congelamento, calibração, certificação, avaliação B e testes NV completos.
Não foram calculados limiares nem resultados experimentais de H1-A.

Para revisão independente, levantar a regra precisa de alocação de sementes sem
vazamento por rótulo, o tratamento de nenhum par elegível na busca e a regra
operacional de verificação numérica próxima aos limiares, antes de rodar o experimento.
A decisão 14 continua pendente; nenhuma classificação de fase foi implementada.

---

## H1-A — contratos e infraestrutura de congelamento

Orientação recebida: avançar em contratos, isolamento e artefato de congelamento;
fechar sementes e estabilidade antes da busca; não modificar decisão 14; não gerar
limiares ou resultados enquanto os pontos estiverem indefinidos. **Orientação técnica,
não aprovação formal de alteração normativa.**

- `09f69c0`: validação de vetores densos e finitos; tempos dentro de [200,400),
  crescentes e alinhados à grade. Vetores esparsos antes passavam em `every`.
- `9c8385d`: testes de contrato, inclusive processo separado com mensagem JSON pública,
  permutação do catálogo, empate e recusa de campos privados. A projeção de dados privados
  nesses testes é sintética; não comprova o isolamento da futura cadeia de observação nem
  ausência absoluta de vazamento. Alterar a semente no teste altera apenas metadados,
  preservando a observação, e não pretende provar invariância ao regenerar ruído.
- `dbeeb0b`: serialização e verificação estrutural de 255 pares, risco indefinido, escolha
  e desempate com dados sintéticos. Não cria arquivo de congelamento, nem executa busca;
  verificação estrutural não garante integridade, disjunção de sementes, procedência,
  nem versionamento antes do teste. O protocolo de sementes e a execução permanecem abertos.

Suíte: **47/47**. Nenhum limiar ou resultado experimental de H1 foi gerado. Falta concluir
protocolo de sementes, procedimento de estabilidade, gerador de observações e avaliação;
políticas que alterem decisões numéricas e eventual revisão da expectativa de R0 requerem
aprovação do mantenedor. A comparação h=0,01 versus h=0,005 é evidência empírica, não uma
cota rigorosa automática do erro.

---

## REVIEW-06 — parecer técnico anterior à busca (não aprovado formalmente)

Parecer recebido do mantenedor por encaminhamento. Não é auditoria nova do HEAD nem
aprovação normativa. A decisão 14 não foi alterada. Nenhuma busca, calibração ou teste
final de H1 foi executado; valores de testes unitários são fictícios.

**Correção de proposta anterior da implementação:** sugerir excluir casos numericamente
instáveis da certificação era inadequado: pode alterar denominadores e introduzir viés.
O REVIEW-06 propõe manter todas as realizações nos denominadores, calcular a inferência
para o procedimento canônico, reportar discordâncias separadamente e não alegar
estabilidade conjunta sem tratamento aprovado. É proposta normativa, não regra aprovada.

R0: identificou-se conflito entre recuperação obrigatória de candidatos separáveis e
margem positiva. O parecer propõe manter um controle de identidade numérica: resíduo
verdadeiro zero, NO_COMPATIBLE_MODEL como falha; recuperar classe se margem superar
limiar e AMBIGUOUS caso contrário. Contagens sobre 13 e sem inferência binomial. Alterar
a expectativa da §13.6.6 requer aprovação do mantenedor. Nenhuma mudança na SPEC.

Protocolo de sementes proposto, ainda não implementado nem fechado: chave privada, HMAC
com separação de domínios, alocação embaralhada sem viés, fluxos PCG individuais,
manifestações privadas e hash público, testes de disjunção e isolamento. Divulgar
posteriormente a associação semente–rótulo permite auditoria mas não segredo permanente;
a política de divulgação precisa ser decidida. PCG e testes não demonstram independência
matemática, e Gaussianas bit a bit dependem de ambiente matemático versionado.

Comparação numérica proposta: manter observações, tempos, inicial, escala canônica A e
limiares fixos, refinando só catálogo para diagnóstico do identificador; examinar gerador
separadamente com o mesmo ruído padronizado. Atenção: `createCatalog({h: 0.005})`
recalcula atualmente a escala de referência. **Não usar diretamente a escala retornada
pelo catálogo refinado como se fosse fixa**. Ainda falta uma interface de comparação e
seus testes, assim como diagnóstico da seleção; duas resoluções não fornecem cota rigorosa.

Trabalhos com dados sintéticos: `2806b94` registra ausência de par elegível sem escolha;
`0fea089` separa metadados públicos de manifesto privado e `c9ec0a8` restringe campos
serializados dos pares; `96a825e` testa fronteiras e empates dentro da classe. A estrutura
pública verifica apenas forma e não garante ausência de segredo em campos textuais,
integridade real do manifesto, aprovação do protocolo ou bloqueio automático de etapas.
A ausência de par elegível deve impedir calibração e teste na futura orquestração.

Suíte: **52/52**. Antes da busca ainda faltam protocolo de sementes e isolamento reais,
congelamento efetivo de código e catálogo antes da calibração, diagnóstico numérico e
harmonização formal de R0. Permanecem propostas sem aprovação as regras normativas de R0,
diagnóstico/alegação de estabilidade e divulgação da associação semente–rótulo.

---

## Aprovação formal das três alterações após REVIEW-06

Após apresentação das três propostas, o mantenedor respondeu **"Aprovo, totalmente"**.
Registrado no SPEC: §13.6.6 harmoniza o controle R0 de identidade e as contagens sobre 13;
§13.13 determina denominadores completos e diagnóstico de discordância sem mudar a saída
canônica; §13.3 mantém associação sementes–rótulos restrita durante a avaliação e permite
publicação posterior para auditoria. Não se infere segredo permanente após divulgação.

A decisão 14 permanece intocada. O parecer em si continua não sendo aprovação; a aprovação
é a resposta direta do mantenedor. Nenhuma busca ou resultado experimental foi produzido.
Faltam implementação e testes do protocolo de sementes, do diagnóstico numérico e do
congelamento efetivo antes da busca. Não afirmar que a infraestrutura atual já os garante.

### Implementação posterior à aprovação

- `b6e4c75`: diagnóstico pareado do identificador com observação e escala canônicas
  fixas. Relata resíduos, distâncias aos limiares e discordância de estado ou classe
  identificada; não muda a decisão nem faz inferência. A API verifica ordem de classes,
  mas **não prova a identidade de intensidades nem de estados iniciais** dos catálogos:
  é responsabilidade da futura orquestração verificar esses contratos. Faltam diagnósticos
  do gerador, conjunto e seleção, além de agregação por estrato.
- `9101f79`: componente de derivação de identidades PCG por HMAC-SHA-256 com chave de
  32 bytes, separação de domínios e codificação documentada. Os testes usam chave fictícia.
  Não cria chave real, não aloca estratos, não resolve colisões nem cria/protege manifestos;
  portanto o protocolo completo **não está fechado ou validado**.

Suíte: **58/58**. Nenhum resultado experimental, limiar escolhido ou busca. Continuam
pendentes manifesto privado, alocação balanceada, disjunção global e testes de isolamento,
congelamento efetivo antes da calibração, diagnósticos restantes e execução R0.

---

## H1-A — manifesto privado em memória e teste de R0

- `4c3ee70`: construtor determinístico de manifesto privado em memória, sem criação de
  chave, arquivo, observações ou resultados. Fisher–Yates com amostragem por rejeição;
  derivação HMAC separada por domínio; checagem global de sementes e fluxos e resolução
  determinística de colisões. A alocação atual reserva desenvolvimento/calibração/teste
  em A e apenas teste em B (avaliação com limiares de A). A interpretação do tamanho de B
  como 500 por estrato deve ser revisada antes da execução; o manifesto não é experimento.
- `493f45c`: testes sintéticos do controle R0 sobre 13 candidatos artificiais, incluindo
  empate exato e margens escolhidas apenas para testes. Não executa R0 do catálogo real.

A suíte passou **62/62**. Os testes usam chave fictícia. O manifesto contém metadados
privados e não deve ser entregue ao identificador nem incluído no repositório público.
Ainda faltam armazenamento privado seguro e persistente, geração de chave real somente
quando autorizado, congelamento de artefatos e manifesto antes das observações, verificação
real do isolamento, tratamento e teste de colisões forçadas, observação e diagnósticos
numéricos restantes. A unicidade de fluxos não prova independência estatística dos ruídos.
Nenhuma busca, limiar selecionado ou resultado H1 foi produzido.

---

## REVIEW-07 — manifesto e congelamento (parecer, não aprovação)

Parecer independente examina `70b3bd8`, não autoriza chave real nem busca, e aponta uma
mutação não detectada: remover Fisher–Yates mantinha os dois testes existentes passando.
A falha era de cobertura, não evidência de erro na alocação original. Registradas as
limitações: fluxos únicos e testes não provam independência matemática, e comprimento
da chave não prova entropia. Decisão 14 inalterada.

`b6cd392` adiciona teste controlado de Fisher–Yates, inclusive rejeição de 0xffffffff
para intervalo 3, e vetor com chave fictícia calculado independentemente em Python.
Mutação em cópia temporária (`i > 0` para `i < 0`) produziu **1 falha em 1 teste**;
o vetor independente é reproduzível com `AUDIT/scripts/05_referencia_alocacao.py`
(`511acfa`). Não se afirma que teste de vetor prova ausência de viés.

`eb76adc` extrai a reserva e testa colisões forçadas de semente, fluxo e ambos,
tentativas sucessivas, partilha de reservas entre partições/fases e esgotamento das
10.001 tentativas sem alterar os conjuntos. O construtor real continua sem injeção de
fonte externa. Ainda falta teste de falha do construtor completo e ausência de
publicação parcial, além de testes de reordenação após congelamento.

B apenas em teste, 500 × 65 = 32.500, é interpretação razoável, não determinação
textual inequívoca. **Aguardando confirmação explícita do mantenedor**, sem alterar SPEC.
Não confundir referência B com etapa H1-B. Os outros pontos normativos aprovados — R0,
denominadores e divulgação posterior opcional — não foram reabertos.

Persistência continua sem implementação: chave/manifesto devem ficar privados e fora do
repositório público; hashes não provam aleatoriedade nem anterioridade isoladamente.
Congelamento tem duas etapas, antes das observações e após desenvolvimento/antes da
calibração. Identificador em processo separado sob mesmo usuário não garante isolamento
real de arquivos. Faltam custódia privada efetiva, commits de compromisso, bloqueio de
transições, negação real de acesso, testes de ambiente/descritores/logs e do pipeline.
Nenhuma chave experimental, limiar ou resultado foi gerado. Suíte **67/67**.

---

## Referência de fase B — tamanho do teste confirmado

O mantenedor respondeu **"Eu confirmo"** à proposta de referência B: apenas teste, 500
realizações em cada um dos 65 estratos (32.500); nenhuma seleção ou calibração em B;
catálogo em B, escala nominal A e limiares congelados em A; inferência separada. Registrado
em §13.7. A confirmação resolve a ambiguidade apontada no REVIEW-07, não autoriza por si
só execução, geração de chave ou busca. Referência de fase B não é etapa H1-B.

### Continuação após confirmação de B

`6e086fc`: testes sintéticos de invariância da previsão à ordem com reassociação externa
e de ausência de marcador privado na mensagem e saída. Não demonstram isolamento de
arquivos, descritores, ambiente, logs reais ou do pipeline futuro.

`ce6912d`: verificadores locais de hashes e vínculo entre compromisso inicial (manifesto,
catálogo e commit) e registro da seleção; em testes fictícios, divergência e ausência de
par elegível impedem a transição chamada pelo teste. **Não** são ainda uma orquestração
segura: não há custódia, gravação sem sobrescrita, garantia de publicação/anterioridade,
validação completa do protocolo/grade/manifesto, prova de legitimidade dos hashes ou
bloqueio integrado ao gerador. O comprovante é um objeto local e pode ser forjado; não
tratá-lo como credencial de segurança. Não executar H1 com base só nesses verificadores.

Suíte **72/72**; sem chave experimental, limiares ou resultados de H1. Confirmação de B
não revoga a interdição de execução enquanto os demais pontos estiverem abertos.

---

## H1-A — validação reproduzível do manifesto privado

`908eaa4` acrescenta serialização determinística em memória (JSON compacto, UTF-8,
LF final) e verificação por reconstrução a partir da chave e comparação dos bytes. Os
testes usam apenas chave fictícia: aceitam manifesto correspondente e rejeitam alteração,
truncamento e chave diferente. O manifesto reconstruído é privado e contém rótulos e
identidades PCG; nunca deve ser passado ao identificador nem publicado prematuramente.

A verificação confirma correspondência com **esta implementação versionada**, não prova
que ela seja cientificamente correta, que a chave tenha entropia, que os arquivos estejam
protegidos ou que um compromisso seja anterior à execução. Ela ainda não está integrada
à orquestração: os verificadores anteriores de compromisso não a invocam. Também faltam
custódia privada persistente e backup, gravação sem sobrescrita, comprovação remota,
isolamento real do processo, diagnóstico numérico completo e pipeline de observação.
Nenhuma chave experimental, busca, limiar ou resultado H1 foi gerado. Suíte: **74/74**.

---

## H1-A — implementação ampliada com dados de teste (sem execução científica)

O mantenedor autorizou continuar e pediu avançar o máximo possível. A proibição de gerar
chave experimental, limiares e resultados enquanto custódia e isolamento não estiverem
fechados continua em vigor. Nenhum desses foi gerado.

Implementações e testes, uma tarefa por commit:

- `cab88b4`: operador de observação E + ρ S_ref Z, PCG32, seis níveis; R0 copia sem
  consumir gerador; não recorta. Testes só com trajetórias e sementes artificiais.
- `6a503c1`: seleção dos 255 pares em 65 estratos de 100, risco indefinido sem aceitos,
  desempate especificado e comparação racional inteira das pontuações. `ea4bd15`
  preserva contagens e usa comparação racional no artefato quando contagens presentes.
  `7bf31ce` exige contagens completas no verificador de pré-calibração. Os exemplos
  unitários não são buscas sobre observações experimentais.
- `e2632eb`: limites unilaterais de Clopper–Pearson por estrato α=0,05/130 e agregação
  ponderada 1/65. `afd9c49` acrescenta referência independente Python Decimal em alguns
  casos de n=200 e 500. As comparações são numéricas, não uma prova rigorosa de erro
  de arredondamento para todos os casos ou certificação do experimento.
- `565d9ad`: avaliador separado conta todas as realizações, incluindo discordantes, e
  relata diagnóstico de catálogo sem eliminá-las dos denominadores.
- `2c8ac3c`: teste com arquivo fictício mostrou negação de acesso a processo como usuário
  `nobody` neste ambiente. O teste é pulado quando Linux/sudo/nobody indisponíveis;
  não configura o pipeline real e não prova ausência de canais laterais.
- `f106913`: resumo dos resíduos públicos para seleção. `9c0aa34` compara diagnósticos
  de catálogo, gerador e conjunto; o chamador deve assegurar pareamento do mesmo ruído,
  identidades de candidato e condições iniciais. `1c42042` compara seleção canônica e
  refinada, sem substituir o par canônico; também depende de pareamento externo.
- `3557211`, `2a90d45`, `968a286`: construção e verificação em memória do compromisso
  inicial, incluindo hash do manifesto, compromisso da chave, ambos catálogos, escala A,
  código, grade, passos e reservas. Validação estrutural dos catálogos e escala não
  comprova que seus parâmetros/identidades foram gerados corretamente. Não há prova de
  publicação anterior nem ligação mandatória de todos os componentes ao fluxo real.
- `19a2b86`: gravação privada exclusiva fora da árvore Git, com diretório do usuário sem
  permissões de grupo/outros, `O_EXCL` e teste com dados fictícios em diretório temporário.
  Não fornece criptografia, backup, durabilidade em falha ou proteção contra a própria
  conta/administrador. **Nesta plataforma, arquivos fora da raiz do workspace não são
  preservados automaticamente em snapshots**; não usar essa função para custódia real
  sem armazenamento privado persistente e backup verificado.

Suíte executada após as mudanças: **96/96**, zero falhas e zero testes pulados neste
ambiente. H1-A **não está pronta para execução**: faltam orquestração real que imponha
ambas as etapas e verifique todos os compromissos antes de gerar dados, isolamento OS
integrado ao avaliador, proteção e persistência privada fora deste sandbox, verificação
independente integral dos novos componentes e das hipóteses estatísticas, teste de
pareamento, auditoria de logs/descritores/canais, e uma revisão do desenho final. A
classificação de fase da decisão 14 não foi implementada nem aprovada.

---

## REVIEW-08 — correções e limites (parecer, não autorização)

O parecer examinou `730e6c1`: reportou 96 testes, 95 aprovados e um pulado no ambiente do
revisor, e comparações sintéticas com SciPy. Estes números são do **revisor**, não uma
reprodução local de toda a comparação de 1.404 limites. A decisão 14 e o tamanho aprovado
de B não foram alterados. Nenhuma execução experimental foi autorizada ou realizada.

1. `5f9d3a9` rejeita limiares textuais e não finitos no congelamento; `a07fed4` testa
   compatibilidade sintética entre pré-calibração e identificador.
2. `93fe0e1` exige ordem canônica das classes no plano. `4451986` reconstrói catálogos A/B
   e detecta alterações inclusive troca de intensidades dentro da classe; `6f1dd65` combina
   verificações locais de plano e reconstrução. A reconstrução usa o código local: não prova
   que ele corresponde ao commit declarado nem que a EDO foi resolvida exatamente. Ainda não
   há orquestração que obrigue seu uso.
3. `71b1d79` renomeia o antigo verificador para `verificarVinculosHashLimitado`, explicitando
   que não autoriza execução. `verificarPlanoParaExecucao` combina verificações locais, mas
   não autentica hash, código, ambiente ou anterioridade e não substitui o isolamento real.
4. `1043bad` retira a alegação errada de arredondamento rigorosamente conservador. O próprio
   REVIEW-08 deu contraexemplo n=k=500, com erro ≈3,14×10⁻¹⁵. `0539025` amplia a
   referência Decimal para extremos. Não há garantia formal nem regra aprovada para casos
   inferenciais próximos de 5%; essa verificação independente permanece bloqueante.
5. `1043bad` usa lista permitida na saída da inferência, sem espalhar entrada; `ea3f3d6`
   testa ausência do marcador privado também no avaliador. Não prova ausência absoluta de
   vazamentos na integração futura.
6. `9bb12e9` verifica metadados privados de pareamento contra manifesto: posições únicas,
   tamanhos, fase, partição, semente, fluxo, candidato e nível, em ambas as versões. Detecta
   troca de posições, omissão, duplicação, partição ou fluxo alterados. A função supõe o
   manifesto previamente validado e não prova que observações realmente consumiram o mesmo
   vetor de ruído: payloads podem ser trocados mantendo metadados. Falta integração que gere
   as versões a partir da identidade verificada e teste completo dos canais privados.
7. Custódia, backup, fsync de diretório, tratamento de escrita parcial, publicação anterior,
   isolamento real e bloqueios do fluxo permanecem incompletos. `O_EXCL` não resolve tudo.

Suíte executada localmente após correções: **106/106**, zero pulados neste ambiente.
O script Decimal local reproduziu os extremos n=500. Nenhuma chave experimental, busca,
limiar selecionado ou resultado científico foi gerado. H1-A continua bloqueada para execução.

---

## H1-A — ruído pareado e precisão independente

`83728f0`/`57e2826`/`1ed98f4`: operador privado que usa o mesmo par de semente e fluxo,
consumo PCG e escala canônica para gerar as duas observações de uma realização em dois
catálogos. Os testes usam identidades fictícias e verificam o ruído ponto a ponto, inclusive
que a escala refinada não substitui a canônica. O retorno contém apenas as duas observações,
sem os metadados privados. Ainda é responsabilidade do chamador validar o manifesto, a fase,
as intensidades e a origem dos catálogos; este componente isolado não constitui uma
orquestração segura nem autentica seus argumentos.

`de74c30`: diagnóstico independente em Python Decimal, a 50 e 80 dígitos, dos limites e da
razão agregada. Não acrescenta epsilon, não altera a meta nem toma decisão. Testado com
contagens fictícias contra o código JS, incluindo cobertura zero e exclusão de metadado
privado. Concordância em dois cálculos não é aritmética intervalar nem garantia rigorosa;
ainda falta definir e validar como tratar decisão perto de 5% sem alterar a regra aprovada.

Suíte **110/110**, sem testes pulados neste ambiente. Não houve chave experimental, busca,
limiar selecionado ou resultados científicos. Pendentes: integração obrigatória de manifesto,
pareamento e catálogos; pipeline isolado com bloqueios; armazenamento privado persistente e
backup; comprovação de anterioridade; verificação numérica próxima do limiar e revisão.

---

## REVIEW-09 — pareamento e fronteira numérica

Parecer independente examinou `01664aa`, executou seis testes específicos e quatro
comparações com referência racional externa; não executou suíte completa nem autorizou
H1-A. Suas comparações e conclusões são atribuídas ao revisor, não reproduzidas aqui
integralmente. O operador de ruído pareado foi confirmado nos exemplos examinados; isso não
prova independência matemática do PRNG nem igualdade universal de `Math` entre ambientes.
Decisão 14 intocada.

`57007f4`: operador agora rejeita fase, partição e posição inválidas, incluindo reservas
inexistentes de B. `5cd1ae7`: testes em todos os cinco níveis com mesmo Z e escala canônica.
`fd4680d`: reconstrói catálogos tanto em h=0,01 quanto em h=0,005, detectando passo errado
e troca dentro da mesma classe. Essas funções **não estão integradas a uma cadeia de
custódia imutável**: chamar o operador diretamente ainda aceita catálogos arbitrários,
e metadados verificados não garantem a origem dos vetores. Persistência de payloads e
cobertura exata das identidades continuam pendentes.

`dde4d0e`/`a476bed`: diagnóstico separado de D=20 U_barra−L_barra usando inteiros exatos,
bisseção diádica e α=1/2600. Aceita orçamento em bits como parâmetro computacional; não
altera a regra, não adiciona epsilon, não governa a decisão JS e não inicia experimento.
Retorna intervalo racional de D, cobertura zero exata ou inconclusão quando o intervalo
cruza a fronteira. Testes: formas fechadas, frações independentes em n pequeno, exemplos
fictícios acima/abaixo, orçamento insuficiente, permutação e n=200/500. Ainda exige revisão
independente do código, análise de custo nos 65 estratos heterogêneos e decisão formal
sobre procedimento/budget e tratamento de inconclusão antes de integrá-lo ao relatório.

Suíte local **118/118**, sem skips neste ambiente. Nenhuma chave experimental, busca,
limiar ou resultado científico. Custódia privada persistente/backup, prova de anterioridade,
isolamento real, orquestração e verificações do pipeline continuam bloqueantes.

---

## REVIEW-10 — integração e orçamento racional

Parecer independente sobre `d5366f5`: não encontrou defeito demonstrado nos sentidos das
caudas, cotas ou estados do diagnóstico racional. Reportou benchmarks de até 56,18 s em
n=500/64 bits naquele ambiente e exemplos heterogêneos; **não** é limite máximo nem medição
local desta implementação. O parecer não aprovou procedimento e não autorizou H1-A.

`6121531` adiciona contexto pareado em memória: copia os buffers, valida localmente plano,
manifesto e reconstrução dos catálogos canônico e refinado, toma os registros do manifesto,
congela objetos internos e devolve vetores imutáveis. Rastreia posição única e recusa
substituição de objeto, reuso e conclusão com registros não consumidos. Testado com chave
fictícia: falha de hash e troca de intensidade refinada bloqueiam a construção; alteração
posterior dos buffers não muda as cópias. O contexto não executa o experimento nem
comprova anterioridade do compromisso, identidade do código efetivamente executado,
custódia, OS sandbox, publicação externa ou que o chamador não contorne suas funções.
A verificação por identidade de objeto não equivale a protocolo serializado entre processos
ou rastreamento autenticado de payloads persistidos. Falta integrá-lo e testá-lo no pipeline
real isolado; nunca se deve afirmar isolamento completo com base nesse teste.

O orçamento de bits e de tempo do diagnóstico racional e o tratamento operacional de
inconclusão **ainda não foram aprovados**. Proposta do revisor: sequência 8/16/32/64 bits,
com limite fixado antes dos dados e sem decisão inferencial definitiva se inconclusivo.
Qualquer regra de conclusão deve manter igualdade aprovada e não alterar a meta. Decisão 14
e tamanho de B mantidos. Suíte local **120/120**, sem skips neste ambiente. Não foram
gerados chave experimental, limiar escolhido ou resultados de H1-A.

---

## Aprovação do orçamento racional

O mantenedor respondeu **"aprovo, e pode levar um limite total de 15 minutos"** à proposta
8 → 16 → 32 → 64 bits, limite total e inconclusão sem aprovação/reprovação automática.
Registrado em §13.14 com **15 minutos cumulativos por verificação**, não por etapa. A
igualdade e a meta de 5% permanecem inalteradas. Erro de execução não é resultado
estatístico. A aprovação não autoriza execução experimental nem modifica decisão 14.

### Implementação do procedimento aprovado

`41d0748`: verificador sequencial em subprocessos isolados de ambiente Python com 8, 16,
32 e 64 bits e prazo **cumulativo de 900 segundos** medido por relógio monotônico. Se o
prazo esgota, devolve inconclusão; se as quatro precisões não resolvem, devolve inconclusão;
erro de subprocesso é falha, não resultado estatístico. Testes fictícios usam relógio e
subprocesso simulados para verificar timeout e sequência, além de casos racionais reais de
brinquedo. A simulação só substitui dependências de teste; não executa experimento H1.

`2ef4a77`: componente de relatório separa status aproximado JS e conclusão condicionada à
verificação racional. Falha ou inconclusão racional bloqueia conclusão automática mesmo se
JS sugerir meta demonstrada. Entrada ao subprocesso contém somente contagens e os campos
repassados são limitados. Os testes exercitam ambos os lados da fronteira e falha sintética.

Esses módulos ainda não estão ligados a custódia, manifesto autenticado, isolamento real,
ou pipeline experimental. A saída do subprocesso não é prova de origem das contagens ou de
segurança do ambiente; dependência injetável é usada nos testes e não é controle de acesso.
Não se deve executar H1 ou apresentar resultados enquanto esses requisitos permanecerem
abertos. Decisão 14 intocada. Suíte local **126/126**, zero skips; nenhuma chave experimental,
busca, limiar selecionado ou resultado científico.

---

## H1-A — bloqueio local de conjuntos reservados e integridade Git

`f16bb2f`/`659c833`: contextos de calibração e teste agora exigem artefato de seleção
estruturalmente válido, com par elegível, contagens e hash esperado; os limiares são
extraídos do artefato e congelados em memória. O teste de desenvolvimento não exige
seleção. Testes fictícios cobrem ausência de artefato, hash divergente e aceitação de um
artefato válido. Isso é um **bloqueio local**, não uma prova de anterioridade: o hash
esperado deve vir de fonte confiável fixada externamente. Também não comprova execução
isolada nem impede que alguém contorne a API chamando módulos de baixo nível.

`9669a57`: verificador Git local exige raiz e HEAD esperados, índice/arquivos rastreados
limpos e ausência de arquivos não rastreados não ignorados; testes usam repositório
fictício e mudanças não rastreadas/rastreadas/indexadas. Não autentica origem remota,
runtime, arquivos ignorados nem garante ausência de modificações após a checagem. Ainda
não está integrado a uma orquestração experimental.

Suíte: **128/128**, sem skips aqui. Continuam bloqueantes custódia privada persistente e
backup, anterioridade dos compromissos, isolamento real integrado, vínculo autenticado de
payloads e uma orquestração que imponha os controles. Não foram gerados chave experimental,
busca, limiar selecionado ou resultados científicos; decisão 14 permanece pendente.

---

## REVIEW-11 — rota reservada e limites de confiança

O parecer foi **inspeção sem reprodução executável** no ambiente do revisor; não autorizou
H1-A. A decisão 14 permanece pendente. Não se deve tratar suas hipóteses de teste como
medições independentes executadas pelo revisor.

`eb006b4` vincula diagnóstico às observações exatas do contexto reservado e aos limiares
congelados, rejeitando payload trocado ou consumido. `34d08c9` cria rota local que mantém
o contexto privado, não recebe previsões externas, gera/diagnostica/consome internamente e
só retorna contagens após todas as posições. Conta discordâncias de catálogo, gerador e
conjunto separadamente; não declara certificação. Testes fictícios checam tentativa de
injetar previsão, repetição e finalização incompleta. **Não foi executado um conjunto
inteiro** de 13.000/32.500 realizações; completude de ponta a ponta continua sem teste.
A rota chama o identificador no mesmo processo, portanto não oferece sandbox do avaliador.

`db05603` reproduz com dados fictícios o limite de confiança: alterar artefato e hash,
ambos fornecidos pelo chamador, é aceito pela validação local. Uma âncora externa anterior
e confiável ainda precisa ser implementada; não se afirma que a separação dos argumentos
constitua tal âncora. `ea26554` demonstra que arquivo ignorado pode mudar código executado
sem sujar status Git, e que um commit local novo é aceito se seu hash for fornecido como
esperado. Verificação Git não prova autoria, origem, arquivos ignorados, runtime, ou
integridade após a checagem; não está ligada ao processo efetivo de execução.

Suíte local **130/130**, sem skips neste ambiente. A rota nova é protótipo local, não
orquestração autorizada. Persistência privada e backup, âncoras anteriores independentes,
isolamento real e vinculação entre processos, revisão independente, e verificação real de
completude seguem bloqueantes. Não houve chave experimental, busca, limiares ou resultados.

---

## REVIEW-12 — completude sintética e denominadores

O revisor inspecionou a rota até `c156913`, sem reproduzir o conjunto completo, e não
identificou nesse caminho injeção externa de previsão, troca posterior dos limiares,
duplicação de posição ou finalização com omissão. Não autorizou H1-A. Sua análise não
comprova isolamento nem anterioridade das âncoras.

`233edd1` testa a rota verdadeira até `finalizar()` para 65 estratos com n=200 e n=500,
substituindo **todo o contexto** por um dublê que fabrica diagnósticos, classes, erros e
três tipos de discordância. Verifica denominações por estrato e totais, contagens de
discordância, repetição, omissão e finalização única. É um teste de controle de fluxo,
não executa o gerador/identificador H1 e não valida cálculos, integridade das âncoras ou
o fluxo completo com o contexto verdadeiro. Usa o recurso experimental de mock de módulos
do Node; a suíte local Node 22 passou **131/131**, sem skips.

A inferência ainda aceita contagens diretamente; portanto não há garantia de que somente
contagens da rota a alimentem. Permanecem bloqueantes âncoras independentes anteriores,
custódia e backup, código/processos vinculados e isolamento do identificador. Não foram
gerados dados experimentais, busca, limiares ou resultados científicos. Decisão 14
inalterada.

---

## H1-A — ligação local de contagens ao relatório

`60bec5d` congela a lista e os registros produzidos pela finalização da rota reservada e
registra sua identidade com o respectivo n em `WeakMap` privado. A nova função
`relatarResultadoReservado` só encaminha ao relatório o objeto concluído nessa instância
do módulo, recuperando n internamente; rejeita cópias, objetos inventados e mudanças na
lista ou nos registros. O relatório mantém separadas aproximação e conclusão racional.

O teste de fluxo completo usa contexto **e relatório simulados** para n=200 e n=500:
verifica identidade, n correto, rejeição de cópia e imutabilidade. Não mede a integração
real com o subprocesso racional; os testes do relatório existente continuam separados.
Suíte local **131/131**, sem skips. Isso é vínculo de identidade em memória, não uma
fronteira de segurança: não persiste entre processos, não autentica âncoras nem ambiente,
e funções de inferência e relatório de baixo nível ainda aceitam contagens arbitrárias.
A fonte confiável de âncoras, custódia/backup, isolamento e identificação do código
executado continuam bloqueantes. Nenhuma execução experimental ou alteração da decisão 14.
