# 13 | Subsystem inventory: mathematical foundations and error geometry
Source: P07; groups 01 and 02 from the initial inventory.

**01 — Mathematical foundations (8):** function registration; function composition; domain and codomain validation; scalar, vector and tensor representations; parameter constraints; parameter sampling; coordinate systems; numerical precision management.

These support the compiler, computation and research layers. The foundation must distinguish independent variables, fixed values, free parameters, shapes, domains, types and assumptions. Functions should be registered with explicit evaluation semantics; composition validates compatibility. Parameter constraints (e.g. σ positive) must apply to every engine and client input. Numerical precision is part of the computation contract.

**02 — Error and distance geometry (8):** loss function registry; distance metric registry; residual vector computation; loss landscape generation; level-set extraction; iso-loss trajectory tracking; contour topology analysis; model manifold construction.

The error engine should compare like objects and report the residual vector, objective definition and sampling policy. The loss landscape evaluates a scalar measurement over a parameter domain. Level-set extraction returns components and diagnostics, while trajectory tracking follows a selected component under explicit constraints. Model-manifold construction maps parameter points into prediction space; topology analysis must recognize limitations of finite sampling.

Dependencies: foundations precede losses, sampling and contour extraction. The Gaussian experiment requires the function, parameter, sampling, loss, contour and trajectory capabilities. Analytical and independent verification must accompany each supported capability before it becomes a trusted research instrument.

## Proposed subsystem contracts and first implementations

| ID | Program | Input → output and first check |
|---|---|---|
| FND-01 | Function registry | ID, signature, evaluator → typed callable; duplicate ID and unknown function rejected |
| FND-02 | Composition | Compatible signatures → composed expression; reject incompatible shapes/domains |
| FND-03 | Domain validation | Expression + proposed values → admissibility and reasons; reject nonpositive Gaussian sigma |
| FND-04 | Object representation | Scalar/vector/tensor data + shape and dtype → validated typed object; no silent broadcasting |
| FND-05 | Parameter constraints | Symbol roles, bounds, constraints → validated parameter state; enforce bounds everywhere |
| FND-06 | Sampling | Domain and resolution → ordered sample grid with metadata; endpoint and length tests |
| FND-07 | Coordinates | Coordinate definition and transform → coordinate-aware values; round-trip for supported invertible maps |
| FND-08 | Precision | Requested policy → numeric backend/dtype configuration; disclose unsupported modes |
| ERR-01 | Loss registry | Prediction, reference, objective → scalar result plus objective metadata |
| ERR-02 | Metric registry | Compatible objects → distance/divergence with declared axioms and domain |
| ERR-03 | Residuals | Same-shaped aligned vectors → signed residuals and component contributions |
| ERR-04 | Landscape | Parameter grid + objective → sampled scalar grid and invalid-domain mask |
| ERR-05 | Level sets | Scalar field + target + domain → components, residuals and resolution diagnostics |
| ERR-06 | Iso-loss tracking | Component + initial state + path rule → verified trajectory samples |
| ERR-07 | Contour topology | Candidate curves → open/closed components and detected ambiguities |
| ERR-08 | Model manifold | Parameter samples → prediction samples and local rank metadata where available |

The IDs are proposed additions to help the backlog become traceable. Each program must eventually receive its own full engine contract or a clearly identified sub-contract. The registry should distinguish ordinary functions, operators, objectives and probability-specific quantities; a generic callable is not enough to describe mathematical assumptions.

### Example vertical slice

```mermaid
flowchart LR
  P[Parameter state] --> E[Gaussian evaluator]
  X[Sample grid] --> E
  E --> R[Residual engine]
  Y[Observed vector] --> R
  R --> L[SSR evaluator]
  L --> G[Grid of loss values]
  G --> C[Contour extraction and refinement]
  C --> T[Trajectory]
```

The first supported model can be an explicit Gaussian PDF, with one independent scalar coordinate and two constrained parameters. The core evaluator should not assume that every function is Gaussian or that every parameter is a scalar forever. However, the initial schema can support only the types necessary for the vertical slice and reject unsupported structures transparently.

### Domain and units discipline

Keep display-grid and objective-grid definitions separate; they may have different resolutions. A prediction vector must identify the coordinates used to produce it. If an observed vector has an associated grid, do not align by index after a grid change without an explicit interpolation or resampling policy. Loss evaluation should reject mismatches or invoke a documented conversion, not silently compare incompatible quantities.

Precision management is cross-cutting: solver tolerance, dtype, input scale and numerical error must be passed through contracts. It does not imply that every backend supports arbitrary precision or that converting a rounded input to a high-precision number recovers information lost earlier.
