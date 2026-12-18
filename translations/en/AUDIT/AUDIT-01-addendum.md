# AUDIT-01 · ADDENDUM — reconciliation after implementer counter-review

| Field | Value |
|---|---|
| Date | 2026-12-11 |
| Refers to | `AUDIT/AUDIT-01.md`(preserved, unedited) |
| Counter-review answered | implementer's counter-review on PR nº 1 |
| Scripts | `AUDIT/scripts/01 `–`04 `(` node --test`is unaffected; nothing from the suite was played) |
| Addendum verdict | **A-3 and part of A-2 removed. A-1 confirmed and reclassified. A-2 reduced.** |
| Impact on T1 | Continues **failed** for closure, due to documentary scope of A-1 and testing gaps (A-7), **not** due to core numerical error |

This addendum does not delete the original report. Recording an audit error is part of the
value of an audit. The AUDIT-01 numbers that were removed are identified here,
with the technical cause of each one.

---

## 1. A-3 — WITHDRAWN. Error in the audit method, not the implementer

**What AUDIT-01 stated:** integrator error between 65% and 256% of the mechanism effect,
under changed conditions.

**What is true:** the integrator error under changed conditions is **0.003% to 0.152%**
of the effect of the mechanism. The implementer's table is correct in all eight cases.

**Technical cause, identified and measured.** The audit compared **index i with index i** between
two different pitch grids:

- midpoint h = 0.2 → samples at t = 200; 200.2; 200.4; …
- RK4 h = 0.01 → samples at t = 200; 200.01; 200.02; …

The position *i* in the array of one series corresponds to *20·i* in the other. The 500 point index
medium is at t = 300; the RK4 index 500 is at t = 205. Compare the two trajectories
as if they were the same instant, it measures the **difference of the response in 95 UT**, not the error of
discretization.

| comparison | maximum error in C1 k = 0.25 |
|---|---|
| index *i* against index *i* (wrong method) | 4.228 × 10⁻¹ |
| index *i* against index 20*i* (correct) | **2.513 × 10⁻⁴** |
| inflation introduced | **1682×** |

Exact reproduction of the implementer's table, with the first 7 digits coinciding in the
eight cases (`AUDIT/scripts/01_reconciliacao_a3.mjs`):

| mechanism | k | max error E | max error I |
|---|---|---|---|
| C1 | 0.25 | 2.513314e-4 | 1.839790e-4 |
| C1 | 0.50 | 3.889125e-4 | 2.549670e-4 |
| C1 | 0.75 | 5.542323e-4 | 3.479524e-4 |
| C1 | 1.00 | 6.578390e-4 | 4.118872e-4 |
| C2 | 0.25 | 5.830678e-4 | 4.776113e-4 |
| C2 | 0.50 | 1.737862e-4 | 1.298710e-4 |
| C2 | 0.75 | 4.209189e-5 | 4.730009e-5 |
| C2 | 1.00 | 3.072275e-5 | 4.939226e-5 |

**Reasoning error that accompanied the index error.** The audit also misstated the
inference: even with the inflated number, it would already be within 0.005. The conclusion
"the test is insensitive because the tolerance is loose" was not supported by this path.

**Test that would have detected.** Step refinement (h → h/2), which does not require alignment of
indexes and reveals the order of the schema (`AUDIT/scripts/04_convergencia_passo.mjs`):

| mechanism | e(h) | e(h/2) | e(h/4) | reason | order |
|---|---|---|---|---|---|
| nominal | 1.172e-4 | 3.001e-5 | 7,591e-6 | 3.91 / 3.95 | 2 |
| C1 k=0.5 | 2.888e-4 | 7.471e-5 | 1.899e-5 | 3.87 / 3.93 | 2 |
| C2 k=0.5 | 1.291e-4 | 3.334e-5 | 8.466e-6 | 3.87 / 3.94 | 2 |

If the 4.2e-1 error was from discretization, it would drop ~4× per halving. He doesn't fall - the
difference is one of physical instant. **This is the test that T1d-2 should incorporate.**

**Revised severity: A-3 changes from P1 to no findings.** The statement is withdrawn. What
remains is a **test gap** (SPEC does not require aligned comparison under conditions
amended), reclassified within A-7 [P2].

---

## 2. A-2 — PARTIALLY WITHDRAWN. Normalization error and window convention

**What AUDIT-01 stated:** power fraction in 1/T of 16.79% (AC) or 3.68% (DC+AC);
phase drift of 2.53 × 10⁻³ rad; 1/(2T) as "dominant descriptor"; 1/T non-monotonic.

**Error 1 — power normalization (factor 2).** The audit calculated power as
(Re² + Im²)/N², which is **A²/4**; the correct definition, with Re and Im normalized by 2/N, is
**A²/2**. The AUDIT-01 fractions are exactly **half** of the correct ones.

**Error 2 — window.** AUDIT-01 used the closed window [200,400] with 1001 samples
while discussing a semi-open definition.

Correct values, reproduced with 10 digits equal to those of the implementer
(`AUDIT/scripts/02_espectro_e_potencia.mjs`):

| greatness | AUDIT-01 | correct |
|---|---|---|
| 1/T, AC fraction | 16.79% | **33.52%** |
| 1/T, DC+AC fraction | 3.68% | **7.35%** |
| 1/(2T), AC fraction | 0.63% | **1.32%** |
| phase drift 1/T, PM h=0.2 vs RK4 h=0.005 | 2.53e-3 rad | **1.65e-4 rad** |
| phase difference A vs B in 1/T | 3.62e-3 rad | **4.9e-9 rad** |

The 2.53e-3 rad drift was also an alignment artifact; the actual value, 1.65e-4 rad, is
**16× smaller** than the original claim.

### 2.1 The implementer is right about the 10% threshold in 1/(2Q) — it was a real defect in the proposal

Proposal v1.2 placed the "indefinite phase" threshold at 1/(2T). With 1.32% power
AC in the fundamental component, **the 10% threshold would declare the phase undefined even in the condition
nominal**. The proposal was wrong and is corrected (see §4).

### 2.2 Fundamental ≠ greater breadth — distinct concepts, as the implementer pointed out

Full spectrum of the nominal reference (half-open window):

| frequency | amplitude | AC fraction |
|---|---|---|
| 1/(4T) = 0.0025 | 2.394e-2 | 1.77% |
| **1/(2T) = 0.0050 (fundamental)** | **2.065e-2** | **1.32%** |
| 3/(4T) = 0.0075 | 8.590e-2 | 22.78% |
| 1/T = 0.0100 | 1.042e-1 | 33.52% |
| 3/(2T) = 0.0150 | 1.283e-1 | 50.79% |
| 2/T = 0.0200 | 5.139e-2 | 8.16% |

The **fundamental frequency** of the orbit is 1/(2T); the **largest amplitude component** is
3/(2T), with 50.8% of power. The fundamental frequency is determined by the period, not
by amplitude — and the decomposition into harmonics of 1/(2T) **is not sparse** (the first 20
harmonics add up to 100% of the AC power). AUDIT-01 treated the two concepts as one.
Removed statement that 1/(2T) is "the dominant descriptor".

### 2.3 What's left of A-2, and why it still matters

Two statements survive, and are independent of convention:

**(a) The sign is even, and this makes the phase a degenerate descriptor.** Measured: the phase in 1/T
of A and B is identical at 4.9 × 10⁻⁹ rad, and the amplitudes identical at 2.0 × 10⁻¹⁰. That is,
**A and B are indistinguishable by amplitude and by phase in 1/T**. The only signature that
separates is the phase at 1/(2T), which differs by π (3.142 rad). Hard methodological consequence: if
the H1 descriptor is phase in 1/T, the system **cannot distinguish two conditions
physically distinct** — which contradicts the central thesis of the project.

**(b) The phase in 1/T is not monotonic, and the implementer is right about the status.**
The audit proposed monotonicity as an acceptance criterion. This **has no basis
mathematics**: nonlinear systems admit legitimate nonmonotonic relations, and a
Monotonicity criterion could mask a real negative result. The criterion is
**withdrawn** and downgraded to experimental observation.

Descriptive measurement (`AUDIT/scripts/03_fase_monotonicidade.mjs`), presented without judgment
normative: the phase in 1/T and in 1/(2T) exhibits inversions in C1 and C2 along k, with
regime changes around k = 0.3 (C2). There is no basis for demanding monotonicity.

**Revised severity: A-2 goes from P1 to P2**, with content restricted to points
2.1–2.3. The numerical error is removed.

---

## 3. A-1 — CONFIRMED, but with the wording corrected

The implementer reproduced the three numbers from A-1 (0.3733; 1.682e-8; 1.121e-8) and agrees
with interpretation. The audit accepts the objection — which is correct and that AUDIT-01 itself
already noted in §4.9 — that **there is no proof of global uniqueness**: 36 grid conditions
200 more quasi-random samples do not constitute an exhaustive mapping of the state space.

The wording of the reports and the SPEC has already been adjusted accordingly in the proposed v1.2
(`SPEC.md`§4.9 and §12). The finding remains **P0** because the problem is not the uniqueness
global: is that SPEC v1.1 **stated the existence of two attractors of period T**, and this
statement is **false as stated** — there is an orbit of period 2T, and A and B are phases of it.
No degree of certainty about global uniqueness changes this.

**P0 severity remains**, and the reason is documentary and scientific: a formal decision
(13) was approved about an incorrectly described object. The correction is textual, not
numeric.

---

## 4. Arithmetic errors in SPEC v1.2 — fully accepted

The implementer is right on both counts. Both are fixed in PR #1.

**Sample Count.** v1.2 wrote "1001 samples on 0.2 UT grid (n = 1000 to
2000, excluding n = 2001)". Wrong: [200,400) contains n = 1000 to 1999, for a total of **1000**
samples. At h = 0.01, that's **20000** samples (n = 20000 to 39999), not 20001.

**Spectral resolution.** With a 200 UT window, the resolution is 1/200 = 0.005 UT⁻¹; soon
1/(2T) is the **bin k = 1** and 1/T is the **bin k = 2**. The original justification for evaluating
exact frequency ("1/T = 10 is not an integer") was **incorrect**: bins are multiples of
0.005, and 1/(2T) and 1/T fall exactly on bins. Direct assessment remains preferable,
but for another reason — it is independent of sample count and sample parity.
window**, and does not require the window to be a multiple of the period in length. The justification
is rewritten.

---

## 5. The unresolved point: the 10% threshold and the choice of descriptor

The implementer asked for justification, not an arbitrary reduction. The position of the audit,
after review:

**Do not propose unique descriptor now.** The evidence shows that any choice of phase
isolated is vulnerable: 1/(2T) has 1.3% of the power (threshold of 10% would fail the nominal);
1/T is degenerate between A and B (does not distinguish) and is not monotonic. **The 10% criterion
inherited from v1.1 has no derived justification — it is an arbitrary number.**

Proposal for decision by the maintainer, without yet establishing:

1. **Replace "phase" with vector of descriptors** — (RMS, amplitudes in 1/(2T) and 1/T,
   phases in 1/(2T) and 1/T), with all components reported. There is no scientific gain in
   collapse into a scalar before knowing which one discriminates.
2. **Reformulate the "undefined" criterion** in terms of **signal-to-noise ratio of
   estimation**, not of power fraction: the phase is undefined when the standard error of the
   coefficient estimate is of the order of the amplitude itself (e.g. amplitude
   divided by sqrt(N) of the window exceeds the harmonic amplitude). This is based
   statistical and does not depend on an arbitrary threshold of 10%.
3. **Explicitly test A/B degeneracy** as a descriptor sanity test:
   any metric that does not distinguish A from B is ruled out by construction, because A and B are
   physically different conditions in the simulations.

Item 3 is objective and verifiable. Items 1 and 2 are proposals, not decisions.

---

## 6. Revised severity of findings

| find | AUDIT-01 | revised | remaining content |
|---|---|---|---|
| A-1 period 2Q | P0 | **P0** | false statement in SPEC v1.1; decision 13 on incorrect object |
| A-2 phase metric | P1 | **P2** | A/B degeneracy in 1/T; 10% threshold without justification; fundamental ≠ largest amplitude |
| A-3 signal/error | P1 | **removed** | it was an audit alignment error; turns test gap into A-7 |
| A-4 initial state | P2 | **P2** | unchanged (1.5–2 ulp; text says "=" instead of "≈") |
| A-5 SPEC §10 outdated | P2 | **P2** | unchanged; already corrected in proposed v1.2 |
| A-6 approvals traceability | P3 | **P3** | unchanged |
| A-7 testing gaps | P2 | **P2** | expanded: includes order of convergence and effect of mechanisms |
| A-8 assignment "5,1e-5" | P2 | **P2** | unchanged |
| A-9 (new) SPEC v1.2 arithmetic | — | **P2** | sample count and spectral resolution |

---

## 7. Reproduction Required: What the Implementer Should Do

The scripts are in `AUDIT/scripts/` and import `../../core/model.mjs`, without copying. Each
prints the values used in this addendum.

| script | check |
|---|---|
| `01_reconciliacao_a3.mjs`| i↔20i alignment, error table, effect vs error |
| `02_espectro_e_potencia.mjs`| amplitudes, phases, power normalization, A vs B |
| `03_fase_monotonicidade.mjs`| phase along k, inversion count |
| `04_convergencia_passo.mjs`| order 2 of the midpoint by refinement, independent of indices |

Command:`node AUDIT/scripts/01_reconciliacao_a3.mjs`(idem for 02, 03, 04), from
repository root, in the `arena/47423194-engimaa` branch commit.

---

## 8. Methodological lesson, recorded because it is useful for the project

A-3's error was not a mathematical one: it was a **comparison between objects indexed in a way
different**. It is exactly the type of failure that §26 of the protocol predicts ("indices",
"time grid consistency"). Three measurements are now valid for all comparisons
future numeric number in the project, including for the implementer:

1. **Never compare by position in an array.** Compare by physical coordinate (time), with
   explicit check that the difference is ≤ 10⁻⁹.
2. **Validate the comparison tool before trusting the result**: a test of
   step refinement should return the expected order of the scheme (2 for midpoint).
3. **Any large divergence must be investigated as a suspected measurement bug before
   be reported as a finding** — which the audit did not do in the first version.

The audit fully accepts these three rules for itself.

---

## 9. Status of T1 after this addendum

**T1 continues to be rejected for closure**, for two reasons that **do not** depend on an error
numeric:

1. A-1 [P0]: SPEC v1.1 states a false dynamic object, and decision 13 was passed on
   him. The correction is textual and is already proposed in PR nº 1.
2. A-7 [P2]: the suite does not cover order of convergence, effect of mechanisms or direct RK4.

**The computational core is correct** — the audit explicitly rectifies the impression
contrast that AUDIT-01 could have left. Convergence orders confirm point
medium of order 2 and RK4 of order 4; agreement between integrators is 10⁻⁴ in nominal
and from 3e-5 to 6.6e-4 under altered conditions, always within 0.005.

The audit does not change tolerances, does not change the core, does not change the fixture and does not touch the
suite at this stage.
