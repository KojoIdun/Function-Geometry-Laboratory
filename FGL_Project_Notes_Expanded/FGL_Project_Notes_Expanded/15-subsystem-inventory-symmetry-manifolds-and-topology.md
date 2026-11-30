# 15 | Subsystem inventory: symmetry, manifolds and topology
Source: P07; groups 05 and 06.

**05 — Symmetry and invariance (9):** candidate symmetry discovery; transformation composition; transformation verification; invariant quantity detection; conservation laws; continuous transformation flows; coordinate normalization; local symmetry analysis; equivalence classes.

Candidate transformations should declare their domains, invertibility and preservation conditions. Numerical discovery produces candidates and evidence rather than universal proofs. Distinguish local from global symmetry, and structural invariants from accidental correlations. Continuous flows require integration and drift checks; coordinate normalization must retain the forward/inverse mapping and its limitations.

**06 — Manifold geometry and topology (9):** induced metric tensors; local coordinate charts; tangent spaces; geodesic computation; intrinsic versus extrinsic distances; manifold curvature; critical-point classification; connected-component analysis; topological transitions.

Use explicit rank and regularity assumptions for model manifolds. A full-rank mapping can induce a positive-definite metric locally; rank deficiency may make it degenerate. Distinguish distance along a manifold from ambient Euclidean distance. A sampled surface cannot automatically certify complete topology. Geodesic algorithms should state local/global assumptions and convergence conditions.

Dependencies: calculus, linear algebra, scalar/vector representations, numerical solvers and contour extraction. Initial scope should focus on regular, low-dimensional examples. Higher-dimensional geometry and automated symmetry detection remain later research work.

## Proposed contracts for the advanced geometry engines

| Subsystem | Required input, output and scope |
|---|---|
| Candidate symmetry discovery | Function family and candidate transformations; return hypotheses, never unqualified proof |
| Transformation composition | Compatible maps; composed map with domain and inverse conditions |
| Transformation verification | Map and invariant; symbolic proof or bounded numerical evidence |
| Invariant detection | Trajectory and instruments; estimated variation and counterexamples |
| Conservation laws | Dynamical system and candidate quantity; derivative identity or drift evidence |
| Continuous flows | Vector field, initial state, time interval; trajectory with solver diagnostics |
| Coordinate normalization | Local map and assumptions; transformed coordinates and validation |
| Local symmetry analysis | Neighborhood, transformation and scale; explicitly local evidence |
| Equivalence classes | Declared relation; distinguish sampled equal-value groups from exhaustive classes |
| Metric tensor | Smooth model Jacobian or metric expression; symmetric positive-definite check where required |
| Coordinate charts | Domain and map; local inverse/rank evidence |
| Tangent spaces | Regular map and point; basis, rank and residual checks |
| Geodesics | Metric, endpoints or initial conditions; numerical path and solver limitations |
| Intrinsic/extrinsic distance | Metric/path definition versus ambient distance; distinguish the two |
| Curvature | Differentiable metric or immersion; specify curvature convention and valid dimensions |
| Critical points | Derivative and domain conditions; classification or inconclusive |
| Connected components | Sampled representation or certified method; report resolution/completeness scope |
| Topological transitions | Parameter/level sweep; component changes with evidence and unresolved cases |

### Dependency graph

```mermaid
flowchart LR
  D[Verified derivatives] --> J[Rank and tangent spaces]
  J --> G[Induced metric]
  G --> C[Curvature and geodesics]
  D --> P[Critical point analysis]
  P --> T[Level-set topology]
  X[Transformation registry] --> V[Invariance verification]
  D --> V
  V --> F[Conservative flows]
```

The first supported manifold is the image of a two-parameter model under evaluation on a fixed grid. Its local immersion property depends on the rank of its Jacobian; the image need not be globally embedded or one-to-one. An intrinsic distance is measured along the manifold according to a specified metric, whereas ambient Euclidean distance compares points directly. Geodesics require a properly defined metric and a solver with boundary/initial-condition semantics. Straight lines in an arbitrary 2D projection are not necessarily geodesics.

### Release boundaries

Initial releases should support prescribed transformations with independently checkable invariants, not arbitrary automatic discovery. A later topology module can begin with sampled connected components in two dimensions, explicitly separate from certified completeness. Before accepting advanced engines, benchmark against objects whose geometry is known (plane, circle, sphere patches and simple graph surfaces) and document coordinate singularities. These are proposed research milestones, not present implementations.
