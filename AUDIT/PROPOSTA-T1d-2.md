# T1d-2 proposal — strengthening the test suite

Status: **proposal**, unauthorized. No lines of `tests/model.test.mjs` were changed.
Base: AUDIT-01 (remaining findings) and AUDIT-01-addendum (reconciliation).

## Principle

Each test below exists because **a concrete mutation passes the current suite**. A test whose
failure cannot be caused by any plausible change to the code is noise. The table
indicates, for each item, the mutation it detects.

## T1d-2.1 — Order of convergence of midpoint and RK4

**Rationale:** checks the *schema*, not just the distance to a reference. It's the only one
test that distinguishes "I implemented the midpoint method" from "I implemented something close."

**Procedure:** refine h → h/2 → h/4 (0.2 → 0.1 → 0.05 → 0.025), always comparing
**by temporal coordinate** (§6.7 of SPEC), not by index.

**Acceptance criteria:**
- error ratio between consecutive halvings at **3.5 ≤ ρ ≤ 4.5** (order 2) for the midpoint;
- **14 ≤ ρ ≤ 18** (order 4) for RK4;
- evaluated in the nominal condition **e** at C1 k=0.5 and C2 k=0.5.

**Mutation detected:**`midpointStep ` evaluating k2 in`t ` instead of`t+h/2`(today passes);
`rk4Step ` with k2 using`h ` instead of`h/2`(today it passes and is not even tested).

## T1d-2.2 — Integrator used in warm-up

**Justification:** today `warmUp` can be exchanged for `rk4Step` and the suite passes, because the
tolerance of 5 × 10⁻³ swallows the difference of 3.7 × 10⁻⁵.

**Procedure:** compare `warmUp()` with the constant `OFFICIAL_INITIAL`.

**Acceptance criteria:** maximum difference **≤ 4 ulp** (≈ 1.1 × 10⁻¹⁵), documented as
approximate match (§7.4), never exact equality. Additionally, check that
`warmUp` performs exactly 15 000 midpoint steps of h = 0.2 (instrumented counter
or verification that the result is bit-identical to that of a reference implementation
inline in the test).

**Mutation detected:**`warmUp ` calling`rk4Step `; ` warmUp`with duration other than 3000.

## T1d-2.3 — Effective effect of C1 and C2

**Justification:** today there is no **effect** test; only calculated parameters. One
`alteredParameters ` that returns`p ` to`drive` passes the entire suite.

**Procedure:** for each mechanism and each k ∈ {0.25; 0.5; 0.75; 1}, compare to
trajectory changed with the nominal in the window [200, 400).

**Acceptance criteria:**
- C1:`max|E_alt − E_ref|`≥ 1 × 10⁻² in k = 0.25 and monotonically increasing in k up to 5 × 10⁻¹;
- C2:`max|E_alt − E_ref|`≥ 1 × 10⁻² at k = 0.25;
- C0: exact identity (`reference ` with k=0 produces`makeParameters(p)` without change);
- before t = 200, changed trajectory **bit-identical** to nominal.

**Mutation detected:** C1 no-op, C2 no-op, change applied before t=200.

## T1d-2.4 — Nominal periodicity of 2T

**Justification:** is the central fact discovered by AUDIT-01 and is not protected by testing.

**Procedure:** RK4 h = 0.01, integrating from `OFFICIAL_INITIAL` up to 4200 UT;
compare s(4000) with s(4100) and s(4200).

**Acceptance criteria:**
- \|s(t+100) − s(t)\| ≥ 1 × 10⁻¹ (periodicity T is **not** valid);
- \|s(t+200) − s(t)\| ≤ 1 × 10⁻⁵ (2T periodicity is valid);
- the ratio between the two quantities ≥ 1 × 10⁴.

**Mutation detected:** change of τI, change of wII, or any change that alters the
period.

## T1d-2.5 — Temporal equivalence between A and B

**Procedure:** compare the trajectory starting at B with the trajectory starting at A
shifted by 100 UT, in the window [0, 100].

**Acceptance criteria:**`max|s_B(t) − s_A(t+100)| ≤ 1 × 10⁻⁵`; and
`max|s_B(t) − s_A(t)| ≥ 1 × 10⁻¹`.

**Mutation detected:** any change that causes B to stop being a phase of A.

## T1d-2.6 — Agreement between integrators on changed conditions

**Procedure:** the comparison of §7.2 of SPEC, with explicit i ↔ 20i alignment and `|t_PM(i) − t_RK(20i)| ≤ 1 × 10⁻⁹` check before comparing.

**Acceptance criteria:**`max|E|, |I| ≤ 5 × 10⁻³` in C1 and C2, all k. The value
expected is ≤ 6.6 × 10⁻⁴; the 0.005 tolerance is that of the SPEC and should not be changed.

**Mutation detected:** comparison misalignment (the AUDIT-01 bug itself — the test
would fail with an error of 4.2 × 10⁻¹).

## T1d-2.7 — Phase descriptor non-degeneracy

**Justification:** a descriptor that does not distinguish A from B is useless for H1.

**Procedure:** calculate the vector (RMS, A(1/(2T)), A(1/T), θ(1/(2T)), θ(1/T)) for A and
for B, window half-open.

**Acceptance criteria:**
- θ(1/T) differs by **less** than 1 × 10⁻⁶ rad between A and B (documents degeneracy);
- θ(1/(2T)) differs from **π** within 1 × 10⁻³ rad;
- the test **fails** if someone chooses θ(1/T) as the only descriptor of H1, by assertion
  explicit degeneracy.

**Mutation detected:** adoption of degenerate descriptor in H1.

## T1d-2.8 — Invariance b − θE with non-representable pair

**Procedure:** compare (b=0.1; θE=2.6), (b=0.3; θE=2.8), (b=0.7; θE=3.2) with the nominal.

**Acceptance criteria:** maximum difference ≤ 1 × 10⁻¹² (today: exactly 0).

**Mutation detected:** use of `b` and `θE` separately in the equation.

## Summary of currently undetected mutations

| mutation | detected today | detected after T1d-2 |
|---|---|---|
| `warmUp ` with`rk4Step`| no | yes (2.2) |
| `midpointStep` with k2 in t | no | yes (2.1) |
| `rk4Step` with k2 in h | no | yes (2.1) |
| C1 no-op | no | yes (2.3) |
| C2 with coefficient 0.55 | **yes** | yes |
| early change | **yes** | yes |

## Suggested execution order

1. 2.1 and 2.6 (protect against errors of the type committed in the audit);
2. 2.2 and 2.3 (mutations invisible today);
3. 2.4, 2.5, 2.8 (protect the discovered facts);
4. 2.7 (depends on decision 14 on the descriptor).

## Restrictions

- Does not change SPEC tolerances.
- Does not change `core/model.mjs`,` tools/gerar_fixture.py`or the fixture.
- Maintains `node:test`, without dependencies.
- Size: estimated at +180 lines in `tests/model.test.mjs`(from 169 to ~350). This
  **exceeds** the protocol's ~300 line limit, which applies to readable code. Two
  options require a decision from the maintainer: (a) authorize exception; (b) divide into
  `tests/model.numerico.test.mjs ` and`tests/model.contrato.test.mjs`, both below 300
  and automatically discovered by `node --test`.
