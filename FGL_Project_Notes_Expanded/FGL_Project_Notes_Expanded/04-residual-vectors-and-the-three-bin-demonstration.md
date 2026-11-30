# 04 | Residual vectors and the three-bin demonstration
Source: P01; numerical and geometric explanation.

The conversation used three height bins to demonstrate equal SSR with different prediction vectors:

| Height (cm) | Observed | Prediction A | Prediction B |
|---|---:|---:|---:|
| 160 | .20 | .30 | .20 |
| 170 | .60 | .50 | .50 |
| 180 | .20 | .20 | .30 |

Residuals (prediction minus observed) are A = (.1, −.1, 0) and B = (0, −.1, .1). Both have SSR .02. These are illustrative discrete vectors, not demonstrated samples of two exact Gaussian PDFs.

$$SSR(\mu,\sigma)=\sum_{i=1}^{n}(y_i-\hat y_i(\mu,\sigma))^2=\|\mathbf y-\hat{\mathbf y}(\mu,\sigma)\|_2^2$$
Read: SSR of mu and sigma equals the sum from i equals one to n of y sub i minus y hat sub i, squared; equivalently, the squared Euclidean norm of their difference.

At constant SSR c, the predictions lie on a hypersphere of radius square root of c centered at the observed vector, in the ambient prediction space. Only predictions realizable by the model are relevant; the Gaussian mapping restricts the accessible subset of the hypersphere.

SSR discards the direction and component allocation of the residuals, but retains their total squared magnitude. This is a many-to-one mapping. It is not a metric itself: squared Euclidean distance does not generally satisfy the triangle inequality. Its square root is Euclidean distance.

**Application requirement:** expose all component residuals, their squares and the aggregate, so a user can see precisely how equal error arises.

## The compression mechanism in detail

The table in the original answer represents normalized discrete probabilities. It does not establish that A and B are exact Gaussian density samples. This deliberate simplification isolates a general property of squared error before considering constraints imposed by a model family.

| Bin | A residual | A squared | B residual | B squared |
|---|---:|---:|---:|---:|
| 160 | +0.10 | 0.01 | 0 | 0 |
| 170 | −0.10 | 0.01 | −0.10 | 0.01 |
| 180 | 0 | 0 | +0.10 | 0.01 |
| Sum | 0 | **0.02** | 0 | **0.02** |

![Equal-length residual vectors and discrete predictions](assets/residual_geometry.png)

The zero signed sum is not sufficient to conclude that the prediction is correct. Indeed, both errors cancel algebraically while squared error remains positive. Squaring prevents positive and negative components from cancelling and weights larger discrepancies more strongly.

### Geometry of all equal-error predictions

For positive c, the unrestricted set of residual vectors with squared length c is a sphere in n-dimensional Euclidean space (a circle if n is two). The set of predicted vectors is the same sphere translated so that its center is the observation. If predictions are normalized probability vectors, they must also lie in the probability simplex, so the accessible subset is smaller. A Gaussian model imposes still more restrictions: only points on its parameterized prediction manifold are available.

A contour in parameter space is the preimage of that sphere under the prediction map. Thus a curved manifold can intersect an ambient sphere along a curve, isolated points, several components or no points. This is the geometric reason a contour need not be a literal circle even though SSR uses ordinary squared Euclidean distance.

### Measurement contracts and comparisons

For a fixed number n of samples, MSE is SSR divided by n and defines the same level-set family after rescaling the level. Changing n without adjusting the measurement can change the scale and comparisons. Weighted least squares instead uses weights on components and generally changes the geometry. If the weights are strictly positive, their square roots rescale the residual axes, so equal-error surfaces are ellipsoids in the original residual coordinates. Zero weights can leave some residual directions unconstrained.

The first residual engine should validate identical vector shapes, finite values, units and ordered sample coordinates. It should return component differences, component squares, SSR and the sample count. An independently written reference calculation should reproduce the three-bin table and a deliberately asymmetric example so a sign or indexing mistake cannot hide behind symmetry. Add zero-residual, one-component, unequal-length and nonfinite-input cases. Define the sign convention once: this note uses prediction minus observed; the SSR itself is unchanged if the opposite convention is used.
