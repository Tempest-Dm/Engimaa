# Proposta de T1d-2 — fortalecimento da suíte de testes

Status: **proposta**, não autorizada. Nenhuma linha de `tests/model.test.mjs` foi alterada.
Base: AUDIT-01 (achados remanescentes) e AUDIT-01-adendo (reconciliação).

## Princípio

Cada teste abaixo existe porque **uma mutação concreta passa na suíte atual**. Um teste cuja
falha não pode ser provocada por nenhuma alteração plausível do código é ruído. A tabela
indica, para cada item, a mutação que ele detecta.

## T1d-2.1 — Ordem de convergência do ponto médio e do RK4

**Justificativa:** verifica o *esquema*, não apenas a distância a uma referência. É o único
teste que distingue "implementei o método do ponto médio" de "implementei algo próximo".

**Procedimento:** refinar h → h/2 → h/4 (0,2 → 0,1 → 0,05 → 0,025), comparando sempre
**por coordenada temporal** (§6.7 do SPEC), não por índice.

**Critério de aceitação:**
- razão de erro entre halvings consecutivos em **3,5 ≤ ρ ≤ 4,5** (ordem 2) para o ponto médio;
- **14 ≤ ρ ≤ 18** (ordem 4) para o RK4;
- avaliado na condição nominal **e** em C1 k=0,5 e C2 k=0,5.

**Mutação detectada:** `midpointStep` avaliando k2 em `t` em vez de `t+h/2` (hoje passa);
`rk4Step` com k2 usando `h` em vez de `h/2` (hoje passa e nem é testado).

## T1d-2.2 — Integrador usado no aquecimento

**Justificativa:** hoje `warmUp` pode ser trocado para `rk4Step` e a suíte passa, porque a
tolerância de 5 × 10⁻³ engole a diferença de 3,7 × 10⁻⁵.

**Procedimento:** comparar `warmUp()` com a constante `OFFICIAL_INITIAL`.

**Critério de aceitação:** diferença máxima **≤ 4 ulp** (≈ 1,1 × 10⁻¹⁵), documentada como
correspondência aproximada (§7.4), nunca igualdade exata. Adicionalmente, verificar que
`warmUp` executa exatamente 15 000 passos de ponto médio de h = 0,2 (contador instrumentado
ou verificação de que o resultado é bit-idêntico ao de uma implementação de referência
inline no teste).

**Mutação detectada:** `warmUp` chamando `rk4Step`; `warmUp` com duração diferente de 3000.

## T1d-2.3 — Efeito efetivo de C1 e de C2

**Justificativa:** hoje não há teste de **efeito**; só de parâmetros calculados. Um
`alteredParameters` que devolvesse `p` para `drive` passa em toda a suíte.

**Procedimento:** para cada mecanismo e cada k ∈ {0,25; 0,5; 0,75; 1}, comparar a
trajetória alterada com a nominal na janela [200, 400).

**Critério de aceitação:**
- C1: `max|E_alt − E_ref|` ≥ 1 × 10⁻² em k = 0,25 e monotônica crescente em k até 5 × 10⁻¹;
- C2: `max|E_alt − E_ref|` ≥ 1 × 10⁻² em k = 0,25;
- C0: identidade exata (`reference` com k=0 produz `makeParameters(p)` sem alteração);
- antes de t = 200, trajetória alterada **bit-idêntica** à nominal.

**Mutação detectada:** C1 no-op, C2 no-op, alteração aplicada antes de t=200.

## T1d-2.4 — Periodicidade nominal de 2T

**Justificativa:** é o fato central descoberto pelo AUDIT-01 e não está protegido por teste.

**Procedimento:** RK4 h = 0,01, integrando a partir de `OFFICIAL_INITIAL` até 4200 UT;
comparar s(4000) com s(4100) e s(4200).

**Critério de aceitação:**
- \|s(t+100) − s(t)\| ≥ 1 × 10⁻¹ (periodicidade T **não** vale);
- \|s(t+200) − s(t)\| ≤ 1 × 10⁻⁵ (periodicidade 2T vale);
- a razão entre as duas grandezas ≥ 1 × 10⁴.

**Mutação detectada:** troca de τI, alteração de wII, ou qualquer mudança que altere o
período.

## T1d-2.5 — Equivalência temporal entre A e B

**Procedimento:** comparar a trajetória iniciada em B com a trajetória iniciada em A
deslocada de 100 UT, na janela [0, 100].

**Critério de aceitação:** `max|s_B(t) − s_A(t+100)| ≤ 1 × 10⁻⁵`; e
`max|s_B(t) − s_A(t)| ≥ 1 × 10⁻¹`.

**Mutação detectada:** qualquer alteração que faça B deixar de ser fase de A.

## T1d-2.6 — Concordância entre integradores nas condições alteradas

**Procedimento:** a comparação de §7.2 do SPEC, com alinhamento i ↔ 20i explícito e
verificação de `|t_PM(i) − t_RK(20i)| ≤ 1 × 10⁻⁹` antes de comparar.

**Critério de aceitação:** `max|E|, |I| ≤ 5 × 10⁻³` em C1 e C2, todos os k. O valor
esperado é ≤ 6,6 × 10⁻⁴; a tolerância de 0,005 é a do SPEC e não deve ser trocada.

**Mutação detectada:** desalinhamento de comparação (o próprio bug do AUDIT-01 — o teste
falharia com erro de 4,2 × 10⁻¹).

## T1d-2.7 — Não degenerescência do descritor de fase

**Justificativa:** um descritor que não distingue A de B é inútil para H1.

**Procedimento:** calcular o vetor (RMS, A(1/(2T)), A(1/T), θ(1/(2T)), θ(1/T)) para A e
para B, janela semiaberta.

**Critério de aceitação:**
- θ(1/T) difere de **menos** de 1 × 10⁻⁶ rad entre A e B (documenta a degenerescência);
- θ(1/(2T)) difere de **π** dentro de 1 × 10⁻³ rad;
- o teste **falha** se alguém escolher θ(1/T) como único descritor de H1, por asserção
  explícita da degenerescência.

**Mutação detectada:** adoção de descritor degenerado em H1.

## T1d-2.8 — Invariância b − θE com par não representável

**Procedimento:** comparar (b=0,1; θE=2,6), (b=0,3; θE=2,8), (b=0,7; θE=3,2) com o nominal.

**Critério de aceitação:** diferença máxima ≤ 1 × 10⁻¹² (hoje: exatamente 0).

**Mutação detectada:** uso de `b` e `θE` separadamente na equação.

## Resumo de mutações hoje não detectadas

| mutação | detectada hoje | detectada após T1d-2 |
|---|---|---|
| `warmUp` com `rk4Step` | não | sim (2.2) |
| `midpointStep` com k2 em t | não | sim (2.1) |
| `rk4Step` com k2 em h | não | sim (2.1) |
| C1 no-op | não | sim (2.3) |
| C2 com coeficiente 0,55 | **sim** | sim |
| alteração antecipada | **sim** | sim |

## Ordem de execução sugerida

1. 2.1 e 2.6 (protegem contra erro do tipo cometido na auditoria);
2. 2.2 e 2.3 (mutações hoje invisíveis);
3. 2.4, 2.5, 2.8 (protegem os fatos descobertos);
4. 2.7 (depende de decisão 14 sobre o descritor).

## Restrições

- Não altera tolerâncias do SPEC.
- Não altera `core/model.mjs`, `tools/gerar_fixture.py` nem a fixture.
- Mantém `node:test`, sem dependências.
- Tamanho: estimado em +180 linhas em `tests/model.test.mjs` (de 169 para ~350). Isso
  **excede** o limite de ~300 linhas do protocolo, que se aplica a código legível. Duas
  opções precisam de decisão do mantenedor: (a) autorizar exceção; (b) dividir em
  `tests/model.numerico.test.mjs` e `tests/model.contrato.test.mjs`, ambos abaixo de 300
  e descobertos automaticamente por `node --test`.
