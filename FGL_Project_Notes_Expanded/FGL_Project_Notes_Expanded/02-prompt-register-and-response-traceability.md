# 02 | Prompt register and response traceability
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

## Detailed prompt parameters and response artifacts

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

## Response progression and corrections

P01 established equal squared norms in prediction space; P02 distinguished normalization, parameter distance and prediction distance. P03's initial response announced an infographic rather than delivering one immediately; a follow-up generated the static illustration. P04 produced an actual computed animation. Its numerical values use synthetic data, not a recovered textbook histogram. P05 generalized the geometry to gradients, tangent motion, model manifolds and Morse theory. P06 gave six architectural milestones, which P07 challenged and expanded. P08 supplied the most developed design: five systems, independent verification, compiler, linked views and discovery cycle. P09 produced the compact 41-note edition; P10 requests this expansion.

### Traceability policy

Every note retains its original source labels. New engineering choices are explicitly identified as proposals. Any future requirement should acquire an identifier, link to a contract, identify its implementing component, link to acceptance tests and carry a status. For example:

`P03 -> REQ-LRE-001 (coherent three-view updates) -> LRE frame contract -> MVF-07 -> frame replay evidence`

This trace is particularly important when a feature touches several engines. The equal-SSR animation depends on the mathematical compiler, model evaluator, loss evaluator, contour solver, trajectory sampler, state controller and renderer. It cannot be marked complete simply because one panel looks correct.

Future passes should append requirements rather than silently rewrite historical intent. If an earlier answer contains an incorrect or overly broad mathematical statement, preserve its role in the conversation and record the precise correction separately.
