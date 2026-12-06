## One graph, three lifting paths

The mesh records a single function of a complex input. A point holds the real and imaginary coordinates of z, followed by the real and imaginary coordinates of f(z), where f(z) = z³ − 3z. The mesh is the image of a rectangular input grid in that four-coordinate graph. Over it, three colored markers represent three different inputs with one common output. They follow the output as it circles the value −2. The three markers coincide in a view that keeps only output coordinates, while their input coordinates distinguish them. Watching both views gives a direct picture of several preimages of a single value.

The loop runs twice. At the beginning, two inputs sit near z = 1 and the other sits near z = −2. After one output circuit, the two near 1 exchange their starting positions and the detached input returns to its own start. After the second circuit, all three return. Follow a color through the exchange. The assignment of a label to an input is meaningful along the path, even when a snapshot of the output alone cannot distinguish the labels.

## Why two roots can exchange

Differentiate the polynomial to find f′(z) = 3(z² − 1). Its only critical inputs are z = 1 and z = −1, giving critical outputs −2 and 2. The displayed output circle has radius 0.43 and center −2, so it encloses the first critical output and stays well away from the second. The derivative is nonzero at each moving input because the target lies on the circle. Locally, each input therefore has a well-defined inverse continuation as the output varies.

The critical input z = 1 has a particularly useful local formula. Write z = 1 + ξ. Expanding gives f(1 + ξ) + 2 = ξ²(3 + ξ). Near ξ = 0, the factor 3 + ξ has a continuous analytic square root. Replacing ξ by the local coordinate ξ√(3 + ξ) makes the output displacement exactly the square of that coordinate. A positive circuit in the output adds 2π to its argument, so the argument of its square root increases by π. The two nearby inputs exchange. The separated inverse is regular near z = −2, where f′(−2) = 9, and follows a closed path.

## Checking the whole loop

A computational check can avoid reassigning labels by numerical nearest-neighbor distance. Write z = b + b⁻¹ and expand the cube. The cross terms cancel against 3z, so w = b³ + b⁻³. Solving the resulting quadratic for b³ uses the square root of w² − 4. For w = −2 + δ, its discriminant factors as δ(δ − 4). With δ = 0.43 exp(iθ), the factor exp(iθ/2) tracks the continuous square root through the circuit. Multiplying b by the three cube roots of unity produces the three moving inputs. Substitution into the polynomial checks all three outputs independently.

The graph itself remains smooth over its critical inputs because its first two coordinates give z directly. A tiny input change remains visible in those coordinates. The output projection loses rank there. This distinction explains why a pinch or crossing in a view can coexist with a smooth source graph. The determinant of the real derivative of the output map is the squared modulus of f′(z), which vanishes at exactly the two critical inputs. It also shows why reading the output shadow alone is insufficient to diagnose the geometry.

## Reproduce the exchange in the studio

Pause at the opening frame. Select Axis aligned, then use Rotation planes and display to turn X–Z and Y–W by a quarter turn. The two-coordinate shadow now exposes the original output pair, up to signs from the rotations. In that view, inspect how the three active markers share one location. Return to Axis aligned to read the input shadow, and pin one near-critical marker. Scrub to the neighborhood of halfway through the film, find the marker of the corresponding color, and pin it as a second source point. Read the original coordinates of both pins. Their outputs are close to the same starting value while the inputs occupy opposite sides of the two-root cluster.

The studio steps through stored samples, so the exact halfway instant may lie between neighboring frames. The analytical loop has its exchange at halfway. Use nearby samples to witness the effect and the formula to account for the exact coincidence. At the final frame the full loop ends, giving a cleaner comparison between initial and final labeled inputs.

## How to extend the experiment

Move the output loop in thought so that it encloses neither critical value. Continuation can then be contracted to a constant loop without passing over a branch value, and the three labels return in their original order. A small loop around 2 instead exchanges the two inputs near −1. These two exchanges involve different pairs of branches. The next useful experiment would follow both loops successively, recording the permutation produced by each order. That would turn a visible local exchange into a test of the global structure of the inverse function.
