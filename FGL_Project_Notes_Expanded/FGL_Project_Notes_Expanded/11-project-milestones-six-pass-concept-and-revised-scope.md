# 11 | Project milestones: six-pass concept and revised scope
Source: P06–P08; development estimates and their evolution.

The original six high-level milestones were:

1. Function Geometry Engine: parameters, interchangeable functions and losses, contours, synchronized vectors.
2. Differential Geometry Engine: gradients, Jacobians, Hessians, tangents, curvature, eigenvectors and sensitivities.
3. Symmetry & Invariance Engine: constant-loss trajectories, symmetry verification, coordinate transformations and conserved quantities.
4. Higher-Dimensional Geometry Engine: manifolds, projections, dimensionality reduction and geodesics.
5. Neural Network Geometry Engine: weights, activations, optimization trajectories and loss landscapes.
6. Mathematical Research Workbench: custom definitions, experiments, hypotheses, symbolic work and reproducible exports.

The user challenged the feasibility of building deeply technical engines correctly within six runs. The revised architecture expanded to eight subsystem groups and an estimated 25–38 focused passes (initially summarized as 25–40). After the input-interface, verification and research-engine expansion, the estimate became 60–100 focused passes.

A pass means a bounded work package with a contract, implementation, tests and evidence; not necessarily one chat turn. Complex work can need multiple sessions and independent review. General symmetry discovery, arbitrary-dimensional manifolds and automated proof are open-ended research capabilities, not guaranteed features.

The immediate objective is a useful, narrow vertical slice: reproduce the Gaussian experiment through the proper application and verification architecture. Start with supported two-dimensional regular level sets rather than every mathematical object at once. Do not create empty abstractions prematurely.

## Milestones are capability gates, not arbitrary chat lengths

The project expanded because each of the six original milestones implied a network of dependent subsystems. The six-phase concept remains a useful intellectual map, but the later five-system architecture describes how software responsibilities are distributed. Neither should be confused with a fixed schedule.

| Original milestone | Required foundations | Demonstration before expansion |
|---|---|---|
| Function geometry | Typed functions, parameters, loss, sampling, contours | Verified Gaussian equal-SSR trajectory |
| Differential geometry | Derivative contracts, linear algebra, rank checks | Exact quadratic derivatives and local metric ellipses |
| Symmetry and invariance | Transformations, level sets, ODEs, test laws | Rotation/reflection and constant-loss flow benchmarks |
| Higher dimensions | General Jacobians, projections, local charts | Known embedded manifold with rank and distance checks |
| Neural networks | Tensor evaluation, AD, optimizer state, datasets | Tiny network with independently checkable loss |
| Research workbench | Experiments, evidence, comparison, notebooks | Reproduce a conjecture and a counterexample from saved inputs |

```mermaid
flowchart TD
  F[Verified function and loss evaluation] --> C[Regular level sets and linked views]
  F --> D[Verified derivatives and linear algebra]
  C --> I[Invariant trajectories]
  D --> I
  D --> M[Metric and manifold methods]
  I --> R[Research workflow]
  M --> R
  D --> N[Neural network investigation]
  N --> R
```

### Incremental implementation strategy (proposed)

A pass should end with an inspectable deliverable: a contract, source change, tests, commands that were actually run, results, and remaining limitations. A planning pass can end with reviewed design documents rather than code. An exploratory pass may intentionally end with a counterexample that changes the planned algorithm. Work estimates should be revised after evidence, not protected as commitments.

The first milestone should not wait until every MVF subsystem is complete. Implement a small verified pipeline, then extend the verification framework and application together. For example, start with an independent Gaussian and SSR reference, build the corresponding production engine, then use both in the contour experiment. This prevents a large testing architecture from becoming detached from the actual mathematical problems it is intended to verify.

Pass boundaries should also identify prerequisites: do not implement geodesics before defining the metric and its valid domain; do not claim symmetry detection before transformation verification exists; do not implement unrestricted equation input before the grammar and execution security model are established. The roadmap in Note 40 provides the current more detailed backlog.
