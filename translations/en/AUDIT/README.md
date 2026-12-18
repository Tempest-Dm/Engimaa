# AUDIT — ENIGMA Audit Trail

This folder records independent technical reviews of the project. It does not replace the `SPEC.md`
(which defines what must be done) nor `HANDOFF.md`(which records what was done). It records what was **verified**, the supporting evidence, and the verdict.

## Naming convention

`AUDIT-NN.md`, numbered sequentially, never renumbered. A report is immutable after
publication: corrections enter as `AUDIT-NN-addendum.md` or as a new report that references it.

## Structure of each report

1. Identification: commit, SPEC version, files examined.
2. Method and real capabilities (what was executed, what was not).
3. Findings:`A-NN`, severity P0–P3, file, location, evidence, consequence, correction, test.
4. What is solid and must be preserved.
5. Requirement traceability matrix → implementation → testing → evidence → state.
6. Recommendation and decisions that are up to the maintainer.

## Severity

- **P0** — invalidates fundamental results or produces false conclusions.
- **P1** — compromises component validity, reproducibility or interpretation.
- **P2** — localized; testing, maintenance or methodology.
- **P3** — editorial, visual or organizational.

## Rules

- Audit does not approve decisions reserved for the maintainer.
- A finding without evidence is not published as a finding; enters as an open question.
- Result not executed is not stated as executed.
- No code files, fixtures or tolerances are changed by an audit report.
