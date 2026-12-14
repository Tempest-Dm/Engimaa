# ENIGMA Specification v1.1

Status: Replaces v1. Changes the protocol (section 4) and the inhibition setting (section 5).
Pending [MAINTAINER] items are in section 11. Implementation tasks must follow the updated protocol and supersede
the v1 protocol, because it assumed a transient that does not decay.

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

4.1 Production integrator: midpoint, h = 0.2 UT. The RK4 reference (h = 0.01) is
used only as a check.

4.2 warm-up: from E(0) = I(0) = 0, integrate 3000 UT with nominal parameters,
without change and without control. Since 3000 is a multiple of T = 100, the state at t = 3000 has
the same phase of P(t) as t = 0.

4.3 Official initial state of the protocol: the state obtained in 4.2. This state is the
starting point at t = 0 of the protocol simulation.

4.4 Protocol simulation duration: 400 UT, from t = 0 to t = 400.

4.5 Change: exactly from t = 200 (sample 1000 from 2001).

4.6 RMS and phase evaluation window: [200, 400].

4.7 Reference convention. A scan of 36 initial conditions (6 × 6 grid with
values {0; 0.1; 0.2; 0.3; 0.5; 0.8}) found two periodic attractors of period T:
- attractor A, reached by 20 points, including (0; 0): E = 0.43856182, I = 0.32347193;
- attractor B, reached by 16 points, including (0.1; 0.1): E = 0.17823759, I = 0.17714442.

The design reference is attractor A, defined by the basin of (0; 0). This choice is
a declared convention, not an optimization. No results can be displayed
as "the dynamics of the model" without indicating that the B attractor exists.

4.8 Robustness check: H1 and H2 must also be performed from attractor B
and reported separately. The reference remains A.

4.9 Limitation: 6×6 grid is not exhaustive. The statement "two attractors" is valid for
tested points. The entire basin has not been mapped and should not be described as such.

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

- RMS: root of the square mean of E − mean(E) in the window [200, 400].
- Phase: phase of the Fourier coefficient of E in the window [200, 400], in the frequency bin 1/T.
  The difference between the phase of the change and the reference is circular, in radians, in
  interval (−π, π].
- Undefined phase, displayed as "not defined", when the 1/T bin power is lower
  than 10% of the total window power.

## 7. Tolerances (set before any T1 test)

- Midpoint (h = 0.2) against RK4 (h = 0.01), absolute maximum of |E| and |I| at [0; 400]:
  ≤ 0.005. Do not change after measurement. Record: 5.1 × 10⁻⁵ at t = 3000, on warm-up.
- warm-up convergence: |state(2000) − state(3000)| ≤ 1 × 10⁻⁴.
  Registration: 8.3 × 10⁻⁶.
- Invariance b − θE: difference ≤ 1 × 10⁻¹² at all times, with and without change.
  Record: exact difference, 0, in both cases.

## 8. T1 acceptance criteria

1. warm-up from (0; 0) reproduces attractor A within the tolerance of section 7.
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

- T1a (`core/model.mjs`): revised. Not approved. Mandatory fixes:
  (a) C2 must use NOMINAL.wEI as a base;
  (b) replace the comment “mandatory initial condition” with the convention in section 4;
  (c) create `warmUp()` separate from `simulate()`, as per section 4.2.
- T1b (`tools/gerar_fixture.py`+ HANDOFF.md): independent script.
- T1c (`tests/fixtures/reference.json`+ HANDOFF.md): fixture generated by the script.
- T1d (`tests/model.test.mjs`+ HANDOFF.md): section 8 persistent tests.
- T2 to T7: as in v1, no changes. T2 only starts after T1 is approved.

## 11. Pending [MAINTAINER] decisions

1. v1 destination: is this repository the destination and communication channel?
5. Is rebuild in v1 static?
10. Will implementation commits be done by the other AI, one task per commit?
12. Does the legacy remain in the private repository, and Vercel production does not change without approval?
13. Approve the convention for attractor A (section 4.7) and the verification with attractor B (section 4.8).

## 12. Recording observations

- 6 × 6 scan: 36 initial conditions converged; two periodic attractors of period T.
- From (0; 0), convergence occurs around t ≈ 1600.
- Midpoint error against RK4 at t = 3000: 5.1 × 10⁻⁵.

These are observation records, not criterion approvals.
