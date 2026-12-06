## Start at the contact point

The source graph records z and w = z² − 1 in four coordinates. On top of it, two colored paths lift a single output circle of radius ρ. For every marked output on that circle, the source paths give the two square roots of 1 + w. The graph preserves both the input and output, letting you see whether the roots meet, exchange, or return separately. In the output-only shadow the two traces coincide along the same circle. In the input shadow their shape depends on the radius.

The radius begins at one, grows above one, then shrinks below one before returning. At the threshold the two input lobes touch at z = 0. For a smaller radius they separate around z = 1 and z = −1. For a larger radius they join into a single closed curve. The moving dots identify two preimages of one target and the stationary marked critical point identifies the neck location. The control is a radius of the output circle. The diameter and apparent orientation of the projected lobes respond to the camera as well.

## A square root decides how paths close

Write w = ρ exp(iθ). Each lift satisfies z² = 1 + ρ exp(iθ), so the two choices differ by sign. Follow the small circle on the right side of this equation as θ increases through one turn. Its center is one and its radius is ρ. If ρ is less than one, zero lies outside the disk bounded by the circle. Its continuous argument returns to the initial argument after one circuit. Halving that argument shows that each square root comes back to itself.

If ρ is greater than one, the circle surrounds zero. Its continuous argument increases by 2π, so the argument of each square root increases by π. A lift ends at the starting position of the other lift. As the target turns again, the second interval closes the whole curve. Within a single target circuit, distinct target points cannot give the same input because the polynomial has one value at any fixed input. This observation establishes that the joined contour is a simple closed loop for the larger radius.

## Why the neck occurs at exactly one

At ρ = 1 the circle centered at one passes through zero. Its two roots then agree at z = 0. The point maps to w = −1 and f′(0) vanishes. The meeting is therefore a critical level of the output modulus. The four-coordinate graph continues smoothly through this point. Its input coordinates give local parameters even where the output projection is critical.

The shape near the neck can also be derived in ordinary Cartesian coordinates. Put z = x + iy and square the defining modulus. This gives (x² + y²)² − 2(x² − y²) + 1 = ρ². At ρ = 1 the lowest nonzero terms are proportional to x² − y². Their zero directions are y = x and y = −x, the two tangents at the meeting point. The equation also equals a product of distances condition before squaring, since z² − 1 factors as (z − 1)(z + 1). The foci are the two former centers, and a contour fixes the product of the distances to them.

## Check the two regimes from the studio

Select Axis aligned at the start and look at the input shadow. Find the marked origin and inspect its source readout. Its output is −1, which lies on the unit circle used in that frame. Around one quarter of the playback, the radius is near its maximum and the input contour occupies one closed curve. Around three quarters it is near its minimum and two closed lobes are visible. Use the live layers to distinguish the brighter current contours from the thinner reference contours, which stay fixed through the sweep.

At either off-critical frame, pin a matching pair of active markers in the corresponding views. The input locations should have opposite signs and the output coordinates should match. With the same pins still selected, turn X–Z and Y–W by quarter turns from the aligned state. The two-coordinate shadow can then retain the output pair and lose the distinction between the two inputs. Exact branch meeting can be checked analytically and at the opening sample. Later critical instants may fall between stored studio frames, so a visible near-touch should be interpreted with the formula.

## Extend the contour experiment

One can vary the same radius much further in both directions. As ρ approaches zero, each lobe contracts to one of the roots of z² − 1. For large ρ the triangle inequality bounds |z|² between ρ − 1 and ρ + 1. Dividing by ρ and taking square roots shows that the contour becomes close to a circle after scaling by √ρ. These limits give simple checks for a more expansive animation. The richer question is what happens for a higher-degree polynomial. Each critical output can change how inverse strands reconnect. A radius sweep can then become a sequence of crossings of several critical levels, with the source graph acting as a record of the changing components.
