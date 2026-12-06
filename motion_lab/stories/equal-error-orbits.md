## Four residuals with one total error

Each point records four signed residuals from four fixed observations. A residual is the difference between a model prediction and the corresponding observation. Its sign tells you on which side of the observation the prediction lies. The error measure chosen here is the sum of their squares, SSR = r₁² + r₂² + r₃² + r₄². The scene fixes SSR at four, so the residual vectors lie on a three-dimensional sphere of radius two in a four-dimensional space.

The bright moving marker changes several residuals at once. Some components grow as others shrink, and some pass through zero and change sign. The wire mesh gives other examples of residuals with the same error. Their shared squared length is the mathematical reason they belong to one level set. Equal error thus puts many predictions into the same class under the chosen measurement, while the individual predictions can differ at every observation. The picture makes that loss of information visible by letting the coordinates vary without changing the scalar total.

## How the mesh organizes the sphere

To draw the level set, split the coordinates into the pairs (r₁,r₂) and (r₃,r₄). Give the first pair radius 2 cos η and the second radius 2 sin η, with η between zero and π/2. Within each pair, choose an ordinary circle angle. The squared radii add to four by the trigonometric identity cos²η + sin²η = 1. Conversely, any residual vector of length two determines the two nonnegative radii and therefore such an allocation angle. Its pair angles can be recovered wherever the corresponding radius is positive.

Fix a value of η in the interior. The two pair angles can vary independently, giving a product of two circles called a torus. At either endpoint one radius vanishes, leaving just the other circle. The wire mesh samples several interior allocations and includes curves connecting different allocations. It offers a way to picture a three-dimensional level set while visiting multiple views. What appears to be a tangled collection of loops is organized by two circular angles and one allocation parameter.

## A motion that conserves error

The bright path uses a different pairing of the original coordinates. It rotates (r₁,r₃) through an angle t and (r₂,r₄) through an angle 2t. Rotation preserves each pair’s squared radius, so the total remains four. The two angles grow at commensurate rates. Both pairs therefore return to their starting coordinates when t completes one full turn, even though the second pair has then completed two.

Differentiate the rotation to see why the same result holds at every instant. The four velocities are −r₃, −2r₄, r₁, and 2r₂ in coordinate order. The derivative of SSR is twice the dot product of residual and velocity. Grouping the first and third terms cancels them, and grouping the second and fourth does the same. The velocity is tangent to the level set and the residual is its normal. This reasoning gives a test for other motions. Any skew-symmetric linear generator gives a dot product of zero with the vector it acts on, so its exact flow also preserves squared length. A finite update along the tangent can still leave the sphere, because a straight step adds the square of its step length to the error.

## Measure the missing contribution

In the studio, pause at an early frame and choose Axis aligned. Pin the bright marker and read all four original residuals. From those rounded values, calculate the sum of the first three squares. The fourth square supplies the difference from four. Move several frames ahead, then pin the bright marker again. The three-coordinate totals can differ while the four-coordinate totals agree. The point readout gives a numerical check, with small discrepancies expected from rounded coordinates and the stored display geometry.

Keep both pins and turn one of the planes involving W. The displayed distance between their projected locations can change as the rotation brings a previously omitted component into view. The four-coordinate distance reported in display units stays fixed under the same rotation. This separates the question about the distance between two residual vectors from the question about each vector’s distance to the origin. The first may vary across your choices of points. The second is fixed on this level set.

## Connect the sphere to a fitting problem

A model with only two free parameters usually reaches a small part of the four-coordinate residual space. It generates a surface there through its four predictions, and a constant-error contour is the set of parameter values whose residuals land on the sphere. At a regular transverse intersection, the two-dimensional prediction surface and the three-dimensional sphere meet along a curve. The resulting contour may have several components or change shape when the error level changes.

To extend the study, supply four observations and a specific two-parameter model, then compare that accessible subset with the ambient wire mesh. This separation makes room for two different investigations. One concerns which residual vectors have the same error. The other concerns which of those vectors the model can actually produce.
