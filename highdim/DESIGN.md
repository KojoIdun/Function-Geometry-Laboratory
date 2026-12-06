# In-Place Hyperspace design

## User-facing contract

- Work lives on its own branch and uses a separate application. The original Motion Lab studies remain available through their existing site and code.
- Every model is explicit about its ambient dimension and its independent parameters. A scalar function graph has a value as one coordinate, as stated in its own notes. An embedded K-dimensional surface in a 4D or 5D ambient space retains all its ambient coordinates.
- Time and the secondary parameter pass into the mathematical sampling function. Selecting a display, changing coordinate order, highlighting an axis, or changing its visual scale leaves the mathematical state fixed. The interface offers no rotation camera.
- Stable IDs represent labelled parameter samples. Finite samples with a changing distance demonstrate that those two labelled configurations are related by no Euclidean isometry. Distance equality alone does not characterize the underlying continuous object. Presence of a model law is recorded separately from the finite numerical tests.
- Each study includes an equation, a study-specific argument and experiment, limits, and its family background. The background is shared wherever a derivation applies to multiple studies. Case-specific witnesses are written and checked independently of the display.

## Display mapping

A glyph occupies a fixed slot determined by sample identity. In four dimensions it has four radial spokes, and in five it has five. The signed value x changes the radius on its own spoke through 2 arctan(x/s)/π, for a fixed displayed coordinate scale s. This function is monotone and injective for finite source values. Marks with equal coordinates remain separate when their IDs differ. A thin baseline polygon shows the all-zero tuple. Connected tips are visual aids for reading the coordinate vector.

The weave retains every axis and joins its signed value on each ruler into one thread. An apparent crossing of threads does not establish an equality of tuples. Both views support full vector readout. There is no 3D mesh, 3D shadow, or pair-coordinate scatter plot. Screen geometry organizes all the coordinates rather than choosing two or three of them.

A user can pin two labels, compare their coordinates to a captured reference, follow earlier samples, filter color groups, and ask for the largest change in pairwise distance. Changing plot styling can never change this witness. A local movie export visits each exact normalized phase k/299 while presenting frames k/30 seconds apart. The final encoded frame begins at 299/30 seconds. Clip duration is 300/30 seconds.

## Extending a study

Add a model to an appropriate module with explicit dimension, stable IDs, a secondary parameter, mathematical claims, limits and proof. The verifier sweeps both controls, tests the shape and dimensionality of the payload, checks that the two controls change the source, and calls the model's authored identity check. Color group numbers identify model-defined or sampling strata. They have no cross-study quantitative meaning unless specified in a study.

For a branch or witness that exists only on part of the parameter domain, declare its conditional ID. Its atlas address stays reserved while the branch is absent. The pair-distance test uses only labels present in both the reference and current state. The exact-phase control evaluates singular settings such as 1/2 and 1/4 directly, while the film retains a uniform 300-frame grid. The twelve curated comparisons can carry the normalized phase across studies.

The original archive and source branch retain their earlier renderers. This application starts from the same principles of linked samples and mathematically stated limitations, with a different visual contract.
