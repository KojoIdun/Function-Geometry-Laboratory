# 28 | MVF-05: numerical accuracy, stability and conditioning
Source: P08; numerical contracts.

A mathematically correct algorithm can still fail in floating-point arithmetic. Distinguish exact mathematical object, numerical approximation and machine representation. Modules: precision manager, tolerance manager, conditioning analyzer, convergence analyzer, error estimator, perturbation engine, residual verifier and stability benchmark runner.

A common scalar comparator is:

$$|a-b|\le\epsilon_{\rm abs}+\epsilon_{\rm rel}|b|$$
Read: absolute difference of a and b is at most absolute epsilon plus relative epsilon times absolute b.

This is not a universal acceptance policy. Derivatives, geodesics, eigenpairs, integrals and geometry have different scales and appropriate norms. Near zero may require meaningful absolute tolerances; near singularity, a small residual may coexist with large forward error. Conditioning estimates should inform diagnostics and supported precision.

Convergence experiment: evaluate at resolutions 16, 32, 64, 128, 256; illustrative errors .04, .01, .0025, .000625, .00015625. Doubling resolution reduces these errors by four, consistent with second-order behavior. This was an illustrative chart, not a measured benchmark. Real convergence testing must use reference solutions or justified estimators and the expected asymptotic regime.

Deliverables: operation-specific comparison policies, precision configuration, refinement studies and adversarial conditioning fixtures. Acceptance: known methods demonstrate their expected behavior under stated assumptions; instability and nonconvergence are reported rather than hidden. Record estimated error, actual residual, conditioning and uncertainty separately.

## Operation-specific numerical policies

![Illustrative error reduction under grid refinement](assets/convergence.png)

The graph is an illustrative second-order convergence sequence, not a measured benchmark of FGL. Real algorithms should show their actual errors, refinement settings and asymptotic regime. An observed order estimate is meaningful only when the reference/error estimate is reliable and the algorithm is operating in a suitable regime.

| Operation | Proposed error measures |
|---|---|
| Scalar evaluation | Absolute and relative discrepancy, domain/nonfinite checks |
| Vector derivative | Component errors, scaled norm, directional consistency |
| Matrix decomposition | Reconstruction residual, orthogonality, eigenpair residual |
| Root solving | Equation residual, bracket/step error and convergence status |
| Level set | Objective residual, geometric approximation, component stability |
| Integration | Reference/estimated absolute error, domain and truncation policy |
| Trajectory | Local/global solution error where available, invariant drift |
| Optimization | Feasibility, stationarity, objective and algorithm termination condition |

A tolerance policy needs a reference scale, units, absolute and relative thresholds, dtype, conditioning assumptions and permitted outcomes. Near zero, a relative-only comparison is inappropriate; near extreme magnitudes, absolute-only thresholds are misleading. An absolute loss residual of 1e-10 for the synthetic contour does not translate directly into a coordinate tolerance. If the gradient is small, a small loss change may correspond to a comparatively large displacement.

### Numerical stability experiments

Run a sequence of decreasing derivative step sizes, increasing grid resolutions or tighter solver tolerances. Store measured error, evaluation count, runtime and failure status at each setting. Test whether refinement improves agreement before the rounding floor. Perturb inputs with controlled scale and compare output changes. For a matrix solve, use known spectra to create controlled conditioning and report both residual and forward error when an exact solution is available.

### Precision and reproducibility

Specify float32, float64 or high-precision arithmetic rather than relying on backend defaults. Converting an already rounded value to high precision does not recover original information. Independent high-precision calculations should start from the same intended input, using exact literals where appropriate. Record overflow, underflow, cancellation, invalid values and backend limitations. Never increase tolerances silently to make a test pass; any change belongs in a reviewed numerical policy with supporting evidence.
