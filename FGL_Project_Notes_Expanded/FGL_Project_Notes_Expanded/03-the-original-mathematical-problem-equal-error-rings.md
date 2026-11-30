# 03 | The original mathematical problem: equal-error rings
Source: P01; initial contour-map explanation.

The source image depicts a contour map of the sum of squared residuals (SSR) for Gaussian models of population heights. The axes represent possible mean μ (mu) and standard deviation σ (sigma), not height and frequency themselves. The user correctly inferred that each point specifies a different pair of parameters, yet questioned how different histograms could produce identical errors.

The answer is that identical predictions and equally inaccurate predictions are distinct. A scalar measurement compresses a vector of residuals into one number; distinct residual vectors can have the same squared length. Changing the Gaussian parameters changes the predicted distribution, not necessarily the magnitude of its residual vector.

$$L_c=\{(\mu,\sigma):SSR(\mu,\sigma)=c\}$$
Read: L sub c is the set of mu and sigma pairs for which SSR equals c.

Each ring is a **level set**. In a three-dimensional surface of loss versus two parameters, a horizontal slice at height c intersects the surface along that set. The nested contours near a minimum represent increasingly low loss toward the center, for the illustrated basin. Rings are not guaranteed for arbitrary functions: contours may be open, disconnected, singular, or absent.

The original schematic figures illustrated continuous curves, contour ellipses and a bowl. They were conceptual rather than calculated from the textbook dataset. Do not treat their exact geometry or tick labels as measured results.

**Research implication:** each parameter point represents an entire model, and the contour identifies an equivalence class under the selected loss measurement.

## Visual interpretation of the original problem

![Original contour-map screenshot](assets/original_contour.png)

The horizontal and vertical coordinates identify the model parameters. The color or contour level represents an additional scalar quantity, SSR. This is distinct from the horizontal height axis and vertical density axis of a histogram. The plot can therefore be read as a collection of model evaluations rather than as a distribution of people.

```mermaid
flowchart LR
  P[Choose mean and standard deviation] --> G[Generate Gaussian curve]
  G --> S[Sample at fixed heights]
  O[Observed vector] --> R[Subtract components]
  S --> R
  R --> Q[Square and sum]
  Q --> L[One loss value at parameter point]
```

### A formal distinction between the three spaces

A two-dimensional parameter domain generates a family of functions. Evaluating each function on a common finite sample grid gives a vector in an n-dimensional space. The error measurement produces a scalar. The contour exists in the first space, but its defining distance is measured in the third stage of this pipeline, namely the comparison in prediction-vector space.

Let the prediction map be F, the observed vector be y, and the parameter pair be θ (theta). Then the loss is the squared length of F(θ) minus y. All points on the same level set share that length. This remains true even if there is a unique predicted vector for each parameter pair. Injectivity of the prediction map does not imply injectivity of the scalar loss.

### Why the ring can be closed

Near a smooth isolated minimum with positive-definite Hessian, nearby regular loss contours are locally closed and ellipse-like in two dimensions. That is an explanation for the appearance of the illustrated basin, not a guarantee for all choices of data, loss or domain. The minimum may sit at a domain boundary; a contour may extend to the edge of a plotting window; two disjoint basins may give two closed components of one level; a saddle level can contain a crossing. A valid level-set algorithm must represent these cases instead of drawing rings by default.

### Research questions and experimental controls

Fix the observed vector, sample locations, objective and domain before moving points on a contour. Otherwise a change in loss could be due to a changed measurement rather than a changed model. Select two different parameter pairs on a verified regular contour; compare their residual components and prediction shapes; then change the target loss and compare how the contour deforms. Repeat with a different observation or an alternate loss while explicitly recording which variable was changed.

Acceptance for the first learning view: selecting a contour point displays its parameter pair, full prediction, residual vector and actual recomputed loss. The label must distinguish the requested level from the computed value and disclose the numerical residual.
