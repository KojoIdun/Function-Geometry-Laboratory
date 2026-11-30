# 34 | Repository layout and project records
Source: P07–P08; early package layout and revised monorepo.

Earlier structure proposed `src/fgl/` with core, functions, parameters, losses, calculus, linear_algebra, geometry, topology, symmetry, optimization, neural_networks, solvers, visualization, experiments and verification; plus tests for unit, integration, analytical benchmarks, properties, numerical stability and regressions; experiments for Gaussian geometry, symmetry, metrics and networks; notebooks, tutorials and animations.

The revised architecture separates FGL and MVF into independently installable packages within one repository:

```
applications/web/
packages/fgl-core/
packages/mvf/
mathematical-knowledge/
contracts/
benchmarks/
research/
docs/
```

FGL core: compiler, functions, parameters, losses, calculus, geometry, symmetry, optimization, experiments (and later additional mathematical engines). MVF: orchestrator, analytical, reference_oracles, properties, metamorphic, numerical_accuracy, failure_testing, visualization, mutation_testing, generators, tolerances, diagnostics, evidence.

Knowledge: definitions, theorems, assumptions, identities, counterexamples, references. Contracts: engine, data, numerical policies, visualization. Benchmarks: analytical, numerical, pathological, regression, reference datasets. Research: experiments, hypotheses, observations, counterexamples, reproducibility. Docs: architecture, development, mathematical foundations, verification reports, decision records.

Root records suggested: `pyproject.toml`, `README.md`, `ARCHITECTURE.md`, `MATHEMATICAL_CONTRACTS.md`, `DEVELOPMENT_ROADMAP.md`, `RESEARCH_LOG.md`, `CHANGELOG.md`.

This is a proposed organization, not the current filesystem of the unaudited prototype. Avoid generating empty modules for all future features. Separate LRE/MRE/MUI package placement can be decided once their boundaries become concrete.

## Proposed repository structure with ownership

```text
function-geometry-lab/
├── applications/
│   └── web/                 # Mathematical editor, linked UI and browser tests
├── packages/
│   ├── fgl-core/            # Typed compiler and scientific computation
│   └── mvf/                 # Independent verification and oracle package
├── mathematical-knowledge/  # Reviewed definitions, assumptions and facts
├── contracts/               # Engine, data, numerical and visual contracts
├── benchmarks/              # Analytical, numerical and failure fixtures
├── research/                # Experiment manifests, hypotheses and findings
├── examples/                # Reproducible notebooks, tutorials and animations
├── docs/                    # Architecture, roadmap, records and evidence summaries
├── tests/                   # Cross-package integration and acceptance tests
├── pyproject.toml           # Python build/test configuration (layout to be finalized)
├── README.md                # Setup and current supported capabilities
└── CHANGELOG.md             # Versioned behavioral changes
```

This tree supplements the more detailed folder inventory above. Placement of LRE and MRE may initially be backend modules, with frontend presentation in `applications/web`; decide once contracts and dependencies are clear. A shared schema package may become appropriate for data contracts used by both Python and TypeScript. Do not create all advanced folders before there is a real implementation to maintain.

### Durable project records

| Record | Content and update trigger |
|---|---|
| Architecture specification | System boundaries and data flow; update on dependency changes |
| Mathematical contracts | Versioned scope, equations and acceptance checks; update with mathematical behavior |
| Roadmap/backlog | Work-package status and prerequisites; update every pass |
| Verification report | Executed checks and evidence; update on implementation/test changes |
| Architecture decision record | Context, alternatives, decision, consequences; update on consequential choices |
| Research log | Observation, hypothesis, evidence and counterexamples; update with experiments |
| Changelog | Public behavior changes and migrations; update on release |

### Repository hygiene

Use separate dependency manifests and lockfiles where appropriate, repeatable environment setup, and a documented test command. Keep generated large arrays, movies and caches out of source control unless intentionally selected as small regression fixtures; use content hashes or durable artifact storage for larger research outputs. Preserve the original Gaussian source and a reference experiment manifest. Review licenses for external editor and scientific libraries before distribution.

The notes collection can serve as initial documentation input, but not as a substitute for executable contracts and actual code. This expanded edition should be versioned separately from the original compact notes, and future specification changes should identify which historical requirement they supersede.
