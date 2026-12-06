## Follow the two conjugate slices

The mesh is the four-coordinate graph of complex sine. Each sample carries the real and imaginary parts of its input z and the real and imaginary parts of sin z. Two emphasized traces sweep along horizontal lines in the input, at imaginary heights v and −v. The moving markers have the same real input u and opposite imaginary inputs. In a view that shows the output plane, their traces occupy the same ellipse, and the markers are conjugate across its real axis. The two paths run around the ellipse in opposite directions.

As v approaches zero, the output ellipse becomes thinner. At v = 0 its minor axis vanishes and its image is the interval from −1 to 1. The input line is still present as part of the source graph. The outward sweep restores the ellipse and reverses the orientation associated with each conjugate trace as the signs of the input heights swap. A separate emphasized meridian takes the real input u = π/4 and changes the imaginary input instead. Its projection follows a hyperbolic arc.

## Derive the ellipse and the hyperbola

Start with sin z = (exp(iz) − exp(−iz))/(2i). Substitute z = u + iv. The factors exp(v) and exp(−v) combine into hyperbolic functions, giving real output x = sin u cosh v and imaginary output y = cos u sinh v. At fixed nonzero v, divide x by cosh v and y by sinh v, then square and add. The result is sin²u + cos²u = 1. The two semiaxis lengths are cosh v and the absolute value of sinh v. Replacing v by −v leaves the first unchanged and reverses the sign of the second component. Thus the two traces agree as sets while their parameter orientations differ.

At fixed u = π/4 both sin u and cos u equal 1/√2. Now divide by those constants and subtract squares. The identity cosh²v − sinh²v = 1 gives x² − y² = 1/2 with x positive. Varying v therefore traces a section of a hyperbola. The output ellipse and hyperbola come from two families of curves on one graph. They result from choosing which input coordinate is held fixed.

## Locate conformal behavior and its limit

The derivatives of the output along input changes in u and v are cos z and i cos z. Multiplication by i turns a complex number through a right angle, and it preserves magnitude. Therefore the two derivative vectors have equal lengths and meet orthogonally whenever cos z is nonzero. This explains why intersecting input grid lines meet at right angles locally in the output plane, even where the grid becomes strongly curved. The derivative controls a sufficiently small neighborhood. Its positive squared magnitude is also the factor by which the map multiplies infinitesimal oriented area at a regular point. A large finite cell can look very different from a square.

The derivative vanishes at z = π/2 or −π/2 along the real part of the displayed domain. At either point the first-order scale collapses. Along v = 0, the output hits an endpoint of the interval as u passes through the corresponding extremum. For nearby u, the leading change is quadratic, as in sin(π/2 + ε) = 1 − ε²/2 + terms of fourth order. The four-coordinate graph keeps its input coordinates across this local fold. Its projection onto the output plane has lost the input direction to first order.

## Check a paired sample in the studio

Pause at a frame with visibly separated input heights. Use Axis aligned and select the two marked source points, keeping their pins. The original coordinate readout should show matching u values, opposite v values, matching real outputs, and opposite imaginary outputs, up to display rounding. Set the X–Z and Y–W rotations to quarter turns from the aligned view to inspect the output pair in the two-coordinate shadow. The pins now emphasize what conjugation preserves and what it reverses. The equality of the ellipses follows even when two pins do not happen to coincide around the curve, because their two parameterizations cover the full ellipse.

Return to the opening frame and check the output imaginary coordinate of several points on the collapsing trace. It vanishes along the entire line. Then select points on the fixed meridian and compute x² − y² from their reported output values. A result close to one half checks the hyperbola using the same scene. The geometry is sampled and compressed for presentation, so allow for the precision of the coordinate readouts.

## Ask what changes for other functions

This example suggests a repeatable way to investigate another holomorphic map. Separate the output into real and imaginary components, hold one input coordinate fixed, and search for a relation independent of the varying coordinate. Complex cosine gives a related family with the roles of sine and cosine interchanged. The exponential has circles for fixed real input and radial rays for fixed imaginary input. Recording which curves arise, where the derivative changes size, and where it vanishes turns the apparent complexity of a projected mesh into a comparison of exact geometric mechanisms.
