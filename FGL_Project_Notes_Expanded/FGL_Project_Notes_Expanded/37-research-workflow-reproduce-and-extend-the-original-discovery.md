# 37 | Research workflow: reproduce and extend the original discovery
Source: P08; practical use of the laboratory.

The research cycle is Define → Observe → Transform → Hypothesize → Verify → Generalize, then repeat. The application should help the user examine relationships without dictating what they must discover.

1. Define a Gaussian or other parameterized model in the live equation editor; distinguish independent variable from parameters and constraints.
2. Select observed data, sampling and measurement (SSR for the original example). Generate the verified loss landscape.
3. Inspect a contour and choose an invariant trajectory. Add A/B, opposite starting points and opposite movement directions.
4. Link parameter, continuous-function and sampled-vector representations. Play, scrub, compare snapshots and inspect residuals.
5. Attach instruments measuring other quantities along the trajectory. Notice that equal loss need not imply equal sensitivity or equal residual direction.
6. Formulate a specific mathematical conjecture; specify domain, assumptions and proposed invariant or relation.
7. Verify computationally, compare independent methods, attempt symbolic derivation and search counterexamples.
8. Generalize one controlled element at a time: change model, metric, sampling, data or coordinates; record what persists and what changes.

Example next question: why might gradient magnitude vary along one equal-loss contour? Observe the gradient norm and tangent direction, compare perturbations, investigate the model Jacobian and Hessian, then test other model families.

The application should export the experiment, numerical evidence, observations and unresolved proof obligations. A finding that is new to the user is not necessarily new to mathematics; literature comparison is a later research step.

## Practical experiment worksheet: from a ring to a research question

```mermaid
flowchart LR
  A[Define model and observation] --> B[Observe multiple views]
  B --> C[Transform parameters]
  C --> D[Measure invariant and varying quantities]
  D --> E[Write a testable conjecture]
  E --> F[Check references and counterexamples]
  F --> G[Generalize or revise]
  G --> B
```

### Experiment A: reproduce the original observation

- Define the Gaussian model, set its reference mean to 175 cm and sigma to 9 cm, sample at 125–225 cm in increments of 5 cm, and select unweighted sampled-density SSR.
- Generate the loss field and select the contour at 0.0015. Confirm a supported regular component was found, inspect its numerical residual and record its domain and resolution.
- Create two candidates on opposite ends of the selected half-arc. Move them in opposite directions to exchange positions, with the reference unchanged. Link contour, Gaussian curves and all 21 sampled components.
- Inspect a few frames before and after midpoint. Compare residual vectors even when their squared lengths are equal. Save the initial, midpoint and final state plus verification evidence.

### Experiment B: ask what else changes

Attach loss, gradient norm, residual direction and parameter distance from the optimum as instruments. Keep axes and coordinate conventions fixed. Compare the measurements along the entire contour, not just two visually selected points. A possible observation is that the gradient norm varies even though the loss is constant. Record this as a numerical observation until independently checked.

Next, compare the parameter changes caused by small perturbations in different directions. Use the Jacobian to predict first-order changes in the prediction vector and compare with actual finite perturbations. Examine Hessian eigenvectors near the minimum. This links a visually observed ellipse to a quantitative local-sensitivity explanation.

### Experiment C: generalize with controls

Change one variable at a time: reference data, sampling resolution, model family, loss, coordinate scaling, target contour level. Save the original as the control experiment. Compare contour component counts, shape, gradient magnitude and residual directions under the same declared measurement conventions. If an apparent symmetry disappears on an asymmetric grid, this may reveal that it depended on the sampling design rather than the Gaussian function alone.

### Research notebook record

For every investigation, capture the question, model and measurement definitions, domain, controlled variables, experiment ID, plots, numerical evidence, assumptions, conjecture, attempted counterexamples, literature references and next question. Distinguish an insight that is new to you from a result that is novel in mathematical research. The application should facilitate this cycle, not invent a discovery on the user's behalf.
