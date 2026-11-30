# 21 | GEO-LS-001: Level-Set Engine contract
Source: P07–P08; concrete proposed first geometry engine.

$$S_c=\{\mathbf x\in D:f(\mathbf x)=c\}$$
Read: S sub c is the set of x vectors in domain D such that f of x equals c.

Initial scope: scalar function over a bounded two-dimensional domain, specified target c, sampling resolution and tolerance. Preconditions include evaluability and valid domain. Start with regular level sets; singular sets receive explicit special handling or unsupported diagnostics.

Outputs: approximated coordinates, component IDs, open/closed information, residuals, convergence diagnostics and resolution limitations. Internal modules: domain sampler, grid evaluator, contour extractor, root finder, adaptive refinement, component detector, trajectory generator and independent error verifier. Proposed implementation uses ContourPy candidate extraction then numerical refinement and independent residual checks.

Acceptance suite: LS-001 circle (one closed component), LS-002 ellipse (axis ratio), LS-003 hyperbola (open branches in chosen domain), LS-004 separated double wells (two components), LS-005 critical saddle crossing (detected or unsupported), LS-006 constant function (whole domain or empty set), LS-007 invalid domain (rejection), LS-008 Gaussian SSR (constant loss), LS-009 grid refinement, LS-010 transformed reference contours, LS-011 narrow unresolved component (limitations where detected).

For the Gaussian benchmark, the earlier proposal suggested absolute SSR residual tolerance 1e-10 for refined points, separate from the existing animation's 1e-11 assertion. Both are example-specific. Measure geometric error and topology separately; low residuals do not prove contour completeness. Finite sampling cannot certify absence of components without stronger assumptions or certified bounds.

## Proposed algorithm, result schema and numerical gates

```mermaid
flowchart TD
  A[Validate scalar field, target and domain] --> B[Sample grid with invalid-domain mask]
  B --> C[Extract candidate contour components]
  C --> D[Refine candidate points]
  D --> E[Independently evaluate residuals]
  E --> F[Check closure, endpoints and topology]
  F --> G[Repeat at refined resolution]
  G --> H[Return components and scoped evidence]
```

The initial contract is bounded two-dimensional regular contours. A grid-based extractor such as ContourPy can identify candidate polylines; numerical refinement can improve their vertices. Refinement must preserve domain constraints and should not silently merge disconnected components. Output should include component ID, ordered vertices, closure status, target level, computed residual per vertex, sampling resolution, bounding domain, invalid masks, refinement status and any detected ambiguities. Constant-level regions and critical crossings require special handling or explicit unsupported status; they are not ordinary regular curves.

![Computed examples of contours with different topology](assets/contour_topology.png)

### Acceptance fixture detail

| Case | Example setup | Evidence expected |
|---|---|---|
| Circle | x²+y²=1 on [-2,2]² | One closed component; radius and residual errors |
| Ellipse | x²+9y²=1 | One closed component; extent ratio approximately 3:1 |
| Hyperbola | x²−y²=1 | Two open branches inside a suitable bounded domain |
| Double well | (x²−1)²+y²=0.25 | Two closed components |
| Critical saddle | x²−y²=0 | Crossing; explicitly detected or outside regular contract |
| Constant field | f=2 with c=2 or c=3 | Entire domain or empty; special case/status |
| Gaussian SSR | Original synthetic benchmark | Sampled contours satisfy independent reference SSR |
| Small component | Circle smaller than coarse grid cells | Demonstrate finite-resolution risk and report completeness limitations |

The circle equation reads x squared plus y squared equals one; the ellipse reads x squared plus nine y squared equals one; the hyperbola reads x squared minus y squared equals one; the double well reads x squared minus one, squared, plus y squared equals a quarter. These are proposed explicit benchmark instances for the earlier LS-001–LS-011 list.

For refined Gaussian vertices, begin with the proposed absolute loss residual threshold 1e-10, then review it against dtype and scale. A separate coordinate-space criterion (for example, distance to an analytic reference curve or a bidirectional sampled Hausdorff estimate) must test geometry. Test segment interiors as well as vertices because straight-line interpolation between exact contour points can leave the level set. Component count and closure checks supplement pointwise residuals. No finite grid can guarantee arbitrary-component completeness without additional bounds or certification; the engine must report the sampled nature of its result.
