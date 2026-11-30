# 18 | Editor candidates and proposed technology stack
Source: P08; software recommendations and reference links.

The earlier response identified DesQuill, described as Desmos's open-source MathQuill fork/rewrite under MPL 2.0, as the closest starting point. MathQuill and MathLive are alternatives. Prototype DesQuill and MathLive side by side; test typing, deletion, navigation, selection, paste, shortcuts, accessibility, LaTeX round-trips and extension hooks. Review actual licenses and dependency terms before integration; these recommendations are recorded from the conversation, not freshly verified licensing findings.

Links: https://github.com/desmosinc/desquill ; https://github.com/mathquill/mathquill ; https://mathlive.io/mathfield/ .

| Layer | Proposed technology |
|---|---|
| Frontend | React + TypeScript |
| Editor | DesQuill or MathLive |
| Parser | Lark or dedicated grammar |
| Mathematical IR | Own versioned typed AST/IR |
| Backend | FastAPI |
| Numerical | NumPy, SciPy |
| Symbolic | SymPy |
| Automatic differentiation | JAX |
| High precision | mpmath |
| Neural networks | PyTorch and/or JAX |
| Graphics | Plotly; later WebGL |
| Contour extraction | ContourPy |
| Animation | Matplotlib + FFmpeg |
| Storage | SQLite + numerical array files |
| Testing | pytest, Hypothesis, Playwright |

Pygame remains an optional specialized renderer, not the scientific foundation or entire interface. Reuse mature libraries while owning the mathematical object contracts, semantics, verification and linked experiment architecture. Dependency versions, compatibility with the user's Mac and actual editor suitability remain open decisions.

## Technology selection and prototype criteria

| Layer | Candidate | Why it belongs there |
|---|---|---|
| Frontend | React + TypeScript | Component-based workspace and typed interaction state |
| Math input | DesQuill / MathLive / MathQuill | Structured live math editing rather than plain text rendering |
| Grammar | Lark or dedicated parser | Explicit supported syntax, diagnostics and deterministic parsing |
| Backend | FastAPI | Validated local API and computation-job coordination |
| Numeric | NumPy, SciPy | Arrays, solvers and standard scientific algorithms |
| Symbolic | SymPy | Symbolic expressions, differentiation and supported algebra |
| AD | JAX | Differentiation of supported computation graphs |
| Reference precision | mpmath | Independent high-precision calculations |
| Neural models | PyTorch and/or JAX | Tensor-based model evaluation and training experiments |
| Graphics | Plotly; later WebGL as needed | Interactive scientific views |
| Export | Matplotlib, FFmpeg | Reproducible graphics and video |
| Storage | SQLite and numerical array files | Local metadata, manifests and larger arrays |
| Tests | pytest, Hypothesis, Playwright | Unit/property tests and browser integration |

The stack is a proposal. A dependency's presence does not establish that it is compatible with the current Mac, browser, Python version or license requirements. Select supported versions, record license obligations, and use lockfiles. DesQuill was identified in the conversation as Desmos's public MPL-2.0 equation editor; confirm repository status, integration API and license details before adoption. The relevant links are preserved from the discussion, not newly verified in this edition.

### Editor bake-off plan

Build the same small interface with DesQuill and MathLive: one editable expression, live LaTeX output, external value update, symbol shortcut and diagnostic overlay. Test keyboard navigation through a nested fraction/exponent; editing Greek symbols; pasting supported and unsupported notation; undo/redo; accessibility; multiple expressions; editor lifecycle cleanup; integration with React; mobile/desktop behavior if required. Capture what the editor emits, because the compiler must consume a stable representation. Measure implementation effort and customization constraints, not merely appearance.

### Local deployment model

Start with one local development backend and frontend. Bind the local API to loopback unless remote access is intentionally configured; validate origins, requests and resource limits. Do not embed secrets in frontend code. A math editor is not a secure execution sandbox: the backend must independently validate every expression and data request even if the client claims it is valid.

### Selection decision record

Record each choice, alternatives, supported scope, trade-offs, prototype evidence and migration plan. In particular, using SymPy or JAX for production calculations does not mean using the same backend as the sole reference oracle. Use independent formulas and methods wherever possible. Keep dependencies behind adapters so that changing a library does not alter public mathematical contracts silently.
