# 25 | MVF-02: independent computational verification
Source: P07–P08; reference-oracle architecture.

For derivatives, compare four methods where supported: symbolic differentiation (SymPy), automatic differentiation (JAX), independently implemented finite differences, and high-precision reference evaluation (mpmath). For other engines use appropriate alternative solvers, analytical identities or high-precision references. High precision alone does not make an algorithm correct.

An oracle adapter must identify its algorithm, supported domain, input/output schema, precision, assumptions, version and shared dependencies. Avoid using the same AST parser or derivative implementation for both the system under test and all references where possible; otherwise a shared parsing error could survive every comparison.

Finite differences have truncation and cancellation errors; test multiple step sizes and select an appropriate scale. Symbolic formulas need domain assumptions and reliable expression equivalence checks. Automatic differentiation differentiates the actual implemented computation, which may itself be semantically wrong. High-precision references reduce rounding uncertainty but do not eliminate conceptual mistakes.

Comparison should use the engine-specific tolerance policy, shape/type checks and evidence of conditioning. A discrepancy triggers diagnosis: inspect input semantics, independent reference, numerical precision, algorithm and contract. Do not blindly average conflicting results or declare a majority vote correct.

Deliverables: independent oracle interfaces, reference implementations, discrepancy records and a documented process for unavailable references. Acceptance: reproduce analytical fixtures, demonstrate detection of deliberate production errors, and report when independent verification cannot be completed.

## Reference adapters, comparison protocol and independence

| Method | Appropriate use | Failure or limitation to record |
|---|---|---|
| Hand-derived formula | Small exact mathematical fixtures | Derivation may have been transcribed incorrectly |
| SymPy | Supported symbolic differentiation and algebra | Assumptions, simplification limits, branch choices |
| JAX | AD through supported operations | Dtype, traced operations, nondifferentiable conventions |
| Independent finite differences | Numerical derivative cross-check | Truncation, rounding and step-size sensitivity |
| mpmath | High-precision scalar references | Algorithmic errors remain possible |
| Independent quadrature/root solver | Check integral or contour root | Domain, convergence and bracketing assumptions |

For the Gaussian PDF, one reference can evaluate scalar density values using a separately written mathematical formula at high precision and sum squared residuals component by component. The production implementation can use vectorized NumPy operations. Their agreement is stronger than reusing one vectorized implementation in both places. For the gradient of a smooth scalar function, compare an analytical derivative, AD output, and a finite-difference estimate over several step sizes. If the reference method is unreliable near a singularity, mark the comparison inconclusive rather than automatically failing the production method.

### A derivative verification procedure

1. Identify differentiable variables, fixed values and an admissible evaluation point.
2. Select a reference with independent implementation and documented mathematical assumptions.
3. Obtain production output and reference output with declared precision.
4. Check shape, component order, units and finite values before numeric comparison.
5. Compare component discrepancies and, where applicable, a directional derivative or first-order response.
6. Store tolerances, errors, precision, steps, versions and any reference limitations.

For central finite differences, smaller steps initially reduce truncation error, but excessively small steps can amplify cancellation and roundoff. A fixed step chosen for one numerical scale may be inappropriate for another. A high-precision reference reduces one class of uncertainty but is not automatically an exact mathematical result.

### Anti-circularity gate

MVF reference implementations should live in a separate package namespace and should not import the production operations under test. Shared dependencies are documented rather than assumed to provide complete independence. Test oracle adapters against analytical anchors, and compare them with deliberate incorrect implementations. An unavailable reference must produce an explicit unavailable or inconclusive check record. Release rules specify which operations require independent agreement and which are supported only with weaker evidence.
