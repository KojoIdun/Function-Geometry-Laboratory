# 38 | Research instruments and induced geometry
Source: P08; proposed measurement panel and deeper relationship.

Instruments along a trajectory: parameter displacement, loss, gradient magnitude, Hessian eigenvalues, residual direction, curve curvature, parameter sensitivity, distribution moments, tangents, arc length, Jacobian singular values, distance to optimum, probability overlap, alternative losses, metric tensor and optimization directions. Each instrument should state which mathematical space, norm, parameterization and assumptions it uses.

For predictions F(θ) (F of theta), the Jacobian J is the derivative of F with respect to θ. With a smooth full-column-rank Jacobian, the ambient Euclidean metric induces a local positive-definite metric:

$$G=J^\top J$$
Read: G equals J transpose J.

For small parameter displacement δθ, squared prediction displacement is approximately δθ transpose G δθ. This links parameter sensitivity, eigenvalues, ellipses and model manifold geometry. Large eigenvalues indicate stronger local prediction change in corresponding directions, relative to the chosen coordinates. A rank-deficient J gives a semidefinite G and potentially unidentifiable directions.

For SSR with residual vector r = F(θ) − y, the exact Hessian is:

$$H=2J^\top J+2\sum_i r_i\nabla^2 F_i$$
Read: H equals twice J transpose J plus twice the sum of r sub i times the Hessian of prediction component F sub i.

At a perfect fit, the second term vanishes. The earlier conversation stated this connection and noted nonzero residual corrections; the explicit full formula here is an explanatory expansion. Compare exact Hessian with Gauss–Newton approximation across model families. The illustrative metric slider used diag(1,ratio) with eigenvalue ratio 1–25; it was not calculated from the animation.

## Instrument specifications and local geometry

| Instrument | Space and interpretation |
|---|---|
| Parameter displacement / distance to optimum | Coordinate-space distance with explicit metric |
| Loss / alternative losses | Scalar objectives with separate domains and scales |
| Gradient magnitude / optimization direction | Coordinate-dependent local change of objective |
| Residual direction | Normalized nonzero residual vector in prediction space |
| Jacobian singular values / sensitivity | Local response of predictions to parameter perturbations |
| Hessian eigenvalues | Local second-order curvature of scalar objective |
| Tangent / curve curvature / arc length | Geometry of selected path in declared coordinates or metric |
| Distribution moments / probability overlap | Probability-specific quantities under defined integrals |
| Metric tensor | Local geometry induced by model or other chosen metric |

![Illustrative diagonal metric with eigenvalue ratio 9:1 and coordinate rescaling](assets/coordinate_normalization.png)

For small parameter displacement, the Jacobian maps the displacement to a first-order prediction change. The Gram matrix G (G equals J transpose J) measures the squared length of that predicted change. If J has independent columns, G is positive definite; if not, some nonzero parameter directions have zero first-order response. The eigenvalues indicate sensitivity relative to the chosen parameter coordinates. This is not the same as global identifiability or proof that a model cannot change in those directions at higher order.

### A concrete research procedure

1. Compute J at the optimum and at selected points along the equal-loss contour, verifying derivative values independently.
2. Form G and compute its eigenpairs and singular values of J; compare the eigenvalues of G against squared singular values, including rank-deficient cases.
3. Predict squared changes in model output for small perturbations in selected directions. Evaluate actual model changes independently and examine agreement as the step shrinks.
4. Compute the exact Hessian of SSR and compare it with twice G. At a perfect fit the residual-dependent Hessian term vanishes; away from that condition, measure the discrepancy rather than assume equality.
5. Compare the eigen-directions with local loss contours near the minimum and observe where the quadratic approximation becomes inadequate.

The original synthetic Gaussian is a perfect-fit example, making it useful for the initial Hessian/Gauss–Newton benchmark. A later experiment should use genuinely noisy or misspecified observed data so the correction term can be nonzero. Coordinate scaling changes matrix entries and eigenvalues, so compare results only under explicit units or transformed metric conventions. This provides a direct bridge from the original ring intuition to parameter sensitivity, identifiability, differential geometry and optimization.
