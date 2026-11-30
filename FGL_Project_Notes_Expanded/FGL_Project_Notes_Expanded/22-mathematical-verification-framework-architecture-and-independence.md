# 22 | Mathematical Verification Framework: architecture and independence
Source: P07–P08; verification system requirements.

The user requested a concrete modular test system as mathematically strong as the application. MVF is proposed as an independently installable Python package and should be reusable with adapters to other libraries. It must not merely call the same algorithm twice through two wrappers.

Eight engines: MVF-01 analytical; MVF-02 independent computational; MVF-03 mathematical property; MVF-04 metamorphic; MVF-05 accuracy/stability; MVF-06 edge/failure; MVF-07 visualization; MVF-08 mutation testing.

Shared infrastructure: theorem registry, benchmark repository, independent reference implementations, mathematical generators, tolerance policies, failure diagnostics, evidence/provenance, coverage analysis and orchestration. Tests access the application through documented public interfaces. Reference calculations should be separate from production implementation, including parsing where practical, to reduce correlated errors. Shared foundational libraries may still introduce common-mode faults; disclose dependencies.

The original five verification categories were analytical, independent computational, mathematical property, edge/failure and visualization. The expanded eight add metamorphic, numerical stability and mutation testing. These overlap in useful ways; a single benchmark can exercise multiple contracts.

Actionable baseline: a test case references engine/contract/theorem IDs, assumptions, inputs, expected output or property, comparator, tolerance, required evidence and result. CI executes suitable cases and blocks regressions. Missing oracle or untestable assumptions are recorded as gaps rather than passes. No finite suite guarantees all mathematics; use analytical arguments, independent review and explicit scope in addition to testing.

## Independent verification architecture and trust boundaries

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

### Proposed core MVF interfaces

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

### Verification of verification

Create tiny correct and intentionally incorrect adapters for the runner. Verify that a wrong result, invalid assumption, unavailable oracle, timeout, malformed payload and failed comparator are classified correctly. Test evidence serialization and replay independently. Human review of mathematical statements and test design remains necessary: the framework cannot prove itself correct merely by running its own tests. The initial release should publish a coverage matrix of supported operations versus mandatory evidence, and avoid claiming coverage for functions outside that scope.
