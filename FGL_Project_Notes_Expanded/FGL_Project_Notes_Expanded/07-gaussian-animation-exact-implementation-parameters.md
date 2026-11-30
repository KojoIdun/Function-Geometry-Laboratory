# 07 | Gaussian animation: exact implementation parameters
Source: P04 and P08; directly inspected `equal_ssr_animation.py`.

The synthetic observed distribution has mean 175 cm, standard deviation 9 cm. SSR is the unweighted sum of squared PDF residuals at 21 points: 125, 130, …, 225 cm. A separate 401-point grid draws smooth curves. The target loss is 0.0015. SSR is not averaged and is not a continuous integral.

For a direction angle θ (theta), the solver uses mean displacement 12 cos θ and standard-deviation displacement 5 sin θ, scaled by an unknown positive radius. SciPy `brentq` solves SSR minus target equals zero, using `xtol=1e-13`; the upper bound is restricted to keep σ positive. The ring contains 721 sampled vertices, including closure. The trajectory has 97 frames (8 initial holds, 81 progress samples, 8 final holds); both paths meet at progress 0.5. Video export is 12 frames per second, 1200×750. The script draws other contours from a numerical grid and renders the highlighted contour using root-solved points.

The script independently re-evaluates SSR at all ring vertices and A/B frames using its own SSR function, asserting maximum deviation below 1e-11. The earlier assistant reported a maximum of about 1.48e-16; the expanded edition reran the benchmark, with an independent high-precision check documented below. It demonstrates residual agreement, not exhaustive proof that every contour component was found.

The script assumes a suitable radially accessible root from the synthetic minimum. This is not safe as a general contour algorithm. Its main export path writes an MP4 and PNG, not a GIF; the GIF exists as a separate conversation artifact. Use the source as a benchmark, not as production engine code.

## Computational pipeline and reproducibility

```mermaid
flowchart TD
  A[Set reference and sampling grid] --> B[Evaluate sampled Gaussian]
  B --> C[Define SSR objective]
  C --> D[For each angle solve for radius]
  D --> E[Construct contour vertices and trajectories]
  E --> F[Re-evaluate loss and check residual]
  F --> G[Create synchronized frame data]
  G --> H[Render and export]
```

The radial search uses an anisotropic direction vector: the coefficient 12 applies to the mean displacement and 5 to sigma. These are search parameterization choices, not a proof that the contour is an ellipse with those axes. The unknown radius is solved separately for each angle. Because the reference point is the exact generator of the sampled observation, its loss is zero. Along a suitable ray, a sign change of loss minus target allows Brent's method to find a root. A sign-change bracket does not guarantee that this is the first or only root unless additional properties are established.

### Reproduce the benchmark

The source is bundled under `assets/equal_ssr_animation.py`, with the preview and both animation formats. Use a Python environment containing NumPy, SciPy and Matplotlib plus FFmpeg for video export. The script should be inspected before running; its output locations are not a general portable API. Record Python/library versions, source hash, precision, grid settings and target tolerance in a future experiment manifest. The original code contains comments documenting the array calculations and rendering updates.

### Independent verification upgrade

The existing assertion evaluates the same objective function used for root finding. It confirms that the computed coordinates satisfy the implemented equation but does not establish that the implemented equation is correct. The future MVF should construct a reference Gaussian using an independent scalar formula or high-precision implementation, evaluate all 21 components individually, and sum their squared differences without calling the production loss function. It should separately compare curve sample values, component bars, target loss and frame identity.

A further geometry test should compare the contour against a general grid-based method, refine the grid and examine component counts and curve distance. This will test the radial-root assumption without assuming it holds for other models. Use deliberately disconnected and non-star-shaped contours as negative regression cases.

### What the numerical tolerance means

The root tolerance applies to the scalar radius, while the measured objective residual has loss units. They are not the same error quantity. A small residual need not mean a small coordinate error if the gradient is nearly zero. Keep both metrics, along with the solver status and bracket. The historical reported maximum deviation was about 1.48 × 10⁻¹⁶; see the edition's validation record for whether it has been independently rerun. This benchmark is synthetic and does not validate the original textbook dataset or every level-set topology.

### Expanded edition: executed replay evidence

The original script was executed without its video-export block. Its 721 contour vertices and two sets of 97 frame parameter pairs were re-evaluated with a separately implemented 55-decimal-digit mpmath scalar Gaussian formula (915 point evaluations including repeated frames). The original NumPy objective gave maximum absolute SSR residual 1.4767 × 10⁻¹⁶; the independent oracle gave 1.4758 × 10⁻¹⁶ against exact decimal target 0.0015. Minimum sampled sigma was approximately 5.410897 cm. Midpoint parameter equality and endpoint swapping were exact in the replayed floating-point arrays. This checks the mathematical sample coordinates, not contour completeness, all renderer pixels, or the full proposed laboratory. See [validation report](VALIDATION.md) and [raw replay results](assets/benchmark_replay_results.json).
