# 27 | MVF-04: metamorphic verification and symmetry testing
Source: P08; transformation-based test design.

Metamorphic tests check how outputs should change under known input transformations, even when individual expected answers are difficult to compute.

For SSR, adding the same scalar k to each component of both vectors preserves residuals and loss:

$$L(\mathbf y+k\mathbf 1,\hat{\mathbf y}+k\mathbf 1)=L(\mathbf y,\hat{\mathbf y})$$
Read: loss of both vectors shifted by k times the all-ones vector equals original loss.

Illustrative vectors from the interactive response: observed (2,5,8,6,3), predicted (3,4,6,7,2). SSR is 8; a shared translation leaves it 8. These are not normalized probability densities.

Other relationships: scaling both vectors by k scales SSR by k²; common permutation preserves SSR; applying the same orthogonal transform to both preserves SSR; translating a function's input shifts its critical points according to the transformation convention; positive objective scaling preserves minimizers; invertible coordinate changes preserve appropriately transformed mathematical relationships; composing a valid transform and its inverse recovers the original object within tolerance.

Each metamorphic relation needs an explicit transformation, applicability predicate, expected relationship and tolerance. A rotation of a density vector may violate nonnegativity or normalization, so do not apply it as a probability-distribution transformation without checking validity.

Deliverable: reusable transformation registry, test runner and evidence. This infrastructure can later evaluate research hypotheses about invariance, but experimental preservation alone does not prove global symmetry.

## Transformation-based verification examples

![Metamorphic SSR: common translation and scaling](assets/metamorphic_ssr.png)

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

### Proposed executable relation contract

Define the base input generator, transformation, transformed-input validity condition, expected relation, comparator, tolerance and failure diagnostics. The runner evaluates the original and transformed cases independently, then checks the relation. For exact mathematical invariance under floating-point arithmetic, consider numerical scale; adding a huge common constant to small numbers can erase differences through rounding. That is a stability test rather than a refutation of the mathematical identity.

Do not apply an arbitrary vector translation or rotation to a probability distribution and claim it remains a distribution: mass normalization and nonnegativity may fail. Likewise, a coordinate transform preserves mathematical relationships only when the quantities, metric and domain are transformed consistently. State whether a test concerns general real vectors, probability vectors or model parameters.

### Research extension

A user-defined candidate invariant can reuse this machinery with generated transformations and a counterexample search. The result should distinguish a reviewed law from a proposed relation and include the scope of tested inputs. A metamorphic relation can be satisfied by an incorrect implementation (for example, a constant-zero loss can satisfy some invariance checks), so combine these tests with known nonzero analytical answers and mutation testing.
