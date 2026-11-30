# 09 | Gradients, tangent motion and conserved loss
Source: P05; derivation of the law of motion.

For a differentiable scalar loss L of μ and σ, the Euclidean gradient is the vector of its partial derivatives. At a regular point (nonzero gradient), the gradient is normal to the level set. Rotating the gradient by 90 degrees supplies a tangent direction.

$$\frac{d\mu}{dt}=-\frac{\partial L}{\partial\sigma},\qquad \frac{d\sigma}{dt}=\frac{\partial L}{\partial\mu}$$
Read: derivative of mu with respect to time equals minus the partial derivative of L with respect to sigma; derivative of sigma equals the partial derivative of L with respect to mu.

By the chain rule:

$$\frac{dL}{dt}=L_\mu(-L_\sigma)+L_\sigma L_\mu=0$$
Read: total derivative of loss equals the two cancelling products of partial derivatives, giving zero.

This is a continuous constant-loss flow, mathematically analogous (up to sign convention) to a two-dimensional Hamiltonian system with a conserved Hamiltonian. It is distinct from gradient descent, which aims to decrease loss rather than preserve it. At a critical point the gradient-derived field vanishes and a regular tangent direction may not be defined uniquely.

**Implementation implications:** compute gradient, construct tangent field, integrate a trajectory, monitor loss drift, optionally refine/project back to the target level, record integration and tolerance settings. A discrete integrator need not preserve the invariant exactly even when the differential equation does.

**Verification:** check tangent–gradient orthogonality and trajectory residual, compare against analytical circular and elliptical examples, test critical points and domain boundaries, and use refinement studies rather than relying solely on screenshots.

## Geometry of the gradient and tangent

![Gradient and tangent vectors around an illustrative elliptical contour](assets/gradient_tangent.png)

The gradient is defined relative to the chosen Euclidean coordinates and points in the direction of greatest first-order increase per unit displacement in those coordinates. Its magnitude depends on the coordinate scaling. On a regular level set, any differentiable curve constrained to that set must have a tangent perpendicular to the gradient. The rotated-gradient vector field gives one way to construct such a curve. Negating it reverses motion. Multiplying it by a suitable scalar speed factor still preserves loss because the dot product with the gradient is zero.

### Continuous law versus discrete algorithm

The chain-rule argument proves conservation for an exact differentiable solution while it remains in the valid domain. A finite Euler step generally leaves a curved level set. Even though the instantaneous derivative of loss is zero, the second-order terms can produce drift. A numerical integrator with small tolerances may reduce drift but not eliminate it. The software must measure conservation at the actual discrete states.

A proposed trajectory implementation offers: (a) sample a verified contour polyline; (b) integrate the tangent field using an adaptive ODE solver; (c) optionally project each accepted step back to the target level using a local correction. Projection may fail or jump components near a singularity, so its convergence, distance moved and component identity must be checked. The first Gaussian workspace can use the existing solved path rather than requiring a general ODE engine immediately.

### Verification cases

| Benchmark | Expected property |
|---|---|
| Circular quadratic | Tangent perpendicular to radius, exact continuous circular motion |
| Elliptical quadratic | Tangent perpendicular to gradient; speed varies with position |
| Linear function | Straight constant-loss paths |
| Constant function | Gradient zero; rotated field cannot choose a unique tangent |
| Saddle critical point | Regular-level-set assumptions fail |
| Bounded parameter domain | Stop or report when trajectory meets the allowed boundary |

For each accepted trajectory, log time or path coordinate, parameter values, actual loss, deviation from target, step size, solver status and any projection correction. Independently evaluate gradient-tangent orthogonality at selected points, using a scale-aware policy. If the gradient is too small, report an ill-conditioned tangent instead of normalizing a near-zero vector.

The connection to Hamiltonian dynamics is a mathematical analogy with a precise two-dimensional structure, not a claim that an arbitrary loss represents physical energy. For higher-dimensional systems, a chosen skew-symmetric structure can define an analogous flow, but there is no single canonical 90-degree rotation in every dimension. That extension needs its own contract.
