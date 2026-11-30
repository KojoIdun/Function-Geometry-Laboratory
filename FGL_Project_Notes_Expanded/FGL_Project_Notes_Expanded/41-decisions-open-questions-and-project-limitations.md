# 41 | Decisions, open questions and project limitations
Source: P01–P08; synthesis and planning cautions.

**Decisions proposed in the discussion:** FGL working title; five-system decomposition; Python scientific backend and local browser UI; Desmos-style editor prototype; separate MVF package; explicit versioned contracts; shared experiment state; Gaussian three-view acceptance benchmark; progressive release scope; durable source repository and research/decision logs.

**Open decisions:** DesQuill versus MathLive; final grammar and notation semantics; dependency versions; numerical precision policies by engine; test budgets and performance targets; CI platforms; storage schema; exact package boundaries for LRE/MRE/MUI; supported initial inverse problems; certified versus heuristic contour completeness; neural network backend selection. These were not finalized by the user.

**Scientific limitations:** finite samples do not prove universal results, low residual does not establish contour completeness, equal loss does not guarantee symmetry or model equivalence, normalized area does not determine SSR, and a metric requires conditions not met by every loss. Morse lemma is local. Advanced geometry, proof assistance and general symmetry detection need substantial separate design and validation.

**Implementation status:** the Gaussian source was inspected and the GIF/MP4/source are available in this conversation environment. A local prototype directory exists but has not been audited or tested as part of these notes. The architecture mockups, proposed work packages and verification claims for future systems are not implemented evidence. The prior animation accuracy was initially a historical report; the expanded edition independently re-evaluates the generated parameter points as documented in the validation report.

Related tools discussed: Desmos, GeoGebra, Mathematica, MATLAB and Jupyter. They already cover overlapping capabilities; FGL's proposed emphasis is integrated, independently verified exploration of connected mathematical representations, not a claim of unprecedented functionality.

## Decision register and unresolved risks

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

### Technical and scientific risks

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

### Edition-specific notes

The expanded collection retains the 41-note structure and source labels, adds proposed implementation contracts and test procedures, and includes diagrams and original assets where available. New schematic or computed educational figures are explanatory and are not evidence that a production engine was implemented. The original screenshot is not a recovered raw dataset. The historical animation may be replayed and inspected independently; any newly executed validation in this edition is recorded in the validation report, not silently conflated with the original claim.

The project still requires mathematical reference review, contract approval, dependency prototyping, and actual implementation and testing. No estimate guarantees that all research-grade capabilities will be delivered. A meaningful first milestone is a working and independently verified recreation of the original three-view experiment, with visible limitations and reproducibility evidence. From there, expand one mathematical operation and its verification coverage at a time.
