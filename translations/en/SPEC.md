# ENIGMA · Specification v1.2 (proposed)

Status: Replaces v1.1. Changes the description of the dynamic object (section 4.7), the check
of robustness (4.8), the definition of phase (section 6), the presentation of tolerances (section 7)
and the status of tasks (section 10). Sections 4.1–4.6 and section 7 numerical tolerances
remain unchanged.

This version is a **proposal submitted to the maintainer**. It only comes into effect when the
maintainer formally approves (merge the corresponding PR). Until then, v1.1 is valid.

Review source: AUDIT-01 (folder `AUDIT/`), which independently measured the object
dynamic described in section 4.7 and found factual divergence.

Convention of this revision: text from v1.1 **is not deleted**. Where a statement was
corrected, it remains marked with `[v1.1: …]`, followed by the current wording. This allows
reconstruct history and prevents a correction from appearing as if it had always been
existed.

v1.1 status: replaced v1 by changing protocol (section 4) and inhibit setting
(section 5). Pending [MAINTAINER] items are in section 11. No implementation tasks
you must use the v1 protocol, because it assumed a transient that does not decay.

## 1. Thesis and nature of the project

Thesis: "When the signal does not allow distinguishing mechanisms, the system must say 'I don't know'."

- Independent scientific project. No affiliation with the ENIGMA Consortium (USC).
- Synthetic data. No clinical use, diagnosis or treatment.
- Hierarchical neuro-symbolic architecture: long-term proposal, not implemented.
- Model: rates with two populations (E, I), inspired by Wilson–Cowan, simplified and
  without refractoriness. It’s not about individual neurons or a specific disease.
- Time in UT (arbitrary model units), never in milliseconds.

## 2. Scope of v1 (unchanged from v1)

Enter: beginning with thesis, reference figure and three cards (Identify, Reconstruct,
Control); laboratory H1 (four classes, abstention); laboratory H2 (PI vs LQR with
full access to the state, declared as a simulation hypothesis); methodology and limits;
references.

Outside of v1: in-browser neural network and retraining; Fisher and likelihood profiles;
ADMM and MPC; EKF observer; H3 (transfer); spatial reconstruction and spheres
conductive; 3D visualization; complex JSON export; review labels; notes from
environment.

## 3. Reference model

τE·dE/dt = −E + σ(wEE·E − wEI·I + P(t) + b + u − θE)
τI·dI/dt = −I + σ(wIE·E − wII·I − θI)
σ(z) = 1/(1 + exp(−z)), P(t) = P0 + A·sin(2πt/T)
Nominal (UT): τE=10, τI=20, wEE=10, wEI=10, wIE=10, wII=2, θE=2.5, θI=3,
P0=1.5, A=0.35, T=100, b=0.

## 4. Protocol (changed in v1.1)

[v1.1: "Production Integrator: Midpoint, h = 0.2 UT. Reference RK4 (h = 0.01) is
used only as a check."]

4.1 Current wording (v1.2), harmonized with §6.7 — **internal contradiction corrected in
REVIEW-03 (13/12/2026).** For some time the document had two incompatible rules:
this section said that midpoint h = 0.2 was the **production** integrator and that RK4 h = 0.01
it served "just as a check"; Meanwhile, §6.7, written after measuring
convergence, said that the midpoint h = 0.2 is used for **visualization** and that the reference
**scientific** is RK4 h = 0.01. The two statements cannot be valid together.

Single rule:

- **interactive visualization and preliminary exploration:** midpoint, h = 0.2 UT;
- **scientific trajectory metrics** (position, RMS, mechanism effect, residual): RK4,
  h = 0.01 UT, with independent verification at h = 0.005;
- **phase and harmonic metrics:** the alternatives already validated in §6.7 — RK4 apply
  h = 0.01 **or** midpoint with Richardson extrapolation from h = 0.2 and h = 0.1.
  The RK4 rule is limited to trajectory metrics precisely to **not** revoke the
  6.7 alternatives, which were measured and approved (REVIEW-04, item 2);
- fixture `tests/fixtures/reference.json` was generated with RK4 h = 0.01 and remains
  **canonical reference** for trajectory. The correction of this section confirms its origin
  rather than invalidating it (§10, T1c).

Reason why the rule is this and not the other way around: the discretization error of the midpoint h = 0.2
in phase metric in 1/T it is 1.65 × 10⁻⁴ rad in nominal, but 1.04 × 10⁻³ rad in C1 k = 1 —
6.3× more precisely in the changed conditions, which are the object of the project (§6.7). One
integrator whose accuracy degrades exactly where the experiment takes place cannot be the
of production.

4.2 warm-up: from E(0) = I(0) = 0, integrate 3000 UT with nominal parameters,
without change and without control. Since 3000 is a multiple of T = 100, the state at t = 3000 has
the same phase of P(t) as t = 0.

4.3 Official initial state of the protocol: the state obtained in 4.2. This state is the
starting point at t = 0 of the protocol simulation.

4.4 Protocol simulation duration: 400 UT, from t = 0 to t = 400.

4.5 Change: exactly from t = 200 (sample 1000 from 2001).

4.6 RMS and phase evaluation window: [200, 400].

4.7 Reference convention.

[v1.1: "A scan of 36 initial conditions (6×6 grid with values
{0; 0.1; 0.2; 0.3; 0.5; 0.8}) found two periodic attractors of period T:
- attractor A, reached by 20 points, including (0; 0): E = 0.43856182, I = 0.32347193;
- attractor B, reached by 16 points, including (0.1; 0.1): E = 0.17823759, I = 0.17714442.
The design reference is attractor A, defined by the basin of (0; 0). This choice is
a declared convention, not an optimization. No results can be displayed
as "the dynamics of the model" without indicating that the attractor B exists."]

Current wording (v1.2), based on independent measurement — see AUDIT-01 §A-1.

**Normative wording approved by the independent reviewer (REVIEW-02, 12/13/2026):**

> "For the nominal parameters and initial conditions investigated, the simulations
> present numerical evidence of an asymptotic response of period 2T = 200 UT.
> References A and B correspond to two phases of the same periodic orbit, separated
> by T = 100 UT. A remains the main experimental reference. B will be used
> to evaluate the sensitivity of the results to the phase shift of the dynamics
> nominal. The experiments carried out do not establish global uniqueness of the orbit,
> absence of other attractors or global stability of the system."

Interpretive restrictions that accompany this wording:

- do not present A and B as independent attractors;
- do not present the 236 initial conditions as proof of global uniqueness;
- **do not assert period doubling bifurcation** without parametric investigation and
  stability analysis. Identifying 2T periodicity is not demonstrating bifurcation.

The scan of 36 initial conditions (6 × 6 grid with values {0; 0.1; 0.2; 0.3; 0.5; 0.8})
found **one limiting orbit with period 200 UT = 2T**. The counts of 20 and 16 from the
scan remain valid and reproducible; What v1.1 couldn't distinguish was that
they count **two phase samples from the same orbit**, not two distinct basins.

Measurement evidence (reproducible, see AUDIT-01):

- |s(t+100) − s(t)| = 2,986 × 10⁻¹ along the orbit — the period exceeds T = 100;
- |s(t+200) − s(t)| = 7,5 × 10⁻⁹ (t=3000), 6,9 × 10⁻¹² (t=4000), 6,6 × 10⁻¹⁵ (t=5000);
- |s_B(t) − s_A(t+100)| ≤ 1,12 × 10⁻⁸, whereas |s_B(t) − s_A(t)| ≈ 3.7 × 10⁻¹;
- Every state of the trajectory starting at B is within 2.2 × 10⁻⁸ of the limiting curve of A.

Current definitions:

- **Phase reference A** — point of the orbit in phase of the stimulus equal to zero, reached
  by warm-up 3000 UT from (0; 0). It is the **official reference** of the project.
  Values: E = 0.4385618150806919, I = 0.32347193171140726 (frozen constant, see §7.4).
- **Phase reference B** — the **same** point on the orbit shifted by T = 100 UT,
  reached by warm-up from (0.1; 0.1). Values: E ≈ 0.17823759,
  I ≈ 0,17714442. **Not a second basin and not an independent dynamic object.**

This choice is a stated convention, not an optimization. No result can be
presented as "the dynamics of the model" without indicating that the orbit is 2T-periodic and that A and
B are its phases.

4.8 Robustness check.

[v1.1: "H1 and H2 must also be run from attractor B and reported
separately. The reference remains A."]

Current wording (v1.2): H1 and H2 must also be run from B, with results
reported separately. **What this check tests is sensitivity to a displacement
phase of T** — not the existence of a second dynamic regime, which was not found.
The report should say this explicitly, so as not to suggest robustness among attractors
distinct.

4.9 Limitation: 6×6 grid is not exhaustive.

[v1.1: "The statement 'two attractors' holds for the points tested. The complete basin does not
has been mapped and should not be described as such."]

Current wording (v1.2): the statement that all 36 initial conditions converge to the
orbit described in 4.7 applies to the tested points. The complete basin of attraction was not
mapped and should not be described as such. An additional sampling of 200 conditions
quasi-random patterns in [0,1]² did not find other regimes within the tolerance of 2 × 10⁻³
(AUDIT-01), which increases confidence but **does not** constitute exhaustive mapping or proof
of global unity.

## 5. Mechanisms (fixed in v1.1)

Assessment intensities: k ∈ {0.25; 0.5; 0.75; 1}. Reference: b = 0, wEI = 10.

- C0, unchanged: nominal parameters.
- C1, input/threshold: b = 0 + k. θE does not change.
  Since only b − θE matters, C1 is indistinguishable from a reduction of θE of magnitude k.
  This is a result of the project, not a limitation to hide.
- C2, inhibition: wEI = NOMINAL.wEI · (1 − 0.45·k). The 10 comes from the nominal constant, not the
  input parameter. If the input has different wEI, the inhibition still uses 10 as the base.
- C3, excitation: wEE = NOMINAL.wEE · (1 + 0.45·k). Implement in T3.

Intensities that take wEI to a negative value are rejected (for C2, k > 2.22).

## 6. RMS and phase

[v1.1: "RMS: root mean square of E − mean(E) in window [200, 400].
Phase: phase of the Fourier coefficient of E in the window [200, 400], in the frequency bin 1/T.
The difference between the phase of the change and the reference is circular, in radians, in
interval (−π, π]. Undefined phase when the power of bin 1/T is less than 10% of the
full window power."]

This definition was incomplete and, tested numerically, **not stable enough
for H1** (AUDIT-01 §A-2). The points below make it executable. Every choice is declared
**before** any H1/H2 measurement and cannot be readjusted after viewing results.

6.1 Evaluation window — half-open **[200, 400)**, with **1000** samples in the evaluation grid
0.2 UT (n = 1000 to 1999). The closed convention [200, 400] includes the endpoint and produces
1001 samples; the difference changes the RMS by 9.1 × 10⁻⁵ and the phase by 2.8 × 10⁻³ rad. The window
semi-open is the convention adopted in Fourier analysis and avoids counting the final instant twice
times.

6.2 Mean and RMS — simple arithmetic mean of E in the window (without weights, samples
equally spaced). RMS = root of the square mean of (E − mean).

6.3 Power. Two normalizations are possible and **not** equivalent:

- power **AC**: (2/N)Σ(E−mean)², that is, the sampling variance of the window;
- power **DC + AC**: (2/N)ΣE² = average(E)² + AC power.

The current convention is **AC**, because DC varies in an almost degenerate way between conditions
(C1 shifts the average level directly) and including it would make the vagueness criterion depend
from a channel other than the periodicity channel.

Power fraction of a harmonic = (A²/2) / AC power, where A is the amplitude of the
harmonic. **The definition of amplitude matters**: using Re, Im without the 2/N factor underestimates the
power in factor 4. Reference values (half-open window, nominal, h = 0.2):

| frequency | amplitude | AC fraction | DC+AC fraction |
|---|---|---|---|
| 1/(2T) = 0.005 | 2.0651 × 10⁻² | 1.32% | 0.29% |
| 1/T = 0.010 | 1.0419 × 10⁻¹ | 33.52% | 7.35% |
| 3/(2T) = 0.015 | 1.2825 × 10⁻¹ | 50.79% | 11.14% |

6.4 Evaluated frequencies and the distinction that v1.2 got wrong.

**Fundamental frequency** is the lowest frequency in the orbit spectrum and is worth 1/(2T), because
the period is 2T (§4.7). **Component with greater amplitude** is another thing: in nominal it is 3/(2T),
with 50.8% of AC power. The fundamental has just 1.32%. The two quantities **should not**
be confused, and the proposed SPEC v1.2 confused them.

The decomposition into harmonics of 1/(2T) **is not sparse**: the first 20 add up to 100% of the
AC power. There is, therefore, no small set of harmonics that describes the signal.

Spectral resolution: with a 200 UT window, the resolution is 1/200 = 0.005 UT⁻¹. Logo 1/(2T)
is the **bin k = 1** and 1/T is the **bin k = 2** — both fall exactly on bins. The assessment
in exact frequency continues to be the method adopted, for a reason different from that alleged in the
v1.2 proposal: it is **independent of sample count and window parity**, and
does not require the window length to be a multiple of the period.

6.5 Phase convention — θ(f) = atan2(−Im, Re), with
Re = (2/N)Σ(E−mean)cos(2πf(t−200)) and Im = (2/N)Σ(E−mean)sin(2πf(t−200)), t in UT.
The phase difference between changed condition and reference is circular, in (−π, π].
sign convention must be maintained in any reimplementation; inverting it changes the sign
of all the differences.

6.6a Indefinite, unresolved and resolved phase (decision 14).

**Single status of decision 14 throughout this document:** technical proposal, reviewed in
REVIEW-03 and REVIEW-04, **pending formal approval from the maintainer**. No AI approves
name of the maintainer. Until decision 14 is formally approved, the rule applies
operational of 6.6 and 11.14: **report all components of the vector and do not classify the
phase** as defined or undefined. The 10% power threshold **is not applied**, because
it is demonstrated that it would declare undefined up to the nominal reference (1.32% of the power
AC in 1/(2Q), §6.4).

**What the suite already covers and what it lacks** (REVIEW-04, item 2). There is already phase and
A/B symmetry:`tests/model.contrato.test.mjs`3.6 (the phase descriptor distinguishes A from B, or
does not apply to H1) and `tests/model.numerico.test.mjs`2.3 (symmetry Z_k^B = (−1)^k Z_k^A).
**Missing the three-state test of 6.6a**, required in 6.8(b): undefined (Z_f = 0), no
resolved (A_f ≤ r_α) and resolved (A_f > r_α), with r_α coming from synthetic noise and not from a
convention threshold. This test **does not exist** and depends on the approval of decision 14, because
Testing an unapproved rule would create the impression that it is in effect.

The universal 10% power threshold is **replaced**, if decision 14 is approved,
using the criteria below, which combines alternatives (a) and (c) from the opinion of 12/13/2026:

Let Z_f = (2/N)Σ(E_n − mean) exp(−i2πft_n), A_f = |Z_f|, θ_f = arg(Z_f).

Three distinct situations:

1. **Mathematically undefined** — Z_f is exactly null.
2. **Statistically unresolved** — Z_f's confidence region contains the origin.
3. **Statistically resolved** — region does not contain origin.

Under independent Gaussian noise, known variance, uniform sampling:
Var(Re Z_f) = Var(Im Z_f) = 2σ²/N, and the confidence radius is
r_α = σ√(2χ²_(2,1−α)/N), which for the marginal 95% is worth r_0.05 ≈ 3.462σ/√N.

If A_f ≤ r_α → unresolved phase. If A_f > r_α → report θ_f with half-opening
Δθ = arcsin(r_α/A_f).

**Conditions of validity, which limit use:** independent Gaussian noise,
frequency fixed a priori (not chosen from the data), regular sampling,
compatible window, known or appropriately estimated variance. Do not apply to
correlated noise nor adaptive frequency selection. Concurrent inference
over multiple harmonics requires declaration of multiplicity.

In deterministic simulations (σ = 0) this criterion does not apply: the
numerical resolution by integrator refinement. **Never use σ = 0 to treat
floating point residual as a scientifically significant coefficient.**

The vector (RMS, A(1/(2T)), A(1/T), θ(1/(2T)), θ(1/T)) is preserved and the amplitudes
are always reported, even when the phases are not resolved. Do not replace
silently one frequency by another according to the observed amplitude.

Corresponding test requirement (§6.8): check all three cases, not just the
indefiniteness.

Methodological reference: Cornelissen, G. (2014), *Cosinor-based rhythmometry*,
Theoretical Biology and Medical Modeling 11:16.

6.6 Descriptor: vector, not scalar. The measurement shows that **no isolated phase will do**:

- the phase at 1/(2T) has 1.32% of the nominal AC power, so that **any power threshold
  10% would declare it undefined even in the reference**;
- the phase in 1/T is **degenerate between A and B**: the two conditions, physically distinct,
  have phase in 1/T identical to 4.9 × 10⁻⁹ rad and amplitude identical to 2.0 × 10⁻¹⁰. One
  such a descriptor does not distinguish two conditions that the experiment needs to distinguish.

Therefore, the descriptor of H1 is the **vector** (RMS, A(1/(2T)), A(1/T), θ(1/(2T)), θ(1/T)), with
all reported components.

The statistically based criterion is written in **6.6a** and has, throughout this document,
o **same status**: technical proposal revised in REVIEW-03, **pending formal approval
of the maintainer** (decision 14). See 11.14. While pending, the phase is not classified; the
10% threshold is not applied (6.6a).

6.7 Numerical precision required by the metric. The midpoint discretization error h = 0.2
in phase metric in 1/T is **1.65 × 10⁻⁴ rad** (not 2.53 × 10⁻³ rad, as stated by
first version of this addendum; see AUDIT-01-addendum §2). The order of the midpoint is 2, measured
by step refinement. Rules:

- **interactive visualization and preliminary exploration:** midpoint h = 0.2;
- **scientific reference:** RK4 h = 0.01; independent verification on RK4 h = 0.005;
- the nominal precision **does not characterize** the changed conditions: measured at C1 k=1,
  Δphase(1/T) = 1.04e-3 rad, 6.3× the nominal error. Every conclusion must be verified
  also in changed conditions;
- for two residuals R₁ < R₂ with numerical error limited by ε each, the ordering only
  is guaranteed if R₂ − R₁ > 2ε. Abstention and rejection decisions close to the
  threshold need the same stability test;
- **corrected cost:** the midpoint makes 2 derivative evaluations per step; the RK4
  makes 4. From h=0.2 to h=0.01 there are ~40× more evaluations, not 20×;
- deterministic catalog must be pre-computed, avoiding reintegration by realization
  noise;
- every phase metric used in completion must be calculated with **RK4 h = 0.01** or with
  midpoint and Richardson extrapolation from h = 0.2 and h = 0.1;
- any comparison between series of different steps must be made **by coordinate
  temporal**, never by position in the array, with verification that the time difference is
  ≤ 10⁻⁹ UT. Failure to comply with this rule produced the 1682× error recorded in the addendum;
- the number of window samples depends on h: 1000 at h = 0.2; 20000 at h = 0.01. The window
  remains the range [200, 400) in UT; what changes is the density.

6.8 Metric acceptance criteria — before H1, there must be a test that verifies:
(a) that the descriptor **distinguishes A from B** (non-degeneracy test), which is objective;
(b) that the **three cases** of 6.6a are correctly distinguished, and not just the old case
of power drop: (i) undefined by Z_f being exactly zero; (ii) **unresolved** by
A_f ≤ r_α, with r_α from noise and not from a threshold convention; (iii) **resolved**, with the
half-opening Δθ = arcsin(r_α/A_f) reported. The test must use synthetic variance noise
known to separate the three cases, and not just check that "is not undefined".
**THIS TEST DOES NOT EXIST YET** (REVIEW-04, item 2). It is the named gap of decision 14: what
already exists (3.6, 2.3) covers A/B non-degeneracy and harmonic symmetry, **not** the three
states. The suite should not be described as covering 6.8(b) while this test is missing;
(c) that the metric is stable to a change of h within the tolerance of 6.7.
**No** monotonicity of the phase in k is required: nonlinear systems admit nonlinear relationships
monotonic, and a monotonicity requirement could mask negative results. A
Monotonicity is recorded as an observation, not as a criterion.

## 7. Tolerances (set before any T1 test)

[v1.1: "Midpoint (h = 0.2) versus RK4 (h = 0.01), absolute maximum of |E| and |I| in
[0; 400]: ≤ 0.005. Do not change after measurement. Record: 5.1 × 10⁻⁵ at t = 3000, at
warm-up."]

7.1 Agreement between integrators: midpoint (h = 0.2) against RK4 (h = 0.01), maximum
absolute of |E| and |I| in [0, 400]: **≤ 0.005**, unchanged. Measured at nominal condition:
**1.574 × 10⁻⁴** (below, therefore).

7.2 The same check must be carried out **also under changed conditions** (C1 and C2, in
all intensities from §5), with comparison **by temporal coordinate** (§6.7). Measurement
current, with correct alignment: maximum error between 3.07 × 10⁻⁵ and 6.58 × 10⁻⁴ — that is,
between 0.003% and 0.152% of the effect of the mechanism itself. The limit of 0.005 is respected with
clearance in all eight cases.

[Registration correction: the first version of this section, based on AUDIT-01, stated an error in
65% to 256% of the effect. This number was an artifact of comparison between grid indices
different, with inflation of 1682×. The statement is withdrawn. See AUDIT-01-addendum §1.]

7.3 Corrected attribution records. v1.1 assigned "5.1 × 10⁻⁵ at t = 3000, in
warm-up". Independent measurements:

| greatness | value |
|---|---|
| warm-up midpoint → 3000 UT, distance to A | **3.68 × 10⁻⁵** |
| RK4(3000) − A (midpoint) | 3.68 × 10⁻⁵ |
| RK4(3000) − RK4(4000) | **5.12 × 10⁻⁵** |
| warm-up midpoint → 6000 UT, distance to A | 2.3 × 10⁻⁹ |

No legitimate variant of warm-up produces 5.1 × 10⁻⁵. The number will probably
refers to RK4(3000) − RK4(4000), which is not the criterion in §7.1. Tolerance is **not**
altered; only the registration assignment changes.

7.4 Frozen initial state. The constant `OFFICIAL_INITIAL` used by the generator and the
fixture is not bit-for-bit identical to the return of `warmUp()` in all environments: in
Node v22.22.3,`warmUp()` returns 0.4385618150806916, 0.32347193171140676, while
constant is 0.4385618150806919, 0.32347193171140726 (difference of 1.5 and 2 ulp; effect on
400 UT trajectory: 9.4 × 10⁻¹⁶). The constant is legitimate as a frozen value, but the
text should say "≈ warmUp(), within 4 ulp" and not "= warmUp()". Any checker
must use tolerance of 4 ulp or 1 × 10⁻¹⁵, never exact equality.

7.5 warm-up convergence: |state(2000) − state(3000)| ≤ 1 × 10⁻⁴, unchanged.
Registration: 8.3 × 10⁻⁶.

7.6 Invariance b − θE: difference ≤ 1 × 10⁻¹² at all times, with and without change,
unchanged. Record: exact difference, 0, in both cases — also checked for pairs
not exactly representable (b = 0.1/θE = 2.6; b = 0.3/θE = 2.8; b = 0.7/θE = 3.2).

## 8. T1 acceptance criteria

1. warm-up from (0; 0) reproduces the A phase reference within the tolerance of the
   section 7. [v1.1: "reproduces attractor A."] Note (AUDIT-01 §A-3): how tolerance
   of 0.005 is much larger than the difference between integrators (3.7 × 10⁻⁵), this criterion
   alone does not distinguish midpoint of RK4; official integrator verification must be
   complemented by order of convergence test.
2. b − θE invariance checked in the real file.
3. Midpoint against RK4 within 0.005, with the fixture generated at T1c.
4. Invalid parameters and intensities are rejected.
5. C2 uses NOMINAL.wEI as a base, proven by testing with different input wEI.
6. Tests in `tests/`, executed with ` node --test`, without dependencies, importing the
   repository file (not a copy).

## 9. Fixture (T1c)

- Generated by independent script, in `tools/`, written in Python with explicit RK4
  (h = 0.01), without importing `core/`.
- warm-up is recalculated by the script with its own RK4, from (0; 0) during
  3000 UT, and the resulting state is compared to the value in section 4.7.
- Output in `tests/fixtures/reference.json`: 0.2 UT grid, 2001 E and I pairs, metadata
  (parameters, warm-up condition, SPEC version, date, SHA-256 values).
- The ~300 line rule applies to readable code. Numerical data is outside of it.

## 10. Tasks and status

[v1.1: "T1a revised. Not approved. Mandatory corrections: (a) C2 must use NOMINAL.wEI
as a base; (b) replace the comment 'mandatory initial condition' with the convention of
section 4; (c) create warmUp() separate from simulate()."]

Current wording (v1.2). The table below is the state's source of truth; the text of v1.1
it is kept above as history only.

| Task | Files | Implementation | Evidence | Status |
|---|---|---|---|---|
| T1a | `core/model.mjs `(217 lines) | corrections (a), (b), (c) applied | local orders 2 and 4 confirmed; ` node --test`8/8 | **approved** as a computational artifact (2 approvals in HANDOFF) |
| T1b | `tools/gerar_fixture.py`(156 lines) | standalone Python script | JS↔Python concordance in 10⁻¹⁶ | **approved** |
| T1c | `tests/fixtures/reference.json `| fixture RK4 h = 0.01 | blobs, size and SHA-256 match; identical regeneration except` generated_at`| **approved** for integrity, origin and reproducibility |
| T1d-1 | `tests/model.test.mjs`(169 lines) | 8 original tests | reproduced in clean clone: ​​8/8 | **failed** as sufficiency — see AUDIT-01 §A-7 |
| T1d-2 | `tests/model.numerico.test.mjs `(new) | 6 numerical tests | `29a658f `→` d3e8dec `; ` node --test`**21/21**; battery of 9 isolated mutations, **9/9 detected** | **approved** regarding numerical sufficiency |
| T1d-3 | `tests/model.contrato.test.mjs `(+130 lines) | 5 contract tests (4.1–4.5) | `58d1512`; 12/12 on file; captures **M10, M11, M12, M13**, who survived at 21 | **approved** regarding contract changes |
| T1d-4 | `tests/model.numerico.test.mjs `| ULP correction, 2T full window, complex symmetry,` comparaAlinhado `| `58d1512`; **28/28**; **13/13 mutations detected** | **approved** |
| T1 (stage) | — | — | `58d1512`| **approved** regarding the computational artifact; formal approval of closure is from the maintainer |
| E1, E2 | `SPEC.md `,` HANDOFF.md `,` AUDIT/`| this review | AUDIT-01 | proposals; depend on maintainer approval |
| E3 | `tests/model.test.mjs ` superscript | **not executed — unnecessary** | coverage delivered in`model.numerico `(8) +` model.contrato `(12); 8 originals intact; ` a2cd680`28/28 | **CLOSED due to ratification by the maintainer (12/13/2026)** |
| T2 to T7 | — | not started | — | **blocked** until approval of the revised T1 |
| **REVIEW-02/03/04/05** | — | — | external opinions processed; 8 commits (`05ca455 `→`93573c9`) | registration in HANDOFF |
| **SPEC §13** | `SPEC.md`§13 | H1 specification | 13.1–13.12; hardened on 03/04 | **APPROVED** by the maintainer on 12/13/2026 |
| **H1-A** | `core/h1.mjs `,` tests/h1.*.test.mjs`| **next authorized task** | — | **authorized**, not started |
| **H1-B / H1-C / H1-C2** | — | not started | — | depend on H1-A |
| **H1-P1 to P4** | — | not started | — | declared future extensions (§13.10) |

**Status synchronization (12/13/2026, REVIEW-05).** What has changed since the previous writing
from this section:

- **T1 is approved regarding the computational artifact.** The suite went from 8 to 28 tests
  (8 original + 8 numeric + 12 contract) in `58d1512`, with 13/13 mutations detected.
  The disapproval against T1 applied to the stage with 8 tests and to finding A-3,
  **which has been removed** (see note below). Formal approval of stage closure
  it remains the maintainer's act, not this audit.
- **A-3 is not found.** Removed from AUDIT-01-addendum §1. See the interpretation note below,
  corrected in REVIEW-04.
- **E3 closed** by ratification of the maintainer (13/12/2026), fulfilled by another means.
- **Decision 13 approved** (13/12/2026); **decision 14 pending**, without blocking H1; **decision
  15 registered** as its own item (it was in force without registration).
- **§13 approved** (13/12/2026), which satisfies decision 17 and **authorizes H1-A**.

The divergence between §10 of v1.1 ("not approved") and HANDOFF (two approvals of T1a)
is recorded here explicitly, without deleting either text.

**Verifiable status of the suite (12/13/2026, commit `58d1512`):** 28 tests, 28 passed,
in three files —`model.test.mjs `(8 originals, preserved intact),` model.numerico.test.mjs`
(8) and `model.contrato.test.mjs`(12). T1d-2 of REVIEW-02 was reproduced independently:
the 21 tests from commit `d3e8dec` were rerun and passed 21/21.

**Withdrawal of finding A-3 — correction of interpretation (REVIEW-04, item 1).**

AUDIT-01 §A-3 stated that, under the changed conditions, the integrator's error exceeded the effect
of the mechanism (ratios from 65% to 256%). The find was **removed in full** in
AUDIT-01-addendum §1: the comparison was **by position in the array**, between step grids
different. **A-3 is not found.**

But the previous writing of this section, and the report by `58d1512`, confused two reasons
distinct**. The rule is that they are never changed again:

| greatness | measured value | what does it mean |
|---|---|---|
| inflation due to misalignment | **1682.11×** | harm of comparing by index instead of by time |
| signal/error reason | **655.90×** | integrator error **aligned** against mechanism effect |

Measurements, condition A, C1 k = 0.25, window [200, 400), E:

- PM × RK4 **by index**: 0.422766597;
- PM × RK4 **per time**: 0.000251331 — the ratio 0.422766597 / 0.000251331 = **1682.11×** measures
  **inflation produced by misalignment**, and nothing else;
- effect C1 × nominal in PM, same window: **0.164848779**;
- signal/error ratio = 0.164848779 / 0.000251331 = **655.90×**.

The correct conclusion for T1 is the second: the integrator's aligned error is ~656× **smaller**
than the effect you want to measure. It's loose. **The metric is good.** The number 1682× says nothing
about that — it measures a wrong comparison method, not the quality of the integrator.

Both numbers are now fixed in testing (`tests/model.numerico.test.mjs`, 1.3b), so
that no future editorial will change them again.

**About E3 — CLOSED BY RATIFICATION OF THE MAINTAINER (13/12/2026).**

The task would consist of rewriting `tests/model.test.mjs`. **It was not executed**, and the
maintainer **ratified closure as accomplished by other means**. Normative record:

- E3 coverage was **delivered** by `tests/model.numerico.test.mjs`(8 tests) and
  `tests/model.contrato.test.mjs`(12 tests), in **separate files**;
- the **original eight tests** of `tests/model.test.mjs` remained **intact**;
- the suite passed **28/28** in commit `a2cd680`, according to independent reproduction of
  REVIEW-04 (8 originals + 8 numerics + 12 contract);
-`tests/model.test.mjs`**remains preserved** and must not be overwritten.

**E3 is closed.** There is no pending ratification. Any future decision to
Overwriting `tests/model.test.mjs` is a **new** task and requires its own authorization —
the closure of E3 does not authorize or suggest this rewriting.

**Mutations M10–M13 (all fixed in `58d1512`):**

| mutation | regression testing | result before | result now |
|---|---|---|---|
| **M10** —`u ` control signal inverted | 4.1 (`u` only enters dE/dt, positive sign, monotonic) | survived at 21 | **detected** |
| **M11** — C1 changes `b`**and**` P0 `| 4.2 (` deepEqual`of the entire object; effective intensity = k, not 2k) | survived at 21 | **detected** |
| **M12** —`wIE ` replaced by`wEE` in dI/dt | 4.3 (wEE does not affect dI/dt; asymmetric parameters) | survived at 21 | **detected** |
| **M13** —`b = b0 + k²` applied in the simulator | 4.5 (correct intensity at n = 1000, 1200 and 1800) | survived at 21 | **detected** |

## 11. Pending [MAINTAINER] decisions

1. v1 destination: is this repository the destination and communication channel?
5. Is rebuild in v1 static?
10. Will implementation commits be done by the other AI, one task per commit?
12. Does the legacy remain in the private repository, and Vercel production does not change without approval?
13. **Revised in v1.2.** v1.1 asked to approve "the A-attractor convention and the verification
    with attractor B". Independent measurement showed that A and B are phases of the same orbit
    period 2Q (§4.7). The current proposal is: **A remains official reference; B is a
    T-shifted phase reference, used to check shift sensitivity
    phase.** Requires explicit approval from the maintainer, because it changes the object of the decision
    original. There is no tacit approval.

    Wording adjusted after counter-revision: the previous version of this item said "there is no
    second attractor", which is stronger than the evidence allows. What is demonstrated
    is that **A and B are not distinct attractors** — they are phases of the same orbit. If there are
    other attractors in the state space is an open question (§4.9). The working hypothesis is
    a single orbit; the claim of global uniqueness is not made.

    > **APPROVED BY THE MAINTAINER on 12/13/2026.** Maintainer's words: *"A and B are two
    > phases of the same nominal periodic orbit."*
    >
    > Normative consequences, effective as of this approval:
    >
    > 1. **A is the official reference** for all experiments (§4.7, §13.2, §13.7).
    > 2. **B is phase reference**, offset from T = 100 UT, used to check
    > sensitivity to phase shift. **B is not a second attractor** and cannot be
    > presented as such in any text, figure, panel or presentation.
    > 3. **Global uniqueness** of the attractor is not asserted. Approval falls on the relationship
    > between A and B, **not** about the non-existence of other regimes. The question remains
    > open (§4.9).
    > 4. **No bifurcation of period doubling is stated** without parametric study and
    > stability analysis. Identifying period 2T is not demonstrating bifurcation
    > (§12).
    > 5. This approval **does not** approve §13 of this document. §13 is the H1 specification
    > and has its own status: **proposal, pending** (see disambiguation note at the end
    > of this section).
    >
    > **About the word "nominal" in the approval.** The maintainer wrote "periodic orbit
    > **nominal**", and the qualifier is normative, not decorative. Approval applies to
    > **nominal parameters** (τE = 10, τI = 20, wEE = wEI = wIE = 10, wII = 2, θE = 2.5,
    > θI = 3, P0 = 1.5, A = 0.35, T = 100, b = 0). **No** extends to changed conditions
    > C1, C2, C3, nor to other regions of the parameter space. Under these conditions, the existence
    > the period and phase structure must be checked separately, and the result cannot
    > be inferred from the nominal. This is in accordance with §6.7 (nominal accuracy does not characterize
    > the changed conditions) and is more conservative than the wording of §4.7, which did not contain the
    > qualifier. Where the two diverge, this applies: **nominal**.
    >
    > The above record was written by the audit based on direct instruction from the
    > maintainer. No AI approved on his behalf; the approval is his and is transcribed.

14. **"Undefined phase" criterion (new, pending).** The 10% threshold inherited from v1.1
    has no derived basis and, applied to 1/(2T), would declare the phase indefinite until
    at the nominal reference (1.32% of AC power). Two alternatives are being evaluated:
    (a) replace the threshold with criteria based on the standard error of the coefficient estimate
    (harmonic amplitude versus amplitude divided by sqrt(N) of the window);
    (b) maintain a threshold, but calculate it on the largest amplitude component available,
    not about the fundamental.
    REVIEW-03 (13/12/2026) gave **partial approval** to a third formulation, which
    combines (a) and (c) and is written in **6.6a**: distinguishes mathematically indefinite phase
    (Z_f = 0), statistically **unresolved** (the radius confidence region
    r_α ≈ 3.462σ/√N contains the origin) and statistically **resolved**.
    **None of the formulations is formally approved.** Technical approval in the opinion
    **not** formal approval from the maintainer.
    As long as there is no formal decision, the system **reports all components of the
    descriptors** (§6.6) without classifying the phase, and **does not apply** the 10% threshold.

15. **Numerical precision and reference integrator (registered in REVIEW-02; formalized
    as its own item in REVIEW-05).** This decision was already **in force** within §4.1 and
    §6.7 since 12/13/2026, but had never been recorded as an item in this section — failure to
    traceability that this item fixes. Content:

    - **scientific trajectory metrics** (position, RMS, mechanism effect, residual):
      RK4, h = 0.01 UT, independent verification at h = 0.005;
    - **phase and harmonic metrics:** RK4 h = 0.01 **or** midpoint with extrapolation of
      Richardson from h = 0.2 and h = 0.1 (§6.7 preserved, see REVIEW-04 item 2);
    - **visualization and preliminary exploration:** midpoint, h = 0.2 UT;
    - **corrected cost:** from h = 0.2 to h = 0.01 are ~40× more derivative evaluations
      (2 per step at midpoint, 4 at RK4), **no** 20×;
    - **ordering of residuals:** for two residuals R₁ < R₂ with numerical error limited by ε
      each, the ordering is only guaranteed if R₂ − R₁ > 2ε;
    - the H1 catalog must be **pre-computed**, avoiding reintegration due to
      noise.

    Status: **in effect**. It is the basis of H1-A, which compares candidates by residual.

17. **Status of this document and location of H1 specification (decided by maintainer).**
    It is established: (a)`SPEC.md` is the only normative document; context material,
    intellectual history and long-term vision do not alter the specification and do not oblige
    implementation; (b) the H1 specification lives in `SPEC.md` itself, in its own section
    be created (proposal: §13), **before** any identification code; (c) none
    H1 task begins as long as this section does not exist and is not approved.

18. **Disambiguation of the number "13" (record).** The number 13 designates **two things
    distinct** in this document, and the confusion between them would be serious:

    | designation | what is | status |
    |---|---|---|
    | **decision 13** (§11) | A and B are phases of the same nominal periodic orbit | **APPROVED** on 12/13/2026 |
    | **§13 of SPEC** | normative specification of H1 (mechanistic identification) | **proposal, pending** |

    Approval of decision 13 **does not** approve §13. §13 continues to be governed by decision 17:
    no implementation of H1 begins until it is approved. When the maintainer says
    "I approve of 13", it will be necessary to disambiguate which of the two — and this item exists so that the
    question be asked before, not after.

## 12. Recording observations

[v1.1: "6×6 scan: 36 initial conditions converged; two periodic attractors of
period T. From (0; 0), convergence occurs around t ≈ 1600.
Midpoint error against RK4 at t = 3000: 5.1 × 10⁻⁵."]

Current wording (v1.2):

- 6 × 6 scan: 36 initial conditions converged for **one** period-limit orbit
  200 UT; counts 20 and 16 correspond to two phases of this orbit (§4.7).
  **Global uniqueness is not claimed:** 236 conditions tested (36 from the grid + 200
  quasi-random) do not map the state space. The correct statement is "A and B are not
  distinct attractors", not "there is a single attractor".
- From (0; 0), convergence occurs around t ≈ 1600.
- Midpoint error against RK4 when warm-up at t = 3000: **3.68 × 10⁻⁵**; at a distance
  RK4(3000) − RK4(4000) is 5.12 × 10⁻⁵ (§7.3).
- Additional sampling of 200 quasi-random conditions at [0,1]²: no other regime
  found, within the tolerance of 2 × 10⁻³ (AUDIT-01 §A-1).
- Orbit time scale: 2T = 200 UT. The first harmonic of E in the window has
  amplitude 0.104 in 1/T and 0.051 in 1/(2T) — the subharmonic is **not** negligible.

These are observation records, not criterion approvals.

## 13. Specification of H1 — mechanistic identification by residuals

Status: **APPROVED BY THE MAINTAINER on 12/13/2026**, in the revised version after REVIEW-04
(commit `e9964e4`). Implementation authorization was granted in the same decision, which
satisfies condition (c) of decision 17. Full record at 13.12.

Revision history for this section: Block C of REVIEW-02 (13.1–13.11), hardened by
REVIEW-03 (13.6 executable) and REVIEW-04 (13.6 rewrite; 13.9.1 and 13.9.2 separate;
13.7 with decision rule for B). The approved version is `e9964e4`.

### 13.1 Nature of the experiment and its most serious limitation

The data generator and the model used by the identifier are **the same**. This is what the
literature calls it *inverse crime*. It is acceptable as a first controlled experiment,
but only under explicit declaration, and only at step H1-A.

Maximum admissible scientific conclusion:

> "Under the synthetic conditions investigated, with a simplified Wilson–Cowan model, a
> a priori defined catalog and partial observations under Gaussian noise, the
> ability to discriminate mechanistic classes and recognize ambiguity."

It is prohibited to state: identification of human neurons, discovery of mechanisms
real neurological findings, general solution of the inverse problem, clinical validation, or superiority
neuro-symbolic without corresponding comparison.

### 13.2 Observation

y_n = E(t_n) + ε_n, ε_n ~ N(0, σ²), independent samples.

σ = ρ · S_ref, with S_ref = √[(1/N)ΣE_ref,n²] calculated at **nominal reference A**,
fixed, public, independent of the true mechanism.

Levels: ρ ∈ {0 · 0.01 · 0.025 · 0.05 · 0.10 · 0.20}, labeled R0–R5.

These are **experimental synthetic** levels. They do not represent physiological levels of
noise and cannot be presented as such.

Population I remains hidden from the identifier. You don't cut y to [0,1]: the cut
changes the distribution of noise and introduces bias. Simulated state and noisy observation are
separate contracts.

### 13.3 Pseudo-random generator

PCG32, versioned implementation, or declared equivalent alternative. Register:
algorithm, version, top seed, stream identifier, seed derivation,
uniform→Gaussian transformation, consumption order, commit.

It is forbidden to depend on `Math.random()`. Calibration and test seeds must be
disjoint, and the partition cannot allow inferring the label from the seed.

Required tests: bit-by-bit reproducibility with the same seed; seed disjunction;
independence of the execution order; mean and variance sanity.

### 13.4 Residue and catalog

R_j = √[(1/N)Σ(y_n − Ê_j,n)²] / S_ref, window [200,400), N = 1000.

Under common variance independent Gaussian noise, minimizing R_j has the same ordering
to maximize likelihood. Distance is **not** probability and cannot be
presented as such.

Catalog: C0 with 1 candidate (k=0); C1, C2 and C3 with 4 intensities each; total **13
candidates**. R_c = min_k R_c,k.

**Recorded asymmetry:** classes with 4 candidates have an adjustment advantage over C0 by
construction. This should show up in the calibration and confusion matrix, and not be
compensated by later threshold choice.

The identifier does not receive the true intensity nor the true mechanism.

### 13.5 Decision: three states, two thresholds

R_(1) = smallest residual between classes; R_(2) = smallest residual of a **different class**
of the winner. Two intensities of the same class are **not** competing mechanisms.

- if R_(1) > τ_fit → **NO_COMPATIBLE_MODEL**;
- if R_(2) − R_(1) ≤ τ_margin → **AMBIGUOUS**;
- otherwise → **IDENTIFIED**.

`NO_COMPATIBLE_MODEL`**does not** prove the existence of an unknown mechanism. An adjustment
bad can come from excessive noise, off-grid intensity, incorrect initial state,
numerical error, simultaneous changes or model discrepancy. Assert "mechanism
unknown" requires discarding these alternatives.

### 13.6 Selective calibration — executable (rewritten in REVIEW-04)

Coverage C = N_accepted/N_total; selective risk R = N_accepted_errors/N_accepted.
If N_accepted = 0, R is **undefined** — not zero.

#### 13.6.1 Three sets with distinct and non-interchangeable roles

| set | n per stratum (candidate × level) | paper | Can you reopen the search? |
|---|---|---|---|
| development | 100 | **choose** a single pair (τ_fit, τ_margin) among the 255 | — |
| calibration | 200 | **checks** only the chosen pair | no |
| final test | 500 | **certifies** only the chosen pair | no |

Disjoint seeds between the three (13.3). The chosen pair is **one** for all strata.

**Failure of any step is recorded, not repaired.** If calibration or testing fails
confirm the target, the result is "target not demonstrated" and the report publishes the counts.
It is prohibited to reopen the search, change the grid, choose another pair, or recalibrate after seeing the
test. Either of these invalidates the certification.

#### 13.6.2 Developing search is heuristic, not inference

The grid is fixed before any execution: T_fit = {0.00; 0.01; …; 0.50} (51 values),
T_margin = {0.00; 0.0025; 0.005; 0.010; 0.020} (5 values), total **255 pairs**.

**Choice criterion, fixed before:** maximize the heuristic score
J = (point coverage) − (point selective risk), subject to point risk ≤ 5%.

**Tiebreaker, fixed before:** highest τ_margin first; persisting, the smallest τ_fit.
The larger τ_margin breaks the tie in favor of **more abstention**, which is the conservative direction for
project thesis.

**Thresholds calculated during the search are heuristic scores and are not guaranteed
post-selection.** The maximum of 255 lower bounds is **not** a valid lower bound for the
selected pair: is biased upwards by the search itself. Therefore the inference is not made
in development — is carried out in calibration (13.6.4) and in testing (13.6.5), where the
**a single pair**, on data that did not participate in the choice.

Selection optimism **exists and is not eliminated**: 255 attempts on the same set
overfit. What the design does is **prevent it from contaminating the certification**, isolating it in
development.

#### 13.6.3 Target population, strata and weights

Target population: the performance of the frozen procedure on the synthetic realizations of the
**strata** (true candidate j ∈ 13 × noise level n ∈ {R1, …, R5}), i.e.
**65 strata**, with weights w_jn declared.

**Proposed weight: equal per stratum**, w_jn = 1/65. Explicit consequence, which cannot be
omitted from the report: this gives **different weights to the four classes**, because C0 has 1
candidate (5 strata) and C1, C2, C3 have 4 each (20 strata each). C0 weighs 1/13 and each class
largest weighs 4/13. **This is a choice: equalize average difficulty per mechanism rather than
per class.** If the objective were to equalize the classes, w would have to be different, and the SPEC must
say which one — don’t leave it implicit.

**Independence.** The same trajectories are reused. This **doesn't** destroy the
conditional independence: given the trajectories and weights, independent noises generate
conditionally independent observations. What stratified quotas **do not** authorize is
treat the aggregate count as if there were a single common probability — rates vary
by stratum, and it is by stratum that the inference must be made.

#### 13.6.4 Inference by stratum, with Bonferroni

For the **single** pair chosen in 13.6.2, and for each stratum j, over **all**
stratum realizations (calibration: 200; test: 500):

- a_j = number of accepted observations in stratum j; **L(a_j)** = one-sided binomial limit **lower**
  of P(accepted) in the stratum, at level α/130;
- e_j = number of accepted **and wrong** in stratum j; **U(e_j)** = one-sided binomial limit
  **higher** of P(accepted and wrong) in the stratum, at the same level α/130.

The factor **130 = 2 limits × 65 strata** is the declared Bonferroni correction for both
sides. With α = 0.05, each limit is calculated at α/130 = 3.846 × 10⁻⁴.

**Goal certification criteria** (both conditions must be valid):

1. L_barra = Σ_j w_jn · L(a_j) > 0 — demonstrated coverage;
2. [Σ_j w_jn · U(e_j)] / L_barra ≤ 5% — selective risk within the target **with** coverage.

If any condition fails: **"goal not demonstrated"**, with published counts.

**Declared conservatism:** Bonferroni produces simultaneous intervals wider than the
individual intervals. The probability of false certification is at most α, at the cost
of statistical power. This is a simple, verifiable, conservative guarantee. Claims of
optimality or false discovery rate control require a different justification.

**The "minimum of 59" example is restricted to its original assumptions** — zero errors,
a single common probability, and a frozen procedure. It does not apply to certification
with stratification and Bonferroni.

#### 13.6.5 Freezing and what was removed

Before the final test, record in the versioned artifact: the 255 pairs, the metrics for each one
in development, the chosen pair, the tiebreaker used and the seeds.

**Removed from this opinion:** the confidence interval for the "calibration − test" difference. He
would require a method for difference in proportions **stratified with Bonferroni**, and this method
is not defined in this document. Until then, the difference can be **published**
as description (side-by-side counts) but **not** with confidence interval, and none
inferential conclusion may depend on it.

#### 13.6.6 R0: out of calibration

R0 (ρ = 0) **does not enter** the search, calibration or certification of R1–R5
(REVIEW-04, item 5). Reason: σ = 0 is not a noise level — it is the degenerate limit. He doesn't
is likely to be accepted towards the other levels, and mixing it with the strata would make
the weighted average is a combination of different quantities.

R0 remains as **deterministic control**: the 13 executions, one per candidate, with
stated expectation —

- for **separable** candidates in the window, the procedure must **recover** the truth;
- in **legitimate ties** (two candidates with the same residual within tolerance), the
  abstention is the **correct** answer, it does not fail.

In R0, **Z = 0 is mathematically undefined** (6.6a case 1). For small coefficients but
not null, the r_α criterion is not used (which collapses at σ = 0): **refinement is used
numeric** — reduce h until the coefficient stabilizes within the tolerance of 6.7, and
report the stabilized value, not the first.

### 13.7 Partition: three dimensions, not one

The 236 initial conditions are **not** 236 independent systems: they converge to the
same orbit (§4.7). Separating them randomly into training and testing produces
**pseudoreplication**. The partition distinguishes:

1. **initial conditions** — dynamic robustness;
2. **mechanisms and intensities** — discrimination;
3. **realizations of noise** — conditional statistical uncertainty.

Reference A for development and calibration. Reference B for separate assessment of
phase sensitivity (REVIEW-04, item 7):

- **catalog in B with known phase:** catalog trajectories are generated from B,
  and the phase is **known** — the identifier knows that the reference is B. Generate at B with
  catalog A is something else, and belongs to **H1-P3**, outside the immediate scope;
- **frozen thresholds of A:** no threshold is recalculated in B;
- **the same inferential rule as in 13.6.4 applies to B, separately** — the 65 strata, the
  weights 1/65, the Bonferroni α/130 and the two-condition criterion. B does not inherit the result of
  A: It is evaluated on its own;
- **without certification in B, the claim is restricted to A.** If certification in 13.6.4 fails
  in B, the report **cannot** say that the procedure is phase insensitive. It must say that
  the claim is restricted to A and **publish B**'s counts, coverage and risk as
  description.

**Decision rule if B disagrees with A** — written before running, as required by the rules of the
project, because deciding after seeing the number is choosing the result:

| situation | correct reading |
|---|---|
| B certifies | procedure is phase insensitive at measured limits — claim about A **and** B |
| B does not certify, A does | the claim is **restricted to A**. **It is not a bug**, it does not invalidate A, and **it does not** authorize recalibration in B |
| B looks "better" than A | meaningless: B was not used in choosing thresholds, and a favorable difference is not evidence of robustness, it is noise |

Disagreement between A and B **is a result**, and the result is a scope restriction. What
would invalidate the calibration would be a procedural error (repeated seed, recalculated threshold,
search reopened) — and this is auditable by the freeze artifact of 13.6.5.

Development 100 / calibration 200 / final test 500 realizations per candidate and level.
Total in A: 13 × 5 × 800 = **52,000 observations**.

**Mandatory caveat (maintainer decision, 12/13/2026):** 52,000 noise realizations
over the same trajectories measure statistical uncertainty, **not generalization**. None
report can present this volume as evidence of generalizability to other
mechanisms, other initial conditions or other models. Measured computational cost:
≈ 28 s with precomputed catalog (13.2 ms per full simulation; 0.54 ms per
making noise). The limiting factor is the design, not machine time.

**Accuracy over independence (REVIEW-04, item 4).** Reuse of trajectories **no**
is, in itself, pseudoreplication — given the trajectory and weight, independent noises produce
conditionally independent observations, and this is what supports the inference of 13.6.4. O
which would be pseudoreplication is to treat the 236 initial conditions as 236 systems
independent: they converge to the same orbit (§4.7) and do not add replicas. A
distinction matters and the two things have already been confused in this project.

The noise-free condition (R0) is evaluated deterministically; identical repetitions without noise
do not count as independent evidence.

### 13.8 No leakage — by code, not by discipline

Flow: true configuration → simulator → observation operator → public data →
identifier → prediction → independent evaluator. The true configuration reaches the
evaluator **without going through the identifier**.

Contract:`identify({ observations, samplingTimes, publicCatalog, calibration })`.

The identifier cannot receive `trueMechanism`,` trueIntensity `,` trueParameters`,
`hiddenInhibitoryState ` or`groundTruth`. Nominal reference A is prior knowledge
declared public; the hidden state of that execution is **not**.

Required tests:
- **NV-01** swap true labels while preserving identical observations → predictions;
- **NV-02** change only private intensity metadata → identical predictions;
- **NV-03** remove/change the trajectory of I → identifier works the same;
- **NV-04** execute the identifier in a separate process, with a serialized message
  containing only public data;
- **NV-05** swap file names, identifiers and seeds → decisions preserved;
- **NV-06** swap catalog order → winning class preserved when applicable
  separation; draws become abstentions.

These tests are evidence against accidental leakage. An isolated pure function does not
proves the absolute absence of undue dependencies, and this must be included in the report.

### 13.9 Experimental steps

- **H1-A** — correct specification (same model, same catalogue). First stage
  mandatory; subject to the *inverse crime* declared in 13.1.
- **H1-B** — numerical independence: generator and catalog with different integrators.
- **H1-C** — generalization between **missing grid intensities** (interpolation within the
  known mechanistic family): the mechanism is one of C0–C3, but k ∉ {0.25; 0.5; 0.75; 1}.
  Question: does the identifier generalize between intensities, or does it just memorize the grid?
- **H1-C2** — **mechanisms out of catalogue**. See 13.9.1 and 13.9.2: there are **two experiments
  distinct**, and must be reported under separate headings, even if they share the
  evaluation statistics.

**Common rule to 13.9.1 and 13.9.2 (REVIEW-04, item 6):** both use **frozen thresholds
in H1-A**, without recalibration. Performance outside the calibration domain is precisely what is
want to measure; recalibrating here would void the measurement.

#### 13.9.1 Parametric discrepancy

The mechanism **belongs** to a catalog class (for example, it is C1), but the value of the
parameter **is not** that of the intensity grid — nor an intermediate value of 13.9 —, or the
value of a structural parameter differs from the nominal (τE, τI, wII, θI).

**Required metrics, all reported:**
- **correct identification of all cases** (denominator = all, not just the accepted ones);
- **coverage** (accepted fraction);
- **selective risk** (wrong fraction among those accepted).

Report all three, not just one: a high correct identification with 5% coverage is a
different result from another with 95% coverage, and aggregating them hides which happened.

Own questions:
- the identifier recognizes the correct **class**, admitting intensity error, or if
  abstain?
- does the hit rate drop with the **distance** between the true parameter and the grid?
- does the residual R_(1) grow in a **monotonous** way with this distance? (registered as
  observation, not as criteria — §6.8)

**In this experiment there is a real class and it is from the catalog. Abstention is a failure
of generalization, not a correct answer.**

**Classification of cases that require an explicit rule** (without it, each report
I would classify it however I wanted):

| case | where does it come in | why |
|---|---|---|
| **τE displaced in the background, with C1 applied at the onset** | **13.9.1** | the target class (C1) is in the catalog; the displaced τE is the structural background in which it occurs |
| **observational equivalence with C1** (e.g.: reduced θE ≡ increased b) | **rated as C1** | is the central thesis: the system must accept equivalence, not reject it by label |
| **τDisplaced E applied at onset as target mechanism** | **13.9.2** | is the change being tested as a mechanism, and τE shifted is not catalog class |

#### 13.9.2 Out of catalog mechanisms

The mechanism **does not belong** to any class of C0–C3: simultaneous combination of two
changes, structurally different mechanism, model discrepancy, or parameter
altered structural **at onset as target mechanism** (see table above).

**Normative definition of the main metric:**

> **false identification** = fraction of **genuinely external** cases (the entire set of
> cases whose true mechanism does not belong to the catalog) that receive **IDENTIFIED**.

Denominator = all outer cases. It is a **false positive** rate, and it is the metric that
answers the question "does the system invent a mechanism when there is not one in the catalog?".

**AMBIGUOUS and NO_COMPATIBLE_MODEL are reported separately**, never added together. The two
constitute correct answers in 13.9.2, but for different reasons: NO_COMPATIBLE_MODEL says
"nothing fits"; AMBIGUOUS says "more than one fits". Adding them together loses this distinction, and is
informative which of the two the system chooses.

Own questions:
- is the residual R_(1) greater than in 13.9.1? This separates "wrong mechanism" from "intensity
  wrong."
- does the **false identification** focus on any class? (a system that only confuses with
  C1 is more informative than one that spreads)

**Mandatory evaluation asymmetry:** in 13.9.1 abstention counts as an error; on 13.9.2
counts as a hit. **The two fees cannot be added** into a single "abstention fee",
because they have opposite meanings. This is the most likely reporting error at this stage and is
prohibited by this section.

**Mandatory counterexample in H1-C2:** a reduction in θE equivalent to an increase in b
has a structurally identical trajectory to C1. The system should **not** reject it as
unknown just because the internal label is different — must recognize the class of
equivalence. This is the central thesis applied to the catalog itself.

### 13.10 Phase: the discovered confounding variable

A and B are phases of the same orbit (§4.7). An observation generated from B differs from
candidates started at A **without any mechanistic changes**. This is a variable
confusion that can produce a false positive in C0.

Planned experiments (declared, **outside immediate scope** — maintainer's decision):
- **H1-P1** known phase (correct reference);
- **H1-P2** unknown phase: R_c = min_{k,φ} R_c,k,φ with φ ∈ {A,B};
- **H1-P3** phase incorrectly specified (generator in B, identifier assumes A);
- **H1-P4** estimate the phase using only the window [0,200) and identify in [200,400).

Alarm signs to report in everyone: false positives in C0, confusion between mechanisms,
abstention rate, coverage, selective risk and informational gain of the pre-change window.

### 13.11 Maintainer Decisions Incorporated (12/13/2026)

1. **Cost:** there is no computational cost objection. Measurement: ≈ 28 s for 52,000
   realizations. The first audit objection (cost inflation) was **withdrawn**.
2. **Minimum of 59:** comes with the caveat of 13.6 — only valid for zero errors with
   frozen procedure.
3. **H1-P:** is included as a **declared** future experiment, not as a requirement of this section.

### 13.12 Formal approval and implementation authorization (13/12/2026)

> **APPROVED BY THE MAINTAINER on 12/13/2026**, in the revised version after REVIEW-04.
> Maintainer's words: *"I formally approve §13 of SPEC v1.2 in the revised version after the
> REVIEW-04 and authorize the start of implementation of H1 according to decision 17."*

Normative effects:

1. **§13 is in force.** It is no longer proposed. The approved version is the one in the commit
   `e9964e4`; subsequent changes require separate approval.
2. **Condition (c) of decision 17 is satisfied** — the specification exists and has been approved
   before any identification code. The implementation of H1 is **authorized**.
3. **Decision 14 remains pending and does not block H1.** Operational consequence within
   of this section: in H1, phases are **reported as the descriptor vector from §6.6, without
   classification**, and the 10% threshold is not applied. No result of H1 can depend on
   declare a defined or indefinite phase until the decision 14 is made.
4. **Decision 13 (approved) governs the reference:** A is official reference; B is reference
   phase; the changed conditions are **not** covered by the approval of decision 13
   ("periodic orbit **nominal**"), and therefore 13.9 checks behavior outside the nominal
   instead of assuming it.
5. **Approval does not anticipate results.** No H1 number exists yet. The approval
   authorizes the experiment; does not pre-judge what it will measure, and a negative result is
   result.
6. **Frozen scope.** First implementation is **H1-A** (13.9): same model, same
   catalogue, *inverse crime* declared in 13.1. H1-B, H1-C and H1-C2 require their own step.
   H1-P1 to H1-P4 remain as declared future extensions (13.10), out of scope.

The above record was written by the audit based on direct instruction from the maintainer.
No AI approved on his behalf.

