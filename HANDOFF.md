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
