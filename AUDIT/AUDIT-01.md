# AUDIT-01 — Revisão da T1 (T1a–T1d) e da Decisão 13

| Campo | Valor |
|---|---|
| Data | 2026-12-11 |
| Auditor | IA revisora (Arena) — papel definido no protocolo do projeto |
| Base auditada | `main` @ `a24d6ccf8ba3be54d9832f8a098a29620f9b723f` |
| SPEC de referência | v1.1, blob `f73e20a4cf3055805bf5c76292d1377c3f3ca769` |
| Veredito | **Reprovado** para encerramento da T1 |
| Achado crítico | A-1 (P0): o modelo tem **uma** órbita de período **2T**, não dois atratores de período T |

## 1. Método e capacidades

Ambiente de auditoria: Node v22.22.3, Python 3.11.2, acesso de rede a `github.com`.

Tudo abaixo foi **executado**, não inferido:

- clone limpo de `https://github.com/Tempest-Dm/Engimaa.git` (`git status` vazio);
- `node --test` no clone: 8/8, 0 falhas;
- `git hash-object` nos 4 arquivos de código/fixture: idênticos aos declarados;
- `wc -c` da fixture: 131396 bytes;
- SHA-256 dos valores recalculado: `285af37b…4ae3`, igual ao declarado;
- `python3 tools/gerar_fixture.py --write-fixture` em diretório temporário isolado;
- 19 testes de mutação + controle negativo, em cópia isolada (`/tmp/mut`);
- varredura independente de bacias (grade 6×6 e 200 ICs quase-aleatórias);
- integração de referência de alta precisão (RK4 h = 0,001 a 0,005) e shooting de Newton.

Nenhum problema de acesso. A limitação de DNS que bloqueou o implementador **não** se aplicou a esta auditoria.

## 2. Reprogramação dos resultados declarados

Os diagnósticos do HANDOFF foram **reproduzidos bit a bit**:

| Métrica | HANDOFF | Auditoria |
|---|---|---|
| Erro de reprodução de A | 4,9193084050713765e-9 | **4,9193084050713765e-9** |
| Convergência do aquecimento | 8,326020381033139e-6 | **8,326020381033139e-6** |
| Invariância b−θE | 0 | **0** |
| Erro máximo E | 1,57365359999051e-4 | **1,57365359999051e-4** |
| Erro máximo I | 1,2887141889117437e-4 | **1,2887141889117437e-4** |

A pendência de "execução em clone limpo" está **encerrada**.

A fixture foi **regenerada de forma independente** e é idêntica byte a byte, exceto `metadata.generated_at`. Não há indício de falsificação nem de corrupção na transferência.

## 3. Achados

### A-1 [P0] — Uma única órbita de período 200 UT; A e B são fases da mesma órbita

**Onde:** `SPEC.md` §4.7, §4.8, §12; `HANDOFF.md` (Autorização T1c, decisão 13); `core/model.mjs` (comentário de `warmUp`).

**Evidência:**

| Medida | Valor |
|---|---|
| `\|A(t+100) − A(t)\|` (RK4 h=0,001) | **2,986 × 10⁻¹** → período **não** é 100 |
| `\|A(t+200) − A(t)\|` em t=3000, 4000, 4500, 5000 | 7,5e-9, 6,9e-12, 2,0e-13, 6,6e-15 → período = **200** |
| `\|B(t) − A(t+100)\|` máximo | **1,12 × 10⁻⁸** |
| `\|B(t) − A(t)\|` máximo (mesmo instante) | **3,73 × 10⁻¹** |
| distância de cada estado da trajetória B à curva de A | ≤ **2,2 × 10⁻⁸** |
| ciclo-limite exato (Newton no mapa P²⁰⁰) | (0,43852485; 0,32343498) em fase 0 |

Confirmado em duas linguagens e três valores de h (JS e Python independentes). Não é artefato de arredondamento.

As contagens originais **20/16 da grade 6×6 são reproduzidas exatamente** (e se mantêm em t = 3000, 6000 e 12000, com 0/200 ICs fora de {A, B}). O erro **não está na varredura**: está na leitura dela. O ciclo 20/16 mediu duas amostragens de fase da mesma órbita.

Mecanismo: a equação de E é forçada com período T, mas está acoplada a I (τI = 20), o que admite e produz resposta 2T. O espectro de E na janela confirma: amplitude 0,1044 em 1/T e **0,0513 em 2/T** — a sub-harmônica tem metade da fundamental.

**Consequência:** o texto "dois atratores periódicos de período T" é falso; a Decisão 13 foi aprovada sobre um objeto mal descrito; §4.8 não testa "segunda bacia", e sim deslocamento de fase de T. Apresentar B como atrator independente seria uma afirmação científica incorreta.

### A-2 [P1] — A métrica de fase do §6 não está definida e, como está, é dominada por erro de discretização

**Evidência:** na janela [200,400], a fase em 1/T muda **2,53 × 10⁻³ rad** entre a produção (ponto médio, h=0,2) e RK4 h=0,005. A diferença de fase A vs B é **3,62 × 10⁻³ rad** — mesma ordem de grandeza. Logo, a métrica do §4.8 mede erro de integração na mesma escala em que mediria física.

A "fração de potência" em 1/T é **16,79%** (potência AC) ou **3,68%** (DC+AC). A leitura literal do §6 ("potência total") cruza o limiar de 10% e declara a fase **indefinida** — resultado espúrio.

A fase em 1/T **não é monotônica em k**: em C1 reverte de −0,660 (k=0,75) para −0,487 (k=1); em C2 salta de −0,399 (k=0,25) para −0,227 (k=0,3), passa por +0,011 (k=0,4) e chega a −2,556 (k=1). A fase em 2/T é monotônica.

**Consequência:** um resultado de H1 baseado em fase em 1/T seria artefato de convenção, não do modelo.

### A-3 [P1] — A separação sinal/erro é pior que 1 nas condições alteradas, e isso não é testado

Erro ponto médio h=0,2 contra RK4 h=0,01, **na própria condição alterada**, comparado ao efeito do mecanismo (janela [200,400], E):

| Mecanismo | k | efeito máx | erro do integrador | razão |
|---|---|---|---|---|
| C1 | 0,25 | 1,65e-1 | 4,23e-1 | **256%** |
| C1 | 0,50 | 4,01e-1 | 4,99e-1 | **124%** |
| C2 | 0,25 | 4,03e-1 | 4,83e-1 | **120%** |
| C2 | 1,00 | 8,86e-1 | 5,71e-1 | 65% |

O teste atual compara PM×RK4 **apenas na condição nominal**.

### A-4 [P2] — O estado inicial congelado não é `warmUp()` bit a bit

`warmUp()` no Node v22.22.3 devolve `0.4385618150806916, 0.32347193171140676`; a constante congelada é `0.4385618150806919, 0.32347193171140726` (diferença de 1,5 e 2 ulp). A constante confere com a execução **Python** (verificado). O comentário de `core/model.mjs` afirma `initial = warmUp()`, e o HANDOFF afirma recálculo "em runtime JavaScript". O impacto físico é 9,4 × 10⁻¹⁶; o impacto de rastreabilidade é real.

### A-5 [P2] — SPEC §10 desatualizado

O §10 declara a T1a "não aprovada" com correções pendentes, mas o HANDOFF registra duas aprovações posteriores e os blobs confirmam as correções (a), (b) e (c). O §10 também não menciona T1b/T1c/T1d.

### A-6 [P3] — Registros de aprovação sem commit nem evidência

"Há uma aprovação do revisor conforme mensagem encaminhada" não indica quem, onde, com que evidência e em que commit. Formato mínimo sugerido: `data | quem | commit | evidência | decisão`.

### A-7 [P2] — Lacunas de cobertura dos testes

| Mutação não detectada | Desvio que ela produz | Por que passa |
|---|---|---|
| `warmUp` chama `rk4Step` | 3,68 × 10⁻⁵ no estado | tolerância do teste é 5 × 10⁻³ |
| `midpointStep` avalia k2 em t | 3,3 × 10⁻³ na trajetória | abaixo de 5 × 10⁻³ |
| `rk4Step` com k2 usando h | 1,1 × 10⁻³ vs fixture | `rk4Step` nunca é comparado à fixture |
| C1 (`drive`) vira no-op | mudança total de comportamento | não há teste de **efeito** de C1/C2 |

Também não há teste de ordem de convergência, de período 2T, nem da não-monotonicidade da fase.

### A-8 [P2] — Atribuição incorreta do "5,1 × 10⁻⁵"

O §7 chama esse valor de "aquecimento em t=3000". O aquecimento real é **3,68 × 10⁻⁵**; **3,7 × 10⁻⁵** é a distância RK4(3000) − A(PM); **5,12 × 10⁻⁵** é a distância RK4(3000) − RK4(4000), que não é o critério do §7. Nenhuma variante legítima reproduz 5,1e-5.

## 4. O que está sólido e deve ser preservado

- Núcleo correto: ordens locais confirmadas (ponto médio **2,00**; RK4 **≈4**) e ordem global 2 do ponto médio em [0,400].
- Critério do §7 no sentido literal (incluindo condições alteradas) para a condição nominal: máximo 1,57 × 10⁻⁴, **30× abaixo** de 0,005.
- Invariância b−θE exata (**0,0**) mesmo com pares não representáveis (b=0,1/θE=2,6 etc.).
- Independência JS↔Python: concordância em 10⁻¹⁶.
- Fixture íntegra, procedente e reprodutível.
- Código dentro do limite de ~300 linhas (217, 156, 169).
- Disciplina de commits: 2 arquivos por tarefa, sem tocar núcleo/fixture indevidamente.

## 5. Matriz de rastreabilidade — critérios do §8

| # | Critério | Estado | Evidência |
|---|---|---|---|
| 1 | Aquecimento reproduz A | Parcial | A é reproduzido por PM **e** RK4; o teste não distingue |
| 2 | Invariância b−θE | Atendido | mais forte que o exigido |
| 3 | PM×RK4 ≤ 0,005 | Parcial | atendido no nominal; ausente nas condições alteradas |
| 4 | Parâmetros inválidos rejeitados | Atendido | fronteira k = 2,22 não testada |
| 5 | C2 usa NOMINAL.wEI | Atendido | teste 5 |
| 6 | `node --test`, sem dependências | Atendido | reproduzido em clone limpo |

## 6. Recomendação

**T1 reprovada como etapa.** Aprovar tecnicamente T1a/T1b/T1c **como artefatos computacionais**; bloquear o encerramento até:

1. E1 — reformular a Decisão 13 e §4.7/§4.8 (documentação);
2. E2 — formalizar §6 (RMS e fase) e fixar a precisão de produção;
3. E3 — fortalecer a suíte (T1d-2).

T2 permanece bloqueada: a comparação PI×LQR depende de referência de fase coerente com período 2T e de métrica formalizada.

## 7. Decisões que cabem ao mantenedor

1. **Decisão 13 revisada** — A e B são fases da mesma órbita de período 2T; A permanece referência.
2. **Precisão de produção** — manter ponto médio h=0,2 (2,53 × 10⁻³ rad de erro em fase) ou migrar H1 para RK4 h=0,01 (6,92 × 10⁻⁵).
3. **Janela de avaliação** — semiaberta [200,400) com 1000 amostras ou fechada com 1001.
4. As decisões 1, 5, 10 e 12 do §11 continuam pendentes.
