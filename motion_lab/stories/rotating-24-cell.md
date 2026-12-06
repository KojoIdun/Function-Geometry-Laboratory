## Two octahedra in one rotation

The full network stays in the background while two octahedra carry the strongest lines. The two sets of six highlighted vertices belong to opposite supporting planes of one four-dimensional polytope. As the film advances, the highlights jump between complete octahedra. Those jumps record which planes a rotating direction selects. The small rigid turns of the source and the separate turns of the lens are smooth. Distinguishing those three changes makes it possible to follow the same mathematical object through the motion.

Start with four coordinate axes and choose any two. Place a unit of magnitude on each chosen axis, with either sign independently. Divide the resulting vector by √2. There are six choices of axis pair and four sign patterns for each pair, giving 24 vectors of norm one. Put their convex hull around the origin. These vectors are the normalized roots of D₄, and the hull is the 24-cell. Every vertex is accompanied by its negative.

## Counting the edges

Take the vertex v = (1,1,0,0)/√2. Its neighbors have dot product 1/2 with v. To achieve that value, a second vertex shares exactly one nonzero coordinate with v and has the same sign there. Its other nonzero coordinate is one of the two unused axes and can have either sign. The count is two choices of shared axis, two choices of new axis and two signs, making eight neighbors. Coordinate permutations and sign changes take the construction at v to every other vertex. Thus the 24 vertices supply 24 × 8 incidences, with every edge counted twice, for 96 edges.

For the supporting-plane calculation, return to the unscaled coordinates, where each nonzero entry has magnitude one. The hull is described by the inequalities |xᵢ| ≤ 1 and Σ |xᵢ| ≤ 2. To see why this suffices, work inside one orthant and use the coordinate magnitudes as variables. A vertex of their capped simplex has integral coordinates. Two fractional coordinates could move in opposite directions, and a lone fractional coordinate could only be fixed by the sum constraint at an integer. The simplex vertices with zero or one nonzero coordinate are convex combinations of the signed two-coordinate points. Each orthant is therefore inside the stated hull.

The dot-product rule also certifies that each displayed segment is an exposed edge of the convex hull. If v and u have dot product 1/2, expose the hull with the linear functional x ↦ (v+u)·x. Its value at v and u is 3/2. At any third vertex the two summands are at most 1/2 apiece, so the maximum is reached only at those two endpoints.

## Reading the supporting planes

The coordinate bounds give eight supporting hyperplanes. The absolute-sum bound is equivalent to one inequality for each of the sixteen sign patterns, giving sixteen more. In the section x₁ = 1, the six eligible vertices have one other coordinate equal to +1 or −1. In that three-dimensional hyperplane, their displacement vectors from the center point along three orthogonal axes in opposite pairs. This is a regular octahedron.

For a sign-pattern plane, take all signs positive first. Its six vertices are the six ways to set two coordinates to one and the rest to zero. Subtract the face center (1/2,1/2,1/2,1/2) from each. The centered vectors occur in three opposite pairs and their representative directions are orthogonal. They form a second description of a regular octahedron. Reversing the appropriate coordinates transports the argument to every sign-pattern plane. The 24 bounding inequalities supply all 24 three-dimensional facets. The bright patches in the film show their edges and corners on the supporting planes.

## What the lens can hide

A turn in an x–w coordinate plane moves part of the fourth component into the first. The full four-coordinate distance survives such a turn. A three-dimensional projection then drops one component, and its distance can decrease. The X′–Y′ shadow keeps two components, so two differently labeled corners can overlap even while they remain separated in the source. The highlighted octahedra also may cross in a picture. They lie on distinct parallel planes in four-dimensional space.

Pause at the start and choose the Axis aligned lens. In the spatial projection, find the coordinate location where vertices that differ only in their w sign would meet. Try to pin one source point from that pair. Rotate the Z–W plane until you can distinguish the second point, then pin it from the separated view. Compare the four source values and the reported distances. For such a pair with w values ±1/√2, the source separation is √2, while a projection that drops their only differing coordinate gives separation zero.

## Change the question

Use the same coordinate method to study one vertex figure. The eight neighbors of v all lie in the plane v·x = 1/2. Subtract the center v/2, choose orthonormal coordinates in this plane, and test their mutual distances. The resulting points form a cube. This local experiment pairs one corner of the 24-cell with its octahedral facets and suggests a route to regularity that does not depend on how convincing one projected outline looks.
