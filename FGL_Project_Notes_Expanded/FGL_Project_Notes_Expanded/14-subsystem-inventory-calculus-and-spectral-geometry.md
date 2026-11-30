# 14 | Subsystem inventory: calculus and spectral geometry
Source: P07; groups 03 and 04.

**03 — Differential mathematics (10):** numerical differentiation; symbolic differentiation; automatic differentiation; gradient computation; Jacobian matrices; Hessian matrices; directional derivatives; tangent and normal spaces; curvature estimation; Taylor approximations.

The system must choose applicable differentiation strategies and disclose prerequisites: differentiability, domains, shapes and numerical scale. The gradient describes a scalar objective in a coordinate system; the Jacobian maps input perturbations to output perturbations; the Hessian captures second derivatives. Tangent, normal and curvature instruments consume verified derivatives, with explicit conventions and checks around degenerate points. Taylor approximations need an expansion point, order and scope of validity.

**04 — Linear algebra and spectral geometry (8):** eigenvalue decomposition; singular value decomposition; matrix transformations; basis transformations; rank and null-space analysis; condition-number analysis; principal component analysis; sensitivity directions.

These support Hessian interpretation, induced metrics, parameter sensitivity, dimensionality reduction and optimization. Mathematical contracts must distinguish symmetric from general matrices, rank estimates from exact rank, and eigenvectors with nonunique directions from unique results. Verify decompositions through reconstruction, orthogonality and residual checks rather than comparing arbitrary eigenvector signs.

Dependencies: both groups rely on the typed mathematical foundation. Geometry and optimization may depend on both. Use independent derivative calculations and known quadratic forms as initial benchmarks. Avoid assuming one fixed precision or tolerance works across all operations.

## Program-level specification candidates

| Program | Proposed result and mathematical acceptance |
|---|---|
| Numerical differentiation | Derivative estimates, steps and convergence diagnostics; known polynomial and smooth-function tests |
| Symbolic differentiation | Expression with domain assumptions; derivative identities checked on admissible points |
| Automatic differentiation | Derivatives of a supported computation graph; cross-check known formulas and unsupported operations |
| Gradient | Vector of scalar-field partial derivatives; test directional derivatives |
| Jacobian | Output-by-input derivative matrix; check shape and first-order response |
| Hessian | Matrix of second derivatives of scalar function; compare mixed terms and quadratic references |
| Directional derivative | Rate along explicitly normalized or unnormalized direction, as declared |
| Tangent/normal | Valid local basis or regular-level-set normal; rank and orthogonality checks |
| Curvature | Declared curve/surface curvature convention, units and regularity checks |
| Taylor approximation | Expansion around point, order and remainder diagnostics where available |
| Eigen decomposition | Eigenpairs or invariant subspaces; verify residuals and reconstruction where applicable |
| SVD | Singular values and factor matrices; reconstruct input, check orthogonality and ordering |
| Matrix transformation | Output and shape metadata; known composition and identity cases |
| Basis transformation | Coordinate conversion, inverse and conditioning; round-trip checks |
| Rank/null space | Exact or numerical rank policy; null-space residual and dimension checks |
| Condition number | Declared norm and singularity handling; controlled spectra benchmarks |
| PCA | Centering, components, explained variance and projection; reconstruction and orthogonality |
| Sensitivity directions | Singular/eigen directions with chosen metric and scaling; perturbation experiments |

### Example analytical benchmark

For the scalar quadratic x squared plus nine y squared, the gradient is (2x, 18y) and the Hessian is the diagonal matrix with entries 2 and 18. Rotating the underlying quadratic introduces off-diagonal terms, so a test suite containing only diagonal matrices would not detect an implementation that omits mixed derivatives. Use symmetric matrices with both positive and negative eigenvalues, repeated eigenvalues and nearly zero eigenvalues. A repeated eigenvalue makes individual eigenvectors nonunique; compare invariant subspaces or residuals instead of expecting a particular basis.

![Level-set geometry of the analytical benchmarks](assets/level_set_families.png)

### Dependency and implementation order

Start with well-defined arrays and scalar fields, analytical derivatives, then finite-difference references and a supported AD backend. Verify Jacobians before building induced metrics. Verify Hessians and decompositions before classifying stationary points. Curvature should follow regularity and derivative contracts, not merely a graph-based curvature heuristic.

Every derivative result should indicate which variables were differentiated, which were held fixed, the output ordering, algorithm, precision and assumptions. If an expression is nondifferentiable at the evaluation point, do not automatically interpret an AD convention or numerical approximation as a classical derivative. One-sided derivatives and subgradients are separate mathematical objects.
