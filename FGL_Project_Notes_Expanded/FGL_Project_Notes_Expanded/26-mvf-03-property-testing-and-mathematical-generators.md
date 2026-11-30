# 26 | MVF-03: property testing and mathematical generators
Source: P07–P08; property-based verification.

Use Hypothesis for generated inputs and shrinking failures into simpler counterexamples. Build mathematical generators on top of it: scalars (zero, near-zero, extreme, sign), vectors (orthogonal, parallel, normalized), matrices (symmetric, singular, SPD, ill-conditioned), bounded function ASTs, valid distributions, transformations (rotations, reflections, translations, invertible maps), domains and analytical curves/surfaces/manifolds. Each generator should preserve and disclose its intended mathematical prerequisites.

Example property for an orthogonal matrix Q:

$$\|Q\mathbf x\|_2=\|\mathbf x\|_2$$
Read: Euclidean norm of Q times x equals Euclidean norm of x.

Properties identified: Euclidean distance nonnegativity, symmetry and triangle inequality; SSR nonnegativity and zero for equal vectors; Gaussian normalization; Hessian symmetry when mixed partials agree; eigenpair residuals; rotation length preservation; constant-loss trajectory residual; invertible coordinate recovery; metric symmetry/positive definiteness where applicable; algorithm-specific optimization behavior.

Generate both valid and adversarial inputs. Avoid accidental assumptions such as all generated matrices being diagonal or all tests being near the optimum. Record seeds/configurations and shrink counterexamples for reproducibility; floating-point generation needs finite-value and scale constraints where required.

Deliverable: generator modules, property registry and reproducible failing examples. Acceptance: known valid implementations satisfy supported properties; deliberate violations are detected. Property tests support evidence, not universal mathematical proofs.

## Mathematical generators and property-test design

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

### Property registry examples

SSR must be nonnegative for finite real aligned vectors; identical vectors give zero; symmetry under swapping inputs follows from squaring their differences. Euclidean distance, unlike squared Euclidean distance, satisfies the triangle inequality. A symmetric positive-definite Hessian has positive eigenvalues, but not every Hessian is positive definite. Orthogonal transformations preserve Euclidean norm; general invertible transformations do not. Gaussian normalization requires a positive standard deviation and integration over the full support.

Hypothesis can generate inputs and shrink a failure, but our construction must preserve the intended mathematical assumptions during generation and shrinking. For example, a shrink that produces a singular matrix would invalidate a property that requires invertibility. Use appropriate strategies or reconstruct valid objects from simpler generated parameters. Avoid testing only well-conditioned values; deliberately allocate cases for near-singularity and extreme scales under a separate numerical contract.

### Evidence and acceptance

Each property check should identify its fact ID, generated case, precondition status, actual values, residual and tolerance. Save a minimized failing example in the regression corpus. Test the generator itself using independent structural checks. The release gate should document which property families and adversarial ranges were exercised; passing generated examples is evidence, not a formal proof of the universal mathematical law.
