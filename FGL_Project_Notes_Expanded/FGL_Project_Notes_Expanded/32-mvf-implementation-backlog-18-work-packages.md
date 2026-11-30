# 32 | MVF implementation backlog: 18 work packages
Source: P08; concrete verification development plan.

| ID | Deliverable / completion gate |
|---|---|
| V01 | Machine-readable mathematical contract schema |
| V02 | Versioned theorem/identity/assumption registry |
| V03 | Runner that produces structured test evidence |
| V04 | Reviewed analytical benchmark library |
| V05 | Independent symbolic/numerical reference adapters |
| V06 | Reproducible valid/adversarial mathematical generators |
| V07 | Property tests connected to registry laws |
| V08 | Metamorphic transformation tests |
| V09 | Operation-specific numerical tolerance policies |
| V10 | Automated resolution/refinement studies |
| V11 | Conditioning and sensitivity diagnostics |
| V12 | Invalid-input and solver-failure injection |
| V13 | Mathematical mutation detection |
| V14 | Numerical-to-visual correspondence contracts |
| V15 | Browser/editor and synchronized-view integration tests |
| V16 | Evidence storage and failure replay |
| V17 | Continuous integration regression gates |
| V18 | Independent review of test assumptions and coverage |

Suggested dependency ordering: V01–V03 establish common contracts and orchestration; V04–V09 populate initial tests and comparators; V10–V13 expand stability and fault detection; V14–V15 validate views; V16–V17 integrate evidence and CI; V18 audits the complete foundation. Evidence capture should begin at V03 rather than be deferred entirely to V16.

Use pytest and Hypothesis rather than rebuilding generic testing frameworks. Each work package is a proposed deliverable, not a single guaranteed session. Build the first benchmark pipeline around the Gaussian model, SSR and level-set contract, then extend to derivatives, spectral methods and additional geometry.

## Execution-ready backlog detail (proposed)

| ID | Initial implementation and acceptance evidence | Dependencies |
|---|---|---|
| V01 | Contract schema, schema validation tests, valid/invalid examples | None |
| V02 | Reviewed starter definitions and theorem records with fact IDs | V01 |
| V03 | Runner + public adapter protocol; known passing and failing toy operations | V01 |
| V04 | Exact fixture corpus for quadratic, Gaussian, residual and contour cases | V02–03 |
| V05 | Independent scalar Gaussian/SSR, derivative and solver references; compare anchors | V03–04 |
| V06 | Typed Hypothesis generators for bounded scalars, vectors, matrices and constraints | V02–03 |
| V07 | Property checks referencing facts; save minimized failures | V04, V06 |
| V08 | Transformations and metamorphic relations; catch SSR scaling/sum errors | V05–07 |
| V09 | Per-operation tolerance records; boundary cases for comparator behavior | V03–05 |
| V10 | Refinement runner; collect errors and estimate convergence where applicable | V05, V09 |
| V11 | Controlled-spectrum matrices and conditioning diagnostics | V06, V09 |
| V12 | Failure fixtures and resource-limit tests; assert diagnostic semantics | V01, V03 |
| V13 | Fault catalog and mutant runner; detect critical seeded mistakes | V04–12 |
| V14 | Frame schema and coordinate/array correspondence checks | V01, V05, initial LRE |
| V15 | Playwright interactions and stale-revision tests | V14, initial MUI |
| V16 | Persist manifests, raw evidence and replay command; verify replay | V03 onward |
| V17 | CI gate with versioned test groups and artifact retention | V03, V16 |
| V18 | Independent review of assumptions, reference quality and surviving mutants | Relevant preceding gates |

The work packages do not have to be performed strictly in serial order. V09 should be started before accepting numerical comparisons, and evidence persistence should begin with V03 rather than wait for V16. V14 and V15 require actual representation and frontend contracts, so develop them in parallel with the first workspace.

### First verification vertical slice

1. Write contracts for Gaussian evaluation, residual vector, SSR, and bounded regular level sets.
2. Add analytical fixtures and a high-precision independent Gaussian/SSR oracle.
3. Implement the runner, tolerance policies and evidence record for these four operations.
4. Verify the computed contour and every animation frame using the independent reference.
5. Seed the sum-versus-mean, sigma-swap, skipped-component and stale-frame mutations.
6. Publish a small report showing what passed, what was not tested, and what remains unsupported.

This creates a working verification architecture before building every generator, derivative or topology method. It also provides a concrete acceptance example against which subsequent MVF extensions can be reviewed. No work package should be marked complete purely because a document or empty directory exists.
