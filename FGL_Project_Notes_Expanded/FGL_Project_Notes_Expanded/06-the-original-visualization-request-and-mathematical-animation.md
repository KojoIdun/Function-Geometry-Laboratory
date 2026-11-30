# 06 | The original visualization request and mathematical animation
Source: P03–P04; user animation requirements and implementation response.

**Requested behavior:** show three distributions: fixed observed, prediction A and prediction B. A and B begin opposite one another on the same contour; A moves clockwise and B counterclockwise until they exchange starting locations. Simultaneously display their predicted Gaussian curves and every sampled density-vector component. The observed data remain static.

An initial static educational infographic used three stages, a green ring, blue A, orange B and gray observed. The user then requested an actual mathematical animation using Pygame or another Python library. The chosen stack was NumPy, SciPy and Matplotlib, with FFmpeg for MP4 export.

The implemented animation has three synchronized panels: parameter-space contours, continuous Gaussian curves, and all 21 sampled density components. The current μ, σ and computed SSR are printed for each prediction. Fixed axes allow direct comparisons. A and B use the same upper half of the contour, meet at the midpoint, coincide in their curve and vector, then exchange positions and predictions. Opposite directions do not imply different arcs when endpoints and the directions are specified this way.

**Assets recorded:** `equal_ssr_animation.py`, `equal_ssr_animation.mp4`, `equal_ssr_animation.gif`, `equal_ssr_preview.png`, and earlier `equal_ssr_ring_parameter_and_data_spaces.png`. Original textbook data were unavailable, so the animation uses a synthetic reference Gaussian.

**Design consequence:** the animation becomes the first end-to-end acceptance benchmark of the laboratory, not just a decorative demo.

## Storyboard and controls

![Original conceptual infographic (not numerically verified)](assets/concept_infographic.png)

The static illustration attempted to show three stages at once. It is historical context, not evidence that the depicted A/B points and curves satisfy equal SSR. The computed animation is the authoritative experiment for numerical behavior.

| Stage | Parameter view | Function view | Vector view |
|---|---|---|---|
| Start | A and B at opposite ends of selected contour | A and B have different Gaussian shapes or positions | Different sampled predictions, same observed values |
| Early motion | Both advance along the same chosen half-arc in opposite senses | Means and spreads change continuously | Components change simultaneously |
| Midpoint | A and B occupy the same coordinates | Curves coincide exactly up to numerical tolerance | Prediction vectors coincide |
| Final | A reaches B's original location and vice versa | Initial curves exchange identities | Initial prediction vectors exchange identities |

The midpoint is an instructive consequence of the path choices. With opposite directions from opposite endpoints, the two objects can travel along the same half-arc and meet. If instead both moved in the same direction at the same angular rate they could remain opposite while swapping endpoints. A trajectory editor should expose direction, selected component, path segment and parameterization rather than hard-code ambiguous interpretations.

![Computed animation preview](assets/equal_ssr_preview.png)

[Open the bundled animation GIF](assets/equal_ssr_animation.gif) · [Python source](assets/equal_ssr_animation.py) · [MP4](assets/equal_ssr_animation.mp4)

### Reusable interaction requirements (proposed)

The application should allow the user to select a reference dataset, a model, a loss level, a contour component, initial candidate positions and a trajectory rule. Playback controls should include play/pause, step, scrub, replay, speed and comparison of saved frames. The original animation only exports a fixed sequence; the desired application makes these controls interactive. When changing the sample grid, model or loss, the previous trajectory must be invalidated or preserved as a separate experiment rather than silently reinterpreted.

The visualization engine must retain object identity even at the midpoint where A and B overlap. Labels should show overlap explicitly instead of hiding a candidate. At each frame, the parameter view, curve view and vector view should use the same revision ID. A separate residual view could show squared error contributions; a fourth instrument could graph the measured SSR against time to confirm it is constant. These are extensions to the original three-view requirement, not replacements for it.
