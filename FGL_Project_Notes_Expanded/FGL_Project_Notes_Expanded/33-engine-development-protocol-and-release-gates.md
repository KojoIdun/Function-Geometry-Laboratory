# 33 | Engine development protocol and release gates
Source: P07–P08; lifecycle and continuity.

Each engine follows ten steps: research mathematical definitions, prerequisites and algorithms; write its contract; construct independent references; write verification suite before or alongside implementation; implement only supported scope; run analytical/numerical/generated verification; challenge tests through failure and mutation cases; integrate visualization; run dependency and shared-state integration tests; release with evidence, version, limitations and unresolved issues.

A completed engine is not simply one that runs. Its contract, implementation, independent references, failure behavior, visualization and documentation must agree. Release gates should explicitly identify mandatory tests, tolerances, known gaps, environment and accepted supported scope. CI rejects unacceptable regressions. A release may be narrow rather than delay until every theoretical operation is supported.

Persistent source-of-truth documents: architecture specification, mathematical contracts, development roadmap, verification report, decision log, research log, changelog and source repository. Every session reviews relevant specifications and updates code, tests and documentation together. Conversational memory is insufficient for reliable scientific project continuity.

Proposed evidence for each pass: work-package ID; contract/version; changed code/files; executed tests and outcomes; unresolved failures; numerical limitations; reproducibility instructions; decision record; next dependency. This is an actionable refinement of the discussion's continuity principle.

No mathematical engine in the broader FGL should be labeled verified until actual evidence has been collected and reviewed.

## Per-pass development checklist and definition of done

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

### Before implementation

Identify the exact mathematical operation, supported domain, input types, output guarantees, prerequisites and algorithmic limitations. Review at least one appropriate mathematical reference or derivation. Assign a contract ID, name dependent engines, choose numerical policies and design independent expected results. Decide whether the pass is specification-only, implementation, verification, research or integration.

### During implementation

Keep computation separate from display, validate every client-controlled input, avoid unrestricted code evaluation, and document why code exists and what depends on it. Use clear mathematical names and extensive explanatory comments for important calculations. Add tests that cover typical valid inputs, adversarial cases and prior regressions. Do not silently widen scope or change tolerances to pass a test.

### After implementation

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
