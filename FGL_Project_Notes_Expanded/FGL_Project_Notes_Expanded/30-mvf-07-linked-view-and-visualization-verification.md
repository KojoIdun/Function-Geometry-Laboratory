# 30 | MVF-07: linked-view and visualization verification
Source: P08; Gaussian animation as regression benchmark.

Three verification stages: (1) mathematical data validity, (2) renderer correspondence to that data, (3) synchronization of all views with a single experiment state. Graphics must represent computed mathematical objects, not invent their geometry.

For every Gaussian frame, independently verify: valid parameter domain; A/B SSR equals target within tolerance; displayed curves computed from current A/B parameters; bar components at the exact 21 loss-sampling coordinates; fixed observed vector; midpoint equality of A/B; end-state swap; and honest axis scaling, labels and units. Verify that smooth display samples are separate from the discrete loss samples.

The actual animation uses a single `update(i)` function to update both points, curve arrays, bar heights and status text from A[i], B[i]. This is the starting synchronization pattern, not an independent verification layer by itself.

Proposed production refinement: identify each experiment/frame by immutable state ID; each render payload carries that state ID and mathematical object IDs; commit coherent snapshots or clearly mark pending views. Test cancellation, stale results, edits, reordered asynchronous responses and export reproducibility. Inspect renderer data coordinates and transforms in addition to image comparisons.

Use Playwright for interaction assertions and visual snapshots. Screenshots can detect clipping or layout regressions but cannot establish mathematical correctness. Numerical contract checks and rendering-data correspondence are mandatory.

Acceptance: an intentionally mismatched frame, omitted vector component, swapped label or fabricated contour fails a relevant test.

## Frame schema and verification procedure

![Three views driven by the same computed state](assets/equal_ssr_preview.png)

A proposed frame payload contains experiment ID, revision ID, frame index, path progress, observed object ID, sample-grid ID, model ID, A/B parameter values, A/B prediction vectors, smooth display-grid arrays, actual SSR values, target loss and evidence references. All panels consume one coherent payload; they should not calculate their own independent prediction values from mutable frontend state. Renderer interpolation, if used for visual smoothness, must be disclosed or evaluated as a distinct mathematical frame.

| Check | Evidence |
|---|---|
| FRAME-01 valid parameters | Sigma positive for each frame and candidate |
| FRAME-02 constant loss | Independent loss residual against target for all frames |
| FRAME-03 curve correspondence | Display samples match independent model evaluation |
| FRAME-04 vector correspondence | Bars match exact loss-sample coordinates and values |
| FRAME-05 static observation | Observed data/grid hash constant |
| FRAME-06 midpoint | A/B parameters and predictions agree within policy |
| FRAME-07 swap | Final A equals initial B and vice versa |
| FRAME-08 identity | Candidate labels and revision IDs match every view |
| FRAME-09 presentation | Units, axis direction, clipping, legend and visible approximation status |

### Render and browser integration

Check renderer data separately from its pixels. For a contour, inspect the numerical coordinates sent to the plot and independently calculate the corresponding loss. For bars, inspect sample coordinates and heights; verify ordering and no missing components. Screenshot checks then detect presentation regressions such as clipping, overlapping labels or broken layouts. Browser automation should exercise sliders, contour selection, scrubbing, overlapping A/B points, editing expressions, cancellation and switching layouts.

An intentionally delayed response from an old revision must never update only one panel of a new frame. Introduce a stale-frame mutation and verify that the system rejects it. The animation export should replay the same frame manifest that the interactive workspace used, with explicit frame rate and display-grid policy. This establishes semantic consistency between live and exported visualizations rather than treating the animation as a separate script that might drift from the mathematical engine.
