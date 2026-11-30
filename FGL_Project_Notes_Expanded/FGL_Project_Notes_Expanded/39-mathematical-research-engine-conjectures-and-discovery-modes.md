# 39 | Mathematical Research Engine: conjectures and discovery modes
Source: P08; research workbench requirements.

The MRE should transform observations into structured questions and investigation plans. A conjecture records statement, domain, assumptions, mathematical objects, evidence, counterexamples, scope and status. Example: loss stays constant along a trajectory tangent to a regular level set (with appropriate smoothness and a continuous differentiable trajectory).

Modes proposed: invariant discovery, relationship discovery, symmetry exploration, counterexample search, generalization, symbolic investigation, proof assistance, sensitivity investigation and comparative experiments. Numeric, symbolic or combined investigation can be selected. The conversation included a mockup with a free-text conjecture and investigation method, not an implemented engine.

The workflow should enable users to select quantities, propose a relation, generate test families, search for violations, inspect failures and record revisions. Use explicit hypotheses, independent verification and mathematical prerequisites. When comparing different losses, preserve comparable model/data/sample settings unless the change is intentional.

Proposed evidence distinctions: observation (one experiment), repeated numerical evidence, counterexample, analytical derivation, and formal proof. A million passing samples do not prove a universal theorem. Counterexample search may fail to find a violation without proving absence. Symbolic simplifications may rely on domain assumptions. Automated symmetry or theorem discovery remains research-grade and limited to supported cases.

Output: reproducible research notebook or report with equations, parameters, plots, evidence, references, uncertainty and remaining proof obligations. The user should retain control of questions and interpretations.

## Conjecture lifecycle and evidence model

```mermaid
flowchart TD
  A[Observation] --> B[State conjecture with domain and assumptions]
  B --> C[Design numerical and symbolic tests]
  C --> D{Counterexample found?}
  D -->|Yes| E[Record and revise or reject]
  D -->|No| F[Record scope of supporting evidence]
  F --> G{Proof established?}
  G -->|No| H[Open conjecture with remaining obligations]
  G -->|Yes| I[Record derivation and review]
  E --> B
```

A conjecture is not just a text field. It should have stable identity, version, precise statement, quantifiers, variables, assumptions, intended domain, relation to mathematical facts, proposed tests and evidence. Store a rejected conjecture and its counterexamples rather than deleting the history. A refined version should explain why the domain or statement changed.

| Evidence class | Meaning |
|---|---|
| Observation | One reproducible experiment suggested a relationship |
| Numerical support | Tested cases agreed within declared tolerances |
| Numerical counterexample candidate | A possible violation requiring precision and assumption review |
| Established counterexample | Valid admissible example disproving the stated universal claim |
| Analytical derivation | Argument following from explicit assumptions and facts |
| Formal proof | Proof under a specified formal system, if such support is actually implemented |

### Example conjecture from the Gaussian experiment

Initial observation: the SSR remains constant while parameter points travel around a selected contour. A broad but imprecise claim would be that every tangent motion preserves error. A precise version requires a differentiable scalar field, a differentiable trajectory in its domain, and a tangent vector orthogonal to the gradient at every time. The chain rule then gives zero time derivative of loss. Numerical integration can still drift, so the theorem and the discrete algorithm have distinct acceptance conditions.

Counterexample exploration can reveal why assumptions matter: a path that is tangent only at its initial point may later leave the level set; a finite straight step along a curved contour does not generally conserve the objective; at a critical point the normal direction can be undefined. The research engine should turn these differences into explicit test cases.

### Proposed discovery support

Provide instrument sweeps, paired-variable plots, candidate invariance measurements, configurable transformation families, comparison matrices, numerical searches for violations and links to symbolic derivations. Automatic candidate discovery should present hypotheses with uncertainty, not assert universal laws. Store research exports with source expressions, code/backend versions, experimental data, plots, references and unresolved proof obligations. The first MRE release can be a structured notebook and comparison tool; general automatic theorem discovery is a later research problem.
