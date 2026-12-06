## A graph of one step and its successor

Every displayed sample pairs a complex input z with the output R(z) = 1/z². The mesh uses an annular input domain, allowing the viewer to see several radii on either side of the unit circle while keeping clear of the pole at zero. The emphasized unit circle maps onto itself. A second ring moves radially as the film advances, and two moving graph points expose a short orbit. The output of the first point is the input of the second, so the viewer can trace z, R(z), and R(R(z)) without fitting a trajectory across unrelated samples.

At radius less than one, the first step lands outside the unit circle and the second step returns to the inside at a smaller radius. An outside input does the opposite, with a larger radius after the second step. The highlighted input visits both cases. Angle reverses direction on each step and doubles in size, so the same rule simultaneously moves a point across radii and around a circle.

## Separate radius and angle

Write z = re^(iθ) with r positive. Taking the reciprocal of the square gives R(z) = r⁻²e^(−2iθ). Apply the same rule again. The new radius is (r⁻²)⁻² = r⁴ and the new angle is 4θ modulo 2π. Equivalently R(R(z)) = z⁴ for finite nonzero z. The two-step formula is useful because every other iterate stays on the same side of the unit circle as the original input.

After m such pairs of steps the radius is r^(4ᵐ). For r below one this tends to zero, and for r above one it tends to infinity. The rate is easy to read after taking logarithms. The logarithm of radius is multiplied by four every two steps. This makes nearby inputs on opposite sides of the circle eventually behave very differently. On the unit circle the logarithm is zero and stays zero. The boundary case thus keeps its radius exactly, even when its angle changes rapidly.

## Why the circle is a Julia set

View the rational function on the complex sphere by adjoining infinity and treating zero and infinity as a two-cycle. On compact subsets strictly inside the unit disk the even iterates converge uniformly to zero. On compact subsets strictly outside they converge uniformly to infinity in the spherical metric. These conclusions follow directly from bounding r away from one in the two-step power formula. Odd iterates exchange the limits, so the two regions have normal iteration.

Every neighborhood of a point on the unit circle meets both regions. If an infinite subsequence of the even iterates converged locally uniformly throughout that neighborhood in the spherical metric, its limit would be zero on the inner portion and infinity on the outer portion. Continuity across the circle forbids that combination. The family of iterates consequently fails to be normal at every boundary point, which is exactly the defining Julia-set condition. The unit circle provides an exact boundary for this rational example. The traces represent finitely many sample inputs and show only the first two steps directly. The conclusion about every neighborhood uses the power formula.

## Test the two-step distance

In the studio, pause at a frame with the variable ring visibly separated from the fixed unit ring. Use the layer controls if needed to distinguish the two isolated moving points from the wire grid. Pin the first graph point and read its original input and output coordinates. Calculate both radii by summing squares of the real and imaginary components and taking square roots. Pin the second graph point and check that its input agrees with the preceding output. The radius of its output should agree with the fourth power of the original radius to the precision of the readout.

Now pause on a sample closer to the boundary. Compare the two-step change of log radius with that of a frame farther from the boundary. Their sizes differ, but the ratio of the final to initial log radius should still be four whenever the initial radius is distinguishable from one. The output-only shadow hides the correspondence unless you track the linked pins. Keeping both input and output coordinates visible lets you verify it directly.

## Find repeated points on the boundary

On the unit circle the angular map is θ ↦ −2θ modulo 2π. A point returns after n steps if ((−2)ⁿ − 1)θ is an integer multiple of 2π. This yields equally spaced candidates, some of which already return after fewer steps. Their number grows with n, so looking at several return times gives an increasingly fine sample of periodic behavior across the circle. Nearby angular perturbations are multiplied in magnitude by two at each step before accounting for wrapping. This explains why finite visual overlap after wrapping should be checked with the original angular relation.

A natural extension would change the exponent to another positive integer d and compare the map 1/zᵈ. For d greater than one the same radius argument gives a unit-circle boundary, while the degree and number of angular returns change. With that variation the film becomes a family of tests for which dynamical features depend on the exponent and which persist across the family.
