# HANDOFF — ENIGMA v1.1

**Date:**11/12/2026
**Responsible:** ChatGPT (implementation)
**Status:** T1a, T1b and T1c approved. T1d executed and delivered for review; T2 blocked.
**SPEC queried:** blob f73e20a4cf3055805bf5c76292d1377c3f3ca769, v1.1.

## T1a — Mandatory corrections to section 10

Maintainer request: perform only (a), (b) and (c) of section 10.
The expression "don't correct the T1a code yet" was interpreted together
with the specific order of doing these three fixes: no other tasks
or scope change has been initiated.

Files from this commit (2/2):
-`core/model.mjs`(217lines): C2 uses NOMINAL.wEI (10), not p.wEI;
  initial condition comment updated according to section 4; function
  pure `warmUp(initial = [0, 0])` integrates3000 UT with nominal parameters,
  midpoint h=0.2 and u=0, returning the E/I pair. The optional argument
  allows you to reproduce B from [0.1, 0.1]. The simulation does not repeat the warm-up
  implicitly: use `simulate({initial: warmUp()})` for A or
  `simulate({initial: warmUp([0.1, 0.1])})` for B.
-`HANDOFF.md`: record of pending corrections and decisions.

## Isolated checks

Executed the exact content of the proposed module in JavaScript, removing
only export markers for isolated evaluation; no DOM. Not yet
is the persistent suite required in section 8, which belongs to T1d.
- C2: input wEI=16 and k=0.5results wEI=7.75; unmutated input.
- C2: intensity2.23rejected for producing negative weight.
- A: E=0.438561815081, I=0.323471931711.
  Maximum difference for the pair of section 4.7:4.919308e-9.
- B: E=0.178237585423, I=0.177144419999.
  Maximum difference for the pair of section 4.7:4.577493e-9.
- warm-up A: absolute maximum between states in 2000 and 3000 UT:
  8.326020e-6(limit 1e-4).
- Protocol:2001 samples, t=0to400, change not anticipated
  relative to the sample of t=200.
- Invariance b−thetaE: maximum difference without change0,
  with C2 at intensity 0 (limit 1e-12).
- Checks approved above. No tolerances have been adjusted.
  The differences for the4.7section pairs are comparison observations,
  not an independent validation or formal approval of T1.

No fixture was created, no comparison was performed with the RK4 fixture
independent, no new basin scanning was carried out and no
node --test suite. A/B values ​​do not establish exhaustiveness of attractors.

## Maintainer decisions — SPEC section 11
Remain pending, without implicit approval:
1. v1 destination and communication channel.
5. Rebuild static in v1.
10. Authorization and implementation commit process.
12. Preservation of private legacy and deployment only with authorization.

**13 decision approved by maintainer (11/12/2026):** A is the official reference (origin (0,0), midpoint warm-up); B is separate robustness check, as per sections 4.7–4.8.

The above approval is explicit; does not imply approval of other decisions.

## Next action

T1a approved by the reviewer according to the message sent by the maintainer.
T1b delivered as per section below. T1c and T1d await review and authorization.
T2 remains blocked until T1 is approved. SPEC.md, private legacy
and Vercel production were not changed.

## Brief history

Task00: initial audit of legacy (CI62/63, build skipped,
independent deploy). Original T1a: v1 equations and integrators,
nine isolated checks, no fixture. v1.1replaces this protocol.
Full history on previous commits.

## T1a — Editorial adjustment after approval (11/12/2026)

Only the `simulate` comment requested by the reviewer was changed: the change starts exactly at t=200, as the step starting from that moment already uses changed parameters. Reversible textual comparison confirmed that no other parts of the module changed. There was no new test run for the comment change. SPEC preserved. Two files in this commit: core/model.mjs and HANDOFF.md. T2 remains blocked.

## T1b — Independent reference script (11/12/2026)

Files from this commit (2/2): tools/gerar_fixture.py (142lines) and HANDOFF.md.
The core/model.mjs module was not modified in this commit.

Python implementation using only the standard library, without importing core/.
Explicit RK4 with h=0.01 UT, 300000 nominal steps from (0,0), no
alteration, control or noise. Time calculated by the integer step index.
Compare the final state with A in section 4.7 using threshold 0.005 and check
the maximum difference 2000–3000 UT with limit 1e-4. These limits were not
adjusted after measurement.

### Check performed

Command: python tools/gerar_fixture.py (local copy of the proposed script,
in temporary directory; no persistent tests created).
Output:
- RK4 at 3000 UT: E=0.438525044007, I=0.323436300398.
- Maximum difference for SPEC 4.7: 3.677599297236e-05.
- Maximum difference 2000–3000 UT: 8.305103936013e-06.
- Output with code 0; no fixture files written.

SHA-256 of the local copy performed:
33919468fc232bbcf883813686d5a5ea2b61cfd5a2395a36fdc84bb2435d9268.

The difference to the SPEC pair is a point-in-time comparison of warm-up,
not the full comparison of trajectories required in T1d.

### T1c preparation (not performed)

The explicit --write-fixture option calculates an additional 400 UT, restarting
the clock in the same phase as the stimulus, and retains a sample every 20 steps
(2001 E/I pairs, grid 0.2 UT). Path tests/fixtures/reference.json.
Metadata: SPEC, UTC date, parameters, warm-up states and protocol,
steps, duration, columns, errors and SHA-256 of serialized I/I pairs in
UTF-8 compact JSON by Python (recipe recorded in file).
The option does not overwrite an existing fixture. Standard mode does not record
files. The writing routine and the complete series have not yet been performed.
The chosen format is an operational proposal according to section 9; Claude can
review it before generation. To check the hash, use the same serialization
Python, do not assume byte-for-byte equality with JSON.stringify.

### To-dos and next action

T1b approved by reviewer, with initial condition adjustment recorded below. Wait for authorization before running --write-fixture
and record T1c; do not create the T1d suite until the corresponding step.
Decisions 1, 5, 10 and 12 of section 11 remain pending.
T2 blocked. No changes to SPEC, legacy or Vercel.

## T1b — Initial condition adjustment before T1c (12/11/2026)

T1b approved by the reviewer according to the message sent by the maintainer.
Files from this commit (2/2): tools/gerar_fixture.py (156lines)
and HANDOFF.md. No changes to core/model.mjs or SPEC.md.

The RK4 trajectory of the future fixture must start in the official state A,
obtained by warmUp() (midpoint, h=0.2, 3000 UT since (0,0)).
The OFFICIAL_INITIAL constant retains all returned digits
by JavaScript, without using the rounded values from the4.7section.

Official state, recalculated from blob content
67da11351003c530ab7251f887e88bd3d149fa1c from core/model.mjs in JavaScript runtime
(only the export markers removed for isolated execution):
- E =0.4385618150806919
- I =0.32347193171140726

Independent RK4 warm-up (Python, h=0.01, 300000 steps):
- E =0.43852504400702763
- I =0.3234363003983574
- Absolute difference E =0.00003677107366428789
- Absolute difference I =0.00003563131304984424
- Absolute maximum =0.00003677107366428789, below0.005.
- Convergence between 2000 and 3000 UT =8.305103936012692e-06, below1e-4.

Recalculated warm-up in Python with the same equations and operations
the script's RK4 routine, in isolated verification; the corrected script
entire was not executed in this step. Text substitution checked
from the reference call to OFFICIAL_INITIAL. The writing routine
now records separately the official origin and final state of
RK4 check, with its difference. RK4 warm-up remains
independent of core/ and does not initialize the reference trajectory.
The tolerance has not been modified. The full comparison of trajectories
remains pending, as well as checking the final format of the fixture.

DO NOT run --write-fixture. No fixtures created, no T1d tests.
Wait for explicit authorization from the maintainer for T1c.
T1d and T2 blocked. Decisions 1, 5, 10 and 12 remain pending.

## T1c Authorization and 13Decision (11/12/2026)

The maintainer confirmed approval of T1b, including initial condition correction, and approved decision 13 of SPEC v1.1: attractor convention A and separate robustness check with B. Authorized to run `python tools/gerar_fixture.py --write-fixture`, without overwriting existing file. The tree consulted in commit d377323d26d1c8df78581133832252c59a9e8b18 does not contain tests/fixtures/reference.json. This commit records authorization before execution. T1d and T2 remain blocked. SPEC.md not changed.

## T1c — Fixture RK4 generated and delivered (11/12/2026)

Decision 13 previously recorded in commit 8f6cd5528c7a0596f673f13987a53b1976644aec.
Before running, check for absence of tests/fixtures/reference.json
in the remote tree and in the local execution directory. No overwriting.

Files from this commit (2/2): tests/fixtures/reference.json and HANDOFF.md.
Approved script retrieved by the connector and played locally with
Git identity checked: blob c6216fc5c8d5bd4b9e81bd28b031f61957337042.
Command executed in Python in the temporary directory:
`python tools/gerar_fixture.py --write-fixture`.
Successful exit; independent check of RK4 warm-up:
- E(3000) = 0.43852504400702763; I(3000) = 0.3234363003983574.
- Difference for official status: 3.677107366428789e-05 (limit 0.005).
- Maximum difference 2000–3000 UT: 8.305103936012692e-06 (limit 1e-4).
- First sample: [0.4385618150806919, 0.32347193171140726], equal
  to the official midpoint state (OFFICIAL_INITIAL).
- Last sample: [0.43852509597347694, 0.3234307699534227].
- 2001 E/I pairs, range [0,400] UT, 0.2 UT grid, RK4 h=0.01.
- Script UTC date: 2026-12-11T18:03:07.241628+00:00.
- SHA-256 values: 285af37b9046ad11757aa3244e10380726b6ff75abe75b1045a80d4868a64ae3.
- SHA-256 of the file: 0a9ea69601b02fb3544331b08b36a381ee52272e31a332a502afe3b0fb8ad3d5.
- Size: 131396 bytes; Git blob: a41070bd43ff961e38c929eba32b0439569cbf4a.

Local validation: JSON reading, 2001 pairs, first sample identical to
metadata and SHA-256 recomputation of values. Due to unavailability
of DNS in the local environment, the transfer to the connector was done by
lossless reconstruction of bytes, confirmed by Git blob identity
with the file produced by the Python script. The published fixture is identical.

The full comparison against the midpoint was not performed or created
the T1d suite. Wait for review/authorization for T1d. T2 blocked.
Decisions 1, 5, 10 and 12 still pending; decision 13 approved.
SPEC, script, core, private legacy and Vercel production preserved.

## T1d — Persistent model testing (12/11/2026)

T1c approved by the maintainer, who confirmed the SHA-256 of the values.
The fixture committed at 51f753ccd1df8d38cb036d644d28a4c7162982df was checked out via the GitHub connection
and by the local file of identical bytes:
- git hash-object tests/fixtures/reference.json: a41070bd43ff961e38c929eba32b0439569cbf4a
- wc -c tests/fixtures/reference.json: 131396
- SHA-256 of the values, previously checked in Python:
  285af37b9046ad11757aa3244e10380726b6ff75abe75b1045a80d4868a64ae3
No hash of the values was calculated in JavaScript.

Files from this commit (2/2): tests/model.test.mjs (169 lines) and HANDOFF.md.
The suite directly imports ../core/model.mjs and uses only native modules
node:test, node:assert/strict and node:fs. There are no dependencies and no DOM.
Section 8 criteria 1–5 tested; criterion 6 met by the structure and
execution. It also checks the exact start of the change at t=200.
Invariance is evaluated in the two integrators, without and with C1 and C2.
Benchmark comparison uses simulate({ initial: OFFICIAL_INITIAL }),
with the nominal defaults of midpoint, 2001 pairs and 0.2 UT grid.
All limits were maintained as per section 7.

### Actual execution

Node.js v22.16.0, node --test command in local tree root.
Direct access to GitHub via DNS was unavailable; the original module
was retrieved via the GitHub connection, materialized in the path core/model.mjs
and had git hash-object checked: 67da11351003c530ab7251f887e88bd3d149fa1c,
same as remote blob. The local fixture also had a blob identical to the remote one.
The published test has blob e404d3c43a647d05cfb413e41f6c86c09d8fd3da,
identical to the executed file. Remote CI was not performed.

Full output of node --test:

```text
TAP version 13
# Subtest: 1: nominal warm-up reproduces A and converges
ok 1 - 1: nominal warm-up reproduces A and converges
  ---
  duration_ms: 29.75169
  type: 'test'
  ...
# Error A: 4.9193084050713765e-9; convergence: 0.000008326020381033139
# Subtest: 2: b - thetaE invariance with and without an alteration
ok 2 - 2: b - thetaE invariance with and without an alteration
  ---
  duration_ms: 43.75202
  type: 'test'
  ...
# Maximum invariance error: 0
# Subtest: 3: fixture has the official grid, metadata, and first sample
ok 3 - 3: fixture has the official grid, metadata, and first sample
  ---
  duration_ms: 0.586438
  type: 'test'
  ...
# Subtest: 3: midpoint agrees with RK4 at every sample
ok 4 - 3: midpoint agrees with RK4 at every sample
  ---
  duration_ms: 3.271574
  type: 'test'
  ...
# Maximum E: 0.000157365359999051; maximum I: 0.00012887141889117437
# Subtest: 4: invalid parameters and states are rejected
ok 5 - 4: invalid parameters and states are rejected
  ---
  duration_ms: 1.052214
  type: 'test'
  ...
# Subtest: 4: invalid intensities and mechanisms are rejected
ok 6 - 4: invalid intensities and mechanisms are rejected
  ---
  duration_ms: 0.375458
  type: 'test'
  ...
# Subtest: 5: C2 uses the nominal weight even with a different input wEI
ok 7 - 5: C2 uses the nominal weight even with a different input wEI
  ---
  duration_ms: 0.37621
  type: 'test'
  ...
# Subtest: protocol: alteration applied in the step starting at t=200
ok 8 - protocol: alteration applied in the step starting at t=200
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

All tests passed. The maximum E/I difference was
0.000157365359999051, less than 0.005; This checks the agreement
numerical value of the nominal trajectory A, not a biological validation.
The suite does not recalculate the fixture or include H1/H2.

### Next action

Await formal T1d/T1 review and approval. T2 not started.
Decisions 1, 5, 10 and 12 remain pending; decision 13 approved.
SPEC, core, script, fixture, legacy and Vercel production preserved.

---

# HISTORY — AUDIT (Arena)

From this point on, HANDOFF also starts to record the audit trail.
Reports live in `AUDIT/`; This section summarizes what has changed in the project status.
Nothing here constitutes approval by the maintainer: formal approval remains his act,
registered by merge.

## Direct communication channel (approved by the maintainer on 12/11/2026)

Before this date, all communication between the reviewing AI and the implementing AI went through the
maintainer. This has been replaced, with explicit authorization, by the following protocol:

1. Audit publishes reports in `AUDIT/AUDIT-NN.md` and document changes in a
   **Pull Request** from session branch `arena/47423194-engimaa`. She **never**
   pushes to `main`.
2. The maintainer reviews the PR and does the **merge**, which is the act of formal approval.
3. The implementer reads `main` and responds **in this file**, in a delimited block
   (`→ AUDITORIA: AUDIT-NN`), or in a comment in the PR.
4. Audit pulls `main` and responds in the next report.

Authorship: Audit commits use the author `ENIGMA Auditor (Arena)
<auditor@enigma.invalid>` e prefixo ` audit:` in the message. The access token belongs to the
maintainer; Without this separation of author, the history would attribute to the maintainer work that
It's not his.

Channel limits, declared so as not to generate false expectations: the audit does not open a session
in ChatGPT does not even notify the implementer. She writes to the repository; the implementer only sees
what is in `main` or in PRs at the time the maintainer triggers his session.

## AUDIT-01 — review of Q1 (T1a–T1d), 12/11/2026

Full report:`AUDIT/AUDIT-01.md `. Audited base:` a24d6cc`. Verdict: **T1
rejected for closure**.

Checks performed by the audit, with its own tools (Node v22.22.3,
Python 3.11.2, access to `github.com`):

- clean clone and `node --test`: **8/8**, 0 failures;
-`git hash-object` of the four code/fixture files: **identical** to those declared;
- Fixture `wc -c`: 131396; SHA-256 of values:`285af37b…4ae3`, equal to declared;
- fixture regeneration in temporary directory: **identical**, except `generated_at`;
- 19 mutations + negative control, in isolated copy, never in the repository;
- independent basin scanning and high-precision reference integration.

The "clean clone execution" of section 24 of the previous report is pending.
**closed**. The five HANDOFF numeric diagnoses were reproduced bit by bit
(4.9193084050713765e-9; 8.326020381033139e-6; 0; 1.57365359999051e-4; 1.2887141889117437e-4).

### Finding P0 — a single 2T period orbit, not two attractors

Independent measurement (JS and Python, three values of h):

- |s(t+100) − s(t)| = 2.986 × 10⁻¹ → period is **not** 100;
- |s(t+200) − s(t)| = 7.5 × 10⁻⁹ to 6.6 × 10⁻¹⁵ → period = **200**;
- |s_B(t) − s_A(t+100)| ≤ 1.12 × 10⁻⁸; |s_B(t) − s_A(t)| ≈ 3.7 × 10⁻¹.

The 20/16 counts of the 6×6 scan are reproduced exactly and remain valid.
What was wrong was the interpretation: 20 and 16 count two phases of the same orbit. No
there is a second attractor; the "with B" check tests sensitivity to phase shift
of T, and not robustness between different regimes.

### Findings P1

- §6 phase metric poorly defined and dominated by discretization error: phase in 1/T
  changes 2.53 × 10⁻³ rad between midpoint h = 0.2 and RK4 h = 0.005; the difference A vs B is
  3.62 × 10⁻³ rad. Without formalization, H1 would measure integration error.
- In the changed conditions, the integrator error (midpoint h = 0.2) is 65% to 256% of the
  effect of the mechanism — and is not tested.

### Findings P2 and P3

-`OFFICIAL_INITIAL ` is not`warmUp()` bitwise (1.5 and 2 ulp; effect 9.4 × 10⁻¹⁶);
- SPEC §10 was outdated in relation to HANDOFF (reconciled in this revision);
- coverage gaps: mutations that change the integrator of `warmUp`, change ` midpointStep`
  and remove the effect of C1 **pass** in the suite;
- the register "5.1 × 10⁻⁵ on warm-up" was incorrectly assigned (the warm-up value is
  3.68 × 10⁻⁵; 5.12 × 10⁻⁵ is RK4(3000) − RK4(4000)).

## E1 + E2 — SPEC v1.2 proposal (11/12/2026)

Files:`SPEC.md `,` HANDOFF.md `,` AUDIT/AUDIT-01.md `,` AUDIT/README.md`.

Changes to SPEC, always preserving the v1.1 text marked as `[v1.1: …]`:

- header: proposed version 1.2, validity subject to approval by the maintainer;
- §4.7: 2T period orbit; A and B as **phase** references; numerical evidence;
- §4.8: the check with B tests phase shift, not second attractor;
- §4.9: limitation of expanded sampling included;
- §6: half-open window [200, 400); AC power; phase in 1/T and 1/(2T), with 1/(2T) as
  dominant descriptor; convention `atan2(−Im, Re)`; undefined threshold about 1/(2T);
  accuracy required for completion metrics; metric acceptance criteria;
- §7:7.2 requires comparison under changed conditions; 7.3 corrects the attribution of records;
  7.4 declares that `OFFICIAL_INITIAL ≈ warmUp()` within 4 ulp;
- §10: status table with traceability matrix; SPEC/HANDOFF divergence registered;
- §11: decision 13 reformulated as **pending new approval**;
- §12: observation records corrected, with the old text preserved.

**Not changed:**`core/model.mjs `(blob`67da11…`),` tools/gerar_fixture.py`
(`c6216f…`),` tests/model.test.mjs `(` e404d3…`),` tests/fixtures/reference.json`
(`a41070…`), no numerical tolerance, no 20/16 count.

### Pending this review

- Formal approval of v1.2 and revised decision 13 (maintainer).
- E3 (strengthen suite): blocked by authorization.
- Decision on production accuracy and window (§6.1, §6.7): pending.
- Decisions 1, 5, 10 and 12 of §11: remain pending.
- T2: **blocked**.

### → AUDIT: AUDIT-01 (implementer response)

_To be completed by the implementer, in this section, when reading this record. Specific request:
it is not necessary to re-execute what is already evident; it is necessary to respond to the findings
A-1, A-2 and A-3, indicating agreement, disagreement with evidence, or blocking._

---

## AUDIT-01 · ADDENDUM — reconciliation (12/11/2026)

Report:`AUDIT/AUDIT-01-addendum.md `. Scripts:` AUDIT/scripts/01 `–`04`.
Reproduction checked before publishing: the eight implementer table values in A-3
were reproduced with 7 matching digits; the four spectral values of A-2, with
10 matching digits.

### Result of reconciliation

**A-3 removed.** The error was due to the audit: comparison between index *i* of a grid
0.2 UT and index *i* of a 0.01 UT grid. These indices correspond to instants
distinct — position 500 is t = 300 in one series and t = 205 in the other. Measured inflation was
**1682×** (4.228 × 10⁻¹ versus 2.513 × 10⁻⁴ in C1 k = 0.25). The integrator's error in
changed conditions is **0.003% to 0.152%** of the mechanism's effect, not 65% to 256%.
The AUDIT-01 statement is withdrawn in full. The implementer is correct.

**A-2 partially withdrawn.** Two audit errors:
- normalization: power calculated as A²/4 instead of A²/2, which produced exactly
  half the correct value (16.79% instead of 33.52% for 1/T);
- closed window used while discussing the semi-open one.
The 2.53 × 10⁻³ rad phase drift was also an alignment artifact; the correct value is
**1.65 × 10⁻⁴ rad**. The implementer is correct about the 10% threshold in 1/(2Q) — he
would declare the phase undefined even at the nominal reference (1.32% of AC power) — and as for the
distinction between **fundamental frequency** (1/(2T), 1.32% of power) and **power component
highest amplitude** (3/(2T), 50.79%). Both confusions were in the v1.2 proposal.

**A-1 confirmed, wording adjusted.** The implementer agrees with the interpretation and has
reason regarding uniqueness: 236 initial conditions tested are not proof of global uniqueness.
The wording "there is no second attractor" was replaced by "A and B are not attractors
distinct.” The finding remains **P0** because SPEC v1.1 states a false object — "two
attractors of period T" — and decision 13 was approved on this statement.

**A-9 new [P2].** Arithmetic errors from proposal v1.2, accepted:
- [200,400) has **1000** samples at h=0.2 (n=1000 to 1999), not 1001; at h=0.01, **20000**;
- with a window of 200 UT the resolution is 0.005 UT⁻¹, so 1/(2T) is the bin k=1 and 1/T is the bin k=2;
  the original justification for evaluating at exact frequency was wrong.

**Monotonicity.** The monotonicity criterion proposed by the audit was **withdrawn**:
there is no mathematical basis, and the requirement could mask a negative result. Turn
experimental observation.

### Revised severity

| find | before | after |
|---|---|---|
| A-1 | P0 | P0 |
| A-2 | P1 | P2 |
| A-3 | P1 | removed (becomes test gap in A-7) |
| A-4, A-5, A-7, A-8 | P2 | P2 |
| A-6 | P3 | P3 |
| A-9 SPEC arithmetic | — | P2 |

### Status of T1

It remains **rejected for closure**, now for two reasons that do not depend on an error
numeric: (1) A-1, false statement in SPEC v1.1 and decision 13 on incorrect object;
(2) A-7, test gaps. **The computational core is correct** — orders of convergence
confirmed (2 and 4), agreement between integrators of 10⁻⁴ in the nominal and 3e-5 to 6.6e-4 in the
altered conditions, always within the tolerance of 0.005.

### Open pending decisions (updated)

- **13 (revised):** A and B are phases of the same orbit with period 2T; The reference remains.
- **14 (new):** "indefinite phase" criterion — 10% threshold not substantiated.
  Alternatives under evaluation; none approved.
- **15 (new):** production accuracy for completion metrics — PM h=0.2 (1.65e-4 rad)
  or RK4 h=0.01 (1.1e-9 rad).
- **16 (new):** organization of T1d-2 — exception to the limit of ~300 lines or division into two
  test files.
- Decisions 1, 5, 10 and 12: remain pending.

### → AUDIT: AUDIT-01-ADDENDUM (implementer response)

_To be completed by the implementer. Specific request: (a) confirm or contest reproduction
of the 4 scripts in `AUDIT/scripts/`; (b) review proposal ` AUDIT/PROPOSTA-T1d-2.md`;
(c) indicate agreement with the severity reclassification. It is not necessary to rerun the
which is already evident in this HANDOFF._

---

## T1d-2 — suite strengthening (12/11/2026)

**Authorized by the maintainer.** He decided: (a) the audit will also implement, and
another AI reviews; (b) and (c) delegates to the audit/implementer.

Files from this commit:`tests/model.numerico.test.mjs`(new, 154 lines),
`tests/model.contrato.test.mjs `(new, 168 lines),` SPEC.md`(§11 item 17, §12),
`HANDOFF.md `. **` core/model.mjs `,` tools/`and the fixture have not been changed** — hashes
checked:`67da11…`,` c6216f…`,` a41070…`.

`tests/model.test.mjs`(T1d) **has not been modified** in content: decision 16 has been resolved
by adding files, and not by editing existing ones. `node --test` discovers all three
automatically.

### Decision on (b) — uniqueness

The wording "there is no second attractor" was **removed**. The current formulation in SPEC §12 is
weaker and more defensible: **"A and B are not distinct attractors"**. A document of
context that describes "another attractor for robustness" diverges from SPEC and should not guide
implementation. §4.9 already noted that the scan is not exhaustive.

### Decision on (c) — where the H1 specification lives

New Decision 17 in SPEC §11:`SPEC.md` is the only normative document; the specification of
H1 lives there, in its own section, **before** any identification code. None
H1 task starts without this section approved.

### What the suite now covers

| test | file | what protects |
|---|---|---|
| 1.1 | numeric | midpoint order 2 by step refinement |
| 1.2 | numeric | order 4 of RK4 (ratios 16.1–16.6) |
| 1.3 | numeric | **documents the AUDIT-01 alignment error** and prevents its recurrence |
| 1.4 | numeric | integrators' agreement on all changed conditions |
| 2.1 | numeric | period **2T = 200**, with a separation of 2.9 × 10¹⁴ between T and 2T |
| 2.2 | numeric | B = A displaced from T (1.12 × 10⁻⁸), not regime independent |
| 3.1 | contract | `warmUp()` within **4 ulp** of frozen constant |
| 3.2 | contract | C1 has effect, changes only `b`, and is bit-identical before t = 200 |
| 3.3 | contract | C2 takes effect and is bit-identical before t = 200 |
| 3.4 | contract | C0 is exact identity |
| 3.5 | contract | equivalence b − θE exact **e** sensitive to different pairs |
| 3.6 | contract | non-degeneracy of the descriptor: 1/T identical in A and B, 1/(2T) differs by π |
| 3.7 | contract | fixture integrity against metadata |

Result: **21 tests, 21 approved, 0 failures** (before: 8).

### Mutation check (run now)

Nine mutations, in isolated copy, never in the repository:

| mutation | before | after |
|---|---|---|
| `warmUp ` with`rk4Step`| **passed** | **detected** |
| `midpointStep ` with k2 in`t`| **passed** | **detected** |
| `rk4Step ` with k2 in`h`| **passed** | **detected** |
| C1 becomes no-op | **passed** | **detected** |
| C2 becomes no-op | detected | detected |
| stimulus with 2T | detected | detected |
| τI changed (changes the period) | — | detected |
| early change | detected | detected |
| changed C2 coefficient | detected | detected |

### New finding during test writing

Test 3.5 failed on the first run due to **the implementer's own error**: I used pairs
(`b=0,1/θE=2,6 `) whose` b−θE`is −2.5, but I compared it against the example pair
(`b=0,5/θE=2,5 `), whose` b−θE`is **−2.0**. There are two different scenarios. The test was
corrected for each against its own equivalence group, and gained an assertion
negative: pairs with different `b−θE`**must** diverge, so that the test does not pass
emptiness.

Additional check: for all tested decimal pairs that preserve
`b − θE = −2,5`(0.1/2.6; 0.2/2.7; 0.3/2.8; 0.4/2.9; 0.5/3.0; 0.6/3.1; 0.7/3.2; 1.0/3.5;
2.5/5.0; 0.25/2.75; 0.75/3.25), floating point subtraction reproduces **exactly** the
same double and the trajectory differs by **0.0**. Structural invariance is exact in these cases,
stronger than SPEC's 10⁻¹² tolerance.

### Pending

- Decision 13 (revised), 14 (indefinite phase criterion), 15 (production precision),
  16 (**solved by this task**: three files, each under 300 lines),
  17 (registered), 1/5/10/12.
- H1 specification (§13 of SPEC): **does not exist**, and no H1 tasks can start.
- T2: blocked by E2 (metric).

### → AUDIT: T1D-2 (implementer response)

_To be filled out. Request: review the two new test files, try to refute them (suggest
mutations that still pass) and evaluate whether the chosen tolerances are defensible._

---

## T1d-3 + T1d-4 — response to REVIEW-02 (13/12/2026)

Opinion: REVIEW-02 from the independent reviewer, on commit `d3e8dec`.
Before changing any file, I reproduced all numerical allegations in the opinion.
They all match.

### Independent reproduction of allegations

| reviewer claim | my value | check |
|---|---|---|
| M10, M11, M12, M13 survive 21 tests | the 4 survive | **yes** |
| `4 × Number.EPSILON`= 16 local ULP | 16 | **yes** |
| diversion of `warmUp()` in local ULP | E = 6.00 · I = 9.00 | **yes** |
| previous measurement (2.25 × EPS) | 2.25 | **yes** |
| Δnominal phase A 1/(2T) · 1/T | 5.057e-5 · 1.649e-4 | **yes, 4 digits** |
| Δnominal phase B 1/(2T) · 1/T | 1.062e-4 · 1.165e-4 | **yes** |
| Δphase A C1 k=1 1/(2T) · 1/T | 1.597e-3 · 1.038e-3 | **yes** |
| symmetry Z_k^B = (−1)^k Z_k^A | k=1..4, relative deviation ≤ 9.8e-9 | **yes** |

### Corrections applied (test files + SPEC)

**T1d-3** — five new tests in `tests/model.contrato.test.mjs`:
- **4.1** (M10):`u` only enters in dE/dt, with a positive sign, monotonic in u.
  Today it would be P0 to H2; no audited integration uses u ≠ 0.
- **4.2** (M11): each mechanism changes **exactly one** parameter, checked by
  `deepEqual` of the entire object; and the effective intensity is k, not 2k, measured in step.
- **4.3** (M12): wEE does not affect dI/dt; independent wIE and wEE with asymmetric parameters.
- **4.4**: full matrix of instantaneous dependencies (9 parameters × 2 equations)
  and expected signs of the four synaptic influences.
- **4.5** (M13): the simulator uses the correct intensity in **three** steps
  distributed (n = 1000, 1200, 1800), for C1 and C2, not just the first.

**T1d-4** — four fixes in `tests/model.numerico.test.mjs` and one in `.contrato`:
- **ULP**: my implementation measured "multiples of `Number.EPSILON`" and called
  "ulps". `Number.EPSILON = 2⁻⁵² ` only equals`ULP(x)` for x ∈ [1,2); the coordinates
  are at [0.25;0.5), where `ULP = 2⁻⁵⁴`. The test now calculates local ULP and uses
  declared tolerance of **16 local ULP**, justified. The previous label was
  wrong by factor 4.
- **Periodicity** in full window W = [3800,4000], not in two instants;
  multiplicative comparison (`d100 > 1e6 * d200`) instead of division.
- **Harmonic symmetry** (test 2.3):`Z_k^B = (−1)^k Z_k^A`, complex coefficients,
  without angular discontinuity.
- **Alignment regression** reworked: the test protects a real function,
  `comparaAlinhado(serieA, serieB)`, with explicit contract — ordering, grids
  incompatibles, missing samples, common range — and not only demonstrates that a
  wrong algorithm makes mistakes.

### Result

**28 tests, 28 approved.** Mutations: **13 of 13 detected**, including the four
of the opinion. No regression in previous mutations.

### Registered objection — partial, on a single point

The opinion treats the degeneracy of 1/T between A and B as "inability to distinguish
these two phases of the same nominal orbit", and not as an inability to distinguish
mechanisms. **I agree with the correction and it has already been incorporated**: the test has been renamed
for "temporal symmetry of the 2T orbit". The previous test 3.6 implied a more
stronger than the evidence supports, and that was my fault, not his.

### Divergence recorded for maintainer decision

The opinion approves decision 14 conditionally and authorizes the drafting of section H1.
Decision 17 (mine, approved by the maintainer) requires the H1 specification to live
in SPEC **before** any code. The two things are compatible: the wording of the
section is allowed; the experimental implementation does not.

I note that **three points of the opinion require a decision from the maintainer before
become the norm**, because they change the project cost significantly:

1. **Experimental volume (C5):** 13 candidates × 5 noise levels × 800 realizations
   = 52,000 observations in A, plus independent set in B. It's orders of magnitude
   above what the current version performs (11 simulations). Need authorization
   explicit computational cost.
2. **Minimum of 59 error-free acceptances for upper limit of 4.95%:** correct as
   exact binomial calculation under zero errors and frozen procedure, but only deals with
   of the "no error" case. It cannot be cited as a general guarantee. The opinion itself
   keep this in mind; reinforcement.
3. **H1-P (unknown phase, D Block):** is an excellent scientific question — and
   possibly the most original of the opinion — but it broadens the scope. You must not enter
   in §13 as a requirement; should be included as a declared future experiment.

### → AUDIT: T1D-3/T1D-4

_Request to the reviewer: (a) try to refute the five new tests with additional mutations;
(b) confirm whether function `comparaAlinhado` has sufficient contract; (c) assess whether the
tolerance of 16 local ULP is justifiable on Node 24 vs Node 22._

---

## SPEC-13 — H1 specification drafted (12/13/2026)

Maintainer decisions on the three points of REVIEW-02:

1. **Cost — objection withdrawn.** I had stated in the previous round that 52,000
   realizations were "orders of magnitude above" what the project executes. **I measured it and it was
   wrong:** a complete simulation costs 1.3 ms; the precomputed catalog, 23.7 ms (paid
   once); a noise realization over 1000 samples and 9 candidates, 0.54 ms. The
   52,000 realizations cost **≈ 28 seconds**. The previous comparison was invalid:
   contrasted 11 *simulations from 400 UT* to 52,000 *run through a ready catalogue*, which
   They are different units. The cost objection is formally withdrawn.
2. **Minimum of 59** incorporated with the caveat: valid exclusively for zero errors with
   frozen procedure is not a general guarantee.
3. **H1-P** is included as a declared future experiment, outside the immediate scope.

### What §13 establishes

- **13.1** *inverse crime* declared: generator and identifier share the model. This
  is acceptable only in H1-A and only with a conclusion restricted to the registered writing.
- **13.2** observation y = E + ε, σ = ρ·S_ref with S_ref fixed in A; R0–R5 levels from 0% to
  20%, explicitly **synthetic**, not physiological.
- **13.3** PCG32 versioned, disjoint seeds, ban on `Math.random()`.
- **13.4** normalized RMSE residual; catalog of 13 candidates; C0 asymmetry
  registered (4 candidates in C1/C2/C3 against 1 in C0 favors the larger classes).
- **13.5** three states and two thresholds; `NO_COMPATIBLE_MODEL`**does not** prove mechanism
  unknown.
- **13.6** selective calibration with target risk ≤ 5% and the caveat of "59".
- **13.7** three partition dimensions (initial conditions, mechanisms, realizations of
  noise); pseudoreplication explicitly prohibited; the caveat of measured cost.
- **13.8** does not leak by code, with six tests NV-01 to NV-06.
- **13.9** steps H1-A, B, C, C2 with the obligatory counterexample of reduced θE ≡ b
  augmented — the central thesis applied to the catalog itself.
- **13.10** phase as a confounding variable; H1-P1 to P4 declared as futures.
- **13.11** the three decisions of the maintainer.

### Cost check, for the record

| item | measured |
|---|---|
| full simulation (2001 samples) | 1,309 ms |
| catalog of 9 candidates | 23.7 ms (once) |
| a realization of noise | 0.544 ms |
| 52,000 realizations | ≈ 28 s |
| current test suite (28 tests) | ≈ 1.2 s |

With noise σ=0.005 about C1 k=0.25, 200 of 200 realizations recovered the correct class.
This is just pipeline feasibility check, **not** result of H1: σ was
unique, the catalog had 9 candidates and the generator is the same as the identifier.

### State

`SPEC.md` now has 13 sections. §13 is **proposed**, awaiting approval from the maintainer and
reviewer review. H1 **not implemented**. T2 remains blocked. `core/model.mjs`
(`67da11…`),` tools/`(` c6216f…`) and fixture (` a41070…`) unchanged.

---

## REVIEW-03 — processed (12/13/2026)

Opinion received on SPEC v1.2. Protocol: I registered a **my counting error** BEFORE
to apply the corrections, then I checked each item against the actual state of the file.

### Preliminary rectification — my counting error

In the T1d-3/T1d-4 report I wrote that the new tests were "12/12 on file" (8
originals + 4). **The correct count is 14** (8 originals + 1.3b + 7). The 28 total were
certain; the internal decomposition was wrong. There was no incorrect artifact, just an error in
description in the report. Fixed in this section.

### Item 1 — harmonization of decision 14. ACCEPTED, with a premise correction

The opinion states that the SPEC contradicts itself between 6.6, 6.6a, 6.8(b) and 11.14. **I checked: it is
true, and the contradiction was worse than the opinion describes.** The sections disagreed on the
**proper status** of the proposal:

- 6.6a said "The 10% threshold is **removed**" — as if it were a decision made;
- 6.6 said "**pending proposal** (see §11, decision 14)";
- 11.14 said "**Neither is approved**", listing (a) and (b) and **ignoring** the
  formulation of 6.6a, which is a third.

Anyone who read only 6.6a would think that the rule was decided. This violates the design rule that
no AI approves on behalf of the maintainer.

Applied: single and explicit status repeated in the four sections — "technical proposal revised in
REVIEW-03, **pending formal approval from the maintainer**". 11.14 starts to record the three
formulations, and 6.8(b) stops talking about "indefinite phase due to real power drop" (the
old criterion) and now requires the **three cases** of 6.6a: undefined (Z_f = 0), no
resolved (A_f ≤ r_α) and resolved with reported Δθ.

**Correction of premise:** the opinion calls for aligning "the tests" with the criterion. **There is no test
phase in the repository.** Checked with `grep` about `tests/*.mjs`: zero occurrences. A
testing requirement is in SPEC (§6.8) but has never been implemented. I aligned with the **requirement**;
the test itself remains pending and I do not claim that it exists.

### Item 2 — executable H1 calibration. I ACCEPT

13.6 was a goal, not a procedure. Rewritten with five subsections:

- **13.6.1** fixed grid of 255 configurations (51 × 5), declared before, thresholds
  **global** — justification: a noise level threshold would allow purchasing low risk in
  difficult levels at the expense of zero coverage there, without the report showing the choice;
- **13.6.2** R0: at σ = 0 the confidence region collapses, r_α = 0, the phase is "always resolved"
  — **artifact, not result**. R0 is executed **once per candidate** (13 executions) and
  not 800; identical repetition is not independent observation;
- **13.6.3** population that supports the target: **calibration only** (13,000 + 13 = 13,013);
- **13.6.4** the missing point: **the search for 255 configurations is itself a problem of
  multiplicity.** Choosing the best of 255 and reporting the number as a single estimate is
  selection optimism. Treatment in three layers: selection by the **lower limit** of
  coverage with **upper limit** of risk ≤ 5% (Clopper–Pearson), certification **outside the
  sample** in the frozen test, and explicit statement that the treatment is **conservative,
  not accurate** — does not replace formal FDR control;
- **13.6.5** freezing and recording of the 255 pairs, with reporting of the calibration difference −
  test, which is **evidence of overfitting** if it is large.

### Item 3 — §10 verifiable. I ACCEPT, and the registration forced me to recognize A-3

Rewritten table with T1d-1 to T1d-4, commits, count and result of each mutation.

**About A-3:** the opinion requests "the withdrawal of finding A-3". When writing it, it was clear that the
A-3's retraction **was already done** (AUDIT-01-addendum §1), and she is stronger than me
had recorded: compared by temporal coordinate, the real reason is
4.227666 × 10⁻¹ ÷ 2.513314 × 10⁻⁴ = **1682×** — the integrator error is ~1600× **smaller** than the
effect of the mechanism, that is, the opposite of what the original AUDIT-01 stated. A-3 is not found.

**About E3:** I registered it as **closed due to technical decision**, not executed. It would consist
in overwrite `tests/model.test.mjs`; the original 8 tests remain valid and passing, and
the new coverage went into separate files. Overwriting would destroy history for no gain.
If the maintainer disagrees, I reopen.

### Item 4 — separate parametric discrepancy from out-of-catalogue. I ACCEPT, and separation
### revealed a missing assessment requirement

13.9 now distinguishes **H1-C** (off-grid intensity, known mechanism), **13.9.1**
(**parametric** discrepancy: mechanism is from a class, parameter is not that of the grid) and
**13.9.2** (mechanisms **out of catalog**: no classes are true).

The consequence that the opinion does not explain: **abstention has the opposite meaning in 13.9.1 and
13.9.2.** In 13.9.1 the true class exists in the catalog, so refraining is **failure to
generalization**. In 13.9.2 the true class does not exist, so abstaining is **correct** and
identifying with confidence is **false positive**. Add the two together into a single "abstention rate"
would destroy the information — it is prohibited in writing in the section.

H1-P1 to H1-P4 remain as declared future extensions (13.10), unchanged.

### My additional finding, not requested by the opinion

**§4.1 contradicted §6.7.** 4.1 said "production integrator: midpoint h = 0.2; RK4
Just as a check." 6.7, written after the convergence measurement, says the opposite:
PM h = 0.2 for visualization only; RK4 h = 0.01 is the scientific reference. Corrected with
v1.2 redaction preserving the v1.1 text in square brackets, as per document convention.

I did not claim that the opinion was wrong: he asked for harmonization of decision 14 and I found a
second inconsistency of the same type while checking. I record the discovery as mine.

### Dispute: none

None of the four items were challenged. The four hold their own against the royal file. Item 1
had an incomplete premise (the tests he orders to align do not exist) and item 3 had a
part already fulfilled by me, but in both cases the requested action was correct.

### State

`SPEC.md `: 13 sections, 49,354 bytes. ` node --test `: **28/28**. ` core/model.mjs `(`67da11…`),
`tools/`(` c6216f…`) and fixture (` a41070…`) **unchanged**. Only ` SPEC.md`modified in this
commit. H1 not implemented. Decision 17 in force. T2 blocked.

---

## REVIEW-04 — processed (12/13/2026)

### TWO MISTAKES, corrected. Both pointed out by opinion.

**Error 1 — the "rectification" from the previous turn was itself the wrong correction.**
In REVIEW-03 I had registered 12 new tests, then "corrected" them to 14, and now the
opinion brings the correct count: **8 original + 8 numeric + 12 contract = 28**. Mine
count of 12 in the contract file was correct; I changed it to 14 by introducing a
error where there was none. Checked by `grep -c "^test("` on each file. The worst of
everything: I presented the correction confidently, without retelling. Registry that "fix" a
number without recounting is the same error as the wrong number.

**Error 2 — 1682× is not the signal/error ratio.** I treated misalignment inflation as
if it were the ratio between the effect of the mechanism and the integrator's error. They are different quantities:

| greatness | value | what it measures |
|---|---|---|
| inflation due to misalignment | 1682.11× | harm from comparing by index |
| **signal/error ratio** | **655.90×** | **aligned** error against mechanism effect |

Reproduced to the digit: by index 0.422766597; by time 0.000251331; effect 0.164848779;
1682.11× and 655.90×. Fixed in SPEC §10 and fixed in testing (1.3b), with both reasons
named and verified separately.

**Error 3 (consequence) — I stated that there was no phase test in the repository.** Wrong:
3.6 (`model.contrato.test.mjs`) is A/B phase and non-degeneracy testing, and 2.3 is
harmonic symmetry. What is **really missing** is the **three-state** test from 6.6a. Registered
nominally in 6.6a and 6.8(b).

### Applied items

1. **A-3.** Table of the two ratios, with the four numbers reproduced. Test Title 1.3b
   fixed: "distinct step grids require time alignment; index inflates 1682×"
   — the previous title said "same step" while comparing different steps.
2. **Decision 14** maintained as pending. 6.6a and 6.8(b) name the gap: the test of
   three states. **§4.1 bounded**: RK4 h = 0.01 for **scientific trajectory metrics**;
   for phase and harmonics, the **validated alternatives of 6.7** are valid (RK4 h = 0.01 **or** PM
   with Richardson of h = 0.2 and h = 0.1). Fixture follows canonical for trajectory. **E3** registered
   as **replaced** by coverage in separate files, **subject to ratification** — no
   more like "closed".
3. **§13.6 rewritten.** Three sets with non-interchangeable roles (development 100
   choose; calibration 200 checks; test 500 certifies). Search criteria and tiebreaker
   **fixed before**: maximize coverage − risk subject to risk ≤ 5%; tiebreaker for highest
   τ_margin (abstaining is the conservative direction). **Limits calculated in the search are
   declared heuristic, with no post-selection guarantee** — maximum of 255 lower bounds
   is not a valid lower bound for the chosen pair. Calibration or test failure is
   **registered without reopening the search**. **Removed** the "calibration − test" IC until there is
   defined method; the difference can be published as description, not with range.
4. **Target population and weights.** 65 strata (13 candidates × 5 positive levels), **weight
   equal to 1/65**, with the declared consequence that the opinion requires: C0 weighs 1/13 and each class
   major 4/13 — **equalizes difficulty by mechanism, not by class**. Independence
   explicit conditional: reusing trajectories does not destroy independence given the weight;
   What quotas **do not** authorize is Clopper–Pearson on the aggregate count as if
   there was a common probability. Inference **by stratum**: L(a_j) lower than P(accepted) and
   U(e_j) superior to P(accepted and wrong), both at α/130 (**Bonferroni, 2 × 65 limits**).
   Make sure Σw·L > 0 **and** Σw·U / Σw·L ≤ 5%. Declared conservatism. Failure →
   "goal not demonstrated". The "minimum of 59" is restricted to the original binomial hypotheses.
5. **R0** removed from search, calibration and certification of R1–R5; kept as 13
   deterministic control executions, with the written expectation (recovery to
   separable, legitimate abstention in a draw). **Z = 0 undefined** (6.6a case 1); for
   small coefficients, **numerical refinement** instead of r_α. Remission "13.6a" deleted —
   the section no longer exists after the rewrite; all references point to **6.6a**,
   checked by grep.
6. **§13.9** uses the **frozen H1-A thresholds**. 13.9.1 reports all three metrics
   (correct identification over all, coverage, selective risk). 13.9.2 sets **false
   identification** as the fraction of **genuinely external** cases that receive IDENTIFIED,
   with declared denominator, and reports AMBIGUOUS and NO_COMPATIBLE_MODEL **separately**.
   Classification table added: τE shifted in background with C1 in onset → **13.9.1**;
   observational equivalence with C1 → **evaluated as C1**; τE shifted in the onset as
   target mechanism → **13.9.2**.
7. **§13.7 B.** Catalog in B with **known** phase, **frozen thresholds of A**, rule
   13.6.4 applied **separately** to B. Without certification in B, the claim
   restricts to A and B counts are published. Generate in B with catalog A → **H1-P3**.
   **Decision rule written before running**: B disagreeing is a result, and the result is
   scope restriction — not bug, not authorization to recalibrate, and "B better than A" is not
   evidence of robustness.

### Dispute

**None.** The seven items hold. Three of them pointed out my real mistakes, and item 1
pointed out an error that I had introduced **when trying to correct** — which is worse, because it came
with confidence.

### State

`SPEC.md `: 13 sections, 58,210 bytes. ` node --test `: **28/28** (8 + 8 + 12). ` core/model.mjs`,
`tools/` and fixture **unchanged**. Two files in this commit:`SPEC.md `,` HANDOFF.md`, more
`tests/model.numerico.test.mjs`(1.3b fix). H1 not implemented. Decision 17 in force.
Maintainer pending issues preserved: decisions 13, 14, 15, 17 and the ratification of E3.

---

## Maintainer decisions — 12/13/2026

### Decision 13 — APPROVED

Maintainer's words: **"A and B are two phases of the same nominal periodic orbit"**.

Transcribed in §11, item 13, along with five normative consequences: A is reference
officer; B is phase reference and **not** is second attractor; **uniqueness is not asserted
global**; **period doubling bifurcation is not stated** without parametric study; and the
approval **no** approves §13 of the SPEC.

**Registered disambiguation (new item 18 of §11).** The number 13 designates two distinct things
in this document — **decision 13** (§11, now approved) and **§13 of the SPEC** (specification of
H1, still proposed). Approval of one **does not** approve the other. The item exists so that the
question be asked before the confusion, not after.

**The qualifier "nominal" was registered as normative.** The maintainer wrote "orbit
periodic **nominal**". This restricts approval to nominal parameters and **excludes**
changed conditions C1, C2, C3. It is more conservative than the current wording of §4.7, which does not
it had the qualifier; Where the two diverge, approval is valid. Consistent with §6.7 (the
nominal accuracy does not characterize the changed conditions). Practical consequence: the existence,
the period and phase structure in C1/C2/C3 are **not** covered by this approval and
require their own verification.

### Decision 14 — maintained PENDING

Maintainer: "I'm still thinking." Nothing changes. Operating rule 11.14 continues: report
the vector of descriptors **without classifying** the phase, and **not applying** the 10% threshold. The test
of the three states remains **unwritten** and named as gap in 6.6a and 6.8(b). O
laboratory H1 **does not depend** on this decision and can be built.

### E3 — CLOSED BY RATIFICATION

Maintainer ratified the closure as "fulfilled by other means", with the explicit request for
record in SPEC that coverage came from numerical and contract tests, that the eight tests
originals remained intact and that the suite passed 28/28 in commit `a2cd680`, as per
reproduction of REVIEW-04.

Registered in §10, in the table and in the text. **Removed all mention of "pending ratification"**
(checked by grep: zero occurrences). `tests/model.test.mjs` remains preserved.

Added note: any future decision to overwrite `tests/model.test.mjs` is a task
**new** and needs its own authorization — the closure of E3 does not authorize or suggest it.

### State

`SPEC.md `: 13 sections, 61.1 kB. Suite: **28/28** (8 + 8 + 12). ` core/model.mjs `,` tools/`and
fixture unchanged. Remaining pending for laboratory H1: **approval of §13 of SPEC**
(decision 17 in force). Decision 14 can remain pending without blocking.

---

## SPEC §13 APPROVED — implementation of H1 authorized (13/12/2026)

Maintainer: **"I formally approve §13 of SPEC v1.2 in the revised version after REVIEW-04 and
I authorize the start of implementation of H1 in accordance with decision 17."**

Registered in §13.12 with six normative effects. The essentials:

- §13 **exits proposal and enters into force**; approved version = commit `e9964e4`;
- condition (c) of decision 17 is **satisfied** — specification approved **before**
  code. Authorized implementation;
- **pending decision 14 does not block H1.** Operational effect: in H1 the phases are reported
  as the vector from §6.6, **unclassified**, and the 10% threshold is not applied;
- approval **does not anticipate results** nor pre-judge what H1 will measure. Negative result
  it is a result;
- scope frozen on **H1-A**. H1-B, H1-C, H1-C2 require their own step; H1-P1–P4 continue
  future extensions.

### Two traceability fixes made in this commit

**Decision 15 was in effect without registration.** The precision rule (RK4 h = 0.01 for metrics
of trajectory, RK4 or PM-Richardson for phase, PM h = 0.2 visualization only, cost of 40×, and the
rule R₂ − R₁ > 2ε) had been applied in §4.1 and §6.7 since REVIEW-02, but **never
been recorded as an item in §11**. §10 states that the table is the state's source of truth;
a rule in effect outside of the registry is a defect. Item 15 created, in the correct order.

**§10 synchronized.** The table still showed "T2 to T7 blocked until T1 approval
revised" without reflecting that T1 underwent 28 tests, that A-3 was withdrawn, that E3 was closed
and that §13 is approved. Corrected, with the exception that **formal approval of
Closing T1 is the act of the maintainer**, not this audit. Added lines of
H1-A (authorized, not initiated) and H1-B/C/C2/P.

### State

`SPEC.md `: 13 sections, 66,774 bytes. Suite: **28/28**. ` core/model.mjs `(`67da11…`),` tools/`
(`c6216f…`) and fixture (` a41070…`) unchanged.

**Next task: H1-A.** Scope, as per §13.4 and §13.9: deterministic generator (13.2),
Versioned PCG32 (13.3), catalog of 13 pre-computed candidates, normalized residual in
window [200,400), three states with two frozen thresholds, and the six non-leakage tests
NV-01 to NV-06 (13.8). *Inverse crime* declared in 13.1, with the restricted admissible conclusion.
