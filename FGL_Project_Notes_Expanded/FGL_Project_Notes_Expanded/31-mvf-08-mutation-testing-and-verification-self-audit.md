# 31 | MVF-08: mutation testing and verification self-audit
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

## Fault catalog and self-audit protocol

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

### Verification framework self-tests

Create intentionally correct and incorrect toy engines with hand-known outcomes. Assert that the runner classifies pass, fail, invalid assumptions, unavailable references, timeouts and exceptions correctly. Check that a comparator detects values just outside its configured threshold and accepts appropriate values inside it. Ensure generators produce their claimed structure, including through shrinking. Ensure evidence serialization preserves exact inputs, seeds, numeric values and versions. Verify failure replay independently from the original run.

### Release rules (proposed)

Require all critical seeded mathematical and synchronization faults to be detected or explicitly classified as equivalent/outside scope with written justification. Record mutant ID, behavior, checks that detected it, execution result and surviving reasons. Do not rely solely on a percentage score: many trivial killed mutations can obscure one dangerous surviving fault. Run faster targeted mutants in ordinary development and broader suites periodically or before releases as budgets allow. The exact budget is open.

The ultimate trust boundary is mathematical review. Review the definition, assumptions and reference derivation independently of implementation, examine counterexamples, and audit which required claims are actually tested. This approach strengthens the testing framework but does not establish an absolute guarantee for every future computation.
