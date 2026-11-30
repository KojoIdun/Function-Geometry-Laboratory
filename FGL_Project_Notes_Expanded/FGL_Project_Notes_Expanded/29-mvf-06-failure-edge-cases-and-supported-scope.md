# 29 | MVF-06: failure, edge cases and supported scope
Source: P07–P08; controlled failure behavior.

Test invalid and difficult cases deliberately. Division by zero → domain violation; negative Gaussian σ → reject; derivative at discontinuity → no ordinary derivative; singular inverse → singularity; nearly singular matrix → conditioning warning; nonexistent contour → empty result only when supported, otherwise inconclusive; multiple contour components → preserve them; cyclic expression dependencies → reject cycle; partial undefined domain → mask invalid region and disclose; overflow/nonfinite output → numerical failure; oversized expressions → resource-limit rejection; iteration budget exceeded → nonconvergence.

Additional cases from the discussion: degeneracies, discontinuities, nearly zero eigenvalues, nonconvexity and singular contours. The laboratory should never return a visually plausible answer while silently suppressing failures.

Recommended actionable test fixture fields: requested operation, supported domain, failure trigger, expected status/error code, whether partial output is permitted, expected diagnostic and reproducibility data. This is a refinement of the proposed failure contract. Verify the API and the UI agree on the error state; stale successful results must not be presented as current.

Distinguish unsupported from failed, and inconclusive from mathematically false. An approximate answer may still be appropriately verified under its contract. Report uncertainty at the operation and experiment level.

Deliverable: failure-case registry, resource-limit tests and diagnostic assertions. Acceptance: controlled behavior without fabricated mathematical outputs or unbounded computation.

## Failure taxonomy and adversarial test matrix

| Category | Representative trigger | Required behavior |
|---|---|---|
| Invalid input | Negative sigma, incompatible vector shapes | Reject with source-aware diagnostic |
| Domain error | Log of nonpositive real value, division by zero | Reject or mask invalid sample explicitly |
| Mathematical degeneracy | Singular matrix, critical contour crossing | Specialized valid result or unsupported/inconclusive |
| Numerical instability | Ill-conditioned solve, overflow | Warn or fail according to contract; preserve diagnostics |
| Nonconvergence | Solver iteration/time budget exhausted | Report nonconvergence, never fabricated success |
| Resolution limitation | Small contour missed by coarse sampling | Disclose sampled completeness limitations |
| Unsupported operation | Unknown AST node, unsupported tensor shape | Controlled unsupported result |
| State conflict | Old computation returns after a newer edit | Discard or retain as separate revision |
| Resource exhaustion | Excessive AST depth or input array | Bound work and return controlled failure |
| Security violation | Imported expression attempts code execution | Reject before execution; no side effects |

### Test structure and error propagation

A failure fixture should specify input, operation, trigger, allowed execution outcome, expected diagnostic code, any allowed partial payload, and evidence required to reproduce the failure. Where an operation returns a partially valid grid, invalid locations should be represented by an explicit mask and the plot should not connect through undefined regions. A failed solver may provide its final iterate as diagnostic evidence, but the UI must not present it as a converged solution.

```mermaid
flowchart TD
  A[Request] --> B{Input and scope valid?}
  B -->|No| C[Controlled invalid or unsupported result]
  B -->|Yes| D[Run bounded computation]
  D --> E{Completion and diagnostics acceptable?}
  E -->|No| F[Failure, partial or inconclusive result]
  E -->|Yes| G[Result plus verification evidence]
  C --> H[Display status and actionable reason]
  F --> H
  G --> H
```

A cancelled operation is different from a mathematical failure. An unsupported operation is different from an invalid input. An inconclusive check is different from a demonstrated false proposition. These distinctions should persist across core, API, frontend and research export. Test deliberate errors through the complete pipeline, including the behavior of existing successful plots when a new request fails. The UI may retain an old result if it labels its revision and stale status clearly.
