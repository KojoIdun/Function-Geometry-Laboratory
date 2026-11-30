# 17 | Desmos-style mathematical user interface
Source: P08; interface mockup and editor requirements.

The user specifically requested copying the Desmos mathematical input experience, including live formatting. The proposal is a local browser-based workspace on Mac with a React/TypeScript frontend and Python backend, rather than a Pygame-only application. Reproduce the interaction behavior closely without copying proprietary application code, branding or unrelated protected assets.

Layout: expression list on the left; configurable linked views on the right/below; optional parameter sliders, experiment transport controls and a verification panel. Proposed tabs: Workspace, Functions, Geometry, Symmetry, Calculus, Experiments, Verification. Expressions are editable objects with stable identifiers, colors, dependencies and visibility. View panels are not limited to graphs: matrices, fields, manifolds, proof obligations and diagnostics may be relevant.

Editing should support nested fractions, exponents, radicals, Greek symbols, sums, integrals, partial derivatives, gradients, matrices, vector norms and limits. Proposed keystroke examples: `x^2`, `1/2`, `sqrt(x)`, `mu`, `sigma`, `sum`, `int`, `partial`, `grad`, `matrix`, `norm(v)`, `limit`. Some shortcuts need custom extensions. Live formatting should preserve cursor movement and valid intermediate editing states.

Each expression should have an expandable inspector showing English pronunciation, mathematical meaning, object type, shape/dimensions, assumptions and dependencies. Invalid or incomplete expressions must not execute; show actionable errors rather than stale or fabricated values.

The mockup in the conversation is a concept, not a working interface. Test editor candidates before committing.

## Proposed editor and research workspace layout

![Proposed local laboratory prototype screenshot; not an audited implementation](assets/lab_preview.png)

The conversation's Desmos-inspired mockup contained an expression list on the left, a parameter contour and function view on the right, and a prediction-vector view below. Playback controls and a verification strip were included. The screenshot above is the earlier Matplotlib-style prototype, with model/loss selectors and motion controls; it uses 41 vector samples in the displayed example. It is not the proposed Desmos editor or evidence of a validated full laboratory.

The mathematical editor should allow typing ordinary expressions with immediate structured formatting. Candidate shortcuts include `x^2`, `1/2`, `sqrt(x)`, `mu`, `sigma`, `sum`, `int`, `partial`, `grad`, `matrix`, `norm(v)` and `limit`. The desired behavior includes correct cursor navigation in nested fractions, superscripts, subscripts, roots and grouped arguments. Some shortcuts and advanced symbols will require custom extensions.

| Workspace region | Interaction and information |
|---|---|
| Expression list | Add, edit, duplicate, reorder, disable or delete mathematical definitions; show dependency errors |
| Parameter controls | Declare role, value, range, unit and constraint; slider or direct typed value |
| Object inspector | Type, dimensions, domain, definition, pronunciation, dependencies and valid instruments |
| Linked views | Plot, contour, vectors, residuals, derivatives, fields and other compatible representations |
| Experiment controls | Choose candidate, trajectory, play/pause, scrub, compare and export |
| Verification drawer | Display computed target residual, assumptions, approximation status and check details |
| Research notebook | Save observation, conjecture, evidence, counterexample and experiment reference |

### Interaction example: define the Gaussian

The user types a function definition in mathematical notation. The editor renders fractions, exponents and Greek letters, and the compiler identifies a function with independent variable x and parameter symbols mu and sigma. The user confirms those roles and sets sigma's valid domain. A reference distribution and sampling grid are declared separately. The application derives predictions and offers a compatible loss operation. If the user defines an unknown symbol, the system asks for its role or marks it unresolved rather than guessing a numerical value.

### Important usability requirements

Incomplete expressions should remain editable without triggering false mathematical errors; distinguish a transient draft from a committed invalid expression. Debounce expensive evaluations, cancel outdated jobs, and show pending state. Support keyboard-first editing, accessible names, undo/redo, copy/paste of supported LaTeX and visible mathematical assumptions. An expression should have an optional English reading, especially for derivatives, matrices and nested notation. Never use color alone to identify A/B or indicate verification outcome.

Desmos is the interaction model, not a requirement to reproduce its proprietary code, branding or exact visual identity. The first editor prototype should test the practical typing experience before the entire frontend is built.
