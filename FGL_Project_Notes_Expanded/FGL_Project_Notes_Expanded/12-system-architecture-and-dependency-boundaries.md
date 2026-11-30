# 12 | System architecture and dependency boundaries
Source: P07–P08; revised five-system decomposition.

**FGL Core:** mathematical compiler and computation; numerical and symbolic mathematics, calculus, linear algebra, probability, geometry, topology, symmetry and optimization.

**MVF (Mathematical Verification Framework):** independently testable package for analytical references, mathematical knowledge, generated tests, numerical accuracy, mutation tests and evidence. It uses public adapters to test FGL but its independent oracles should not import the production algorithms they are checking.

**LRE (Linked Representation Engine):** synchronized views, shared experiment state, transformations, animations, inverse interaction and rendering verification.

**MRE (Mathematical Research Engine):** conjectures, invariant/symmetry exploration, comparative experiments, counterexample searches and proof assistance.

**MUI (Mathematical User Interface):** Desmos-style editor, dependency graph, research workspace, object inspector, instruments and experiment notebooks.

Earlier architectural layers also identified research workspace, visualization, experiment controller, verification, mathematical computation, data management, experiment storage, configuration, numerical precision, error handling and established scientific libraries. These should be treated as cross-cutting components or subsystem responsibilities within the five systems, not discarded.

Mathematical engines must not depend directly on graphical interfaces. The computation layer returns structured objects, provenance and diagnostics; the representation layer renders those results. The experiment controller coordinates dependency invalidation, execution and state commits. The verification layer independently inspects mathematical and representation contracts. The user interface sends validated mathematical requests and displays results and limitations.

**Proposed architecture, not an audited implementation.** Keep boundaries testable and contracts versioned before committing to advanced engines.

## Proposed dependency model and data flow

```mermaid
flowchart TD
  U[MUI: editor and research workspace] --> O[Experiment controller]
  O --> C[FGL Core: compile and compute]
  C --> S[Versioned mathematical result snapshot]
  S --> L[LRE: linked representations]
  L --> U
  S --> R[MRE: measures, comparisons, conjectures]
  R --> O
  C --> A[Public verification adapter]
  A --> V[MVF independent checks]
  B[Reference oracles and mathematical knowledge] --> V
  V --> E[Evidence and diagnostics]
  E --> U
```

### Boundary contracts

| Producer | Consumer | Required payload |
|---|---|---|
| MUI | Compiler | Validated expression request, notation version, explicit symbol roles |
| Compiler | Core engine | Typed expression IR, domain, shapes, dependency graph |
| Core | Experiment controller | Mathematical objects, algorithm status, numerical diagnostics |
| Controller | LRE | Immutable snapshot ID, object IDs, parameter and sample arrays, plot semantics |
| Controller | MRE | Experiment configuration, measurements, provenance, comparison controls |
| MVF | Controller/MUI | Named check results, errors, thresholds, assumptions and evidence |

The arrows are conceptual dependency and message directions, not a mandate to implement each subsystem as a separate network service. A modular monolith is a sensible initial choice: Python packages in one backend process, a local web frontend, and isolated workers only for costly or untrusted computations. Keep scientific modules callable directly from notebooks and tests without a running browser. Separate process boundaries may become useful for concurrency, resource control and heavy jobs, but premature distributed architecture would introduce operational complexity.

### Mathematical result envelope

Each computation should carry an operation ID, contract version, input references, result payload, assumptions, algorithm identity, precision, completion status and diagnostic records. It should also identify whether verification is pending, passed, failed or unavailable. An approximate result can pass an appropriate numerical contract; neither approximation nor verification status should be reduced to a decorative checkmark.

### State, persistence and dependency invalidation

A change to a model definition invalidates derived predictions, residuals, landscapes, contours and instruments that depend on it. The controller should compute a new revision, prevent stale asynchronous results from overwriting it, then commit a coherent state. Data and experiment configurations should be immutable or content-addressed where practical, so that replay does not rely on mutable global variables. Store the calculation configuration separately from presentation choices such as line colors and layout.

### Architectural acceptance

An isolated unit test can call a core engine without React, Plotly or database access. An MVF oracle can run without importing the production evaluator. A renderer can consume a saved snapshot without recomputing the mathematical model. An MRE experiment can be replayed from a manifest. These are proposed architectural tests that establish meaningful separation rather than simply using different folder names.
