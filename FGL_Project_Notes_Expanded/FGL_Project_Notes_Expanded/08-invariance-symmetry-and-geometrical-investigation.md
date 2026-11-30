# 08 | Invariance, symmetry and geometrical investigation
Source: P05; advanced mathematical interpretation.

The user hypothesized that equal-error geometry might reveal deeper structures in functions. The response identified the interaction of the parameter domain, model mapping, observed data and measurement as the origin of a loss landscape. Changing any one may change the geometry.

Three example scalar functions illustrated different level-set shapes:

- L = x² + y² (L equals x squared plus y squared): circular contours and isotropic Euclidean sensitivity.
- L = x² + 9y² (L equals x squared plus nine y squared): elliptical contours, directional sensitivity.
- L = x² − y² (L equals x squared minus y squared): hyperbolic contours and saddle geometry; a general scalar field, not a nonnegative SSR loss.

The distinction is important: invariance along a level set means the function value stays fixed. A symmetry of the function is an appropriate invertible transformation T on its domain preserving L(T(x)) = L(x) throughout the relevant domain. A deformed ring does not establish ordinary rotational symmetry. It may suggest investigating a different transformation or coordinate system.

An equal-value relation partitions the domain into equivalence classes, but equal loss does not mean equal prediction or interchangeable real-world behavior. A finite collection of numerically supported invariant trajectories is not a proof of global symmetry.

**Research questions:** what quantities remain invariant? Which changes affect the shape of level sets? Is the geometry a feature of the model, the measurement, the coordinate system, or their interaction? What changes when we replace the loss or transform the inputs?

## Three levels of invariance to keep separate

1. **Equal measurement at two points:** a pair of inputs happens to give the same loss.
2. **Invariant path:** a continuous transformation of a particular point follows a level set and preserves loss along that trajectory.
3. **Symmetry of the function:** an invertible transformation defined on a suitable domain preserves the function at every point in that domain. A group of such transformations has additional composition and identity structure.

![Circle, ellipse and saddle level sets](assets/level_set_families.png)

For the circular quadratic, ordinary planar rotations preserve the objective globally. For the elliptical quadratic, a change of scale in the second coordinate turns it into a circular quadratic. Rotations in the rescaled coordinates induce non-ordinary rotations in the original coordinates. This gives an example of symmetry that is not visually obvious from the original coordinate system. The hyperbolic case has an indefinite quadratic form and a different transformation structure; it should not be interpreted as a squared-error objective.

### A concrete transformation experiment

For the elliptical example, set u = x and v = 3y (u equals x, v equals three y). Rotate the pair (u,v) by an angle, then map back to x,y. The value x squared plus nine y squared is unchanged because the rescaled Euclidean squared length is unchanged. This is a demonstrable global symmetry of that specific function over the plane. An arbitrary warped contour may not admit the same global construction.

The research application should allow the user to distinguish: a transformation they explicitly define; a candidate transformation inferred from numerical evidence; a local coordinate map; and a transformation that has been analytically established to preserve the function over a specified domain. A single label called “symmetry found” is insufficient.

### Research and verification design

For each transformation, record its domain, inverse or invertibility conditions, parameterization, quantities claimed invariant, and the scope of the claim. Run metamorphic checks on independently generated points, including points not on the original contour. Compare original and transformed values and report absolute/relative residuals; where a symbolic identity is available, verify its domain assumptions. If one admissible point violates an exact proposed invariance, preserve that counterexample and narrow or reject the conjecture.

This is how the original insight becomes a general investigation method: select a mathematical measurement, identify its equal-value structure, propose transformations, test their scope, then compare against known geometry. A contour alone proves neither that the model is identifiable nor that it has a global symmetry group.
