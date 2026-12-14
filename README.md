# ENIGMA

**Development of a Hierarchical Neuro-Symbolic Architecture for Investigating Neurological Mechanisms and Adaptive Control in Neuronal Network Models**

ENIGMA is an early-stage computational research project investigating when changes in a neuronal population model can be distinguished from partial, noisy observations. Its central research question concerns the limits of mechanistic identification and the conditions under which an identification system should abstain.

The current foundation is a simplified Wilson–Cowan model with excitatory and inhibitory populations. Experiments use synthetic data. The specification defines a mechanism catalog, trajectory residuals, abstention, and statistical evaluation. The longer-term research plan includes feedback control and hierarchical inference.

## Current implementation

- Deterministic E/I model with midpoint and fourth-order Runge–Kutta integration.
- Separate nominal warm-up and experimental simulation.
- Reference, effective-drive, and reduced-inhibition mechanisms.
- An independently generated Python RK4 reference fixture.
- Numerical convergence, model-contract, and regression tests.

Additional catalog mechanisms, statistical identification, and control experiments follow the approved specification and task sequence. Consult the handoff for the latest implementation and approval status.

## Run the tests

Install Node.js with support for the built-in test runner, then run from the repository root:

```sh
node --test
```

The JavaScript model and tests use built-in modules and require no package installation.

To check the independent Python warm-up reference:

```sh
python tools/gerar_fixture.py
```

The script checks the warm-up by default. Its fixture-writing option is documented in the specification and refuses to overwrite an existing fixture.

## Research documents

- [Specification](SPEC.md) — equations, protocol, tolerances, decisions, and H1 experimental design.
- [Development handoff](HANDOFF.md) — implementation history, approvals, and pending tasks.
- [Model](core/model.mjs) — simulation implementation.
- [Tests](tests/) — numerical and contract checks.

The documentation includes historical findings and subsequent corrections. Read the recorded status and addenda when interpreting earlier audit conclusions. Existing filenames and programmatic identifiers are retained for compatibility with recorded references.

## Scientific scope

ENIGMA currently studies simplified mathematical models using synthetic observations. Findings are conditional on the declared model, catalog, numerical methods, and noise assumptions. The project has no clinical validation or deployment.

The long-term neuro-symbolic architecture is a research objective. Current implemented capabilities are listed above and tracked in the handoff.

## Maintainer

Dmitri Stescki Wisniewski — [Tempest-Dm](https://github.com/Tempest-Dm).

The latest research specification and audit documents are available on the [development branch](https://github.com/Tempest-Dm/Engimaa/tree/arena/47423194-engimaa).
