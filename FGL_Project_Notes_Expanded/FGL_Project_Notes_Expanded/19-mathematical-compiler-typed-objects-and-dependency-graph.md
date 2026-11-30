# 19 | Mathematical compiler, typed objects and dependency graph
Source: P08; input pipeline and object taxonomy.

Pipeline: keystrokes → live equation editor → LaTeX or structured notation → tokenizer/parser → abstract syntax tree (AST) → semantic analysis → versioned mathematical intermediate representation (IR) → execution planner → numerical/symbolic/AD backends → verification and visualization.

Example: f(x,y) = x² + 9y² (f of x and y equals x squared plus nine y squared). The expression tree has an Add root, a Power(x,2) left branch, and a Multiply(9,Power(y,2)) right branch. The IR should capture scope, symbols, shapes and domains rather than blindly interpret display syntax.

Object categories: scalar/multivariable/vector-valued functions, implicit relations, parameterized models, piecewise functions, constraints, matrices/tensors, differential equations, distributions, operators, optimization problems, functionals and transformations. Support progressively; parser capability must be explicit rather than implying all notation is immediately executable.

Semantic analysis resolves independent variables, parameters, constants, function calls, domains, dimensions, units where supported, and dependencies. A dependency graph invalidates downstream expressions and views on edits, detects cycles and enables safe incremental recalculation. Ambiguous notation and unsupported operations need diagnostic feedback.

Security requirements: never pass raw user math into unrestricted Python `eval`, shell commands or unsafe symbolic parsing. Use allowlisted tokens, functions and AST nodes, validate all boundaries, cap expression depth, computation size and time, isolate expensive jobs, reject cycles, and sanitize imported data and expressions. Apply client and server validation; client checks alone are insufficient.

## Compiler and semantic model

```mermaid
flowchart TD
  E[Editable math notation] --> L[Normalized input and token stream]
  L --> P[Parser and syntax tree]
  P --> S[Semantic analysis and symbol table]
  S --> I[Versioned typed intermediate representation]
  I --> D[Dependency graph and execution planning]
  D --> B[Allowlisted numerical or symbolic backend]
  B --> O[Result envelope and verification]
  P --> X[Diagnostic with source location]
  S --> X
```

For the example f(x,y) equals x squared plus nine y squared, the right-hand expression becomes an Add node with a Power(x,2) child and a Multiply(9,Power(y,2)) child. These nodes represent mathematical structure rather than executable arbitrary source code. The typed representation should also carry source locations so a diagnostic can highlight the exact offending portion of an equation.

### Proposed initial expression object schema

| Field | Meaning |
|---|---|
| Expression ID/revision | Stable identity with edit version |
| Original notation | User-visible editable representation |
| Parsed structure | Allowlisted operation nodes and literal values |
| Symbol table | Independent variables, parameters, constants, defined functions and roles |
| Type and shape | Scalar/vector/matrix and dimensions where supported |
| Domain and assumptions | Explicit restrictions such as sigma positive |
| Dependencies | References to other defined expressions and data |
| Numeric policy | Backend/precision requirements where relevant |
| Status and diagnostics | Draft, valid, unresolved, invalid or unsupported |

The syntax may distinguish a function definition, an equation to solve, an implicit relationship to plot and a constraint. An equality sign is not always an assignment. Likewise, `xy` can be a product or an identifier depending on the grammar; the notation policy must be documented. Bound variables inside sums and integrals require scope handling so they do not accidentally capture unrelated global symbols. The first grammar can support arithmetic, powers, selected elementary functions and named scalar parameters; add integrals, derivatives, piecewise expressions and tensors only with explicit semantics and tests.

### Dependency and security requirements

Reject dependency cycles and unresolved symbols at commit time. Recalculate affected descendants in topological order; keep previous valid revisions separate from pending or failed ones. Validate every API request, including imported project files, data sizes, nested AST depth, numeric literals, identifiers and parameter limits. Do not use unrestricted `eval`, `exec`, dynamic imports, attribute lookup or arbitrary code execution from input. Even symbolic parsing libraries can have unsafe evaluation pathways; use a controlled grammar and construct approved expression nodes directly. Apply bounded execution, cancellation, memory/time limits and restricted workers where necessary.

### Verification gate

Use a golden corpus of accepted notation, expected ASTs, invalid/ambiguous inputs, domain cases and malicious payloads. Round-trip supported expressions through the renderer and parser where the contract requires it. Compare mathematical evaluations against independent references, and test edit sequences that invalidate dependencies or introduce cycles. Correct formatting alone does not establish correct semantic interpretation.
