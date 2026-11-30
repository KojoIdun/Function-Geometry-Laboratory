# Function Geometry Laboratory — Expanded Project Notes

**Edition 2 · Conversation-derived technical reference**

41 individual notes, expanded from the original compact edition. Each note is at most 2,000 words; the limit is a ceiling, not a writing target. Historical prompt requirements and mathematical explanations are retained; proposed implementation refinements are identified as such. The plans describe intended capabilities, not a completed laboratory.

The collection includes the original contour screenshot, conceptual infographic, existing prototype preview, original Gaussian animation and Python source, newly computed explanatory figures, Mermaid architecture/workflow diagrams, and a benchmark replay report. The original animation uses synthetic reference data, not the textbook's raw data.

**Rendering:** extract the ZIP before opening Markdown files. Standard Markdown viewers show the PNG figures; a Mermaid-capable viewer is needed for rendered flow diagrams, and a math-capable viewer for display equations. Otherwise the diagram and equation source remains readable. The standalone master Markdown uses relative image paths resolved by the ZIP's companion folder.

**Length check:** 27,402 whitespace-delimited words across 41 notes (Markdown syntax counted); longest note: 874 words; shortest: 579 words.

## Reading and implementation index

### Orientation and mathematical foundations

- [01 | Conversation scope and project mandate](01-conversation-scope-and-project-mandate.md) · 708 words
- [02 | Prompt register and response traceability](02-prompt-register-and-response-traceability.md) · 874 words
- [03 | The original mathematical problem: equal-error rings](03-the-original-mathematical-problem-equal-error-rings.md) · 709 words
- [04 | Residual vectors and the three-bin demonstration](04-residual-vectors-and-the-three-bin-demonstration.md) · 704 words
- [05 | Gaussian normalization and different notions of distance](05-gaussian-normalization-and-different-notions-of-distance.md) · 689 words
- [06 | The original visualization request and mathematical animation](06-the-original-visualization-request-and-mathematical-animation.md) · 630 words
- [07 | Gaussian animation: exact implementation parameters](07-gaussian-animation-exact-implementation-parameters.md) · 836 words
- [08 | Invariance, symmetry and geometrical investigation](08-invariance-symmetry-and-geometrical-investigation.md) · 671 words
- [09 | Gradients, tangent motion and conserved loss](09-gradients-tangent-motion-and-conserved-loss.md) · 677 words
- [10 | Advanced theory, Morse lemma and research references](10-advanced-theory-morse-lemma-and-research-references.md) · 721 words

### Architecture and subsystem inventory

- [11 | Project milestones: six-pass concept and revised scope](11-project-milestones-six-pass-concept-and-revised-scope.md) · 631 words
- [12 | System architecture and dependency boundaries](12-system-architecture-and-dependency-boundaries.md) · 685 words
- [13 | Subsystem inventory: mathematical foundations and error geometry](13-subsystem-inventory-mathematical-foundations-and-error-geometry.md) · 780 words
- [14 | Subsystem inventory: calculus and spectral geometry](14-subsystem-inventory-calculus-and-spectral-geometry.md) · 683 words
- [15 | Subsystem inventory: symmetry, manifolds and topology](15-subsystem-inventory-symmetry-manifolds-and-topology.md) · 654 words
- [16 | Subsystem inventory: optimization and research infrastructure](16-subsystem-inventory-optimization-and-research-infrastructure.md) · 673 words

### Interface and mathematical contracts

- [17 | Desmos-style mathematical user interface](17-desmos-style-mathematical-user-interface.md) · 673 words
- [18 | Editor candidates and proposed technology stack](18-editor-candidates-and-proposed-technology-stack.md) · 704 words
- [19 | Mathematical compiler, typed objects and dependency graph](19-mathematical-compiler-typed-objects-and-dependency-graph.md) · 710 words
- [20 | Universal engine contract and result semantics](20-universal-engine-contract-and-result-semantics.md) · 654 words
- [21 | GEO-LS-001: Level-Set Engine contract](21-geo-ls-001-level-set-engine-contract.md) · 661 words

### Mathematical Verification Framework

- [22 | Mathematical Verification Framework: architecture and independence](22-mathematical-verification-framework-architecture-and-independence.md) · 632 words
- [23 | Mathematical knowledge registry and reference evidence](23-mathematical-knowledge-registry-and-reference-evidence.md) · 618 words
- [24 | MVF-01: analytical benchmarks and manufactured solutions](24-mvf-01-analytical-benchmarks-and-manufactured-solutions.md) · 620 words
- [25 | MVF-02: independent computational verification](25-mvf-02-independent-computational-verification.md) · 615 words
- [26 | MVF-03: property testing and mathematical generators](26-mvf-03-property-testing-and-mathematical-generators.md) · 600 words
- [27 | MVF-04: metamorphic verification and symmetry testing](27-mvf-04-metamorphic-verification-and-symmetry-testing.md) · 620 words
- [28 | MVF-05: numerical accuracy, stability and conditioning](28-mvf-05-numerical-accuracy-stability-and-conditioning.md) · 579 words
- [29 | MVF-06: failure, edge cases and supported scope](29-mvf-06-failure-edge-cases-and-supported-scope.md) · 612 words
- [30 | MVF-07: linked-view and visualization verification](30-mvf-07-linked-view-and-visualization-verification.md) · 592 words
- [31 | MVF-08: mutation testing and verification self-audit](31-mvf-08-mutation-testing-and-verification-self-audit.md) · 657 words
- [32 | MVF implementation backlog: 18 work packages](32-mvf-implementation-backlog-18-work-packages.md) · 724 words
- [33 | Engine development protocol and release gates](33-engine-development-protocol-and-release-gates.md) · 599 words
- [34 | Repository layout and project records](34-repository-layout-and-project-records.md) · 594 words

### Linked representations and research

- [35 | Linked Representation Engine: one state, many views](35-linked-representation-engine-one-state-many-views.md) · 645 words
- [36 | Bidirectional exploration and inverse problems](36-bidirectional-exploration-and-inverse-problems.md) · 625 words
- [37 | Research workflow: reproduce and extend the original discovery](37-research-workflow-reproduce-and-extend-the-original-discovery.md) · 678 words
- [38 | Research instruments and induced geometry](38-research-instruments-and-induced-geometry.md) · 676 words
- [39 | Mathematical Research Engine: conjectures and discovery modes](39-mathematical-research-engine-conjectures-and-discovery-modes.md) · 645 words

### Development roadmap and decisions

- [40 | Roadmap, first ten passes and immediate build gate](40-roadmap-first-ten-passes-and-immediate-build-gate.md) · 634 words
- [41 | Decisions, open questions and project limitations](41-decisions-open-questions-and-project-limitations.md) · 710 words

## Supporting materials

- [Validation report](VALIDATION.md) — document checks and independent Gaussian replay scope.
- [Original computed animation](assets/equal_ssr_animation.gif) and [source](assets/equal_ssr_animation.py).
- [Raw benchmark replay data](assets/benchmark_replay_results.json).
- [Independent replay script](assets/replay_benchmark.py).

Suggested implementation reading order: notes 01–02, 12, 20–25, 30–33, 35, 40–41.
