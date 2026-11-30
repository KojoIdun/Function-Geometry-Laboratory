# 40 | Roadmap, first ten passes and immediate build gate
Source: P07–P08; latest planning estimate.

| Phase | Focused passes |
|---|---:|
| Architecture/specifications | 4–6 |
| Verification foundations | 8–12 |
| Mathematical compiler/input interface | 6–10 |
| Core computing engines | 10–16 |
| Linked representation | 5–8 |
| Advanced geometry/topology | 8–15 |
| Symmetry/research investigation | 8–15 |
| Neural network geometry | 6–10 |
| Integration/hardening | 5–8 |
| Total | 60–100 |

The previous 25–38 estimate covered architecture (2–3), core (3–4), error geometry (3–4), differential mathematics (3–4), linear algebra (2–3), symmetry (3–5), manifolds (3–5), optimization/networks (3–5), and research/interface (3–5). The latest estimate reflects the expanded scope, not a promise of completion.

First ten proposed passes, in order: master architecture and decisions; universal contract schema; mathematical object/expression representation; MVF contract/orchestrator; analytical benchmark/theorem registry; independent reference implementations; DesQuill vs MathLive prototype; parser/dependency graph; verified Gaussian/residual/level-set engines; synchronized three-view workspace.

The initial release gate is a verified reproduction of the original experiment through the real compiler, core, MVF and linked views. Prefer a narrow end-to-end vertical slice over implementing all planned engines first. Record actual acceptance evidence and remaining gaps; a checked planning item is not a test result.

## First ten passes: proposed deliverables and gates

| Pass | Deliverable | Acceptance evidence |
|---|---|---|
| 01 | Master architecture and decisions | Five system boundaries, dependency diagram, initial scope and open decisions recorded |
| 02 | Universal engine contract schema | Valid/invalid examples and review of mathematical/result semantics |
| 03 | Typed object and expression representation | Scalars, parameters, vectors, dependency IDs and shape/domain tests |
| 04 | MVF runner contract and implementation | Correct and incorrect toy adapters classified; evidence serialized |
| 05 | Mathematical registry and benchmark corpus | Reviewed Gaussian, SSR, quadratic and level-set fixtures |
| 06 | Independent reference calculations | Reference Gaussian/SSR agrees with analytical anchors; oracle isolation tested |
| 07 | DesQuill vs MathLive prototype | Recorded editing tests, integration constraints and editor choice |
| 08 | Parser and dependency graph | Supported grammar, security tests, cycle rejection and stale-revision handling |
| 09 | Gaussian, residual and regular-contour engines | Analytical, independent, property, failure and numerical tests |
| 10 | Synchronized three-view research workspace | Reproduces A/B swap with actual frame verification and coherent UI |

These are initial work-package boundaries, not necessarily exactly ten messages. The first four passes may overlap when contracts evolve; an editor prototype can run independently of some numerical development. A pass that reveals a mathematical flaw may need another iteration before the next gate.

### Vertical-slice release scope

The first usable release accepts a small allowlisted scalar mathematical grammar, supports one-dimensional sampled functions and two-dimensional parameter exploration, evaluates a Gaussian model and unweighted SSR, extracts a bounded regular contour, and displays linked parameters, curves and prediction vectors. It includes independent reference evidence, diagnostics, reproducible experiment saving, and controlled invalid-input behavior. General symbolic integration, arbitrary inverse editing, certified global contour completeness, advanced manifold curvature, unrestricted neural network investigation and automated symmetry discovery are deferred.

### Estimation correction and planning discipline

The phase ranges in the table above sum to 60–100. They are rough estimates for focused work packages across the proposed scope, not an engineering schedule backed by measured implementation velocity. The earlier 25–38 range and six-milestone concept reflect smaller decompositions. Track actual effort, dependencies, blockers and acceptance evidence; revise estimates after each vertical slice. The primary progress measure is verified capabilities, not the number of chat runs.

When starting implementation, first inspect the existing prototype and animation assets, choose the actual repository and environment, and establish the source-of-truth contract versions. Do not overwrite prior work or claim that planning documents represent executed tests.
