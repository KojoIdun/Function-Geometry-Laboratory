# 05 | Gaussian normalization and different notions of distance
Source: P02; correction of the area hypothesis.

The user's revised intuition was that different μ and σ combinations might produce equal SSR because they have the same area under the curve and are equally distant from the true center and standard deviation.

For a normalized Gaussian, the area under the full curve is always one, independent of mean and positive standard deviation. Equal integral is therefore insufficient to imply equal SSR. The interactive illustration used a reference mean of 175 cm and standard deviation of 8 cm, with adjustable predictions, and SSR at 1 cm sampling. This was a separate illustrative example, not the later animation dataset.

$$f(x;\mu,\sigma)=\frac{1}{\sigma\sqrt{2\pi}}\exp\left(-\frac{(x-\mu)^2}{2\sigma^2}\right),\quad \sigma>0$$
Read: f of x parameterized by mu and sigma equals one over sigma times square root of two pi, multiplied by exponential of negative x minus mu squared over two sigma squared; sigma is positive.

Equal SSR means equal Euclidean distance in prediction-vector space, not necessarily equal ordinary Euclidean distance from the best-fitting parameter pair. In parameter space, the same loss can occur at different displacements because the parameters influence predictions differently.

$$\mathbb R\times(0,\infty)\xrightarrow{F}\mathbb R^n\xrightarrow{L}\mathbb R_{\ge0}$$
Read: the real mean and positive standard deviation map into n-dimensional prediction space, then into nonnegative real loss values.

The original explanation used R² as shorthand; the positive-sigma restriction makes the actual domain explicit. Distinguish sampled density values (units inverse centimeters) from probability masses or histogram counts; their loss definitions and units differ. A histogram fit should compare like quantities, e.g. bin-integrated probabilities or corresponding densities.

## Why area is an invariant but not the desired one

![Gaussian curves with equal integral and different sampled SSR](assets/gaussian_normalization.png)

Moving a Gaussian horizontally changes its mean without changing its total integral. Increasing its standard deviation spreads its probability mass and reduces the peak height so that normalization remains intact. Both are changes of the function that preserve one quantity, its integral. The squared residual measurement depends on local discrepancies between two functions at the chosen sample positions; it is a different quantity.

A useful experiment is to start with the reference curve itself. Both the total area and the reference's area equal one, while SSR is zero. Move the mean by several centimeters: the area is still one, but the predicted densities no longer equal the reference densities. SSR becomes positive. Increase sigma: the area again remains one, yet the shape and residual distribution change differently. This demonstrates that a transformation can preserve one measurement and change another.

### Sampled density versus probability per bin

| Object | Meaning | Typical units |
|---|---|---|
| PDF value at height x | Density evaluated at one coordinate | cm⁻¹ |
| Probability in an interval | Integral of PDF over interval | Dimensionless |
| Expected count in a bin | Bin probability times sample size | People or observations |
| Histogram density | Count divided by total count and bin width | cm⁻¹ |
| SSR of sampled densities | Sum of squared density differences | cm⁻² |

A histogram with unequal bin widths is particularly sensitive to this distinction. A PDF evaluated at bin centers is not generally an exact probability for each bin. A proper bin-mass model integrates the density over each bin. The choice belongs in the experiment's measurement contract and must be visible in graph labels and reports.

### Parameter distance versus model distance

If two parameter pairs have equal ordinary Euclidean distance from the optimum, their prediction changes need not be equal. The reverse also need not hold: two equal-error points may have different parameter displacement lengths. A change of units (centimeters to meters) changes numerical parameter coordinates, and a nonlinear reparameterization can alter contour appearance substantially. Parameter geometry therefore needs an explicit coordinate convention or metric.

Proposed initial experiments: compare fixed-sigma mean shifts of opposite signs on a symmetric grid; compare equal shifts of mu and sigma; then change the sample grid asymmetrically and inspect which apparent symmetries survive. Record full-domain normalization separately from sampled SSR, and do not infer exact integration from the area of a finite plotting window.
