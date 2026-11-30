# 36 | Bidirectional exploration and inverse problems
Source: P08; interaction beyond parameter sliders.

The user should be able to manipulate a mathematical object in the representation that is most intuitive. Parameter view: drag parameters or follow a contour. Function view: manipulate curve features. Loss view: change target objective level. Vector view: edit components. Differential view: explore directions and rates of change. Each action updates the central experiment state through a mathematically defined operation.

The hard problem is inverse mapping. A manipulated density vector may not be realizable by any Gaussian model. Even realizable outputs may correspond to multiple parameters. The system must distinguish exact realizability, approximate solutions, nonuniqueness, incompatible constraints and inconclusive solver outcomes.

Required capabilities: constraint representation, inverse-problem solver, regularization/selection policy where appropriate, validity checks, residual reporting and provenance. Expose how the solver interprets a graphical action; do not silently choose an arbitrary parameter pair and present it as unique. Preserve domain constraints such as positive σ throughout.

Example: drag one predicted density bar upward while others remain fixed. The application can search for parameter changes that approximately achieve the requested vector, report remaining discrepancies and display other components that must change. It should not claim independent control over every vector component if the model has only two degrees of freedom.

Development scope: forward synchronization first, constrained parameter editing second, inverse interactions later. The mathematical inverse must be verified independently of the frontend event logic.

## Inverse interaction: what a graphical edit means mathematically

```mermaid
flowchart TD
  A[User drags a density bar or curve feature] --> B[Translate action into a target and constraints]
  B --> C[Check feasibility and solve inverse problem]
  C --> D{Result status}
  D -->|Exact or acceptable approximation| E[Commit verified parameter state]
  D -->|Nonunique| F[Show candidate solutions or selection rule]
  D -->|Infeasible or inconclusive| G[Explain residuals and limitations]
  E --> H[Update all linked views]
  F --> H
```

For a two-parameter Gaussian evaluated at 21 positions, its prediction vectors typically form a two-dimensional surface locally, provided its Jacobian has rank two. The 21 individual bar heights therefore cannot generally be edited independently while retaining an exact Gaussian model. The graphical gesture should be interpreted as a mathematical request: change a feature, preserve specified quantities, and find a compatible parameter configuration if possible.

A proposed inverse formulation minimizes the discrepancy between the requested vector and the model-generated vector subject to parameter constraints. The objective could use weighted residuals to prioritize selected components; regularization might favor remaining close to the previous parameter state. These are modeling choices, not neutral consequences of the drag. They must be exposed, because different weights and selection rules can lead to different solutions.

| Interaction | Possible interpretation |
|---|---|
| Drag point in parameter space | Direct parameter update with domain validation |
| Drag along contour | Constrained update on selected component |
| Move Gaussian peak | Change mean, or solve a feature constraint if other properties locked |
| Widen Gaussian | Change sigma while preserving selected features |
| Drag a prediction component | Target value plus optional constraints on other components |
| Change loss level | Find component/path at new target, potentially with no feasible solution |
| Drag in a projected manifold | Inverse projection may be ambiguous or impossible |

### Acceptance and sequencing

Begin with direct forward edits and constrained contour navigation. Introduce one inverse interaction at a time with an explicit mathematical contract, a solver, independent reference fixtures and nonunique/infeasible cases. A solver that fails to find a solution has not proven infeasibility unless the method provides such a guarantee. Display actual residuals, constraints satisfied, alternatives if known and whether the result is a numerical approximation. Avoid making visually precise promises for underdetermined or ill-conditioned inverse problems.
