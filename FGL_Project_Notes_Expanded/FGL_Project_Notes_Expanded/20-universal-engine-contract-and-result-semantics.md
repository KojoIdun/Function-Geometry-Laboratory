# 20 | Universal engine contract and result semantics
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

## Proposed executable contract structure

The human-readable fourteen-section contract can be paired with machine-readable fields. The following sketch is illustrative, not a final JSON Schema or executable configuration:

```yaml
# Stable identity connects implementation, tests and research evidence.
engine_id: GEO-LS-001
# Contract changes require explicit versioning and migration review.
contract_version: 0.1.0
# Scope prevents unsupported mathematics from being advertised as valid.
supported_scope: bounded_2d_regular_level_sets
# Each assumption must be checked, justified or disclosed as unverified.
assumptions: [real_scalar_field, bounded_domain, regular_target_level]
# References point to independently maintained mathematical facts.
mathematical_facts: [THM-CALC-001]
# Each test ID refers to a concrete verification specification.
required_checks: [LS-001, LS-002, LS-008, LS-009]
# Accuracy requirements are operation-specific, not one global epsilon.
numerical_policy: level_set_residual_and_geometry_v1
# Failure behavior is part of the mathematical public interface.
allowed_outcomes: [success, partial, invalid_input, unsupported, nonconvergence]
```

A complete schema should express required input types and shapes, allowed domains, output types, algorithm identities, independent references, error policies and acceptance checks. A prose definition is still necessary for conditions not directly representable by a schema; for example, a function may be mathematically smooth without the program being able to certify that from an arbitrary expression. Mark which assumptions are syntactically checked, numerically investigated, supplied by the user or mathematically established.

### Separate result dimensions (proposed refinement)

| Field | Values or information |
|---|---|
| Execution status | Success, partial, invalid input, unsupported, cancelled, failed |
| Mathematical nature | Exact symbolic, numerical approximation, sampled representation, heuristic candidate |
| Verification status | Not run, passed applicable checks, failed, inconclusive, unavailable |
| Scope | Domain, dimensions, assumptions and algorithm limitations |
| Evidence | Individual check IDs, residuals, thresholds, reference versions and reproducibility data |

For example, a contour polyline may have execution success, numerical-approximation nature and passed residual checks, while completeness remains inconclusive. This is more informative than labeling it simply “verified.” Avoid words such as “certified” unless a defined certification method actually ran.

### Contract workflow

Draft the mathematical definition and prerequisites; review against known cases; create a machine-readable contract; implement independent references and adversarial tests; implement the engine; execute the acceptance suite; record evidence and limitations. Contract changes affecting numerical behavior, assumptions or supported scope require a new review and regression run. Consumers should not infer unstated guarantees from an implementation detail.

A contract is complete for an initial release when a different developer could implement the stated operation and another developer could independently determine whether it satisfies the supported mathematics. It need not cover every extension of the concept. The Level-Set Engine is the first concrete example in Note 21.
