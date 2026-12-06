## A smooth circle casts a pointed shadow

An amber curve runs through a mesh that looks woven from rings and spokes. Three gold markers sit at conspicuous turns when the view favors the output coordinates. As the model parameter varies, the curve expands and contracts and the gold points retain their threefold spacing. Rotate the graph toward its input coordinates and their source appears as a smooth, evenly marked circle. Each point has four coordinates, the two components of z and the two components of f(z).

The map is f(z)=z²+λz̄, with positive λ varying from 0.52 to 1.38 through the film. The graph follows an annular grid of inputs. A brighter trace marks the critical circle, and a moving purple marker follows that circle at the film phase. The mathematical event is a change in rank of the map to the output plane. The graph records enough coordinates to compare the curve where that happens with the image it casts.

## Read the rank from the derivative

Write z=x+iy, so the output coordinates are U=x²−y²+λx and V=2xy−λy. Their first derivatives give the two rows (2x+λ,−2y) and (2y,2x−λ). Multiplying the diagonal terms and subtracting the off-diagonal product yields det Df=4(x²+y²)−λ². The determinant vanishes on the circle of radius λ/2. Its sign is negative inside the circle, where small oriented areas reverse orientation, and positive outside, where orientation is preserved.

At a point of that circle the derivative has rank one. Rank zero would require both 2x+λ and 2x−λ to vanish, and λ is positive. One infinitesimal input direction therefore disappears when projected to the output coordinates. The full graph map z↦(x,y,U,V) has an identity block in its derivative because it retains x and y. Its derivative has rank two everywhere. This gives a clean example of a singular view of a smooth surface.

## Three cusps from a single phase equation

Set R=λ/2 and parameterize the critical circle by z=R exp(iθ). Substituting into f gives f(z)=R²(exp(2iθ)+2 exp(−iθ)). The derivative of this output curve with respect to θ is 2iR²(exp(2iθ)−exp(−iθ)). It vanishes when exp(3iθ)=1, exactly at θ=0, 2π/3 and 4π/3 in one circuit. Those phases yield the three gold cusp values 3R² exp(−iθ). At each, the second and third derivatives point in linearly independent real directions. The first appears at quadratic order and the second at cubic order, the local signature of an ordinary semicubical cusp.

These formulas expose two distinct scaling laws. The source critical radius is proportional to λ, while every output cusp radius scales with λ². Doubling λ doubles the input radius and multiplies the output radius by four. The input direction that collapses is tangent to the critical circle at a cusp. On another part of the circle the image derivative along the circle can be nonzero even though the full two-dimensional map has dropped rank.

## Count the input points behind one output

A direct experiment on the real output axis displays the multiplicity. Write an output as (U,V)=(s,0). The equation V=y(2x−λ)=0 gives two possibilities. On y=0, we solve x²+λx=s, with two real roots for s>−λ²/4. On x=λ/2, the other equation reads y²=3λ²/4−s, with two opposite nonzero roots for s<3λ²/4. In the open interval between those bounds there are four distinct preimages. Outside it one of these pairs is absent, leaving two.

At s=0 one preimage is the origin, and the other three have radius λ with phases satisfying exp(3iθ)=−1. The origin reverses orientation and those three preserve it. Their signed count is therefore two. The degree stays two globally because at sufficiently large radius the quadratic term dominates the linear conjugate term. Cancellation between opposite orientation signs lets the unsigned count change while the global signed count keeps its value.

The two boundaries on this real line have different types. At the lower boundary, the two roots on y=0 merge at x=−λ/2, where the critical circle maps to a smooth part of the caustic. At the upper boundary, the off-axis pair and one root on the axis merge at x=λ/2. That point has θ=0 and is one of the three cusps.

## Turn the lens between source and output

Pause at a large λ and isolate the critical trace and cusp markers with the color layers. Use an axis-aligned lens to see the input circle, then rotate the appropriate coordinate planes until the output curve dominates the view. Pin a gold cusp and read its input and output values together. Repeat at a smaller λ, keeping the same cusp phase. Ratios computed from the pinned source coordinates should follow the linear and quadratic scaling laws. Raw screen distances can also depend on the normalization and camera.

A follow-up would add a set of real target values s to the sampler and mark their two or four inverse images explicitly. As a target approaches a boundary along the real axis, track which roots merge and their orientation signs. Follow those branches on the full input-output graph, then view the coalescence in the output plane. The visual event would locate exactly where the merging inverse images share one limiting point and a regular local inverse ceases to exist.
