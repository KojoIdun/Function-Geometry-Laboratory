# Function Geometry Laboratory — Expanded Project Notes

**Edition 2 · Conversation-derived technical reference**

41 individual notes, expanded from the original compact edition. Each note is at most 2,000 words; the limit is a ceiling, not a writing target. Historical prompt requirements and mathematical explanations are retained; proposed implementation refinements are identified as such. The plans describe intended capabilities, not a completed laboratory.

The collection includes the original contour screenshot, conceptual infographic, existing prototype preview, original Gaussian animation and Python source, newly computed explanatory figures, Mermaid architecture/workflow diagrams, and a benchmark replay report. The original animation uses synthetic reference data, not the textbook's raw data.

**Rendering:** extract the ZIP before opening Markdown files. Standard Markdown viewers show the PNG figures; a Mermaid-capable viewer is needed for rendered flow diagrams, and a math-capable viewer for display equations. Otherwise the diagram and equation source remains readable. The standalone master Markdown uses relative image paths resolved by the ZIP's companion folder.

**Length check:** 27,402 whitespace-delimited words across 41 notes (Markdown syntax counted); longest note: 874 words; shortest: 579 words.

## Contents

### Orientation and mathematical foundations

- [01 | Conversation scope and project mandate](#note-01) · 708 words
- [02 | Prompt register and response traceability](#note-02) · 874 words
- [03 | The original mathematical problem: equal-error rings](#note-03) · 709 words
- [04 | Residual vectors and the three-bin demonstration](#note-04) · 704 words
- [05 | Gaussian normalization and different notions of distance](#note-05) · 689 words
- [06 | The original visualization request and mathematical animation](#note-06) · 630 words
- [07 | Gaussian animation: exact implementation parameters](#note-07) · 836 words
- [08 | Invariance, symmetry and geometrical investigation](#note-08) · 671 words
- [09 | Gradients, tangent motion and conserved loss](#note-09) · 677 words
- [10 | Advanced theory, Morse lemma and research references](#note-10) · 721 words

### Architecture and subsystem inventory

- [11 | Project milestones: six-pass concept and revised scope](#note-11) · 631 words
- [12 | System architecture and dependency boundaries](#note-12) · 685 words
- [13 | Subsystem inventory: mathematical foundations and error geometry](#note-13) · 780 words
- [14 | Subsystem inventory: calculus and spectral geometry](#note-14) · 683 words
- [15 | Subsystem inventory: symmetry, manifolds and topology](#note-15) · 654 words
- [16 | Subsystem inventory: optimization and research infrastructure](#note-16) · 673 words

### Interface and mathematical contracts

- [17 | Desmos-style mathematical user interface](#note-17) · 673 words
- [18 | Editor candidates and proposed technology stack](#note-18) · 704 words
- [19 | Mathematical compiler, typed objects and dependency graph](#note-19) · 710 words
- [20 | Universal engine contract and result semantics](#note-20) · 654 words
- [21 | GEO-LS-001: Level-Set Engine contract](#note-21) · 661 words

### Mathematical Verification Framework

- [22 | Mathematical Verification Framework: architecture and independence](#note-22) · 632 words
- [23 | Mathematical knowledge registry and reference evidence](#note-23) · 618 words
- [24 | MVF-01: analytical benchmarks and manufactured solutions](#note-24) · 620 words
- [25 | MVF-02: independent computational verification](#note-25) · 615 words
- [26 | MVF-03: property testing and mathematical generators](#note-26) · 600 words
- [27 | MVF-04: metamorphic verification and symmetry testing](#note-27) · 620 words
- [28 | MVF-05: numerical accuracy, stability and conditioning](#note-28) · 579 words
- [29 | MVF-06: failure, edge cases and supported scope](#note-29) · 612 words
- [30 | MVF-07: linked-view and visualization verification](#note-30) · 592 words
- [31 | MVF-08: mutation testing and verification self-audit](#note-31) · 657 words
- [32 | MVF implementation backlog: 18 work packages](#note-32) · 724 words
- [33 | Engine development protocol and release gates](#note-33) · 599 words
- [34 | Repository layout and project records](#note-34) · 594 words

### Linked representations and research

- [35 | Linked Representation Engine: one state, many views](#note-35) · 645 words
- [36 | Bidirectional exploration and inverse problems](#note-36) · 625 words
- [37 | Research workflow: reproduce and extend the original discovery](#note-37) · 678 words
- [38 | Research instruments and induced geometry](#note-38) · 676 words
- [39 | Mathematical Research Engine: conjectures and discovery modes](#note-39) · 645 words

### Development roadmap and decisions

- [40 | Roadmap, first ten passes and immediate build gate](#note-40) · 634 words
- [41 | Decisions, open questions and project limitations](#note-41) · 710 words

---

<a id="note-01"></a>

## 01 | Conversation scope and project mandate
Source: P01–P08; all responses.

**Project name:** Function Geometry Laboratory (FGL), a working title proposed during the conversation. The goal is a reusable scientific environment for applying, implementing, visualizing and experimentally testing mathematics, rather than a collection of disconnected graphs or scripts.

The initiating problem was a height-distribution fitting example: why do different mean and standard-deviation guesses lie on a single equal-error contour? It developed into an investigation of how functions induce geometry, how invariants and symmetries can be studied, and how to build a reusable research environment around these relationships.

**User priorities:** effortless Desmos-like mathematical entry with live formatting; mathematically rigorous, independent verification; explicit engine contracts; a modular architecture; synchronized representations; practical instruments for discovering and testing relationships. The Gaussian animation is the first concrete use case. The user wants to begin building promptly but is concerned that sophisticated engines and their test systems require extensive mathematical understanding.

**Design status:** discussion and planning, with a standalone Gaussian animation and an unaudited prototype present in the conversation. No claim that the full laboratory, its verification framework or the research engine has been implemented. Estimates are work packages, not promised turn counts.

**Source policy:** These notes summarize the supplied conversation, including the source code of the animation where explicitly noted. Proposed enhancements and corrections are marked. Equations include English readings to support mathematical study. The notes are organized by subject rather than reproducing the conversation verbatim.

### The problem that the laboratory is meant to solve

The conversation started with an apparently small conceptual question and progressed through four levels of investigation. At the first level, a student wants to understand the meaning of a plot. At the second, they want to see the same phenomenon in another representation. At the third, they want to characterize the mechanism mathematically. At the fourth, they want to generalize the mechanism and investigate whether it appears in other models. FGL should make that progression possible without requiring a new custom program at each step.

```mermaid
flowchart LR
  A[Read an equation or graph] --> B[Construct executable mathematical objects]
  B --> C[Observe linked representations]
  C --> D[Manipulate and measure]
  D --> E[Formulate a conjecture]
  E --> F[Verify or find counterexamples]
  F --> C
```

#### User requirements versus design choices

| Requirement explicitly expressed | Architectural response proposed by assistant |
|---|---|
| Desmos-like input and real-time formatting | Structured equation editor plus a typed compiler |
| See three representations move together | Shared experiment state and linked representation engine |
| Trust sophisticated mathematics | Independent mathematical verification framework, not just frontend tests |
| Make engines understandable and correct | Versioned mathematical contracts and acceptance evidence |
| Discover relationships rather than only view answers | Research instruments, comparison workflows and conjecture records |
| Begin building now without sacrificing correctness | Narrow end-to-end vertical slice before general engines |
| Preserve discussion for future runs | Individual versioned Markdown notes and a master index |

#### Non-goals for the first release (proposed clarification)

The first release is not a universal computer algebra system, theorem prover, replica of the Desmos proprietary product, or a system capable of discovering arbitrary symmetries automatically. Its success is narrower: the user can express a simple supported model, declare parameters and an objective, calculate a verified contour, manipulate points on it, and watch all relevant representations update coherently. The interface must make assumptions and numerical limitations accessible without forcing every user to inspect implementation code.

#### What counts as a useful result

A result is valuable when it can be traced back to an expression, a domain, a measurement, an algorithm, an experiment configuration and a verification report. A graph alone is not sufficient. A conjecture alone is not evidence. A passing test alone is not a proof. The software should make the transition between these objects explicit and save intermediate states so that a student or researcher can revisit how a conclusion arose.

The expanded notes preserve historical decisions while introducing proposed implementation details. These details are candidates for approval, not claims that the user already selected every design. The entire project should retain the ability to revise its assumptions in response to mathematical counterexamples and implementation evidence.

---

<a id="note-02"></a>

## 02 | Prompt register and response traceability
Source: P01–P08 (chronological substantive requests).

| ID | User request / parameters | Response coverage |
|---|---|---|
| P01 | Given a contour map of SSR for height distributions, explain why a ring can contain different μ and σ guesses with equal error; reconcile histogram/frequency-vector intuition. | Data vs parameter space, equal SSR example, squared Euclidean distance, level sets, neural loss landscapes. |
| P02 | Proposed same area under Gaussian curves and same distance from true mean and standard deviation as explanation. | Normalization is not equal loss; prediction distance vs parameter distance; dimensional mappings. |
| P03 | Three distributions: static observed, A and B initially opposite; A clockwise, B counterclockwise, exchange positions along same ring; show density/frequency vectors together. | Proposed multi-view visual; subsequent infographic. |
| P04 | “Where is it”; then request actual animation using Pygame or another mathematical graphics library. | Generated infographic, then Python/NumPy/SciPy/Matplotlib animation with three synchronized views and numerical checks. |
| P05 | Can the equal-error curve and its symmetry principle expose further geometry in advanced mathematics? | Invariance, gradients, conservative flows, Morse lemma, model manifolds, advanced fields and research methodology. |
| P06 | How many runs to build the laboratory; ready to start immediately. | Six high-level passes, with a caveat about complexity. |
| P07 | How to confirm correctness given many moving parts and mathematically deep engines? | Eight architecture groups, independent tests, contracts, repository, revised passes and continuity. |
| P08 | Desmos-style live entry; concrete modular verification as strong as the application; engine contracts; how to discover mathematics; reuse three animation representations. | Five systems, compiler, eight MVF engines, 18 verification work packages, research workflow, 60–100 passes and first ten milestones. |

The original documentation request specified 500 words per note. The expanded edition raises the maximum to 2,000 words while retaining concise, topic-specific notes. This register supplies source IDs used across the collection.

### Detailed prompt parameters and response artifacts

The following register expands the table above. IDs are editorial identifiers for this documentation, not message IDs from the platform.

| Prompt | Explicit parameters, constraints or question | Relevant notes |
|---|---|---|
| P01 | Height population; mean and standard deviation axes; SSR surface; ring as family of guesses; frequency vectors; why different distributions could be equally wrong | 03–05 |
| P02 | Area under curve as possible invariant; distance from true mean and standard deviation; check mathematical correctness | 04–05, 38 |
| P03 | Three distributions; observed fixed; A and B on opposite sides of one equal-loss ring; opposite directions; swap positions; synchronized density/frequency vectors | 06–07, 30, 35 |
| P04 | Ask for missing visualization; prefer a real animation made with Pygame or another Python mathematical graphics library rather than a static graphic | 06–07 |
| P05 | Does the geometry of equal-error curves reveal advanced mathematical relationships? Investigate invariance, symmetry and possible generalization | 08–10, 37–39 |
| P06 | Estimate number of development runs; readiness to start immediately | 11, 40 |
| P07 | Explain how correctness will be established across deep engines with many moving parts; avoid underestimating scope | 12–16, 20–34, 40–41 |
| P08 | Desmos-style input box and live formatting; concrete modular testing framework as strong as application; engine contracts; research workflow; leverage three synchronized animation panels | 17–41 |
| P09 | Convert the entire conversation into many concise notes, each up to 500 words; cover prompt parameters, core response areas and other relevant details | Original note collection |
| P10 | Expand notes because 500 words is insufficient; new maximum 2,000 per note, with appropriate visualization; do not fill the limit unnecessarily; output ZIP and master Markdown again | This edition |

### Response progression and corrections

P01 established equal squared norms in prediction space; P02 distinguished normalization, parameter distance and prediction distance. P03's initial response announced an infographic rather than delivering one immediately; a follow-up generated the static illustration. P04 produced an actual computed animation. Its numerical values use synthetic data, not a recovered textbook histogram. P05 generalized the geometry to gradients, tangent motion, model manifolds and Morse theory. P06 gave six architectural milestones, which P07 challenged and expanded. P08 supplied the most developed design: five systems, independent verification, compiler, linked views and discovery cycle. P09 produced the compact 41-note edition; P10 requests this expansion.

#### Traceability policy

Every note retains its original source labels. New engineering choices are explicitly identified as proposals. Any future requirement should acquire an identifier, link to a contract, identify its implementing component, link to acceptance tests and carry a status. For example:

`P03 -> REQ-LRE-001 (coherent three-view updates) -> LRE frame contract -> MVF-07 -> frame replay evidence`

This trace is particularly important when a feature touches several engines. The equal-SSR animation depends on the mathematical compiler, model evaluator, loss evaluator, contour solver, trajectory sampler, state controller and renderer. It cannot be marked complete simply because one panel looks correct.

Future passes should append requirements rather than silently rewrite historical intent. If an earlier answer contains an incorrect or overly broad mathematical statement, preserve its role in the conversation and record the precise correction separately.

---

<a id="note-03"></a>

## 03 | The original mathematical problem: equal-error rings
Source: P01; initial contour-map explanation.

The source image depicts a contour map of the sum of squared residuals (SSR) for Gaussian models of population heights. The axes represent possible mean μ (mu) and standard deviation σ (sigma), not height and frequency themselves. The user correctly inferred that each point specifies a different pair of parameters, yet questioned how different histograms could produce identical errors.

The answer is that identical predictions and equally inaccurate predictions are distinct. A scalar measurement compresses a vector of residuals into one number; distinct residual vectors can have the same squared length. Changing the Gaussian parameters changes the predicted distribution, not necessarily the magnitude of its residual vector.

$$L_c=\{(\mu,\sigma):SSR(\mu,\sigma)=c\}$$
Read: L sub c is the set of mu and sigma pairs for which SSR equals c.

Each ring is a **level set**. In a three-dimensional surface of loss versus two parameters, a horizontal slice at height c intersects the surface along that set. The nested contours near a minimum represent increasingly low loss toward the center, for the illustrated basin. Rings are not guaranteed for arbitrary functions: contours may be open, disconnected, singular, or absent.

The original schematic figures illustrated continuous curves, contour ellipses and a bowl. They were conceptual rather than calculated from the textbook dataset. Do not treat their exact geometry or tick labels as measured results.

**Research implication:** each parameter point represents an entire model, and the contour identifies an equivalence class under the selected loss measurement.

### Visual interpretation of the original problem

![Original contour-map screenshot](FGL_Project_Notes_Expanded/assets/original_contour.png)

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

#### A formal distinction between the three spaces

A two-dimensional parameter domain generates a family of functions. Evaluating each function on a common finite sample grid gives a vector in an n-dimensional space. The error measurement produces a scalar. The contour exists in the first space, but its defining distance is measured in the third stage of this pipeline, namely the comparison in prediction-vector space.

Let the prediction map be F, the observed vector be y, and the parameter pair be θ (theta). Then the loss is the squared length of F(θ) minus y. All points on the same level set share that length. This remains true even if there is a unique predicted vector for each parameter pair. Injectivity of the prediction map does not imply injectivity of the scalar loss.

#### Why the ring can be closed

Near a smooth isolated minimum with positive-definite Hessian, nearby regular loss contours are locally closed and ellipse-like in two dimensions. That is an explanation for the appearance of the illustrated basin, not a guarantee for all choices of data, loss or domain. The minimum may sit at a domain boundary; a contour may extend to the edge of a plotting window; two disjoint basins may give two closed components of one level; a saddle level can contain a crossing. A valid level-set algorithm must represent these cases instead of drawing rings by default.

#### Research questions and experimental controls

Fix the observed vector, sample locations, objective and domain before moving points on a contour. Otherwise a change in loss could be due to a changed measurement rather than a changed model. Select two different parameter pairs on a verified regular contour; compare their residual components and prediction shapes; then change the target loss and compare how the contour deforms. Repeat with a different observation or an alternate loss while explicitly recording which variable was changed.

Acceptance for the first learning view: selecting a contour point displays its parameter pair, full prediction, residual vector and actual recomputed loss. The label must distinguish the requested level from the computed value and disclose the numerical residual.

---

<a id="note-04"></a>

## 04 | Residual vectors and the three-bin demonstration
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

### The compression mechanism in detail

The table in the original answer represents normalized discrete probabilities. It does not establish that A and B are exact Gaussian density samples. This deliberate simplification isolates a general property of squared error before considering constraints imposed by a model family.

| Bin | A residual | A squared | B residual | B squared |
|---|---:|---:|---:|---:|
| 160 | +0.10 | 0.01 | 0 | 0 |
| 170 | −0.10 | 0.01 | −0.10 | 0.01 |
| 180 | 0 | 0 | +0.10 | 0.01 |
| Sum | 0 | **0.02** | 0 | **0.02** |

![Equal-length residual vectors and discrete predictions](FGL_Project_Notes_Expanded/assets/residual_geometry.png)

The zero signed sum is not sufficient to conclude that the prediction is correct. Indeed, both errors cancel algebraically while squared error remains positive. Squaring prevents positive and negative components from cancelling and weights larger discrepancies more strongly.

#### Geometry of all equal-error predictions

For positive c, the unrestricted set of residual vectors with squared length c is a sphere in n-dimensional Euclidean space (a circle if n is two). The set of predicted vectors is the same sphere translated so that its center is the observation. If predictions are normalized probability vectors, they must also lie in the probability simplex, so the accessible subset is smaller. A Gaussian model imposes still more restrictions: only points on its parameterized prediction manifold are available.

A contour in parameter space is the preimage of that sphere under the prediction map. Thus a curved manifold can intersect an ambient sphere along a curve, isolated points, several components or no points. This is the geometric reason a contour need not be a literal circle even though SSR uses ordinary squared Euclidean distance.

#### Measurement contracts and comparisons

For a fixed number n of samples, MSE is SSR divided by n and defines the same level-set family after rescaling the level. Changing n without adjusting the measurement can change the scale and comparisons. Weighted least squares instead uses weights on components and generally changes the geometry. If the weights are strictly positive, their square roots rescale the residual axes, so equal-error surfaces are ellipsoids in the original residual coordinates. Zero weights can leave some residual directions unconstrained.

The first residual engine should validate identical vector shapes, finite values, units and ordered sample coordinates. It should return component differences, component squares, SSR and the sample count. An independently written reference calculation should reproduce the three-bin table and a deliberately asymmetric example so a sign or indexing mistake cannot hide behind symmetry. Add zero-residual, one-component, unequal-length and nonfinite-input cases. Define the sign convention once: this note uses prediction minus observed; the SSR itself is unchanged if the opposite convention is used.

---

<a id="note-05"></a>

## 05 | Gaussian normalization and different notions of distance
Source: P02; correction of the area hypothesis.

The user's revised intuition was that different μ and σ combinations might produce equal SSR because they have the same area under the curve and are equally distant from the true center and standard deviation.

For a normalized Gaussian, the area under the full curve is always one, independent of mean and positive standard deviation. Equal integral is therefore insufficient to imply equal SSR. The interactive illustration used a reference mean of 175 cm and standard deviation of 8 cm, with adjustable predictions, and SSR at 1 cm sampling. This was a separate illustrative example, not the later animation dataset.

$$f(x;\mu,\sigma)=\frac{1}{\sigma\sqrt{2\pi}}\exp\left(-\frac{(x-\mu)^2}{2\sigma^2}\right),\quad \sigma>0$$
Read: f of x parameterized by mu and sigma equals one over sigma times square root of two pi, multiplied by exponential of negative x minus mu squared over two sigma squared; sigma is positive.

Equal SSR means equal Euclidean distance in prediction-vector space, not necessarily equal ordinary Euclidean distance from the best-fitting parameter pair. In parameter space, the same loss can occur at different displacements because the parameters influence predictions differently.

$$\mathbb R\times(0,\infty)\xrightarrow{F}\mathbb R^n\xrightarrow{L}\mathbb R_{\ge0}$$
Read: the real mean and positive standard deviation map into n-dimensional prediction space, then into nonnegative real loss values.

The original explanation used R² as shorthand; the positive-sigma restriction makes the actual domain explicit. Distinguish sampled density values (units inverse centimeters) from probability masses or histogram counts; their loss definitions and units differ. A histogram fit should compare like quantities, e.g. bin-integrated probabilities or corresponding densities.

### Why area is an invariant but not the desired one

![Gaussian curves with equal integral and different sampled SSR](FGL_Project_Notes_Expanded/assets/gaussian_normalization.png)

Moving a Gaussian horizontally changes its mean without changing its total integral. Increasing its standard deviation spreads its probability mass and reduces the peak height so that normalization remains intact. Both are changes of the function that preserve one quantity, its integral. The squared residual measurement depends on local discrepancies between two functions at the chosen sample positions; it is a different quantity.

A useful experiment is to start with the reference curve itself. Both the total area and the reference's area equal one, while SSR is zero. Move the mean by several centimeters: the area is still one, but the predicted densities no longer equal the reference densities. SSR becomes positive. Increase sigma: the area again remains one, yet the shape and residual distribution change differently. This demonstrates that a transformation can preserve one measurement and change another.

#### Sampled density versus probability per bin

| Object | Meaning | Typical units |
|---|---|---|
| PDF value at height x | Density evaluated at one coordinate | cm⁻¹ |
| Probability in an interval | Integral of PDF over interval | Dimensionless |
| Expected count in a bin | Bin probability times sample size | People or observations |
| Histogram density | Count divided by total count and bin width | cm⁻¹ |
| SSR of sampled densities | Sum of squared density differences | cm⁻² |

A histogram with unequal bin widths is particularly sensitive to this distinction. A PDF evaluated at bin centers is not generally an exact probability for each bin. A proper bin-mass model integrates the density over each bin. The choice belongs in the experiment's measurement contract and must be visible in graph labels and reports.

#### Parameter distance versus model distance

If two parameter pairs have equal ordinary Euclidean distance from the optimum, their prediction changes need not be equal. The reverse also need not hold: two equal-error points may have different parameter displacement lengths. A change of units (centimeters to meters) changes numerical parameter coordinates, and a nonlinear reparameterization can alter contour appearance substantially. Parameter geometry therefore needs an explicit coordinate convention or metric.

Proposed initial experiments: compare fixed-sigma mean shifts of opposite signs on a symmetric grid; compare equal shifts of mu and sigma; then change the sample grid asymmetrically and inspect which apparent symmetries survive. Record full-domain normalization separately from sampled SSR, and do not infer exact integration from the area of a finite plotting window.

---

<a id="note-06"></a>

## 06 | The original visualization request and mathematical animation
Source: P03–P04; user animation requirements and implementation response.

**Requested behavior:** show three distributions: fixed observed, prediction A and prediction B. A and B begin opposite one another on the same contour; A moves clockwise and B counterclockwise until they exchange starting locations. Simultaneously display their predicted Gaussian curves and every sampled density-vector component. The observed data remain static.

An initial static educational infographic used three stages, a green ring, blue A, orange B and gray observed. The user then requested an actual mathematical animation using Pygame or another Python library. The chosen stack was NumPy, SciPy and Matplotlib, with FFmpeg for MP4 export.

The implemented animation has three synchronized panels: parameter-space contours, continuous Gaussian curves, and all 21 sampled density components. The current μ, σ and computed SSR are printed for each prediction. Fixed axes allow direct comparisons. A and B use the same upper half of the contour, meet at the midpoint, coincide in their curve and vector, then exchange positions and predictions. Opposite directions do not imply different arcs when endpoints and the directions are specified this way.

**Assets recorded:** `equal_ssr_animation.py`, `equal_ssr_animation.mp4`, `equal_ssr_animation.gif`, `equal_ssr_preview.png`, and earlier `equal_ssr_ring_parameter_and_data_spaces.png`. Original textbook data were unavailable, so the animation uses a synthetic reference Gaussian.

**Design consequence:** the animation becomes the first end-to-end acceptance benchmark of the laboratory, not just a decorative demo.

### Storyboard and controls

![Original conceptual infographic (not numerically verified)](FGL_Project_Notes_Expanded/assets/concept_infographic.png)

The static illustration attempted to show three stages at once. It is historical context, not evidence that the depicted A/B points and curves satisfy equal SSR. The computed animation is the authoritative experiment for numerical behavior.

| Stage | Parameter view | Function view | Vector view |
|---|---|---|---|
| Start | A and B at opposite ends of selected contour | A and B have different Gaussian shapes or positions | Different sampled predictions, same observed values |
| Early motion | Both advance along the same chosen half-arc in opposite senses | Means and spreads change continuously | Components change simultaneously |
| Midpoint | A and B occupy the same coordinates | Curves coincide exactly up to numerical tolerance | Prediction vectors coincide |
| Final | A reaches B's original location and vice versa | Initial curves exchange identities | Initial prediction vectors exchange identities |

The midpoint is an instructive consequence of the path choices. With opposite directions from opposite endpoints, the two objects can travel along the same half-arc and meet. If instead both moved in the same direction at the same angular rate they could remain opposite while swapping endpoints. A trajectory editor should expose direction, selected component, path segment and parameterization rather than hard-code ambiguous interpretations.

![Computed animation preview](FGL_Project_Notes_Expanded/assets/equal_ssr_preview.png)

[Open the bundled animation GIF](FGL_Project_Notes_Expanded/assets/equal_ssr_animation.gif) · [Python source](FGL_Project_Notes_Expanded/assets/equal_ssr_animation.py) · [MP4](FGL_Project_Notes_Expanded/assets/equal_ssr_animation.mp4)

#### Reusable interaction requirements (proposed)

The application should allow the user to select a reference dataset, a model, a loss level, a contour component, initial candidate positions and a trajectory rule. Playback controls should include play/pause, step, scrub, replay, speed and comparison of saved frames. The original animation only exports a fixed sequence; the desired application makes these controls interactive. When changing the sample grid, model or loss, the previous trajectory must be invalidated or preserved as a separate experiment rather than silently reinterpreted.

The visualization engine must retain object identity even at the midpoint where A and B overlap. Labels should show overlap explicitly instead of hiding a candidate. At each frame, the parameter view, curve view and vector view should use the same revision ID. A separate residual view could show squared error contributions; a fourth instrument could graph the measured SSR against time to confirm it is constant. These are extensions to the original three-view requirement, not replacements for it.

---

<a id="note-07"></a>

## 07 | Gaussian animation: exact implementation parameters
Source: P04 and P08; directly inspected `equal_ssr_animation.py`.

The synthetic observed distribution has mean 175 cm, standard deviation 9 cm. SSR is the unweighted sum of squared PDF residuals at 21 points: 125, 130, …, 225 cm. A separate 401-point grid draws smooth curves. The target loss is 0.0015. SSR is not averaged and is not a continuous integral.

For a direction angle θ (theta), the solver uses mean displacement 12 cos θ and standard-deviation displacement 5 sin θ, scaled by an unknown positive radius. SciPy `brentq` solves SSR minus target equals zero, using `xtol=1e-13`; the upper bound is restricted to keep σ positive. The ring contains 721 sampled vertices, including closure. The trajectory has 97 frames (8 initial holds, 81 progress samples, 8 final holds); both paths meet at progress 0.5. Video export is 12 frames per second, 1200×750. The script draws other contours from a numerical grid and renders the highlighted contour using root-solved points.

The script independently re-evaluates SSR at all ring vertices and A/B frames using its own SSR function, asserting maximum deviation below 1e-11. The earlier assistant reported a maximum of about 1.48e-16; the expanded edition reran the benchmark, with an independent high-precision check documented below. It demonstrates residual agreement, not exhaustive proof that every contour component was found.

The script assumes a suitable radially accessible root from the synthetic minimum. This is not safe as a general contour algorithm. Its main export path writes an MP4 and PNG, not a GIF; the GIF exists as a separate conversation artifact. Use the source as a benchmark, not as production engine code.

### Computational pipeline and reproducibility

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

#### Reproduce the benchmark

The source is bundled under `assets/equal_ssr_animation.py`, with the preview and both animation formats. Use a Python environment containing NumPy, SciPy and Matplotlib plus FFmpeg for video export. The script should be inspected before running; its output locations are not a general portable API. Record Python/library versions, source hash, precision, grid settings and target tolerance in a future experiment manifest. The original code contains comments documenting the array calculations and rendering updates.

#### Independent verification upgrade

The existing assertion evaluates the same objective function used for root finding. It confirms that the computed coordinates satisfy the implemented equation but does not establish that the implemented equation is correct. The future MVF should construct a reference Gaussian using an independent scalar formula or high-precision implementation, evaluate all 21 components individually, and sum their squared differences without calling the production loss function. It should separately compare curve sample values, component bars, target loss and frame identity.

A further geometry test should compare the contour against a general grid-based method, refine the grid and examine component counts and curve distance. This will test the radial-root assumption without assuming it holds for other models. Use deliberately disconnected and non-star-shaped contours as negative regression cases.

#### What the numerical tolerance means

The root tolerance applies to the scalar radius, while the measured objective residual has loss units. They are not the same error quantity. A small residual need not mean a small coordinate error if the gradient is nearly zero. Keep both metrics, along with the solver status and bracket. The historical reported maximum deviation was about 1.48 × 10⁻¹⁶; see the edition's validation record for whether it has been independently rerun. This benchmark is synthetic and does not validate the original textbook dataset or every level-set topology.

#### Expanded edition: executed replay evidence

The original script was executed without its video-export block. Its 721 contour vertices and two sets of 97 frame parameter pairs were re-evaluated with a separately implemented 55-decimal-digit mpmath scalar Gaussian formula (915 point evaluations including repeated frames). The original NumPy objective gave maximum absolute SSR residual 1.4767 × 10⁻¹⁶; the independent oracle gave 1.4758 × 10⁻¹⁶ against exact decimal target 0.0015. Minimum sampled sigma was approximately 5.410897 cm. Midpoint parameter equality and endpoint swapping were exact in the replayed floating-point arrays. This checks the mathematical sample coordinates, not contour completeness, all renderer pixels, or the full proposed laboratory. See [validation report](FGL_Project_Notes_Expanded/VALIDATION.md) and [raw replay results](FGL_Project_Notes_Expanded/assets/benchmark_replay_results.json).

---

<a id="note-08"></a>

## 08 | Invariance, symmetry and geometrical investigation
Source: P05; advanced mathematical interpretation.

The user hypothesized that equal-error geometry might reveal deeper structures in functions. The response identified the interaction of the parameter domain, model mapping, observed data and measurement as the origin of a loss landscape. Changing any one may change the geometry.

Three example scalar functions illustrated different level-set shapes:

- L = x² + y² (L equals x squared plus y squared): circular contours and isotropic Euclidean sensitivity.
- L = x² + 9y² (L equals x squared plus nine y squared): elliptical contours, directional sensitivity.
- L = x² − y² (L equals x squared minus y squared): hyperbolic contours and saddle geometry; a general scalar field, not a nonnegative SSR loss.

The distinction is important: invariance along a level set means the function value stays fixed. A symmetry of the function is an appropriate invertible transformation T on its domain preserving L(T(x)) = L(x) throughout the relevant domain. A deformed ring does not establish ordinary rotational symmetry. It may suggest investigating a different transformation or coordinate system.

An equal-value relation partitions the domain into equivalence classes, but equal loss does not mean equal prediction or interchangeable real-world behavior. A finite collection of numerically supported invariant trajectories is not a proof of global symmetry.

**Research questions:** what quantities remain invariant? Which changes affect the shape of level sets? Is the geometry a feature of the model, the measurement, the coordinate system, or their interaction? What changes when we replace the loss or transform the inputs?

### Three levels of invariance to keep separate

1. **Equal measurement at two points:** a pair of inputs happens to give the same loss.
2. **Invariant path:** a continuous transformation of a particular point follows a level set and preserves loss along that trajectory.
3. **Symmetry of the function:** an invertible transformation defined on a suitable domain preserves the function at every point in that domain. A group of such transformations has additional composition and identity structure.

![Circle, ellipse and saddle level sets](FGL_Project_Notes_Expanded/assets/level_set_families.png)

For the circular quadratic, ordinary planar rotations preserve the objective globally. For the elliptical quadratic, a change of scale in the second coordinate turns it into a circular quadratic. Rotations in the rescaled coordinates induce non-ordinary rotations in the original coordinates. This gives an example of symmetry that is not visually obvious from the original coordinate system. The hyperbolic case has an indefinite quadratic form and a different transformation structure; it should not be interpreted as a squared-error objective.

#### A concrete transformation experiment

For the elliptical example, set u = x and v = 3y (u equals x, v equals three y). Rotate the pair (u,v) by an angle, then map back to x,y. The value x squared plus nine y squared is unchanged because the rescaled Euclidean squared length is unchanged. This is a demonstrable global symmetry of that specific function over the plane. An arbitrary warped contour may not admit the same global construction.

The research application should allow the user to distinguish: a transformation they explicitly define; a candidate transformation inferred from numerical evidence; a local coordinate map; and a transformation that has been analytically established to preserve the function over a specified domain. A single label called “symmetry found” is insufficient.

#### Research and verification design

For each transformation, record its domain, inverse or invertibility conditions, parameterization, quantities claimed invariant, and the scope of the claim. Run metamorphic checks on independently generated points, including points not on the original contour. Compare original and transformed values and report absolute/relative residuals; where a symbolic identity is available, verify its domain assumptions. If one admissible point violates an exact proposed invariance, preserve that counterexample and narrow or reject the conjecture.

This is how the original insight becomes a general investigation method: select a mathematical measurement, identify its equal-value structure, propose transformations, test their scope, then compare against known geometry. A contour alone proves neither that the model is identifiable nor that it has a global symmetry group.

---

<a id="note-09"></a>

## 09 | Gradients, tangent motion and conserved loss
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

### Geometry of the gradient and tangent

![Gradient and tangent vectors around an illustrative elliptical contour](FGL_Project_Notes_Expanded/assets/gradient_tangent.png)

The gradient is defined relative to the chosen Euclidean coordinates and points in the direction of greatest first-order increase per unit displacement in those coordinates. Its magnitude depends on the coordinate scaling. On a regular level set, any differentiable curve constrained to that set must have a tangent perpendicular to the gradient. The rotated-gradient vector field gives one way to construct such a curve. Negating it reverses motion. Multiplying it by a suitable scalar speed factor still preserves loss because the dot product with the gradient is zero.

#### Continuous law versus discrete algorithm

The chain-rule argument proves conservation for an exact differentiable solution while it remains in the valid domain. A finite Euler step generally leaves a curved level set. Even though the instantaneous derivative of loss is zero, the second-order terms can produce drift. A numerical integrator with small tolerances may reduce drift but not eliminate it. The software must measure conservation at the actual discrete states.

A proposed trajectory implementation offers: (a) sample a verified contour polyline; (b) integrate the tangent field using an adaptive ODE solver; (c) optionally project each accepted step back to the target level using a local correction. Projection may fail or jump components near a singularity, so its convergence, distance moved and component identity must be checked. The first Gaussian workspace can use the existing solved path rather than requiring a general ODE engine immediately.

#### Verification cases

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

---

<a id="note-10"></a>

## 10 | Advanced theory, Morse lemma and research references
Source: P05; links between the experiment and established mathematics.

The Morse lemma states that near a nondegenerate critical point of a smooth scalar function, a smooth local coordinate change reduces it to a quadratic normal form. At a nondegenerate local minimum in two dimensions, this can be written:

$$L=L_{\min}+u^2+v^2$$
Read: L equals minimum loss plus u squared plus v squared.

Thus locally distorted level sets may become circles under appropriate coordinates. The result is local and requires a nondegenerate Hessian; it does not imply that arbitrary landscapes globally admit a circular representation.

Relevant disciplines named in the discussion: multivariable calculus (gradients and level sets), differential geometry (geometry induced by mappings), differential topology (level-set structure), Morse theory (critical points and topology), group theory (structure-preserving transformations), information geometry (probability distributions), dynamical systems (flows and conserved quantities), numerical optimization (using loss geometry), and Riemannian geometry (metrics and curvature).

Research reference from the conversation: Mark K. Transtrum, Benjamin B. Machta, James P. Sethna, *The Geometry of Nonlinear Least Squares with Applications to Sloppy Models and Optimization* (2011), https://arxiv.org/abs/1010.1449. The earlier answer related its model-manifold approach, parameter sensitivity and geodesics to the laboratory. This link is transcribed from the conversation, not a new literature review.

Proposed experimental families: Gaussian, polynomial, sinusoidal, exponential and neural models. Compare SSR, absolute error, cross-entropy, KL divergence and Wasserstein distance, only when the inputs meet their mathematical prerequisites. Distinguish metrics, divergences and generic losses; they are not interchangeable in all settings.

### How local geometry becomes simple

![Illustrative coordinate normalization of elliptical contours](FGL_Project_Notes_Expanded/assets/coordinate_normalization.png)

For a smooth function at a critical point, the second-order Taylor expansion is the first local model when the gradient is zero. If the Hessian is positive definite, its eigenvectors reveal principal directions and its eigenvalues quantify local curvature in the chosen coordinates. Rescaling those directions can transform the quadratic approximation into an ordinary squared norm. Morse lemma makes a stronger local statement: under its smoothness and nondegeneracy assumptions, a suitable smooth coordinate transformation gives an exact quadratic normal form in a neighborhood. It does not supply an arbitrary global coordinate map or a universal numerical algorithm for finding one.

At a saddle, the normal form contains both positive and negative squared terms. The number of negative directions is the Morse index. At a degenerate critical point the lemma's nondegeneracy assumption fails and more analysis is necessary. FGL should expose these distinctions rather than use a positive-definite approximation at every stationary point.

#### How the disciplines fit together

| Field | First concrete FGL exercise | Later extension |
|---|---|---|
| Multivariable calculus | Gradients and level-set tangent fields | Higher derivatives and implicit functions |
| Linear algebra | Hessian eigendirections and Jacobian SVD | Rank, conditioning and projections |
| Differential geometry | Metric induced by a prediction map | Geodesics and curvature with defined conventions |
| Differential topology / Morse theory | Components and critical levels of simple functions | Topological changes under controlled assumptions |
| Group theory | Verify a proposed rotation or reflection | Compose transformations and investigate group actions |
| Information geometry | Compare probability-model distances | Fisher information and statistical manifolds |
| Dynamical systems | Constant-loss flow | Stability and conserved quantities |
| Optimization | Compare gradient and Newton directions | Gauss–Newton and natural gradient |

The research reference above is useful as a reading anchor; it should not be interpreted as the only source or a complete specification. The project should build a reviewed bibliography for every advanced engine, with exact theorem statements and prerequisites. The first implementation needs only regular two-dimensional contours and a small set of derivative/spectral benchmarks; advanced geometric methods become available after those foundations are verified.

#### Comparative research protocol

Choose a model, keep its observation and sampling fixed, and compare supported objective definitions. Absolute error may produce nonsmooth level sets; KL divergence is directional and requires probability-domain conditions; Wasserstein distance requires an appropriate transport cost and probability measures; cross-entropy has its own support and normalization conventions. Comparing their raw numeric values is not generally meaningful, but comparing contour topology, local sensitivity and invariance under controlled transformations can be informative. Explicitly record objective definitions and any scale normalization. This research direction extends the original intuition without treating different measurements as interchangeable.

---

<a id="note-11"></a>

## 11 | Project milestones: six-pass concept and revised scope
Source: P06–P08; development estimates and their evolution.

The original six high-level milestones were:

1. Function Geometry Engine: parameters, interchangeable functions and losses, contours, synchronized vectors.
2. Differential Geometry Engine: gradients, Jacobians, Hessians, tangents, curvature, eigenvectors and sensitivities.
3. Symmetry & Invariance Engine: constant-loss trajectories, symmetry verification, coordinate transformations and conserved quantities.
4. Higher-Dimensional Geometry Engine: manifolds, projections, dimensionality reduction and geodesics.
5. Neural Network Geometry Engine: weights, activations, optimization trajectories and loss landscapes.
6. Mathematical Research Workbench: custom definitions, experiments, hypotheses, symbolic work and reproducible exports.

The user challenged the feasibility of building deeply technical engines correctly within six runs. The revised architecture expanded to eight subsystem groups and an estimated 25–38 focused passes (initially summarized as 25–40). After the input-interface, verification and research-engine expansion, the estimate became 60–100 focused passes.

A pass means a bounded work package with a contract, implementation, tests and evidence; not necessarily one chat turn. Complex work can need multiple sessions and independent review. General symmetry discovery, arbitrary-dimensional manifolds and automated proof are open-ended research capabilities, not guaranteed features.

The immediate objective is a useful, narrow vertical slice: reproduce the Gaussian experiment through the proper application and verification architecture. Start with supported two-dimensional regular level sets rather than every mathematical object at once. Do not create empty abstractions prematurely.

### Milestones are capability gates, not arbitrary chat lengths

The project expanded because each of the six original milestones implied a network of dependent subsystems. The six-phase concept remains a useful intellectual map, but the later five-system architecture describes how software responsibilities are distributed. Neither should be confused with a fixed schedule.

| Original milestone | Required foundations | Demonstration before expansion |
|---|---|---|
| Function geometry | Typed functions, parameters, loss, sampling, contours | Verified Gaussian equal-SSR trajectory |
| Differential geometry | Derivative contracts, linear algebra, rank checks | Exact quadratic derivatives and local metric ellipses |
| Symmetry and invariance | Transformations, level sets, ODEs, test laws | Rotation/reflection and constant-loss flow benchmarks |
| Higher dimensions | General Jacobians, projections, local charts | Known embedded manifold with rank and distance checks |
| Neural networks | Tensor evaluation, AD, optimizer state, datasets | Tiny network with independently checkable loss |
| Research workbench | Experiments, evidence, comparison, notebooks | Reproduce a conjecture and a counterexample from saved inputs |

```mermaid
flowchart TD
  F[Verified function and loss evaluation] --> C[Regular level sets and linked views]
  F --> D[Verified derivatives and linear algebra]
  C --> I[Invariant trajectories]
  D --> I
  D --> M[Metric and manifold methods]
  I --> R[Research workflow]
  M --> R
  D --> N[Neural network investigation]
  N --> R
```

#### Incremental implementation strategy (proposed)

A pass should end with an inspectable deliverable: a contract, source change, tests, commands that were actually run, results, and remaining limitations. A planning pass can end with reviewed design documents rather than code. An exploratory pass may intentionally end with a counterexample that changes the planned algorithm. Work estimates should be revised after evidence, not protected as commitments.

The first milestone should not wait until every MVF subsystem is complete. Implement a small verified pipeline, then extend the verification framework and application together. For example, start with an independent Gaussian and SSR reference, build the corresponding production engine, then use both in the contour experiment. This prevents a large testing architecture from becoming detached from the actual mathematical problems it is intended to verify.

Pass boundaries should also identify prerequisites: do not implement geodesics before defining the metric and its valid domain; do not claim symmetry detection before transformation verification exists; do not implement unrestricted equation input before the grammar and execution security model are established. The roadmap in Note 40 provides the current more detailed backlog.

---

<a id="note-12"></a>

## 12 | System architecture and dependency boundaries
Source: P07–P08; revised five-system decomposition.

**FGL Core:** mathematical compiler and computation; numerical and symbolic mathematics, calculus, linear algebra, probability, geometry, topology, symmetry and optimization.

**MVF (Mathematical Verification Framework):** independently testable package for analytical references, mathematical knowledge, generated tests, numerical accuracy, mutation tests and evidence. It uses public adapters to test FGL but its independent oracles should not import the production algorithms they are checking.

**LRE (Linked Representation Engine):** synchronized views, shared experiment state, transformations, animations, inverse interaction and rendering verification.

**MRE (Mathematical Research Engine):** conjectures, invariant/symmetry exploration, comparative experiments, counterexample searches and proof assistance.

**MUI (Mathematical User Interface):** Desmos-style editor, dependency graph, research workspace, object inspector, instruments and experiment notebooks.

Earlier architectural layers also identified research workspace, visualization, experiment controller, verification, mathematical computation, data management, experiment storage, configuration, numerical precision, error handling and established scientific libraries. These should be treated as cross-cutting components or subsystem responsibilities within the five systems, not discarded.

Mathematical engines must not depend directly on graphical interfaces. The computation layer returns structured objects, provenance and diagnostics; the representation layer renders those results. The experiment controller coordinates dependency invalidation, execution and state commits. The verification layer independently inspects mathematical and representation contracts. The user interface sends validated mathematical requests and displays results and limitations.

**Proposed architecture, not an audited implementation.** Keep boundaries testable and contracts versioned before committing to advanced engines.

### Proposed dependency model and data flow

```mermaid
flowchart TD
  U[MUI: editor and research workspace] --> O[Experiment controller]
  O --> C[FGL Core: compile and compute]
  C --> S[Versioned mathematical result snapshot]
  S --> L[LRE: linked representations]
  L --> U
  S --> R[MRE: measures, comparisons, conjectures]
  R --> O
  C --> A[Public verification adapter]
  A --> V[MVF independent checks]
  B[Reference oracles and mathematical knowledge] --> V
  V --> E[Evidence and diagnostics]
  E --> U
```

#### Boundary contracts

| Producer | Consumer | Required payload |
|---|---|---|
| MUI | Compiler | Validated expression request, notation version, explicit symbol roles |
| Compiler | Core engine | Typed expression IR, domain, shapes, dependency graph |
| Core | Experiment controller | Mathematical objects, algorithm status, numerical diagnostics |
| Controller | LRE | Immutable snapshot ID, object IDs, parameter and sample arrays, plot semantics |
| Controller | MRE | Experiment configuration, measurements, provenance, comparison controls |
| MVF | Controller/MUI | Named check results, errors, thresholds, assumptions and evidence |

The arrows are conceptual dependency and message directions, not a mandate to implement each subsystem as a separate network service. A modular monolith is a sensible initial choice: Python packages in one backend process, a local web frontend, and isolated workers only for costly or untrusted computations. Keep scientific modules callable directly from notebooks and tests without a running browser. Separate process boundaries may become useful for concurrency, resource control and heavy jobs, but premature distributed architecture would introduce operational complexity.

#### Mathematical result envelope

Each computation should carry an operation ID, contract version, input references, result payload, assumptions, algorithm identity, precision, completion status and diagnostic records. It should also identify whether verification is pending, passed, failed or unavailable. An approximate result can pass an appropriate numerical contract; neither approximation nor verification status should be reduced to a decorative checkmark.

#### State, persistence and dependency invalidation

A change to a model definition invalidates derived predictions, residuals, landscapes, contours and instruments that depend on it. The controller should compute a new revision, prevent stale asynchronous results from overwriting it, then commit a coherent state. Data and experiment configurations should be immutable or content-addressed where practical, so that replay does not rely on mutable global variables. Store the calculation configuration separately from presentation choices such as line colors and layout.

#### Architectural acceptance

An isolated unit test can call a core engine without React, Plotly or database access. An MVF oracle can run without importing the production evaluator. A renderer can consume a saved snapshot without recomputing the mathematical model. An MRE experiment can be replayed from a manifest. These are proposed architectural tests that establish meaningful separation rather than simply using different folder names.

---

<a id="note-13"></a>

## 13 | Subsystem inventory: mathematical foundations and error geometry
Source: P07; groups 01 and 02 from the initial inventory.

**01 — Mathematical foundations (8):** function registration; function composition; domain and codomain validation; scalar, vector and tensor representations; parameter constraints; parameter sampling; coordinate systems; numerical precision management.

These support the compiler, computation and research layers. The foundation must distinguish independent variables, fixed values, free parameters, shapes, domains, types and assumptions. Functions should be registered with explicit evaluation semantics; composition validates compatibility. Parameter constraints (e.g. σ positive) must apply to every engine and client input. Numerical precision is part of the computation contract.

**02 — Error and distance geometry (8):** loss function registry; distance metric registry; residual vector computation; loss landscape generation; level-set extraction; iso-loss trajectory tracking; contour topology analysis; model manifold construction.

The error engine should compare like objects and report the residual vector, objective definition and sampling policy. The loss landscape evaluates a scalar measurement over a parameter domain. Level-set extraction returns components and diagnostics, while trajectory tracking follows a selected component under explicit constraints. Model-manifold construction maps parameter points into prediction space; topology analysis must recognize limitations of finite sampling.

Dependencies: foundations precede losses, sampling and contour extraction. The Gaussian experiment requires the function, parameter, sampling, loss, contour and trajectory capabilities. Analytical and independent verification must accompany each supported capability before it becomes a trusted research instrument.

### Proposed subsystem contracts and first implementations

| ID | Program | Input → output and first check |
|---|---|---|
| FND-01 | Function registry | ID, signature, evaluator → typed callable; duplicate ID and unknown function rejected |
| FND-02 | Composition | Compatible signatures → composed expression; reject incompatible shapes/domains |
| FND-03 | Domain validation | Expression + proposed values → admissibility and reasons; reject nonpositive Gaussian sigma |
| FND-04 | Object representation | Scalar/vector/tensor data + shape and dtype → validated typed object; no silent broadcasting |
| FND-05 | Parameter constraints | Symbol roles, bounds, constraints → validated parameter state; enforce bounds everywhere |
| FND-06 | Sampling | Domain and resolution → ordered sample grid with metadata; endpoint and length tests |
| FND-07 | Coordinates | Coordinate definition and transform → coordinate-aware values; round-trip for supported invertible maps |
| FND-08 | Precision | Requested policy → numeric backend/dtype configuration; disclose unsupported modes |
| ERR-01 | Loss registry | Prediction, reference, objective → scalar result plus objective metadata |
| ERR-02 | Metric registry | Compatible objects → distance/divergence with declared axioms and domain |
| ERR-03 | Residuals | Same-shaped aligned vectors → signed residuals and component contributions |
| ERR-04 | Landscape | Parameter grid + objective → sampled scalar grid and invalid-domain mask |
| ERR-05 | Level sets | Scalar field + target + domain → components, residuals and resolution diagnostics |
| ERR-06 | Iso-loss tracking | Component + initial state + path rule → verified trajectory samples |
| ERR-07 | Contour topology | Candidate curves → open/closed components and detected ambiguities |
| ERR-08 | Model manifold | Parameter samples → prediction samples and local rank metadata where available |

The IDs are proposed additions to help the backlog become traceable. Each program must eventually receive its own full engine contract or a clearly identified sub-contract. The registry should distinguish ordinary functions, operators, objectives and probability-specific quantities; a generic callable is not enough to describe mathematical assumptions.

#### Example vertical slice

```mermaid
flowchart LR
  P[Parameter state] --> E[Gaussian evaluator]
  X[Sample grid] --> E
  E --> R[Residual engine]
  Y[Observed vector] --> R
  R --> L[SSR evaluator]
  L --> G[Grid of loss values]
  G --> C[Contour extraction and refinement]
  C --> T[Trajectory]
```

The first supported model can be an explicit Gaussian PDF, with one independent scalar coordinate and two constrained parameters. The core evaluator should not assume that every function is Gaussian or that every parameter is a scalar forever. However, the initial schema can support only the types necessary for the vertical slice and reject unsupported structures transparently.

#### Domain and units discipline

Keep display-grid and objective-grid definitions separate; they may have different resolutions. A prediction vector must identify the coordinates used to produce it. If an observed vector has an associated grid, do not align by index after a grid change without an explicit interpolation or resampling policy. Loss evaluation should reject mismatches or invoke a documented conversion, not silently compare incompatible quantities.

Precision management is cross-cutting: solver tolerance, dtype, input scale and numerical error must be passed through contracts. It does not imply that every backend supports arbitrary precision or that converting a rounded input to a high-precision number recovers information lost earlier.

---

<a id="note-14"></a>

## 14 | Subsystem inventory: calculus and spectral geometry
Source: P07; groups 03 and 04.

**03 — Differential mathematics (10):** numerical differentiation; symbolic differentiation; automatic differentiation; gradient computation; Jacobian matrices; Hessian matrices; directional derivatives; tangent and normal spaces; curvature estimation; Taylor approximations.

The system must choose applicable differentiation strategies and disclose prerequisites: differentiability, domains, shapes and numerical scale. The gradient describes a scalar objective in a coordinate system; the Jacobian maps input perturbations to output perturbations; the Hessian captures second derivatives. Tangent, normal and curvature instruments consume verified derivatives, with explicit conventions and checks around degenerate points. Taylor approximations need an expansion point, order and scope of validity.

**04 — Linear algebra and spectral geometry (8):** eigenvalue decomposition; singular value decomposition; matrix transformations; basis transformations; rank and null-space analysis; condition-number analysis; principal component analysis; sensitivity directions.

These support Hessian interpretation, induced metrics, parameter sensitivity, dimensionality reduction and optimization. Mathematical contracts must distinguish symmetric from general matrices, rank estimates from exact rank, and eigenvectors with nonunique directions from unique results. Verify decompositions through reconstruction, orthogonality and residual checks rather than comparing arbitrary eigenvector signs.

Dependencies: both groups rely on the typed mathematical foundation. Geometry and optimization may depend on both. Use independent derivative calculations and known quadratic forms as initial benchmarks. Avoid assuming one fixed precision or tolerance works across all operations.

### Program-level specification candidates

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

#### Example analytical benchmark

For the scalar quadratic x squared plus nine y squared, the gradient is (2x, 18y) and the Hessian is the diagonal matrix with entries 2 and 18. Rotating the underlying quadratic introduces off-diagonal terms, so a test suite containing only diagonal matrices would not detect an implementation that omits mixed derivatives. Use symmetric matrices with both positive and negative eigenvalues, repeated eigenvalues and nearly zero eigenvalues. A repeated eigenvalue makes individual eigenvectors nonunique; compare invariant subspaces or residuals instead of expecting a particular basis.

![Level-set geometry of the analytical benchmarks](FGL_Project_Notes_Expanded/assets/level_set_families.png)

#### Dependency and implementation order

Start with well-defined arrays and scalar fields, analytical derivatives, then finite-difference references and a supported AD backend. Verify Jacobians before building induced metrics. Verify Hessians and decompositions before classifying stationary points. Curvature should follow regularity and derivative contracts, not merely a graph-based curvature heuristic.

Every derivative result should indicate which variables were differentiated, which were held fixed, the output ordering, algorithm, precision and assumptions. If an expression is nondifferentiable at the evaluation point, do not automatically interpret an AD convention or numerical approximation as a classical derivative. One-sided derivatives and subgradients are separate mathematical objects.

---

<a id="note-15"></a>

## 15 | Subsystem inventory: symmetry, manifolds and topology
Source: P07; groups 05 and 06.

**05 — Symmetry and invariance (9):** candidate symmetry discovery; transformation composition; transformation verification; invariant quantity detection; conservation laws; continuous transformation flows; coordinate normalization; local symmetry analysis; equivalence classes.

Candidate transformations should declare their domains, invertibility and preservation conditions. Numerical discovery produces candidates and evidence rather than universal proofs. Distinguish local from global symmetry, and structural invariants from accidental correlations. Continuous flows require integration and drift checks; coordinate normalization must retain the forward/inverse mapping and its limitations.

**06 — Manifold geometry and topology (9):** induced metric tensors; local coordinate charts; tangent spaces; geodesic computation; intrinsic versus extrinsic distances; manifold curvature; critical-point classification; connected-component analysis; topological transitions.

Use explicit rank and regularity assumptions for model manifolds. A full-rank mapping can induce a positive-definite metric locally; rank deficiency may make it degenerate. Distinguish distance along a manifold from ambient Euclidean distance. A sampled surface cannot automatically certify complete topology. Geodesic algorithms should state local/global assumptions and convergence conditions.

Dependencies: calculus, linear algebra, scalar/vector representations, numerical solvers and contour extraction. Initial scope should focus on regular, low-dimensional examples. Higher-dimensional geometry and automated symmetry detection remain later research work.

### Proposed contracts for the advanced geometry engines

| Subsystem | Required input, output and scope |
|---|---|
| Candidate symmetry discovery | Function family and candidate transformations; return hypotheses, never unqualified proof |
| Transformation composition | Compatible maps; composed map with domain and inverse conditions |
| Transformation verification | Map and invariant; symbolic proof or bounded numerical evidence |
| Invariant detection | Trajectory and instruments; estimated variation and counterexamples |
| Conservation laws | Dynamical system and candidate quantity; derivative identity or drift evidence |
| Continuous flows | Vector field, initial state, time interval; trajectory with solver diagnostics |
| Coordinate normalization | Local map and assumptions; transformed coordinates and validation |
| Local symmetry analysis | Neighborhood, transformation and scale; explicitly local evidence |
| Equivalence classes | Declared relation; distinguish sampled equal-value groups from exhaustive classes |
| Metric tensor | Smooth model Jacobian or metric expression; symmetric positive-definite check where required |
| Coordinate charts | Domain and map; local inverse/rank evidence |
| Tangent spaces | Regular map and point; basis, rank and residual checks |
| Geodesics | Metric, endpoints or initial conditions; numerical path and solver limitations |
| Intrinsic/extrinsic distance | Metric/path definition versus ambient distance; distinguish the two |
| Curvature | Differentiable metric or immersion; specify curvature convention and valid dimensions |
| Critical points | Derivative and domain conditions; classification or inconclusive |
| Connected components | Sampled representation or certified method; report resolution/completeness scope |
| Topological transitions | Parameter/level sweep; component changes with evidence and unresolved cases |

#### Dependency graph

```mermaid
flowchart LR
  D[Verified derivatives] --> J[Rank and tangent spaces]
  J --> G[Induced metric]
  G --> C[Curvature and geodesics]
  D --> P[Critical point analysis]
  P --> T[Level-set topology]
  X[Transformation registry] --> V[Invariance verification]
  D --> V
  V --> F[Conservative flows]
```

The first supported manifold is the image of a two-parameter model under evaluation on a fixed grid. Its local immersion property depends on the rank of its Jacobian; the image need not be globally embedded or one-to-one. An intrinsic distance is measured along the manifold according to a specified metric, whereas ambient Euclidean distance compares points directly. Geodesics require a properly defined metric and a solver with boundary/initial-condition semantics. Straight lines in an arbitrary 2D projection are not necessarily geodesics.

#### Release boundaries

Initial releases should support prescribed transformations with independently checkable invariants, not arbitrary automatic discovery. A later topology module can begin with sampled connected components in two dimensions, explicitly separate from certified completeness. Before accepting advanced engines, benchmark against objects whose geometry is known (plane, circle, sphere patches and simple graph surfaces) and document coordinate singularities. These are proposed research milestones, not present implementations.

---

<a id="note-16"></a>

## 16 | Subsystem inventory: optimization and research infrastructure
Source: P07; groups 07 and 08.

**07 — Optimization and neural networks (9):** gradient descent; Newton's method; Gauss–Newton methods; natural gradient descent; constrained optimization; saddle-point detection; optimization trajectory comparison; neural-network parameter exploration; loss landscape projections.

An optimization experiment should identify the objective, domain, parameterization, algorithm and settings. Record the actual update rule, objective history, step sizes, gradient norms and convergence/failure states. Do not promise every iteration decreases loss unless the selected method and conditions support it. Natural-gradient implementations need an explicitly defined metric and behavior under singularity. Neural-network slices and projections should disclose which parameters/directions are held fixed and which geometry is lost.

**08 — Research infrastructure (10):** experiment configuration; reproducible random seeds; mathematical verification; experiment comparison; dataset management; interactive visualization; animation generation; research report exports; performance benchmarking; automated regression testing.

This group provides repeatable experiment execution, inputs, outputs, versions and evidence. Keep results distinct from rendering and record all transformations. Users should compare experiment runs with controlled differences and export findings, assumptions and counterexamples.

The original response claimed 71 subsystems. Counting the enumerated groups gives 8 + 8 + 10 + 8 + 9 + 9 + 9 + 10 = 71; the item counts are retained here. Some capabilities overlap and can share implementations without losing their contracts.

### Optimization and neural-network implementation candidates

| Program | Initial scope and verification |
|---|---|
| Gradient descent | Explicit step rule and learning rate; verify update direction and exact simple steps |
| Newton method | Solve Hessian system with singularity handling; known quadratic reaches stationary point under valid conditions |
| Gauss–Newton | Least-squares residual Jacobian; compare against exact Hessian at a perfect fit |
| Natural gradient | Valid metric and solve policy; reject or disclose singular metric/regularization |
| Constrained optimization | Bounds and selected constraint types; feasibility and stationarity diagnostics |
| Saddle detection | Critical-point criteria plus Hessian inertia; degenerate points remain inconclusive |
| Trajectory comparison | Common objective and starting point; record per-step parameters, loss, evaluations and cost |
| Neural parameter exploration | Small models with explicit parameter vector ordering and frozen data |
| Loss projection | Clearly labeled slices or projections, reference point, directions and scaling |

A gradient-descent update does not guarantee monotonic loss for arbitrary step sizes. The test should verify the specified update rule and any monotonicity conditions that the algorithm actually promises. Newton's method can move toward a saddle or fail when the Hessian is singular. Gauss–Newton uses a residual structure and is not a general replacement for Newton's method. Natural gradient depends on the metric used; regularization changes the numerical operation and must be disclosed.

#### Research infrastructure work products

| Program | Artifact or service |
|---|---|
| Experiment configuration | Versioned manifest with all mathematical and numerical settings |
| Reproducible seeds | Explicit random-state controls and backend determinism caveats |
| Mathematical verification | Named check results and evidence through MVF |
| Experiment comparison | Aligned variables, controlled differences and recorded metrics |
| Dataset management | Immutable dataset reference/hash, units, schema and transformation history |
| Interactive visualization | State-bound rendering payloads and interaction commands |
| Animation generation | Reproducible frame sequence and export settings |
| Research exports | Markdown/notebook, data, plots and limitations |
| Performance benchmarking | Runtime, memory, hardware, problem size, repeated measurements |
| Regression testing | Saved counterexamples and fixed expected relationships |

Neural-network exploration should initially use tiny deterministic networks so that parameters and predictions can be inspected. A two-dimensional slice through a high-dimensional loss landscape fixes all remaining directions; it does not describe the full landscape. A projection or PCA representation has different semantics from a slice. Every figure should label which operation was applied, the reference point and direction normalization.

For reproducibility, a random seed alone is insufficient: library versions, hardware/backend, dtype, data order, preprocessing and nondeterministic operations may also matter. Start with CPU numerical tests and add backend-specific evidence only when supported.

---

<a id="note-17"></a>

## 17 | Desmos-style mathematical user interface
Source: P08; interface mockup and editor requirements.

The user specifically requested copying the Desmos mathematical input experience, including live formatting. The proposal is a local browser-based workspace on Mac with a React/TypeScript frontend and Python backend, rather than a Pygame-only application. Reproduce the interaction behavior closely without copying proprietary application code, branding or unrelated protected assets.

Layout: expression list on the left; configurable linked views on the right/below; optional parameter sliders, experiment transport controls and a verification panel. Proposed tabs: Workspace, Functions, Geometry, Symmetry, Calculus, Experiments, Verification. Expressions are editable objects with stable identifiers, colors, dependencies and visibility. View panels are not limited to graphs: matrices, fields, manifolds, proof obligations and diagnostics may be relevant.

Editing should support nested fractions, exponents, radicals, Greek symbols, sums, integrals, partial derivatives, gradients, matrices, vector norms and limits. Proposed keystroke examples: `x^2`, `1/2`, `sqrt(x)`, `mu`, `sigma`, `sum`, `int`, `partial`, `grad`, `matrix`, `norm(v)`, `limit`. Some shortcuts need custom extensions. Live formatting should preserve cursor movement and valid intermediate editing states.

Each expression should have an expandable inspector showing English pronunciation, mathematical meaning, object type, shape/dimensions, assumptions and dependencies. Invalid or incomplete expressions must not execute; show actionable errors rather than stale or fabricated values.

The mockup in the conversation is a concept, not a working interface. Test editor candidates before committing.

### Proposed editor and research workspace layout

![Proposed local laboratory prototype screenshot; not an audited implementation](FGL_Project_Notes_Expanded/assets/lab_preview.png)

The conversation's Desmos-inspired mockup contained an expression list on the left, a parameter contour and function view on the right, and a prediction-vector view below. Playback controls and a verification strip were included. The screenshot above is the earlier Matplotlib-style prototype, with model/loss selectors and motion controls; it uses 41 vector samples in the displayed example. It is not the proposed Desmos editor or evidence of a validated full laboratory.

The mathematical editor should allow typing ordinary expressions with immediate structured formatting. Candidate shortcuts include `x^2`, `1/2`, `sqrt(x)`, `mu`, `sigma`, `sum`, `int`, `partial`, `grad`, `matrix`, `norm(v)` and `limit`. The desired behavior includes correct cursor navigation in nested fractions, superscripts, subscripts, roots and grouped arguments. Some shortcuts and advanced symbols will require custom extensions.

| Workspace region | Interaction and information |
|---|---|
| Expression list | Add, edit, duplicate, reorder, disable or delete mathematical definitions; show dependency errors |
| Parameter controls | Declare role, value, range, unit and constraint; slider or direct typed value |
| Object inspector | Type, dimensions, domain, definition, pronunciation, dependencies and valid instruments |
| Linked views | Plot, contour, vectors, residuals, derivatives, fields and other compatible representations |
| Experiment controls | Choose candidate, trajectory, play/pause, scrub, compare and export |
| Verification drawer | Display computed target residual, assumptions, approximation status and check details |
| Research notebook | Save observation, conjecture, evidence, counterexample and experiment reference |

#### Interaction example: define the Gaussian

The user types a function definition in mathematical notation. The editor renders fractions, exponents and Greek letters, and the compiler identifies a function with independent variable x and parameter symbols mu and sigma. The user confirms those roles and sets sigma's valid domain. A reference distribution and sampling grid are declared separately. The application derives predictions and offers a compatible loss operation. If the user defines an unknown symbol, the system asks for its role or marks it unresolved rather than guessing a numerical value.

#### Important usability requirements

Incomplete expressions should remain editable without triggering false mathematical errors; distinguish a transient draft from a committed invalid expression. Debounce expensive evaluations, cancel outdated jobs, and show pending state. Support keyboard-first editing, accessible names, undo/redo, copy/paste of supported LaTeX and visible mathematical assumptions. An expression should have an optional English reading, especially for derivatives, matrices and nested notation. Never use color alone to identify A/B or indicate verification outcome.

Desmos is the interaction model, not a requirement to reproduce its proprietary code, branding or exact visual identity. The first editor prototype should test the practical typing experience before the entire frontend is built.

---

<a id="note-18"></a>

## 18 | Editor candidates and proposed technology stack
Source: P08; software recommendations and reference links.

The earlier response identified DesQuill, described as Desmos's open-source MathQuill fork/rewrite under MPL 2.0, as the closest starting point. MathQuill and MathLive are alternatives. Prototype DesQuill and MathLive side by side; test typing, deletion, navigation, selection, paste, shortcuts, accessibility, LaTeX round-trips and extension hooks. Review actual licenses and dependency terms before integration; these recommendations are recorded from the conversation, not freshly verified licensing findings.

Links: https://github.com/desmosinc/desquill ; https://github.com/mathquill/mathquill ; https://mathlive.io/mathfield/ .

| Layer | Proposed technology |
|---|---|
| Frontend | React + TypeScript |
| Editor | DesQuill or MathLive |
| Parser | Lark or dedicated grammar |
| Mathematical IR | Own versioned typed AST/IR |
| Backend | FastAPI |
| Numerical | NumPy, SciPy |
| Symbolic | SymPy |
| Automatic differentiation | JAX |
| High precision | mpmath |
| Neural networks | PyTorch and/or JAX |
| Graphics | Plotly; later WebGL |
| Contour extraction | ContourPy |
| Animation | Matplotlib + FFmpeg |
| Storage | SQLite + numerical array files |
| Testing | pytest, Hypothesis, Playwright |

Pygame remains an optional specialized renderer, not the scientific foundation or entire interface. Reuse mature libraries while owning the mathematical object contracts, semantics, verification and linked experiment architecture. Dependency versions, compatibility with the user's Mac and actual editor suitability remain open decisions.

### Technology selection and prototype criteria

| Layer | Candidate | Why it belongs there |
|---|---|---|
| Frontend | React + TypeScript | Component-based workspace and typed interaction state |
| Math input | DesQuill / MathLive / MathQuill | Structured live math editing rather than plain text rendering |
| Grammar | Lark or dedicated parser | Explicit supported syntax, diagnostics and deterministic parsing |
| Backend | FastAPI | Validated local API and computation-job coordination |
| Numeric | NumPy, SciPy | Arrays, solvers and standard scientific algorithms |
| Symbolic | SymPy | Symbolic expressions, differentiation and supported algebra |
| AD | JAX | Differentiation of supported computation graphs |
| Reference precision | mpmath | Independent high-precision calculations |
| Neural models | PyTorch and/or JAX | Tensor-based model evaluation and training experiments |
| Graphics | Plotly; later WebGL as needed | Interactive scientific views |
| Export | Matplotlib, FFmpeg | Reproducible graphics and video |
| Storage | SQLite and numerical array files | Local metadata, manifests and larger arrays |
| Tests | pytest, Hypothesis, Playwright | Unit/property tests and browser integration |

The stack is a proposal. A dependency's presence does not establish that it is compatible with the current Mac, browser, Python version or license requirements. Select supported versions, record license obligations, and use lockfiles. DesQuill was identified in the conversation as Desmos's public MPL-2.0 equation editor; confirm repository status, integration API and license details before adoption. The relevant links are preserved from the discussion, not newly verified in this edition.

#### Editor bake-off plan

Build the same small interface with DesQuill and MathLive: one editable expression, live LaTeX output, external value update, symbol shortcut and diagnostic overlay. Test keyboard navigation through a nested fraction/exponent; editing Greek symbols; pasting supported and unsupported notation; undo/redo; accessibility; multiple expressions; editor lifecycle cleanup; integration with React; mobile/desktop behavior if required. Capture what the editor emits, because the compiler must consume a stable representation. Measure implementation effort and customization constraints, not merely appearance.

#### Local deployment model

Start with one local development backend and frontend. Bind the local API to loopback unless remote access is intentionally configured; validate origins, requests and resource limits. Do not embed secrets in frontend code. A math editor is not a secure execution sandbox: the backend must independently validate every expression and data request even if the client claims it is valid.

#### Selection decision record

Record each choice, alternatives, supported scope, trade-offs, prototype evidence and migration plan. In particular, using SymPy or JAX for production calculations does not mean using the same backend as the sole reference oracle. Use independent formulas and methods wherever possible. Keep dependencies behind adapters so that changing a library does not alter public mathematical contracts silently.

---

<a id="note-19"></a>

## 19 | Mathematical compiler, typed objects and dependency graph
Source: P08; input pipeline and object taxonomy.

Pipeline: keystrokes → live equation editor → LaTeX or structured notation → tokenizer/parser → abstract syntax tree (AST) → semantic analysis → versioned mathematical intermediate representation (IR) → execution planner → numerical/symbolic/AD backends → verification and visualization.

Example: f(x,y) = x² + 9y² (f of x and y equals x squared plus nine y squared). The expression tree has an Add root, a Power(x,2) left branch, and a Multiply(9,Power(y,2)) right branch. The IR should capture scope, symbols, shapes and domains rather than blindly interpret display syntax.

Object categories: scalar/multivariable/vector-valued functions, implicit relations, parameterized models, piecewise functions, constraints, matrices/tensors, differential equations, distributions, operators, optimization problems, functionals and transformations. Support progressively; parser capability must be explicit rather than implying all notation is immediately executable.

Semantic analysis resolves independent variables, parameters, constants, function calls, domains, dimensions, units where supported, and dependencies. A dependency graph invalidates downstream expressions and views on edits, detects cycles and enables safe incremental recalculation. Ambiguous notation and unsupported operations need diagnostic feedback.

Security requirements: never pass raw user math into unrestricted Python `eval`, shell commands or unsafe symbolic parsing. Use allowlisted tokens, functions and AST nodes, validate all boundaries, cap expression depth, computation size and time, isolate expensive jobs, reject cycles, and sanitize imported data and expressions. Apply client and server validation; client checks alone are insufficient.

### Compiler and semantic model

```mermaid
flowchart TD
  E[Editable math notation] --> L[Normalized input and token stream]
  L --> P[Parser and syntax tree]
  P --> S[Semantic analysis and symbol table]
  S --> I[Versioned typed intermediate representation]
  I --> D[Dependency graph and execution planning]
  D --> B[Allowlisted numerical or symbolic backend]
  B --> O[Result envelope and verification]
  P --> X[Diagnostic with source location]
  S --> X
```

For the example f(x,y) equals x squared plus nine y squared, the right-hand expression becomes an Add node with a Power(x,2) child and a Multiply(9,Power(y,2)) child. These nodes represent mathematical structure rather than executable arbitrary source code. The typed representation should also carry source locations so a diagnostic can highlight the exact offending portion of an equation.

#### Proposed initial expression object schema

| Field | Meaning |
|---|---|
| Expression ID/revision | Stable identity with edit version |
| Original notation | User-visible editable representation |
| Parsed structure | Allowlisted operation nodes and literal values |
| Symbol table | Independent variables, parameters, constants, defined functions and roles |
| Type and shape | Scalar/vector/matrix and dimensions where supported |
| Domain and assumptions | Explicit restrictions such as sigma positive |
| Dependencies | References to other defined expressions and data |
| Numeric policy | Backend/precision requirements where relevant |
| Status and diagnostics | Draft, valid, unresolved, invalid or unsupported |

The syntax may distinguish a function definition, an equation to solve, an implicit relationship to plot and a constraint. An equality sign is not always an assignment. Likewise, `xy` can be a product or an identifier depending on the grammar; the notation policy must be documented. Bound variables inside sums and integrals require scope handling so they do not accidentally capture unrelated global symbols. The first grammar can support arithmetic, powers, selected elementary functions and named scalar parameters; add integrals, derivatives, piecewise expressions and tensors only with explicit semantics and tests.

#### Dependency and security requirements

Reject dependency cycles and unresolved symbols at commit time. Recalculate affected descendants in topological order; keep previous valid revisions separate from pending or failed ones. Validate every API request, including imported project files, data sizes, nested AST depth, numeric literals, identifiers and parameter limits. Do not use unrestricted `eval`, `exec`, dynamic imports, attribute lookup or arbitrary code execution from input. Even symbolic parsing libraries can have unsafe evaluation pathways; use a controlled grammar and construct approved expression nodes directly. Apply bounded execution, cancellation, memory/time limits and restricted workers where necessary.

#### Verification gate

Use a golden corpus of accepted notation, expected ASTs, invalid/ambiguous inputs, domain cases and malicious payloads. Round-trip supported expressions through the renderer and parser where the contract requires it. Compare mathematical evaluations against independent references, and test edit sequences that invalidate dependencies or introduce cycles. Correct formatting alone does not establish correct semantic interpretation.

---

<a id="note-20"></a>

## 20 | Universal engine contract and result semantics
Source: P07–P08; executable mathematical specification.

Every engine contract should contain 14 sections:

1. Identity: ID, name, version, ownership, dependencies.
2. Mathematical specification: definitions, formulas, theorems and references.
3. Assumptions: smoothness, regularity, domains, dimensions and prerequisites.
4. Input: types, shapes, units and constraints.
5. Output: objects, guarantees, diagnostics and supported meaning.
6. Algorithm: method, assumptions and limitations.
7. Numerical: precision, conditioning, tolerances and errors.
8. Invariance: supported structure-preserving relationships.
9. Failure: invalid/unsupported inputs and nonconvergence.
10. Verification: analytical benchmarks, independent methods, properties.
11. Visualization: correspondence of numerical values to representations.
12. Performance: supported problem sizes and resource budgets.
13. Reproducibility: configurations, seeds, versions and provenance.
14. Acceptance: required evidence and release gates.

Use a machine-readable schema alongside a human-readable mathematical explanation. The schema must be independently versioned; changes require corresponding test and migration review. Contracts define the boundary of supported mathematics, not universal correctness.

Proposed result statuses from the conversation: Verified (passed applicable named checks), Approximate (numerical estimate with limitations), Inconclusive (insufficient evidence), Unsupported (outside contract), Failed (violated requirement). These concepts can overlap: an approximate result may pass verification. A useful design refinement is to represent numerical nature and verification outcome as separate fields instead of forcing a single status.

Never report a failed or inconclusive computation as established truth. Store assumptions, errors and evidence with each output.

### Proposed executable contract structure

The human-readable fourteen-section contract can be paired with machine-readable fields. The following sketch is illustrative, not a final JSON Schema or executable configuration:

```yaml
## Stable identity connects implementation, tests and research evidence.
engine_id: GEO-LS-001
## Contract changes require explicit versioning and migration review.
contract_version: 0.1.0
## Scope prevents unsupported mathematics from being advertised as valid.
supported_scope: bounded_2d_regular_level_sets
## Each assumption must be checked, justified or disclosed as unverified.
assumptions: [real_scalar_field, bounded_domain, regular_target_level]
## References point to independently maintained mathematical facts.
mathematical_facts: [THM-CALC-001]
## Each test ID refers to a concrete verification specification.
required_checks: [LS-001, LS-002, LS-008, LS-009]
## Accuracy requirements are operation-specific, not one global epsilon.
numerical_policy: level_set_residual_and_geometry_v1
## Failure behavior is part of the mathematical public interface.
allowed_outcomes: [success, partial, invalid_input, unsupported, nonconvergence]
```

A complete schema should express required input types and shapes, allowed domains, output types, algorithm identities, independent references, error policies and acceptance checks. A prose definition is still necessary for conditions not directly representable by a schema; for example, a function may be mathematically smooth without the program being able to certify that from an arbitrary expression. Mark which assumptions are syntactically checked, numerically investigated, supplied by the user or mathematically established.

#### Separate result dimensions (proposed refinement)

| Field | Values or information |
|---|---|
| Execution status | Success, partial, invalid input, unsupported, cancelled, failed |
| Mathematical nature | Exact symbolic, numerical approximation, sampled representation, heuristic candidate |
| Verification status | Not run, passed applicable checks, failed, inconclusive, unavailable |
| Scope | Domain, dimensions, assumptions and algorithm limitations |
| Evidence | Individual check IDs, residuals, thresholds, reference versions and reproducibility data |

For example, a contour polyline may have execution success, numerical-approximation nature and passed residual checks, while completeness remains inconclusive. This is more informative than labeling it simply “verified.” Avoid words such as “certified” unless a defined certification method actually ran.

#### Contract workflow

Draft the mathematical definition and prerequisites; review against known cases; create a machine-readable contract; implement independent references and adversarial tests; implement the engine; execute the acceptance suite; record evidence and limitations. Contract changes affecting numerical behavior, assumptions or supported scope require a new review and regression run. Consumers should not infer unstated guarantees from an implementation detail.

A contract is complete for an initial release when a different developer could implement the stated operation and another developer could independently determine whether it satisfies the supported mathematics. It need not cover every extension of the concept. The Level-Set Engine is the first concrete example in Note 21.

---

<a id="note-21"></a>

## 21 | GEO-LS-001: Level-Set Engine contract
Source: P07–P08; concrete proposed first geometry engine.

$$S_c=\{\mathbf x\in D:f(\mathbf x)=c\}$$
Read: S sub c is the set of x vectors in domain D such that f of x equals c.

Initial scope: scalar function over a bounded two-dimensional domain, specified target c, sampling resolution and tolerance. Preconditions include evaluability and valid domain. Start with regular level sets; singular sets receive explicit special handling or unsupported diagnostics.

Outputs: approximated coordinates, component IDs, open/closed information, residuals, convergence diagnostics and resolution limitations. Internal modules: domain sampler, grid evaluator, contour extractor, root finder, adaptive refinement, component detector, trajectory generator and independent error verifier. Proposed implementation uses ContourPy candidate extraction then numerical refinement and independent residual checks.

Acceptance suite: LS-001 circle (one closed component), LS-002 ellipse (axis ratio), LS-003 hyperbola (open branches in chosen domain), LS-004 separated double wells (two components), LS-005 critical saddle crossing (detected or unsupported), LS-006 constant function (whole domain or empty set), LS-007 invalid domain (rejection), LS-008 Gaussian SSR (constant loss), LS-009 grid refinement, LS-010 transformed reference contours, LS-011 narrow unresolved component (limitations where detected).

For the Gaussian benchmark, the earlier proposal suggested absolute SSR residual tolerance 1e-10 for refined points, separate from the existing animation's 1e-11 assertion. Both are example-specific. Measure geometric error and topology separately; low residuals do not prove contour completeness. Finite sampling cannot certify absence of components without stronger assumptions or certified bounds.

### Proposed algorithm, result schema and numerical gates

```mermaid
flowchart TD
  A[Validate scalar field, target and domain] --> B[Sample grid with invalid-domain mask]
  B --> C[Extract candidate contour components]
  C --> D[Refine candidate points]
  D --> E[Independently evaluate residuals]
  E --> F[Check closure, endpoints and topology]
  F --> G[Repeat at refined resolution]
  G --> H[Return components and scoped evidence]
```

The initial contract is bounded two-dimensional regular contours. A grid-based extractor such as ContourPy can identify candidate polylines; numerical refinement can improve their vertices. Refinement must preserve domain constraints and should not silently merge disconnected components. Output should include component ID, ordered vertices, closure status, target level, computed residual per vertex, sampling resolution, bounding domain, invalid masks, refinement status and any detected ambiguities. Constant-level regions and critical crossings require special handling or explicit unsupported status; they are not ordinary regular curves.

![Computed examples of contours with different topology](FGL_Project_Notes_Expanded/assets/contour_topology.png)

#### Acceptance fixture detail

| Case | Example setup | Evidence expected |
|---|---|---|
| Circle | x²+y²=1 on [-2,2]² | One closed component; radius and residual errors |
| Ellipse | x²+9y²=1 | One closed component; extent ratio approximately 3:1 |
| Hyperbola | x²−y²=1 | Two open branches inside a suitable bounded domain |
| Double well | (x²−1)²+y²=0.25 | Two closed components |
| Critical saddle | x²−y²=0 | Crossing; explicitly detected or outside regular contract |
| Constant field | f=2 with c=2 or c=3 | Entire domain or empty; special case/status |
| Gaussian SSR | Original synthetic benchmark | Sampled contours satisfy independent reference SSR |
| Small component | Circle smaller than coarse grid cells | Demonstrate finite-resolution risk and report completeness limitations |

The circle equation reads x squared plus y squared equals one; the ellipse reads x squared plus nine y squared equals one; the hyperbola reads x squared minus y squared equals one; the double well reads x squared minus one, squared, plus y squared equals a quarter. These are proposed explicit benchmark instances for the earlier LS-001–LS-011 list.

For refined Gaussian vertices, begin with the proposed absolute loss residual threshold 1e-10, then review it against dtype and scale. A separate coordinate-space criterion (for example, distance to an analytic reference curve or a bidirectional sampled Hausdorff estimate) must test geometry. Test segment interiors as well as vertices because straight-line interpolation between exact contour points can leave the level set. Component count and closure checks supplement pointwise residuals. No finite grid can guarantee arbitrary-component completeness without additional bounds or certification; the engine must report the sampled nature of its result.

---

<a id="note-22"></a>

## 22 | Mathematical Verification Framework: architecture and independence
Source: P07–P08; verification system requirements.

The user requested a concrete modular test system as mathematically strong as the application. MVF is proposed as an independently installable Python package and should be reusable with adapters to other libraries. It must not merely call the same algorithm twice through two wrappers.

Eight engines: MVF-01 analytical; MVF-02 independent computational; MVF-03 mathematical property; MVF-04 metamorphic; MVF-05 accuracy/stability; MVF-06 edge/failure; MVF-07 visualization; MVF-08 mutation testing.

Shared infrastructure: theorem registry, benchmark repository, independent reference implementations, mathematical generators, tolerance policies, failure diagnostics, evidence/provenance, coverage analysis and orchestration. Tests access the application through documented public interfaces. Reference calculations should be separate from production implementation, including parsing where practical, to reduce correlated errors. Shared foundational libraries may still introduce common-mode faults; disclose dependencies.

The original five verification categories were analytical, independent computational, mathematical property, edge/failure and visualization. The expanded eight add metamorphic, numerical stability and mutation testing. These overlap in useful ways; a single benchmark can exercise multiple contracts.

Actionable baseline: a test case references engine/contract/theorem IDs, assumptions, inputs, expected output or property, comparator, tolerance, required evidence and result. CI executes suitable cases and blocks regressions. Missing oracle or untestable assumptions are recorded as gaps rather than passes. No finite suite guarantees all mathematics; use analytical arguments, independent review and explicit scope in addition to testing.

### Independent verification architecture and trust boundaries

```mermaid
flowchart TD
  C[Versioned engine contract] --> R[Verification runner]
  K[Reviewed theorem and benchmark registry] --> R
  G[Input generators] --> R
  R --> P[Production public adapter]
  R --> O[Independent oracle adapter]
  P --> V[Comparators and property checks]
  O --> V
  V --> E[Evidence records and diagnostics]
  E --> A[Release gate and human review]
```

The eight MVF engines are complementary evidence mechanisms. Analytical tests supply known answers; independent computations compare alternative methods; property tests check laws; metamorphic tests check transformations; numerical tests investigate precision and convergence; failure tests enforce valid scope; visual tests check correspondence and synchronization; mutation tests measure the ability to detect seeded mistakes. A single check may draw on multiple mechanisms, but its evidence and assumptions should remain explicit.

#### Proposed core MVF interfaces

| Interface | Responsibility |
|---|---|
| Contract loader | Validate version, scope and required verification IDs |
| Production adapter | Call a public engine without reading its private implementation |
| Oracle adapter | Calculate expected values by a genuinely different supported method |
| Generator | Produce admissible or deliberately invalid cases with known provenance |
| Comparator | Apply operation-specific scale and error policy |
| Check | Evaluate one named claim under explicit prerequisites |
| Runner | Execute, isolate, time and classify checks |
| Evidence store | Persist inputs, outputs, errors, versions and reproducible counterexamples |
| Gate evaluator | Decide whether the specified release evidence is sufficient |

A verification result should identify engine and contract versions, check ID, fixture ID, reference identity, seed if relevant, execution environment, expected relationship, observed result, discrepancy, tolerance and status. An unsupported oracle must be recorded as unavailable, not counted as passing. The independent oracle package should avoid production evaluator imports; dependency checks can enforce that rule. It may use shared low-level libraries, but shared dependencies can still introduce correlated errors, so analytical fixtures remain important.

#### Verification of verification

Create tiny correct and intentionally incorrect adapters for the runner. Verify that a wrong result, invalid assumption, unavailable oracle, timeout, malformed payload and failed comparator are classified correctly. Test evidence serialization and replay independently. Human review of mathematical statements and test design remains necessary: the framework cannot prove itself correct merely by running its own tests. The initial release should publish a coverage matrix of supported operations versus mandatory evidence, and avoid claiming coverage for functions outside that scope.

---

<a id="note-23"></a>

## 23 | Mathematical knowledge registry and reference evidence
Source: P08; theorem and benchmark registry design.

Create machine-readable entries for mathematical facts, definitions, identities and counterexamples. Each entry should include stable ID, name, theorem statement, prerequisite conditions, mathematical objects, expected relationship, applicable engines, numerical policy, invalid applications, reviewed reference or derivation, associated tests and evidence requirements.

Example THM-CALC-001: gradient orthogonality to regular level sets.

$$\nabla f(\mathbf x)^\top\mathbf v=0$$
Read: gradient of f at x transposed times tangent vector v equals zero.

Assumptions: differentiability, a regular level set (nonzero gradient), and v established as tangent. Verify a scale-aware orthogonality residual. Do not define a vector as tangent merely because the tested implementation returns it and then trust the same implementation to confirm orthogonality; use an independent analytical tangent or independent geometric check where possible.

This entry applies to calculus, geometry, level-set and symmetry engines. Evidence: inputs, derivatives, tangent vectors, dot product, numerical scale, precision and test results. Include counterexamples or unsupported cases when assumptions fail.

The registry is also a learning instrument: select a theorem to inspect notation pronunciation, definition, derivation, geometric interpretation, assumptions and dependent engines.

Implementation order: define schema, review foundational facts, version and reference them, connect test IDs, automate consistency checks, then expand as engines are introduced. Hundreds of entries may eventually be needed; do not claim they exist before they are authored and reviewed.

### Registry design and mathematical review

The registry is not an automatic theorem prover. It is a curated source of mathematical definitions and relationships that the verification and learning systems can use. Each entry should identify whether it is a definition, theorem, identity, sufficient condition, necessary condition, counterexample or numerical heuristic. A verified theorem statement is separate from the question of whether a particular experiment satisfies its prerequisites.

| Proposed ID | Fact | Important prerequisites |
|---|---|---|
| THM-CALC-001 | Gradient is normal to a regular level set | Differentiable scalar field, regular point, Euclidean coordinates |
| DEF-LOSS-001 | SSR equals squared Euclidean residual norm | Same-shaped finite real vectors |
| THM-PROB-001 | Gaussian PDF integrates to one | Full real domain, positive sigma |
| ID-LA-001 | Orthogonal linear maps preserve Euclidean norm | Real orthogonal matrix, compatible vector |
| ID-CALC-002 | Quadratic form derivative equals twice A times x | Real symmetric A |
| ID-GEO-001 | Induced metric is J transpose times J | Smooth map, full column rank for positive definiteness |
| THM-GEO-002 | Local Morse normal form | Smooth function, nondegenerate critical point |

#### Example registry record (proposed)

```yaml
## Stable identifiers connect statements with their verification checks.
fact_id: ID-LA-001
## The statement is human-reviewed independently of application algorithms.
statement: Orthogonal real matrices preserve the Euclidean vector norm.
## These are mathematical prerequisites rather than merely input types.
assumptions: [real_square_matrix, orthogonal_matrix, compatible_vector]
## The scope determines which engines may cite the fact in evidence.
related_engines: [matrix_transform, metric, metamorphic_verification]
## References should be recorded with edition and page or theorem number when available.
review_status: draft_pending_reference_review
```

For every theorem, store notation, English pronunciation, precise statement, assumptions, a derivation or reviewed reference, valid examples, counterexamples when assumptions are removed, related engine contracts and executable test relations. A registry version must not silently change an existing test's mathematical meaning. New entries undergo mathematical review, then review of whether the proposed computational assertion follows from the stated fact.

The registry should help you study, too. Selecting a metric or derivative instrument could expose the fact on which its check depends, show a small example, list related concepts and explain why certain inputs are invalid. This connects the knowledge base to the research workflow without implying that a machine-readable registry can decide arbitrary mathematical truth.

---

<a id="note-24"></a>

## 24 | MVF-01: analytical benchmarks and manufactured solutions
Source: P07–P08; analytical verification.

Use known mathematical solutions rather than only expected values generated by production code. Benchmark families: constants (zero derivatives/degeneracy), linear functions, quadratic forms, polynomials, trigonometric functions, Gaussian densities, Rosenbrock, saddle functions, piecewise functions, multimodal functions, rational functions and matrix transformations. Include exact domains and appropriate assumptions.

For the quadratic bowl f(x,y)=x²+9y², the gradient is (2x,18y), Hessian diag(2,18), minimum (0,0), eigenvalues 2 and 18, Hessian eigenvalue ratio 9, contour semiaxis ratio 3:1 and strict convexity. The earlier response called 9 a curvature ratio; here it is specifically the ratio of Hessian eigenvalues (not necessarily curvature of the contour itself).

For symmetric A:

$$f(\mathbf x)=\mathbf x^\top A\mathbf x,\qquad \nabla f=2A\mathbf x,\qquad H=2A$$
Read: f of x equals x transpose A x; gradient equals two A x; Hessian equals two A.

Generate symmetric matrices with controlled spectra, dimensions, rotations, signs and conditioning. Their known derivatives test cross-terms, critical-point classifications and sensitivity. The method of manufactured solutions constructs a problem around a known solution, giving controlled test cases.

Initial deliverable: independently reviewed benchmark fixtures with definitions, expected values, domain and analytic derivation. Acceptance: production engines reproduce those properties within stated tolerance; unsupported cases are explicitly identified. Include positive, negative and degenerate cases.

### Analytical fixture library and manufactured solutions

An analytical fixture should contain a problem instance, known answer or relationship, derivation, domain, exact values where possible, expected failure conditions and relevant check IDs. Do not generate the expected value with the same code path as the engine under test. Even a simple expected value is useful if it can be independently calculated by hand.

| Fixture | Known result | Target engines |
|---|---|---|
| Constant f=7 | Zero gradient and Hessian; all points stationary | Calculus, level sets |
| Linear f=2x−3y | Gradient (2,−3), zero Hessian | Derivatives, tangent field |
| Quadratic f=x²+9y² | Gradient (2x,18y), Hessian diag(2,18) | Calculus, eigenvalues, contours |
| Rotated quadratic | Mixed derivatives determined by symmetric matrix | Hessian, spectral geometry |
| Saddle f=x²−y² | Opposite Hessian signs | Critical-point classification |
| Double well | Two minima, regular disconnected low contours | Topology and optimization |
| Gaussian PDF | Normalization, reflection about mean | Probability, model evaluation |
| Piecewise absolute value | Derivative absent at origin | Domain/regularity behavior |
| Singular rational function | Undefined at denominator zero | Evaluator and plotting masks |

Read the expressions as f equals seven; f equals two x minus three y; f equals x squared plus nine y squared; f equals x squared minus y squared. More complex fixtures should include their own English reading in the knowledge registry.

![Analytical benchmark fields and contours](FGL_Project_Notes_Expanded/assets/benchmark_fields.png)

#### Manufactured problem procedure

Choose an admissible symmetric matrix with a known spectrum and a known center. Define a quadratic objective centered there, then use the chosen matrix to derive the expected stationary point, gradient, Hessian and local contour geometry. Generate families with controlled condition numbers, rotations, dimension and eigenvalue signs. A separate reference routine can evaluate these formulas; use simple exact matrices for hand-checkable anchor cases. In a solver benchmark, construct a right-hand side from a known solution and test whether the solver recovers it within the documented conditioning policy.

#### Acceptance and limitations

Every engine should have a few deterministic anchor fixtures, a generated family, an adversarial fixture and a regression case from prior failures. Include boundary values and off-axis points, not only symmetric centers. A fixture is approved when the derivation is independently reviewed and the expected result is not dependent on production code. Analytical coverage establishes correctness on those mathematical families; it does not establish universal correctness of an arbitrary numerical algorithm.

---

<a id="note-25"></a>

## 25 | MVF-02: independent computational verification
Source: P07–P08; reference-oracle architecture.

For derivatives, compare four methods where supported: symbolic differentiation (SymPy), automatic differentiation (JAX), independently implemented finite differences, and high-precision reference evaluation (mpmath). For other engines use appropriate alternative solvers, analytical identities or high-precision references. High precision alone does not make an algorithm correct.

An oracle adapter must identify its algorithm, supported domain, input/output schema, precision, assumptions, version and shared dependencies. Avoid using the same AST parser or derivative implementation for both the system under test and all references where possible; otherwise a shared parsing error could survive every comparison.

Finite differences have truncation and cancellation errors; test multiple step sizes and select an appropriate scale. Symbolic formulas need domain assumptions and reliable expression equivalence checks. Automatic differentiation differentiates the actual implemented computation, which may itself be semantically wrong. High-precision references reduce rounding uncertainty but do not eliminate conceptual mistakes.

Comparison should use the engine-specific tolerance policy, shape/type checks and evidence of conditioning. A discrepancy triggers diagnosis: inspect input semantics, independent reference, numerical precision, algorithm and contract. Do not blindly average conflicting results or declare a majority vote correct.

Deliverables: independent oracle interfaces, reference implementations, discrepancy records and a documented process for unavailable references. Acceptance: reproduce analytical fixtures, demonstrate detection of deliberate production errors, and report when independent verification cannot be completed.

### Reference adapters, comparison protocol and independence

| Method | Appropriate use | Failure or limitation to record |
|---|---|---|
| Hand-derived formula | Small exact mathematical fixtures | Derivation may have been transcribed incorrectly |
| SymPy | Supported symbolic differentiation and algebra | Assumptions, simplification limits, branch choices |
| JAX | AD through supported operations | Dtype, traced operations, nondifferentiable conventions |
| Independent finite differences | Numerical derivative cross-check | Truncation, rounding and step-size sensitivity |
| mpmath | High-precision scalar references | Algorithmic errors remain possible |
| Independent quadrature/root solver | Check integral or contour root | Domain, convergence and bracketing assumptions |

For the Gaussian PDF, one reference can evaluate scalar density values using a separately written mathematical formula at high precision and sum squared residuals component by component. The production implementation can use vectorized NumPy operations. Their agreement is stronger than reusing one vectorized implementation in both places. For the gradient of a smooth scalar function, compare an analytical derivative, AD output, and a finite-difference estimate over several step sizes. If the reference method is unreliable near a singularity, mark the comparison inconclusive rather than automatically failing the production method.

#### A derivative verification procedure

1. Identify differentiable variables, fixed values and an admissible evaluation point.
2. Select a reference with independent implementation and documented mathematical assumptions.
3. Obtain production output and reference output with declared precision.
4. Check shape, component order, units and finite values before numeric comparison.
5. Compare component discrepancies and, where applicable, a directional derivative or first-order response.
6. Store tolerances, errors, precision, steps, versions and any reference limitations.

For central finite differences, smaller steps initially reduce truncation error, but excessively small steps can amplify cancellation and roundoff. A fixed step chosen for one numerical scale may be inappropriate for another. A high-precision reference reduces one class of uncertainty but is not automatically an exact mathematical result.

#### Anti-circularity gate

MVF reference implementations should live in a separate package namespace and should not import the production operations under test. Shared dependencies are documented rather than assumed to provide complete independence. Test oracle adapters against analytical anchors, and compare them with deliberate incorrect implementations. An unavailable reference must produce an explicit unavailable or inconclusive check record. Release rules specify which operations require independent agreement and which are supported only with weaker evidence.

---

<a id="note-26"></a>

## 26 | MVF-03: property testing and mathematical generators
Source: P07–P08; property-based verification.

Use Hypothesis for generated inputs and shrinking failures into simpler counterexamples. Build mathematical generators on top of it: scalars (zero, near-zero, extreme, sign), vectors (orthogonal, parallel, normalized), matrices (symmetric, singular, SPD, ill-conditioned), bounded function ASTs, valid distributions, transformations (rotations, reflections, translations, invertible maps), domains and analytical curves/surfaces/manifolds. Each generator should preserve and disclose its intended mathematical prerequisites.

Example property for an orthogonal matrix Q:

$$\|Q\mathbf x\|_2=\|\mathbf x\|_2$$
Read: Euclidean norm of Q times x equals Euclidean norm of x.

Properties identified: Euclidean distance nonnegativity, symmetry and triangle inequality; SSR nonnegativity and zero for equal vectors; Gaussian normalization; Hessian symmetry when mixed partials agree; eigenpair residuals; rotation length preservation; constant-loss trajectory residual; invertible coordinate recovery; metric symmetry/positive definiteness where applicable; algorithm-specific optimization behavior.

Generate both valid and adversarial inputs. Avoid accidental assumptions such as all generated matrices being diagonal or all tests being near the optimum. Record seeds/configurations and shrink counterexamples for reproducibility; floating-point generation needs finite-value and scale constraints where required.

Deliverable: generator modules, property registry and reproducible failing examples. Acceptance: known valid implementations satisfy supported properties; deliberate violations are detected. Property tests support evidence, not universal mathematical proofs.

### Mathematical generators and property-test design

A generator must produce more than random arrays. It should generate objects satisfying the exact prerequisites of the property being tested. For example, generate a matrix with a controlled spectrum when testing positive definiteness, instead of generating an arbitrary matrix and hoping it has the correct property. Record construction metadata, domain, dtype, dimensions and seed or reproducible example identifier.

| Family | Construction approach | Property or stress target |
|---|---|---|
| Scalars | Values across scales, exact zero, boundary-adjacent cases | Domain, overflow, rounding |
| Vectors | Known parallel/orthogonal pairs and varied norms | Norms, dot products, residuals |
| Matrices | Diagonal spectrum plus orthogonal changes of basis | Rank, eigenvalues, conditioning |
| Functions | Bounded typed AST with declared smoothness/domain | Evaluation and derivatives |
| Distributions | Valid parameter bounds and edge cases | Normalization and support |
| Transformations | Explicit rotations/reflections and invertible scalings | Composition, inverse and invariance |
| Domains | Intervals and bounded boxes with valid/invalid points | Constraint enforcement |
| Geometry | Analytic curves and surfaces with known properties | Tangent, curvature and topology |

#### Property registry examples

SSR must be nonnegative for finite real aligned vectors; identical vectors give zero; symmetry under swapping inputs follows from squaring their differences. Euclidean distance, unlike squared Euclidean distance, satisfies the triangle inequality. A symmetric positive-definite Hessian has positive eigenvalues, but not every Hessian is positive definite. Orthogonal transformations preserve Euclidean norm; general invertible transformations do not. Gaussian normalization requires a positive standard deviation and integration over the full support.

Hypothesis can generate inputs and shrink a failure, but our construction must preserve the intended mathematical assumptions during generation and shrinking. For example, a shrink that produces a singular matrix would invalidate a property that requires invertibility. Use appropriate strategies or reconstruct valid objects from simpler generated parameters. Avoid testing only well-conditioned values; deliberately allocate cases for near-singularity and extreme scales under a separate numerical contract.

#### Evidence and acceptance

Each property check should identify its fact ID, generated case, precondition status, actual values, residual and tolerance. Save a minimized failing example in the regression corpus. Test the generator itself using independent structural checks. The release gate should document which property families and adversarial ranges were exercised; passing generated examples is evidence, not a formal proof of the universal mathematical law.

---

<a id="note-27"></a>

## 27 | MVF-04: metamorphic verification and symmetry testing
Source: P08; transformation-based test design.

Metamorphic tests check how outputs should change under known input transformations, even when individual expected answers are difficult to compute.

For SSR, adding the same scalar k to each component of both vectors preserves residuals and loss:

$$L(\mathbf y+k\mathbf 1,\hat{\mathbf y}+k\mathbf 1)=L(\mathbf y,\hat{\mathbf y})$$
Read: loss of both vectors shifted by k times the all-ones vector equals original loss.

Illustrative vectors from the interactive response: observed (2,5,8,6,3), predicted (3,4,6,7,2). SSR is 8; a shared translation leaves it 8. These are not normalized probability densities.

Other relationships: scaling both vectors by k scales SSR by k²; common permutation preserves SSR; applying the same orthogonal transform to both preserves SSR; translating a function's input shifts its critical points according to the transformation convention; positive objective scaling preserves minimizers; invertible coordinate changes preserve appropriately transformed mathematical relationships; composing a valid transform and its inverse recovers the original object within tolerance.

Each metamorphic relation needs an explicit transformation, applicability predicate, expected relationship and tolerance. A rotation of a density vector may violate nonnegativity or normalization, so do not apply it as a probability-distribution transformation without checking validity.

Deliverable: reusable transformation registry, test runner and evidence. This infrastructure can later evaluate research hypotheses about invariance, but experimental preservation alone does not prove global symmetry.

### Transformation-based verification examples

![Metamorphic SSR: common translation and scaling](FGL_Project_Notes_Expanded/assets/metamorphic_ssr.png)

Metamorphic testing is a bridge between verification and discovery. A relation specifies an input transformation and an expected output relationship even when the exact numerical output is unknown. The original illustration used observed values [2,5,8,6,3] and predictions [3,4,6,7,2]. Their squared residuals sum to 8. Adding a common constant to both vectors changes their coordinates but not their component differences; the SSR stays 8. Multiplying both by two instead produces SSR 32.

| Relation ID | Input transformation | Expected relation / prerequisites |
|---|---|---|
| META-SSR-01 | Translate both vectors by same vector | SSR unchanged; compatible finite real vectors |
| META-SSR-02 | Scale both vectors by k | SSR multiplied by k²; numeric range supports operations |
| META-SSR-03 | Permute both vectors identically | SSR unchanged; aligned permutation |
| META-SSR-04 | Apply same orthogonal matrix | SSR unchanged in Euclidean residual geometry |
| META-FUN-01 | Translate input coordinates | Critical point locations transform consistently with definition |
| META-FUN-02 | Multiply objective by positive scalar | Argmin set unchanged over same domain |
| META-MAP-01 | Compose map and its inverse | Original object recovered where inverse exists |

#### Proposed executable relation contract

Define the base input generator, transformation, transformed-input validity condition, expected relation, comparator, tolerance and failure diagnostics. The runner evaluates the original and transformed cases independently, then checks the relation. For exact mathematical invariance under floating-point arithmetic, consider numerical scale; adding a huge common constant to small numbers can erase differences through rounding. That is a stability test rather than a refutation of the mathematical identity.

Do not apply an arbitrary vector translation or rotation to a probability distribution and claim it remains a distribution: mass normalization and nonnegativity may fail. Likewise, a coordinate transform preserves mathematical relationships only when the quantities, metric and domain are transformed consistently. State whether a test concerns general real vectors, probability vectors or model parameters.

#### Research extension

A user-defined candidate invariant can reuse this machinery with generated transformations and a counterexample search. The result should distinguish a reviewed law from a proposed relation and include the scope of tested inputs. A metamorphic relation can be satisfied by an incorrect implementation (for example, a constant-zero loss can satisfy some invariance checks), so combine these tests with known nonzero analytical answers and mutation testing.

---

<a id="note-28"></a>

## 28 | MVF-05: numerical accuracy, stability and conditioning
Source: P08; numerical contracts.

A mathematically correct algorithm can still fail in floating-point arithmetic. Distinguish exact mathematical object, numerical approximation and machine representation. Modules: precision manager, tolerance manager, conditioning analyzer, convergence analyzer, error estimator, perturbation engine, residual verifier and stability benchmark runner.

A common scalar comparator is:

$$|a-b|\le\epsilon_{\rm abs}+\epsilon_{\rm rel}|b|$$
Read: absolute difference of a and b is at most absolute epsilon plus relative epsilon times absolute b.

This is not a universal acceptance policy. Derivatives, geodesics, eigenpairs, integrals and geometry have different scales and appropriate norms. Near zero may require meaningful absolute tolerances; near singularity, a small residual may coexist with large forward error. Conditioning estimates should inform diagnostics and supported precision.

Convergence experiment: evaluate at resolutions 16, 32, 64, 128, 256; illustrative errors .04, .01, .0025, .000625, .00015625. Doubling resolution reduces these errors by four, consistent with second-order behavior. This was an illustrative chart, not a measured benchmark. Real convergence testing must use reference solutions or justified estimators and the expected asymptotic regime.

Deliverables: operation-specific comparison policies, precision configuration, refinement studies and adversarial conditioning fixtures. Acceptance: known methods demonstrate their expected behavior under stated assumptions; instability and nonconvergence are reported rather than hidden. Record estimated error, actual residual, conditioning and uncertainty separately.

### Operation-specific numerical policies

![Illustrative error reduction under grid refinement](FGL_Project_Notes_Expanded/assets/convergence.png)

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

#### Numerical stability experiments

Run a sequence of decreasing derivative step sizes, increasing grid resolutions or tighter solver tolerances. Store measured error, evaluation count, runtime and failure status at each setting. Test whether refinement improves agreement before the rounding floor. Perturb inputs with controlled scale and compare output changes. For a matrix solve, use known spectra to create controlled conditioning and report both residual and forward error when an exact solution is available.

#### Precision and reproducibility

Specify float32, float64 or high-precision arithmetic rather than relying on backend defaults. Converting an already rounded value to high precision does not recover original information. Independent high-precision calculations should start from the same intended input, using exact literals where appropriate. Record overflow, underflow, cancellation, invalid values and backend limitations. Never increase tolerances silently to make a test pass; any change belongs in a reviewed numerical policy with supporting evidence.

---

<a id="note-29"></a>

## 29 | MVF-06: failure, edge cases and supported scope
Source: P07–P08; controlled failure behavior.

Test invalid and difficult cases deliberately. Division by zero → domain violation; negative Gaussian σ → reject; derivative at discontinuity → no ordinary derivative; singular inverse → singularity; nearly singular matrix → conditioning warning; nonexistent contour → empty result only when supported, otherwise inconclusive; multiple contour components → preserve them; cyclic expression dependencies → reject cycle; partial undefined domain → mask invalid region and disclose; overflow/nonfinite output → numerical failure; oversized expressions → resource-limit rejection; iteration budget exceeded → nonconvergence.

Additional cases from the discussion: degeneracies, discontinuities, nearly zero eigenvalues, nonconvexity and singular contours. The laboratory should never return a visually plausible answer while silently suppressing failures.

Recommended actionable test fixture fields: requested operation, supported domain, failure trigger, expected status/error code, whether partial output is permitted, expected diagnostic and reproducibility data. This is a refinement of the proposed failure contract. Verify the API and the UI agree on the error state; stale successful results must not be presented as current.

Distinguish unsupported from failed, and inconclusive from mathematically false. An approximate answer may still be appropriately verified under its contract. Report uncertainty at the operation and experiment level.

Deliverable: failure-case registry, resource-limit tests and diagnostic assertions. Acceptance: controlled behavior without fabricated mathematical outputs or unbounded computation.

### Failure taxonomy and adversarial test matrix

| Category | Representative trigger | Required behavior |
|---|---|---|
| Invalid input | Negative sigma, incompatible vector shapes | Reject with source-aware diagnostic |
| Domain error | Log of nonpositive real value, division by zero | Reject or mask invalid sample explicitly |
| Mathematical degeneracy | Singular matrix, critical contour crossing | Specialized valid result or unsupported/inconclusive |
| Numerical instability | Ill-conditioned solve, overflow | Warn or fail according to contract; preserve diagnostics |
| Nonconvergence | Solver iteration/time budget exhausted | Report nonconvergence, never fabricated success |
| Resolution limitation | Small contour missed by coarse sampling | Disclose sampled completeness limitations |
| Unsupported operation | Unknown AST node, unsupported tensor shape | Controlled unsupported result |
| State conflict | Old computation returns after a newer edit | Discard or retain as separate revision |
| Resource exhaustion | Excessive AST depth or input array | Bound work and return controlled failure |
| Security violation | Imported expression attempts code execution | Reject before execution; no side effects |

#### Test structure and error propagation

A failure fixture should specify input, operation, trigger, allowed execution outcome, expected diagnostic code, any allowed partial payload, and evidence required to reproduce the failure. Where an operation returns a partially valid grid, invalid locations should be represented by an explicit mask and the plot should not connect through undefined regions. A failed solver may provide its final iterate as diagnostic evidence, but the UI must not present it as a converged solution.

```mermaid
flowchart TD
  A[Request] --> B{Input and scope valid?}
  B -->|No| C[Controlled invalid or unsupported result]
  B -->|Yes| D[Run bounded computation]
  D --> E{Completion and diagnostics acceptable?}
  E -->|No| F[Failure, partial or inconclusive result]
  E -->|Yes| G[Result plus verification evidence]
  C --> H[Display status and actionable reason]
  F --> H
  G --> H
```

A cancelled operation is different from a mathematical failure. An unsupported operation is different from an invalid input. An inconclusive check is different from a demonstrated false proposition. These distinctions should persist across core, API, frontend and research export. Test deliberate errors through the complete pipeline, including the behavior of existing successful plots when a new request fails. The UI may retain an old result if it labels its revision and stale status clearly.

---

<a id="note-30"></a>

## 30 | MVF-07: linked-view and visualization verification
Source: P08; Gaussian animation as regression benchmark.

Three verification stages: (1) mathematical data validity, (2) renderer correspondence to that data, (3) synchronization of all views with a single experiment state. Graphics must represent computed mathematical objects, not invent their geometry.

For every Gaussian frame, independently verify: valid parameter domain; A/B SSR equals target within tolerance; displayed curves computed from current A/B parameters; bar components at the exact 21 loss-sampling coordinates; fixed observed vector; midpoint equality of A/B; end-state swap; and honest axis scaling, labels and units. Verify that smooth display samples are separate from the discrete loss samples.

The actual animation uses a single `update(i)` function to update both points, curve arrays, bar heights and status text from A[i], B[i]. This is the starting synchronization pattern, not an independent verification layer by itself.

Proposed production refinement: identify each experiment/frame by immutable state ID; each render payload carries that state ID and mathematical object IDs; commit coherent snapshots or clearly mark pending views. Test cancellation, stale results, edits, reordered asynchronous responses and export reproducibility. Inspect renderer data coordinates and transforms in addition to image comparisons.

Use Playwright for interaction assertions and visual snapshots. Screenshots can detect clipping or layout regressions but cannot establish mathematical correctness. Numerical contract checks and rendering-data correspondence are mandatory.

Acceptance: an intentionally mismatched frame, omitted vector component, swapped label or fabricated contour fails a relevant test.

### Frame schema and verification procedure

![Three views driven by the same computed state](FGL_Project_Notes_Expanded/assets/equal_ssr_preview.png)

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

#### Render and browser integration

Check renderer data separately from its pixels. For a contour, inspect the numerical coordinates sent to the plot and independently calculate the corresponding loss. For bars, inspect sample coordinates and heights; verify ordering and no missing components. Screenshot checks then detect presentation regressions such as clipping, overlapping labels or broken layouts. Browser automation should exercise sliders, contour selection, scrubbing, overlapping A/B points, editing expressions, cancellation and switching layouts.

An intentionally delayed response from an old revision must never update only one panel of a new frame. Introduce a stale-frame mutation and verify that the system rejects it. The animation export should replay the same frame manifest that the interactive workspace used, with explicit frame rate and display-grid policy. This establishes semantic consistency between live and exported visualizations rather than treating the animation as a separate script that might drift from the mathematical engine.

---

<a id="note-31"></a>

## 31 | MVF-08: mutation testing and verification self-audit
Source: P08; testing the strength of tests.

Mutation testing deliberately introduces faults and checks whether the verification suite detects them. Proposed mathematical mutations and expected detectors:

| Mutation | Detection |
|---|---|
| Remove square from SSR | Nonnegativity and scaling tests |
| Replace sum with mean | Analytical and vector-length tests |
| Swap μ and σ | Gaussian reference cases |
| Remove normalization | Integral tests |
| Omit Hessian cross-derivative | Rotated quadratic cases |
| Reverse optimization gradient | Directional and convergence checks |
| Skip density component | Residual and synchronization tests |
| Render stale frame | Cross-view state checks |
| Force all contours to ellipses | Nonelliptical benchmarks |

If a meaningful mutant survives, inspect assumptions, fixture coverage and oracle independence. Not all mutants are detectable: an equivalent mutant may preserve behavior in the supported scope. Classify survivors and document justified exclusions rather than treating mutation score as proof of correctness.

The framework needs self-tests for its comparators, generators, runner, evidence serialization, status semantics and failure behavior. Use known correct and deliberately incorrect toy engines. Independently review mathematical facts and assumptions rather than relying on the production engine to generate expected results.

Deliverable: fault catalog, mutation runner, per-engine fault-detection evidence and review of surviving mutants. Acceptance: critical deliberately seeded faults are caught or explicitly justified. This creates recursive quality control without implying that a verification suite can fully certify itself.

### Fault catalog and self-audit protocol

Mutation tests should be selected to model plausible mathematical errors, not just arbitrary code edits. A mutated implementation is run through the same acceptance suite as the original. A meaningful mutant is killed when a relevant check detects the changed behavior. A surviving mutant needs review: it may be equivalent within the contract, outside supported scope, or evidence of weak verification.

| Mutant family | Example additional fault | Why a narrow suite might miss it |
|---|---|---|
| Residual arithmetic | Omit first/last sample or broadcast wrong shape | Symmetric or zero residual fixtures hide errors |
| PDF evaluation | Use sigma squared in normalization | Tests at sigma=1 accidentally pass |
| Differentiation | Drop off-diagonal Hessian term | Only diagonal quadratics tested |
| Geometry | Connect disjoint contour components | Only single closed rings tested |
| Solver | Return final iterate as success without convergence | Easy cases always converge |
| Coordinate transform | Use inverse in wrong direction | Identity or symmetric maps hide bug |
| Renderer | Swap A/B IDs or use wrong revision | Visual similarity at midpoint hides mismatch |
| Comparators | Always return passing status | Framework has no known failing self-test |

#### Verification framework self-tests

Create intentionally correct and incorrect toy engines with hand-known outcomes. Assert that the runner classifies pass, fail, invalid assumptions, unavailable references, timeouts and exceptions correctly. Check that a comparator detects values just outside its configured threshold and accepts appropriate values inside it. Ensure generators produce their claimed structure, including through shrinking. Ensure evidence serialization preserves exact inputs, seeds, numeric values and versions. Verify failure replay independently from the original run.

#### Release rules (proposed)

Require all critical seeded mathematical and synchronization faults to be detected or explicitly classified as equivalent/outside scope with written justification. Record mutant ID, behavior, checks that detected it, execution result and surviving reasons. Do not rely solely on a percentage score: many trivial killed mutations can obscure one dangerous surviving fault. Run faster targeted mutants in ordinary development and broader suites periodically or before releases as budgets allow. The exact budget is open.

The ultimate trust boundary is mathematical review. Review the definition, assumptions and reference derivation independently of implementation, examine counterexamples, and audit which required claims are actually tested. This approach strengthens the testing framework but does not establish an absolute guarantee for every future computation.

---

<a id="note-32"></a>

## 32 | MVF implementation backlog: 18 work packages
Source: P08; concrete verification development plan.

| ID | Deliverable / completion gate |
|---|---|
| V01 | Machine-readable mathematical contract schema |
| V02 | Versioned theorem/identity/assumption registry |
| V03 | Runner that produces structured test evidence |
| V04 | Reviewed analytical benchmark library |
| V05 | Independent symbolic/numerical reference adapters |
| V06 | Reproducible valid/adversarial mathematical generators |
| V07 | Property tests connected to registry laws |
| V08 | Metamorphic transformation tests |
| V09 | Operation-specific numerical tolerance policies |
| V10 | Automated resolution/refinement studies |
| V11 | Conditioning and sensitivity diagnostics |
| V12 | Invalid-input and solver-failure injection |
| V13 | Mathematical mutation detection |
| V14 | Numerical-to-visual correspondence contracts |
| V15 | Browser/editor and synchronized-view integration tests |
| V16 | Evidence storage and failure replay |
| V17 | Continuous integration regression gates |
| V18 | Independent review of test assumptions and coverage |

Suggested dependency ordering: V01–V03 establish common contracts and orchestration; V04–V09 populate initial tests and comparators; V10–V13 expand stability and fault detection; V14–V15 validate views; V16–V17 integrate evidence and CI; V18 audits the complete foundation. Evidence capture should begin at V03 rather than be deferred entirely to V16.

Use pytest and Hypothesis rather than rebuilding generic testing frameworks. Each work package is a proposed deliverable, not a single guaranteed session. Build the first benchmark pipeline around the Gaussian model, SSR and level-set contract, then extend to derivatives, spectral methods and additional geometry.

### Execution-ready backlog detail (proposed)

| ID | Initial implementation and acceptance evidence | Dependencies |
|---|---|---|
| V01 | Contract schema, schema validation tests, valid/invalid examples | None |
| V02 | Reviewed starter definitions and theorem records with fact IDs | V01 |
| V03 | Runner + public adapter protocol; known passing and failing toy operations | V01 |
| V04 | Exact fixture corpus for quadratic, Gaussian, residual and contour cases | V02–03 |
| V05 | Independent scalar Gaussian/SSR, derivative and solver references; compare anchors | V03–04 |
| V06 | Typed Hypothesis generators for bounded scalars, vectors, matrices and constraints | V02–03 |
| V07 | Property checks referencing facts; save minimized failures | V04, V06 |
| V08 | Transformations and metamorphic relations; catch SSR scaling/sum errors | V05–07 |
| V09 | Per-operation tolerance records; boundary cases for comparator behavior | V03–05 |
| V10 | Refinement runner; collect errors and estimate convergence where applicable | V05, V09 |
| V11 | Controlled-spectrum matrices and conditioning diagnostics | V06, V09 |
| V12 | Failure fixtures and resource-limit tests; assert diagnostic semantics | V01, V03 |
| V13 | Fault catalog and mutant runner; detect critical seeded mistakes | V04–12 |
| V14 | Frame schema and coordinate/array correspondence checks | V01, V05, initial LRE |
| V15 | Playwright interactions and stale-revision tests | V14, initial MUI |
| V16 | Persist manifests, raw evidence and replay command; verify replay | V03 onward |
| V17 | CI gate with versioned test groups and artifact retention | V03, V16 |
| V18 | Independent review of assumptions, reference quality and surviving mutants | Relevant preceding gates |

The work packages do not have to be performed strictly in serial order. V09 should be started before accepting numerical comparisons, and evidence persistence should begin with V03 rather than wait for V16. V14 and V15 require actual representation and frontend contracts, so develop them in parallel with the first workspace.

#### First verification vertical slice

1. Write contracts for Gaussian evaluation, residual vector, SSR, and bounded regular level sets.
2. Add analytical fixtures and a high-precision independent Gaussian/SSR oracle.
3. Implement the runner, tolerance policies and evidence record for these four operations.
4. Verify the computed contour and every animation frame using the independent reference.
5. Seed the sum-versus-mean, sigma-swap, skipped-component and stale-frame mutations.
6. Publish a small report showing what passed, what was not tested, and what remains unsupported.

This creates a working verification architecture before building every generator, derivative or topology method. It also provides a concrete acceptance example against which subsequent MVF extensions can be reviewed. No work package should be marked complete purely because a document or empty directory exists.

---

<a id="note-33"></a>

## 33 | Engine development protocol and release gates
Source: P07–P08; lifecycle and continuity.

Each engine follows ten steps: research mathematical definitions, prerequisites and algorithms; write its contract; construct independent references; write verification suite before or alongside implementation; implement only supported scope; run analytical/numerical/generated verification; challenge tests through failure and mutation cases; integrate visualization; run dependency and shared-state integration tests; release with evidence, version, limitations and unresolved issues.

A completed engine is not simply one that runs. Its contract, implementation, independent references, failure behavior, visualization and documentation must agree. Release gates should explicitly identify mandatory tests, tolerances, known gaps, environment and accepted supported scope. CI rejects unacceptable regressions. A release may be narrow rather than delay until every theoretical operation is supported.

Persistent source-of-truth documents: architecture specification, mathematical contracts, development roadmap, verification report, decision log, research log, changelog and source repository. Every session reviews relevant specifications and updates code, tests and documentation together. Conversational memory is insufficient for reliable scientific project continuity.

Proposed evidence for each pass: work-package ID; contract/version; changed code/files; executed tests and outcomes; unresolved failures; numerical limitations; reproducibility instructions; decision record; next dependency. This is an actionable refinement of the discussion's continuity principle.

No mathematical engine in the broader FGL should be labeled verified until actual evidence has been collected and reviewed.

### Per-pass development checklist and definition of done

```mermaid
flowchart TD
  A[Mathematical research] --> B[Contract and independent reference]
  B --> C[Acceptance and adversarial tests]
  C --> D[Implement bounded supported scope]
  D --> E[Run checks and inspect evidence]
  E --> F{Required gates pass?}
  F -->|No| G[Investigate and revise]
  G --> B
  F -->|Yes| H[Integrate and test dependencies]
  H --> I[Version, document and release]
```

#### Before implementation

Identify the exact mathematical operation, supported domain, input types, output guarantees, prerequisites and algorithmic limitations. Review at least one appropriate mathematical reference or derivation. Assign a contract ID, name dependent engines, choose numerical policies and design independent expected results. Decide whether the pass is specification-only, implementation, verification, research or integration.

#### During implementation

Keep computation separate from display, validate every client-controlled input, avoid unrestricted code evaluation, and document why code exists and what depends on it. Use clear mathematical names and extensive explanatory comments for important calculations. Add tests that cover typical valid inputs, adversarial cases and prior regressions. Do not silently widen scope or change tolerances to pass a test.

#### After implementation

Actually execute the relevant commands, inspect failures, capture environment and source versions, and save evidence. Challenge the suite with deliberately seeded errors where applicable. Test dependent modules and the shared-state interface. Update the contract, changelog, decision log and roadmap with the results. List unsupported behavior and unresolved issues in the handoff.

| Gate | Required record |
|---|---|
| Mathematical review | Definition, assumptions, reference/derivation, reviewer or review status |
| Implementation | Versioned code and supported scope |
| Verification | Executed test IDs, outcomes, discrepancies, thresholds, evidence links |
| Failure behavior | Invalid/adversarial cases, status and diagnostic outcomes |
| Integration | Dependencies and relevant state/render tests |
| Release | Known limitations, reproducibility commands and next work package |

Do not equate “all tests passed” with “universal proof.” A release is scoped to the contracts and evidence exercised. When a test is missing, reference unavailable or claim inconclusive, record that explicitly. A narrower release with honest limits is preferable to a broad claim of unsupported correctness.

A future session should begin from the latest repository commit and project records, not reconstruct the entire system from chat. Use durable decisions and reproducible evidence so another developer could continue the project independently.

---

<a id="note-34"></a>

## 34 | Repository layout and project records
Source: P07–P08; early package layout and revised monorepo.

Earlier structure proposed `src/fgl/` with core, functions, parameters, losses, calculus, linear_algebra, geometry, topology, symmetry, optimization, neural_networks, solvers, visualization, experiments and verification; plus tests for unit, integration, analytical benchmarks, properties, numerical stability and regressions; experiments for Gaussian geometry, symmetry, metrics and networks; notebooks, tutorials and animations.

The revised architecture separates FGL and MVF into independently installable packages within one repository:

```
applications/web/
packages/fgl-core/
packages/mvf/
mathematical-knowledge/
contracts/
benchmarks/
research/
docs/
```

FGL core: compiler, functions, parameters, losses, calculus, geometry, symmetry, optimization, experiments (and later additional mathematical engines). MVF: orchestrator, analytical, reference_oracles, properties, metamorphic, numerical_accuracy, failure_testing, visualization, mutation_testing, generators, tolerances, diagnostics, evidence.

Knowledge: definitions, theorems, assumptions, identities, counterexamples, references. Contracts: engine, data, numerical policies, visualization. Benchmarks: analytical, numerical, pathological, regression, reference datasets. Research: experiments, hypotheses, observations, counterexamples, reproducibility. Docs: architecture, development, mathematical foundations, verification reports, decision records.

Root records suggested: `pyproject.toml`, `README.md`, `ARCHITECTURE.md`, `MATHEMATICAL_CONTRACTS.md`, `DEVELOPMENT_ROADMAP.md`, `RESEARCH_LOG.md`, `CHANGELOG.md`.

This is a proposed organization, not the current filesystem of the unaudited prototype. Avoid generating empty modules for all future features. Separate LRE/MRE/MUI package placement can be decided once their boundaries become concrete.

### Proposed repository structure with ownership

```text
function-geometry-lab/
├── applications/
│   └── web/                 # Mathematical editor, linked UI and browser tests
├── packages/
│   ├── fgl-core/            # Typed compiler and scientific computation
│   └── mvf/                 # Independent verification and oracle package
├── mathematical-knowledge/  # Reviewed definitions, assumptions and facts
├── contracts/               # Engine, data, numerical and visual contracts
├── benchmarks/              # Analytical, numerical and failure fixtures
├── research/                # Experiment manifests, hypotheses and findings
├── examples/                # Reproducible notebooks, tutorials and animations
├── docs/                    # Architecture, roadmap, records and evidence summaries
├── tests/                   # Cross-package integration and acceptance tests
├── pyproject.toml           # Python build/test configuration (layout to be finalized)
├── README.md                # Setup and current supported capabilities
└── CHANGELOG.md             # Versioned behavioral changes
```

This tree supplements the more detailed folder inventory above. Placement of LRE and MRE may initially be backend modules, with frontend presentation in `applications/web`; decide once contracts and dependencies are clear. A shared schema package may become appropriate for data contracts used by both Python and TypeScript. Do not create all advanced folders before there is a real implementation to maintain.

#### Durable project records

| Record | Content and update trigger |
|---|---|
| Architecture specification | System boundaries and data flow; update on dependency changes |
| Mathematical contracts | Versioned scope, equations and acceptance checks; update with mathematical behavior |
| Roadmap/backlog | Work-package status and prerequisites; update every pass |
| Verification report | Executed checks and evidence; update on implementation/test changes |
| Architecture decision record | Context, alternatives, decision, consequences; update on consequential choices |
| Research log | Observation, hypothesis, evidence and counterexamples; update with experiments |
| Changelog | Public behavior changes and migrations; update on release |

#### Repository hygiene

Use separate dependency manifests and lockfiles where appropriate, repeatable environment setup, and a documented test command. Keep generated large arrays, movies and caches out of source control unless intentionally selected as small regression fixtures; use content hashes or durable artifact storage for larger research outputs. Preserve the original Gaussian source and a reference experiment manifest. Review licenses for external editor and scientific libraries before distribution.

The notes collection can serve as initial documentation input, but not as a substitute for executable contracts and actual code. This expanded edition should be versioned separately from the original compact notes, and future specification changes should identify which historical requirement they supersede.

---

<a id="note-35"></a>

## 35 | Linked Representation Engine: one state, many views
Source: P08; generalization of the three-view Gaussian animation.

The three original views are parameter space (μ,σ contour), function space (continuous Gaussian predictions) and prediction-vector space (discrete density components). They are linked through a shared mathematical experiment state, not independent plots. The user wants to observe an entire system as one component changes.

Universal representation library proposed: function plots; vector components; parameter contours; loss surfaces; vector fields; phase portraits; matrix views; eigenvector geometry; manifold projections; transformation paths; residual distributions; dependency graphs. Render any compatible subset simultaneously. Additional views may require their own mathematical prerequisites and dimension-reduction disclosures.

The LRE should consume structured numerical results and produce synchronized render payloads. It must not compute an illustrative ellipse and claim it is an actual contour. Keep stable object IDs and colors (e.g. observed gray, A blue, B orange). Shared state includes mathematical objects, parameters, constraints, transforms, sampling, selected loss, trajectories, provenance and diagnostic evidence.

Proposed interaction operations: select a contour component, drag a parameter, add a model candidate, choose a path/direction, play/pause/scrub, switch representations, add instruments and compare snapshots. Use a dependency graph to recalculate only affected outputs, with coherent state commits.

Acceptance benchmark: reproduce the original A/B swap with all three panels, exact sample alignment, constant loss and fixed observed data. Schematic mockups are not implementation evidence.

### Linked Representation Engine: data contract and view catalog

![Original computed parameter, function and vector views](FGL_Project_Notes_Expanded/assets/equal_ssr_preview.png)

```mermaid
flowchart TD
  I[Interaction or playback command] --> C[Experiment controller]
  C --> S[Immutable mathematical snapshot]
  S --> P[Parameter contour view]
  S --> F[Continuous function view]
  S --> V[Sampled vector view]
  S --> R[Residual and loss instruments]
  S --> D[Derivative and sensitivity views]
  P --> I
  F --> I
  V --> I
```

| View | Mathematical data required | Main investigative use |
|---|---|---|
| Function plot | Independent-variable grid and evaluated values | Shape, intersections and local changes |
| Vector components | Ordered sample coordinates and values | Component-level predictions and errors |
| Parameter contour | Objective field, levels and component geometry | Equal-value families and feasible regions |
| Loss surface | Parameter grid and scalar objective | Landscape elevation and curvature |
| Vector field | Sampled vector-valued function | Local direction and magnitude |
| Phase portrait | Dynamical system trajectories/field | Evolution and equilibrium behavior |
| Matrix | Values, row/column semantics | Derivative, metric or transformation structure |
| Eigenvector geometry | Eigenpairs or invariant subspaces | Principal directions and sensitivity |
| Manifold projection | High-dimensional points, projection map | Explore model-space shape with disclosed distortion |
| Transformation path | Ordered mathematical states | Observe change and invariance |
| Residual view | Aligned residuals and contribution values | Explain aggregate loss |
| Dependency graph | Typed object references | Understand propagation of edits |

#### Synchronization contract

A representation declares supported object types, required fields, axis/units semantics, rendering transforms, available interactions and any approximation. For instance, a contour panel cannot consume a raw vector without the relevant parameter coordinates and level-set semantics. All related panels share the same committed revision ID; an interaction generates a command that is validated by the controller and mathematical engine before changing state. The view must not independently invent a new model prediction.

#### First workspace behavior

Allow selection of the highlighted contour, initial positions A/B, direction, path progress, playback rate and selected instruments. Keep observations fixed, preserve A/B identity during overlap, and display actual versus target loss. Add a residual plot or instrument as an optional fourth view, not as a replacement for the original three. Save and replay the trajectory from a manifest with its model, loss, grids and coordinates. The animation files in Note 06 are the historical reference behavior; the production workspace must pass the more rigorous frame-level MVF checks in Note 30.

---

<a id="note-36"></a>

## 36 | Bidirectional exploration and inverse problems
Source: P08; interaction beyond parameter sliders.

The user should be able to manipulate a mathematical object in the representation that is most intuitive. Parameter view: drag parameters or follow a contour. Function view: manipulate curve features. Loss view: change target objective level. Vector view: edit components. Differential view: explore directions and rates of change. Each action updates the central experiment state through a mathematically defined operation.

The hard problem is inverse mapping. A manipulated density vector may not be realizable by any Gaussian model. Even realizable outputs may correspond to multiple parameters. The system must distinguish exact realizability, approximate solutions, nonuniqueness, incompatible constraints and inconclusive solver outcomes.

Required capabilities: constraint representation, inverse-problem solver, regularization/selection policy where appropriate, validity checks, residual reporting and provenance. Expose how the solver interprets a graphical action; do not silently choose an arbitrary parameter pair and present it as unique. Preserve domain constraints such as positive σ throughout.

Example: drag one predicted density bar upward while others remain fixed. The application can search for parameter changes that approximately achieve the requested vector, report remaining discrepancies and display other components that must change. It should not claim independent control over every vector component if the model has only two degrees of freedom.

Development scope: forward synchronization first, constrained parameter editing second, inverse interactions later. The mathematical inverse must be verified independently of the frontend event logic.

### Inverse interaction: what a graphical edit means mathematically

```mermaid
flowchart TD
  A[User drags a density bar or curve feature] --> B[Translate action into a target and constraints]
  B --> C[Check feasibility and solve inverse problem]
  C --> D{Result status}
  D -->|Exact or acceptable approximation| E[Commit verified parameter state]
  D -->|Nonunique| F[Show candidate solutions or selection rule]
  D -->|Infeasible or inconclusive| G[Explain residuals and limitations]
  E --> H[Update all linked views]
  F --> H
```

For a two-parameter Gaussian evaluated at 21 positions, its prediction vectors typically form a two-dimensional surface locally, provided its Jacobian has rank two. The 21 individual bar heights therefore cannot generally be edited independently while retaining an exact Gaussian model. The graphical gesture should be interpreted as a mathematical request: change a feature, preserve specified quantities, and find a compatible parameter configuration if possible.

A proposed inverse formulation minimizes the discrepancy between the requested vector and the model-generated vector subject to parameter constraints. The objective could use weighted residuals to prioritize selected components; regularization might favor remaining close to the previous parameter state. These are modeling choices, not neutral consequences of the drag. They must be exposed, because different weights and selection rules can lead to different solutions.

| Interaction | Possible interpretation |
|---|---|
| Drag point in parameter space | Direct parameter update with domain validation |
| Drag along contour | Constrained update on selected component |
| Move Gaussian peak | Change mean, or solve a feature constraint if other properties locked |
| Widen Gaussian | Change sigma while preserving selected features |
| Drag a prediction component | Target value plus optional constraints on other components |
| Change loss level | Find component/path at new target, potentially with no feasible solution |
| Drag in a projected manifold | Inverse projection may be ambiguous or impossible |

#### Acceptance and sequencing

Begin with direct forward edits and constrained contour navigation. Introduce one inverse interaction at a time with an explicit mathematical contract, a solver, independent reference fixtures and nonunique/infeasible cases. A solver that fails to find a solution has not proven infeasibility unless the method provides such a guarantee. Display actual residuals, constraints satisfied, alternatives if known and whether the result is a numerical approximation. Avoid making visually precise promises for underdetermined or ill-conditioned inverse problems.

---

<a id="note-37"></a>

## 37 | Research workflow: reproduce and extend the original discovery
Source: P08; practical use of the laboratory.

The research cycle is Define → Observe → Transform → Hypothesize → Verify → Generalize, then repeat. The application should help the user examine relationships without dictating what they must discover.

1. Define a Gaussian or other parameterized model in the live equation editor; distinguish independent variable from parameters and constraints.
2. Select observed data, sampling and measurement (SSR for the original example). Generate the verified loss landscape.
3. Inspect a contour and choose an invariant trajectory. Add A/B, opposite starting points and opposite movement directions.
4. Link parameter, continuous-function and sampled-vector representations. Play, scrub, compare snapshots and inspect residuals.
5. Attach instruments measuring other quantities along the trajectory. Notice that equal loss need not imply equal sensitivity or equal residual direction.
6. Formulate a specific mathematical conjecture; specify domain, assumptions and proposed invariant or relation.
7. Verify computationally, compare independent methods, attempt symbolic derivation and search counterexamples.
8. Generalize one controlled element at a time: change model, metric, sampling, data or coordinates; record what persists and what changes.

Example next question: why might gradient magnitude vary along one equal-loss contour? Observe the gradient norm and tangent direction, compare perturbations, investigate the model Jacobian and Hessian, then test other model families.

The application should export the experiment, numerical evidence, observations and unresolved proof obligations. A finding that is new to the user is not necessarily new to mathematics; literature comparison is a later research step.

### Practical experiment worksheet: from a ring to a research question

```mermaid
flowchart LR
  A[Define model and observation] --> B[Observe multiple views]
  B --> C[Transform parameters]
  C --> D[Measure invariant and varying quantities]
  D --> E[Write a testable conjecture]
  E --> F[Check references and counterexamples]
  F --> G[Generalize or revise]
  G --> B
```

#### Experiment A: reproduce the original observation

- Define the Gaussian model, set its reference mean to 175 cm and sigma to 9 cm, sample at 125–225 cm in increments of 5 cm, and select unweighted sampled-density SSR.
- Generate the loss field and select the contour at 0.0015. Confirm a supported regular component was found, inspect its numerical residual and record its domain and resolution.
- Create two candidates on opposite ends of the selected half-arc. Move them in opposite directions to exchange positions, with the reference unchanged. Link contour, Gaussian curves and all 21 sampled components.
- Inspect a few frames before and after midpoint. Compare residual vectors even when their squared lengths are equal. Save the initial, midpoint and final state plus verification evidence.

#### Experiment B: ask what else changes

Attach loss, gradient norm, residual direction and parameter distance from the optimum as instruments. Keep axes and coordinate conventions fixed. Compare the measurements along the entire contour, not just two visually selected points. A possible observation is that the gradient norm varies even though the loss is constant. Record this as a numerical observation until independently checked.

Next, compare the parameter changes caused by small perturbations in different directions. Use the Jacobian to predict first-order changes in the prediction vector and compare with actual finite perturbations. Examine Hessian eigenvectors near the minimum. This links a visually observed ellipse to a quantitative local-sensitivity explanation.

#### Experiment C: generalize with controls

Change one variable at a time: reference data, sampling resolution, model family, loss, coordinate scaling, target contour level. Save the original as the control experiment. Compare contour component counts, shape, gradient magnitude and residual directions under the same declared measurement conventions. If an apparent symmetry disappears on an asymmetric grid, this may reveal that it depended on the sampling design rather than the Gaussian function alone.

#### Research notebook record

For every investigation, capture the question, model and measurement definitions, domain, controlled variables, experiment ID, plots, numerical evidence, assumptions, conjecture, attempted counterexamples, literature references and next question. Distinguish an insight that is new to you from a result that is novel in mathematical research. The application should facilitate this cycle, not invent a discovery on the user's behalf.

---

<a id="note-38"></a>

## 38 | Research instruments and induced geometry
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

### Instrument specifications and local geometry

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

![Illustrative diagonal metric with eigenvalue ratio 9:1 and coordinate rescaling](FGL_Project_Notes_Expanded/assets/coordinate_normalization.png)

For small parameter displacement, the Jacobian maps the displacement to a first-order prediction change. The Gram matrix G (G equals J transpose J) measures the squared length of that predicted change. If J has independent columns, G is positive definite; if not, some nonzero parameter directions have zero first-order response. The eigenvalues indicate sensitivity relative to the chosen parameter coordinates. This is not the same as global identifiability or proof that a model cannot change in those directions at higher order.

#### A concrete research procedure

1. Compute J at the optimum and at selected points along the equal-loss contour, verifying derivative values independently.
2. Form G and compute its eigenpairs and singular values of J; compare the eigenvalues of G against squared singular values, including rank-deficient cases.
3. Predict squared changes in model output for small perturbations in selected directions. Evaluate actual model changes independently and examine agreement as the step shrinks.
4. Compute the exact Hessian of SSR and compare it with twice G. At a perfect fit the residual-dependent Hessian term vanishes; away from that condition, measure the discrepancy rather than assume equality.
5. Compare the eigen-directions with local loss contours near the minimum and observe where the quadratic approximation becomes inadequate.

The original synthetic Gaussian is a perfect-fit example, making it useful for the initial Hessian/Gauss–Newton benchmark. A later experiment should use genuinely noisy or misspecified observed data so the correction term can be nonzero. Coordinate scaling changes matrix entries and eigenvalues, so compare results only under explicit units or transformed metric conventions. This provides a direct bridge from the original ring intuition to parameter sensitivity, identifiability, differential geometry and optimization.

---

<a id="note-39"></a>

## 39 | Mathematical Research Engine: conjectures and discovery modes
Source: P08; research workbench requirements.

The MRE should transform observations into structured questions and investigation plans. A conjecture records statement, domain, assumptions, mathematical objects, evidence, counterexamples, scope and status. Example: loss stays constant along a trajectory tangent to a regular level set (with appropriate smoothness and a continuous differentiable trajectory).

Modes proposed: invariant discovery, relationship discovery, symmetry exploration, counterexample search, generalization, symbolic investigation, proof assistance, sensitivity investigation and comparative experiments. Numeric, symbolic or combined investigation can be selected. The conversation included a mockup with a free-text conjecture and investigation method, not an implemented engine.

The workflow should enable users to select quantities, propose a relation, generate test families, search for violations, inspect failures and record revisions. Use explicit hypotheses, independent verification and mathematical prerequisites. When comparing different losses, preserve comparable model/data/sample settings unless the change is intentional.

Proposed evidence distinctions: observation (one experiment), repeated numerical evidence, counterexample, analytical derivation, and formal proof. A million passing samples do not prove a universal theorem. Counterexample search may fail to find a violation without proving absence. Symbolic simplifications may rely on domain assumptions. Automated symmetry or theorem discovery remains research-grade and limited to supported cases.

Output: reproducible research notebook or report with equations, parameters, plots, evidence, references, uncertainty and remaining proof obligations. The user should retain control of questions and interpretations.

### Conjecture lifecycle and evidence model

```mermaid
flowchart TD
  A[Observation] --> B[State conjecture with domain and assumptions]
  B --> C[Design numerical and symbolic tests]
  C --> D{Counterexample found?}
  D -->|Yes| E[Record and revise or reject]
  D -->|No| F[Record scope of supporting evidence]
  F --> G{Proof established?}
  G -->|No| H[Open conjecture with remaining obligations]
  G -->|Yes| I[Record derivation and review]
  E --> B
```

A conjecture is not just a text field. It should have stable identity, version, precise statement, quantifiers, variables, assumptions, intended domain, relation to mathematical facts, proposed tests and evidence. Store a rejected conjecture and its counterexamples rather than deleting the history. A refined version should explain why the domain or statement changed.

| Evidence class | Meaning |
|---|---|
| Observation | One reproducible experiment suggested a relationship |
| Numerical support | Tested cases agreed within declared tolerances |
| Numerical counterexample candidate | A possible violation requiring precision and assumption review |
| Established counterexample | Valid admissible example disproving the stated universal claim |
| Analytical derivation | Argument following from explicit assumptions and facts |
| Formal proof | Proof under a specified formal system, if such support is actually implemented |

#### Example conjecture from the Gaussian experiment

Initial observation: the SSR remains constant while parameter points travel around a selected contour. A broad but imprecise claim would be that every tangent motion preserves error. A precise version requires a differentiable scalar field, a differentiable trajectory in its domain, and a tangent vector orthogonal to the gradient at every time. The chain rule then gives zero time derivative of loss. Numerical integration can still drift, so the theorem and the discrete algorithm have distinct acceptance conditions.

Counterexample exploration can reveal why assumptions matter: a path that is tangent only at its initial point may later leave the level set; a finite straight step along a curved contour does not generally conserve the objective; at a critical point the normal direction can be undefined. The research engine should turn these differences into explicit test cases.

#### Proposed discovery support

Provide instrument sweeps, paired-variable plots, candidate invariance measurements, configurable transformation families, comparison matrices, numerical searches for violations and links to symbolic derivations. Automatic candidate discovery should present hypotheses with uncertainty, not assert universal laws. Store research exports with source expressions, code/backend versions, experimental data, plots, references and unresolved proof obligations. The first MRE release can be a structured notebook and comparison tool; general automatic theorem discovery is a later research problem.

---

<a id="note-40"></a>

## 40 | Roadmap, first ten passes and immediate build gate
Source: P07–P08; latest planning estimate.

| Phase | Focused passes |
|---|---:|
| Architecture/specifications | 4–6 |
| Verification foundations | 8–12 |
| Mathematical compiler/input interface | 6–10 |
| Core computing engines | 10–16 |
| Linked representation | 5–8 |
| Advanced geometry/topology | 8–15 |
| Symmetry/research investigation | 8–15 |
| Neural network geometry | 6–10 |
| Integration/hardening | 5–8 |
| Total | 60–100 |

The previous 25–38 estimate covered architecture (2–3), core (3–4), error geometry (3–4), differential mathematics (3–4), linear algebra (2–3), symmetry (3–5), manifolds (3–5), optimization/networks (3–5), and research/interface (3–5). The latest estimate reflects the expanded scope, not a promise of completion.

First ten proposed passes, in order: master architecture and decisions; universal contract schema; mathematical object/expression representation; MVF contract/orchestrator; analytical benchmark/theorem registry; independent reference implementations; DesQuill vs MathLive prototype; parser/dependency graph; verified Gaussian/residual/level-set engines; synchronized three-view workspace.

The initial release gate is a verified reproduction of the original experiment through the real compiler, core, MVF and linked views. Prefer a narrow end-to-end vertical slice over implementing all planned engines first. Record actual acceptance evidence and remaining gaps; a checked planning item is not a test result.

### First ten passes: proposed deliverables and gates

| Pass | Deliverable | Acceptance evidence |
|---|---|---|
| 01 | Master architecture and decisions | Five system boundaries, dependency diagram, initial scope and open decisions recorded |
| 02 | Universal engine contract schema | Valid/invalid examples and review of mathematical/result semantics |
| 03 | Typed object and expression representation | Scalars, parameters, vectors, dependency IDs and shape/domain tests |
| 04 | MVF runner contract and implementation | Correct and incorrect toy adapters classified; evidence serialized |
| 05 | Mathematical registry and benchmark corpus | Reviewed Gaussian, SSR, quadratic and level-set fixtures |
| 06 | Independent reference calculations | Reference Gaussian/SSR agrees with analytical anchors; oracle isolation tested |
| 07 | DesQuill vs MathLive prototype | Recorded editing tests, integration constraints and editor choice |
| 08 | Parser and dependency graph | Supported grammar, security tests, cycle rejection and stale-revision handling |
| 09 | Gaussian, residual and regular-contour engines | Analytical, independent, property, failure and numerical tests |
| 10 | Synchronized three-view research workspace | Reproduces A/B swap with actual frame verification and coherent UI |

These are initial work-package boundaries, not necessarily exactly ten messages. The first four passes may overlap when contracts evolve; an editor prototype can run independently of some numerical development. A pass that reveals a mathematical flaw may need another iteration before the next gate.

#### Vertical-slice release scope

The first usable release accepts a small allowlisted scalar mathematical grammar, supports one-dimensional sampled functions and two-dimensional parameter exploration, evaluates a Gaussian model and unweighted SSR, extracts a bounded regular contour, and displays linked parameters, curves and prediction vectors. It includes independent reference evidence, diagnostics, reproducible experiment saving, and controlled invalid-input behavior. General symbolic integration, arbitrary inverse editing, certified global contour completeness, advanced manifold curvature, unrestricted neural network investigation and automated symmetry discovery are deferred.

#### Estimation correction and planning discipline

The phase ranges in the table above sum to 60–100. They are rough estimates for focused work packages across the proposed scope, not an engineering schedule backed by measured implementation velocity. The earlier 25–38 range and six-milestone concept reflect smaller decompositions. Track actual effort, dependencies, blockers and acceptance evidence; revise estimates after each vertical slice. The primary progress measure is verified capabilities, not the number of chat runs.

When starting implementation, first inspect the existing prototype and animation assets, choose the actual repository and environment, and establish the source-of-truth contract versions. Do not overwrite prior work or claim that planning documents represent executed tests.

---

<a id="note-41"></a>

## 41 | Decisions, open questions and project limitations
Source: P01–P08; synthesis and planning cautions.

**Decisions proposed in the discussion:** FGL working title; five-system decomposition; Python scientific backend and local browser UI; Desmos-style editor prototype; separate MVF package; explicit versioned contracts; shared experiment state; Gaussian three-view acceptance benchmark; progressive release scope; durable source repository and research/decision logs.

**Open decisions:** DesQuill versus MathLive; final grammar and notation semantics; dependency versions; numerical precision policies by engine; test budgets and performance targets; CI platforms; storage schema; exact package boundaries for LRE/MRE/MUI; supported initial inverse problems; certified versus heuristic contour completeness; neural network backend selection. These were not finalized by the user.

**Scientific limitations:** finite samples do not prove universal results, low residual does not establish contour completeness, equal loss does not guarantee symmetry or model equivalence, normalized area does not determine SSR, and a metric requires conditions not met by every loss. Morse lemma is local. Advanced geometry, proof assistance and general symmetry detection need substantial separate design and validation.

**Implementation status:** the Gaussian source was inspected and the GIF/MP4/source are available in this conversation environment. A local prototype directory exists but has not been audited or tested as part of these notes. The architecture mockups, proposed work packages and verification claims for future systems are not implemented evidence. The prior animation accuracy was initially a historical report; the expanded edition independently re-evaluates the generated parameter points as documented in the validation report.

Related tools discussed: Desmos, GeoGebra, Mathematica, MATLAB and Jupyter. They already cover overlapping capabilities; FGL's proposed emphasis is integrated, independently verified exploration of connected mathematical representations, not a claim of unprecedented functionality.

### Decision register and unresolved risks

| Proposed decision | Status / what must still be established |
|---|---|
| Local browser application with Python scientific core | Architectural preference; deployment and security details remain open |
| Desmos-like structured editor | User requirement; exact editor and grammar still to be selected by prototype |
| Independent MVF package | Strong design requirement; contract schema, adapters and review policy unimplemented |
| Shared immutable experiment state | Proposed synchronization design; revision and payload schemas need approval |
| Gaussian animation as first benchmark | Existing synthetic artifact; requires independent reference suite for production |
| Narrow regular 2D level-set scope | Proposed first release; singular and completeness policies need explicit contract |
| Research notebook and conjecture records | Proposed MRE starting point; evidence schema still open |
| Modular monorepo | Proposed repository organization; no final repository chosen in this conversation |

#### Technical and scientific risks

| Risk | Mitigation proposed |
|---|---|
| Correct-looking but false visualizations | Numeric-to-render correspondence and frame-level checks |
| Common bug in production and oracle | Independently derived fixtures and reference implementations |
| False precision or arbitrary tolerance | Operation-specific error policy, conditioning and refinement evidence |
| Missing contour components | Explicit sampled completeness limits and adversarial geometry fixtures |
| Confusing local and global symmetry | Transformation contracts, scope and counterexamples |
| Confusing numerical evidence with proof | Separate result nature and verification/evidence status |
| Unsafe or expensive mathematical input | Allowlisted grammar, validation, bounded execution and cancellation |
| Architecture overwhelms first milestone | Incremental end-to-end vertical slice rather than empty abstractions |
| Lost context between sessions | Versioned source, contracts, decision logs and test evidence |

#### Edition-specific notes

The expanded collection retains the 41-note structure and source labels, adds proposed implementation contracts and test procedures, and includes diagrams and original assets where available. New schematic or computed educational figures are explanatory and are not evidence that a production engine was implemented. The original screenshot is not a recovered raw dataset. The historical animation may be replayed and inspected independently; any newly executed validation in this edition is recorded in the validation report, not silently conflated with the original claim.

The project still requires mathematical reference review, contract approval, dependency prototyping, and actual implementation and testing. No estimate guarantees that all research-grade capabilities will be delivered. A meaningful first milestone is a working and independently verified recreation of the original three-view experiment, with visible limitations and reproducibility evidence. From there, expand one mathematical operation and its verification coverage at a time.

---
