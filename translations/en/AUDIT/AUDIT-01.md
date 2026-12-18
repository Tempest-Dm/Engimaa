# AUDIT-01 — Review of T1 (T1a–T1d) and Decision 13

| Field | Value |
|---|---|
| Date | 2026-12-11 |
| Auditor | AI reviewer (Arena) — role defined in the project protocol |
| Audited base | `main `@` a24d6ccf8ba3be54d9832f8a098a29620f9b723f`|
| Reference SPEC | v1.1, blob `f73e20a4cf3055805bf5c76292d1377c3f3ca769`|
| Verdict | **Disapproved** for closure of T1 |
| Critical finding | A-1 (P0): the model has **one** orbit of period **2T**, not two attractors of period T |

## 1. Method and capabilities

Audit environment: Node v22.22.3, Python 3.11.2, network access to `github.com`.

Everything below was **executed**, not inferred:

- clean clone of `https://github.com/Tempest-Dm/Engimaa.git`(empty ` git status`);
-`node --test` in clone: ​​8/8, 0 failures;
-`git hash-object` in the 4 code/fixture files: identical to those declared;
-`wc -c` from fixture: 131396 bytes;
- SHA-256 of recalculated values:`285af37b…4ae3`, equal to declared;
-`python3 tools/gerar_fixture.py --write-fixture` in isolated temporary directory;
- 19 mutation tests + negative control, in isolated copy (`/tmp/mut`);
- independent basin scanning (6×6 grid and 200 quasi-random ICs);
- high precision reference integration (RK4 h = 0.001 to 0.005) and Newton shooting.

No access problems. The DNS throttling that blocked the implementer did **not** apply to this audit.

## 2. Rescheduling declared results

HANDOFF diagnostics were **reproduced bit by bit**:

| Metric | HANDOFF | Audit |
|---|---|---|
| A | 4.9193084050713765e-9 | **4.9193084050713765e-9** |
| warm-up convergence | 8.326020381033139e-6 | **8.326020381033139e-6** |
| Invariance b−θE | 0 | **0** |
| Maximum error E | 1.57365359999051e-4 | **1.57365359999051e-4** |
| Maximum error I | 1.2887141889117437e-4 | **1.2887141889117437e-4** |

The "clean clone execution" pending issue is **closed**.

The fixture was **independently regenerated** and is identical byte for byte, except `metadata.generated_at`. There is no evidence of forgery or corruption in the transfer.

## 3. Findings

### A-1 [P0] — A single orbit of period 200 UT; A and B are phases of the same orbit

**Where:**`SPEC.md `§4.7, §4.8, §12; ` HANDOFF.md `(Authorization T1c, decision 13); ` core/model.mjs `(comment by` warmUp`).

**Evidence:**

| Measure | Value |
|---|---|
| `\|A(t+100) − A(t)\|`(RK4 h=0.001) | **2.986 × 10⁻¹** → period is **not** 100 |
| `\|A(t+200) − A(t)\|` at t=3000, 4000, 4500, 5000 | 7.5e-9, 6.9e-12, 2.0e-13, 6.6e-15 → period = **200** |
| `\|B(t) − A(t+100)\|` maximum | **1.12 × 10⁻⁸** |
|  maximum `\|B(t) − A(t)\|`(same instant) | **3.73 × 10⁻¹** |
| distance from each state of trajectory B to the curve of A | ≤ **2.2 × 10⁻⁸** |
| exact limit cycle (Newton on map P²⁰⁰) | (0.43852485; 0.32343498) in phase 0 |

Confirmed in two languages ​​and three h values ​​(independent JS and Python). It is not a rounding artifact.

The original **20/16 counts from the 6×6 grid are reproduced exactly** (and hold at t = 3000, 6000 and 12000, with 0/200 ICs outside {A, B}). The error **is not in scanning**: it is in reading it. Cycle 20/16 measured two phase samples from the same orbit.

Mechanism: the E equation is forced with period T, but is coupled to I (τI = 20), which admits and produces a 2T response. The E spectrum in the window confirms: amplitude 0.1044 in 1/T and **0.0513 in 2/T** — the subharmonic is half the fundamental.

**Consequence:** the text "two periodic attractors of period T" is false; Decision 13 was passed on a poorly described object; §4.8 does not test "second basin", but rather phase shift of T. Presenting B as an independent attractor would be an incorrect scientific statement.

### A-2 [P1] — The phase metric of §6 is not defined and, as it is, is dominated by discretization error

**Evidence:** in the window [200,400], the phase in 1/T changes **2.53 × 10⁻³ rad** between production (midpoint, h=0.2) and RK4 h=0.005. The phase difference A vs B is **3.62 × 10⁻³ rad** — same order of magnitude. Therefore, the metric in §4.8 measures integration error on the same scale as it would measure physics.

The "power fraction" in 1/T is **16.79%** (AC power) or **3.68%** (DC+AC). The literal reading of §6 ("full power") crosses the 10% threshold and declares the phase **undefined** — spurious result.

The phase in 1/T **is not monotonic in k**: in C1 it reverts from −0.660 (k=0.75) to −0.487 (k=1); in C2 it jumps from −0.399 (k=0.25) to −0.227 (k=0.3), passes through +0.011 (k=0.4) and reaches −2.556 (k=1). The phase at 2/T is monotonic.

**Consequence:** a phase-based H1 result at 1/T would be an artifact of convention, not the model.

### A-3 [P1] — Signal/error separation is worse than 1 under changed conditions, and this is not tested

Midpoint error h=0.2 against RK4 h=0.01, **in the changed condition**, compared to the effect of the mechanism (window [200,400], E):

| Mechanism | k | max effect | integrator error | reason |
|---|---|---|---|---|
| C1 | 0.25 | 1.65e-1 | 4.23e-1 | **256%** |
| C1 | 0.50 | 4.01e-1 | 4.99e-1 | **124%** |
| C2 | 0.25 | 4.03e-1 | 4.83e-1 | **120%** |
| C2 | 1.00 | 8.86e-1 | 5.71e-1 | 65% |

The current test compares PM×RK4 **only in the nominal condition**.

### A-4 [P2] — Frozen initial state is not `warmUp()` bitwise

`warmUp()` on Node v22.22.3 returns `0.4385618150806916, 0.32347193171140676`; the frozen constant is `0.4385618150806919, 0.32347193171140726`(difference of 1.5 and 2 ulp). The constant matches the **Python** execution (checked).` core/model.mjs `'s comment states` initial = warmUp()`, and HANDOFF states recalculation "in JavaScript runtime". The physical impact is 9.4 × 10⁻¹⁶; the traceability impact is real.

### A-5 [P2] — SPEC §10 outdated

§10 declares T1a "unapproved" with fixes pending, but HANDOFF records two later approvals and the blobs confirm fixes (a), (b), and (c). §10 also does not mention T1b/T1c/T1d.

### A-6 [P3] — Approval records without commit or evidence

"There is reviewer approval according to the forwarded message" does not indicate who, where, with what evidence and in what commit. Suggested minimum format:`date | author | commit | evidence | decision`.

### A-7 [P2] — Test coverage gaps

| Mutation not detected | Deviation that it produces | Why passes |
|---|---|---|
| `warmUp ` calls`rk4Step`| 3.68 × 10⁻⁵ in state | test tolerance is 5 × 10⁻³ |
| `midpointStep` evaluates k2 at t | 3.3 × 10⁻³ on trajectory | below 5 × 10⁻³ |
| `rk4Step ` with k2 using h | 1.1 × 10⁻³ vs fixture | `rk4Step` is never compared to fixture |
| C1 (`drive`) becomes no-op | total change in behavior | there is no **effect** test of C1/C2 |

There is also no test for the order of convergence, the 2T period, nor the non-monotonicity of the phase.

### A-8 [P2] — Incorrect assignment of "5.1 × 10⁻⁵"

§7 calls this value "warm-up at t=3000". The actual warm-up is **3.68 × 10⁻⁵**; **3.7 × 10⁻⁵** is the distance RK4(3000) − A(PM); **5.12 × 10⁻⁵** is the distance RK4(3000) − RK4(4000), which is not the criterion in §7. No legitimate variant plays 5.1e-5.

## 4. What is solid and must be preserved

- Correct core: confirmed local orders (midpoint **2.00**; RK4 **≈4**) and global order 2 of the midpoint at [0.400].
- Criterion from §7 in the literal sense (including changed conditions) for the nominal condition: maximum 1.57 × 10⁻⁴, **30× below** 0.005.
- Exact b−θE invariance (**0.0**) even with non-representable pairs (b=0.1/θE=2.6 etc.).
- JS↔Python Independence: 10⁻¹⁶ agreement.
- Complete, natural and reproducible fixture.
- Code within the limit of ~300 lines (217, 156, 169).
- Commit discipline: 2 files per task, without touching the core/fixture unduly.

## 5. Traceability matrix — §8 criteria

| # | Criterion | Status | Evidence |
|---|---|---|---|
| 1 | warm-up reproduces A | Partial | A is played by PM **and** RK4; the test does not distinguish |
| 2 | Invariance b−θE | Serviced | stronger than required |
| 3 | PM×RK4 ≤ 0.005 | Partial | attended to in name; absent under changed conditions |
| 4 | Invalid parameters rejected | Serviced | border k = 2.22 not tested |
| 5 | C2 uses NOMINAL.wEI | Serviced | test 5 |
| 6 | `node --test`, no dependencies | Serviced | reproduced in clean clone |

## 6. Recommendation

**T1 rejected as a step.** Technically approve T1a/T1b/T1c **as computational artifacts**; block shutdown until:

1. E1 — reformulate Decision 13 and §4.7/§4.8 (documentation);
2. E2 — formalize §6 (RMS and phase) and fix production precision;
3. E3 — strengthen the suite (T1d-2).

T2 remains locked: the PI×LQR comparison depends on a coherent phase reference with a 2T period and a formalized metric.

## 7. Decisions that are up to the maintainer

1. **Revised Decision 13** — A and B are phases of the same orbit with period 2T; The reference remains.
2. **Production accuracy** — maintain midpoint h=0.2 (2.53 × 10⁻³ rad phase error) or migrate H1 to RK4 h=0.01 (6.92 × 10⁻⁵).
3. **Evaluation window** — half-open [200,400) with 1000 samples or closed with 1001.
4. Decisions 1, 5, 10 and 12 of §11 remain pending.
