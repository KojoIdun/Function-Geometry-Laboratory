# 35 | Linked Representation Engine: one state, many views
Source: P08; generalization of the three-view Gaussian animation.

The three original views are parameter space (μ,σ contour), function space (continuous Gaussian predictions) and prediction-vector space (discrete density components). They are linked through a shared mathematical experiment state, not independent plots. The user wants to observe an entire system as one component changes.

Universal representation library proposed: function plots; vector components; parameter contours; loss surfaces; vector fields; phase portraits; matrix views; eigenvector geometry; manifold projections; transformation paths; residual distributions; dependency graphs. Render any compatible subset simultaneously. Additional views may require their own mathematical prerequisites and dimension-reduction disclosures.

The LRE should consume structured numerical results and produce synchronized render payloads. It must not compute an illustrative ellipse and claim it is an actual contour. Keep stable object IDs and colors (e.g. observed gray, A blue, B orange). Shared state includes mathematical objects, parameters, constraints, transforms, sampling, selected loss, trajectories, provenance and diagnostic evidence.

Proposed interaction operations: select a contour component, drag a parameter, add a model candidate, choose a path/direction, play/pause/scrub, switch representations, add instruments and compare snapshots. Use a dependency graph to recalculate only affected outputs, with coherent state commits.

Acceptance benchmark: reproduce the original A/B swap with all three panels, exact sample alignment, constant loss and fixed observed data. Schematic mockups are not implementation evidence.

## Linked Representation Engine: data contract and view catalog

![Original computed parameter, function and vector views](assets/equal_ssr_preview.png)

```mermaid
flowchart TD
  I[Interaction or playback command] --> C[Experiment controller]
  C --> S[Immutable mathematical snapshot]
  S --> P[Parameter contour view]
  S --> F[Continuous function view]
  S --> V[Sampled vector view]
  S --> R[Residual and loss instruments]
  S --> D[Derivative and sensitivity views]
  P --> I
  F --> I
  V --> I
```

| View | Mathematical data required | Main investigative use |
|---|---|---|
| Function plot | Independent-variable grid and evaluated values | Shape, intersections and local changes |
| Vector components | Ordered sample coordinates and values | Component-level predictions and errors |
| Parameter contour | Objective field, levels and component geometry | Equal-value families and feasible regions |
| Loss surface | Parameter grid and scalar objective | Landscape elevation and curvature |
| Vector field | Sampled vector-valued function | Local direction and magnitude |
| Phase portrait | Dynamical system trajectories/field | Evolution and equilibrium behavior |
| Matrix | Values, row/column semantics | Derivative, metric or transformation structure |
| Eigenvector geometry | Eigenpairs or invariant subspaces | Principal directions and sensitivity |
| Manifold projection | High-dimensional points, projection map | Explore model-space shape with disclosed distortion |
| Transformation path | Ordered mathematical states | Observe change and invariance |
| Residual view | Aligned residuals and contribution values | Explain aggregate loss |
| Dependency graph | Typed object references | Understand propagation of edits |

### Synchronization contract

A representation declares supported object types, required fields, axis/units semantics, rendering transforms, available interactions and any approximation. For instance, a contour panel cannot consume a raw vector without the relevant parameter coordinates and level-set semantics. All related panels share the same committed revision ID; an interaction generates a command that is validated by the controller and mathematical engine before changing state. The view must not independently invent a new model prediction.

### First workspace behavior

Allow selection of the highlighted contour, initial positions A/B, direction, path progress, playback rate and selected instruments. Keep observations fixed, preserve A/B identity during overlap, and display actual versus target loss. Add a residual plot or instrument as an optional fourth view, not as a replacement for the original three. Save and replay the trajectory from a manifest with its model, loss, grids and coordinates. The animation files in Note 06 are the historical reference behavior; the production workspace must pass the more rigorous frame-level MVF checks in Note 30.
