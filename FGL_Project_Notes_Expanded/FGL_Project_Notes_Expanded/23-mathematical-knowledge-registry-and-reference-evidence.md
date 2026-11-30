# 23 | Mathematical knowledge registry and reference evidence
Source: P08; theorem and benchmark registry design.

Create machine-readable entries for mathematical facts, definitions, identities and counterexamples. Each entry should include stable ID, name, theorem statement, prerequisite conditions, mathematical objects, expected relationship, applicable engines, numerical policy, invalid applications, reviewed reference or derivation, associated tests and evidence requirements.

Example THM-CALC-001: gradient orthogonality to regular level sets.

$$\nabla f(\mathbf x)^\top\mathbf v=0$$
Read: gradient of f at x transposed times tangent vector v equals zero.

Assumptions: differentiability, a regular level set (nonzero gradient), and v established as tangent. Verify a scale-aware orthogonality residual. Do not define a vector as tangent merely because the tested implementation returns it and then trust the same implementation to confirm orthogonality; use an independent analytical tangent or independent geometric check where possible.

This entry applies to calculus, geometry, level-set and symmetry engines. Evidence: inputs, derivatives, tangent vectors, dot product, numerical scale, precision and test results. Include counterexamples or unsupported cases when assumptions fail.

The registry is also a learning instrument: select a theorem to inspect notation pronunciation, definition, derivation, geometric interpretation, assumptions and dependent engines.

Implementation order: define schema, review foundational facts, version and reference them, connect test IDs, automate consistency checks, then expand as engines are introduced. Hundreds of entries may eventually be needed; do not claim they exist before they are authored and reviewed.

## Registry design and mathematical review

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

### Example registry record (proposed)

```yaml
# Stable identifiers connect statements with their verification checks.
fact_id: ID-LA-001
# The statement is human-reviewed independently of application algorithms.
statement: Orthogonal real matrices preserve the Euclidean vector norm.
# These are mathematical prerequisites rather than merely input types.
assumptions: [real_square_matrix, orthogonal_matrix, compatible_vector]
# The scope determines which engines may cite the fact in evidence.
related_engines: [matrix_transform, metric, metamorphic_verification]
# References should be recorded with edition and page or theorem number when available.
review_status: draft_pending_reference_review
```

For every theorem, store notation, English pronunciation, precise statement, assumptions, a derivation or reviewed reference, valid examples, counterexamples when assumptions are removed, related engine contracts and executable test relations. A registry version must not silently change an existing test's mathematical meaning. New entries undergo mathematical review, then review of whether the proposed computational assertion follows from the stated fact.

The registry should help you study, too. Selecting a metric or derivative instrument could expose the fact on which its check depends, show a small example, list related concepts and explain why certain inputs are invalid. This connects the knowledge base to the research workflow without implying that a machine-readable registry can decide arbitrary mathematical truth.
