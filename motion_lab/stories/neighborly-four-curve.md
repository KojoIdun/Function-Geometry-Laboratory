## A crowded picture with exact edges

A vivid closed path winds through the wire graph. Seventeen vertices sit on that path, and a bright chord joins a changing pair. The network connects every vertex to every other vertex. The four-dimensional source has a stronger property than mere connectivity. Every one of those chords is a genuine edge of the convex hull. A small guide drawn around the selected chord belongs to a supporting hyperplane, allowing one exposed edge to stand out from the surrounding graph.

The path is γ(t) = (cos t, sin t, cos 2t, sin 2t)/√2. Its first coordinate pair runs once around a circle as t makes a full turn. Its second pair runs twice. Both circles have the same radius, and the whole four-coordinate path has norm one. The vertices are the samples at t = 2πk/17 for k=0 through 16. Those sample locations are distinct because the first pair alone recovers t modulo 2π.

## Manufacture a plane from two points

Take two of the parameters, a and b. Define f(t) = (1−cos(t−a))(1−cos(t−b)). Both factors are nonnegative, and the product vanishes exactly where t equals a or b modulo 2π. To turn that observation into an assertion about the convex hull, expand the product. The linear cosine terms have frequency one. Using cos(t−a)cos(t−b) = [cos(a−b)+cos(2t−a−b)]/2, the only additional frequencies are zero and two.

Every term of f is consequently an affine expression in the coordinates of γ. The constant is 1+cos(a−b)/2. The frequency-one coefficients come from the two shifted cosines with a minus sign. The frequency-two coefficients come from half of the final doubled-angle term. Equality f=0 is therefore a hyperplane in the source, and the whole vertex list lies on its nonnegative side. Exactly two vertices meet it. Their straight segment is precisely the hull’s intersection with that supporting plane, proving that the segment is an exposed edge. This construction applies to each of the 17 × 16 / 2 = 136 pairs.

## Read the supporting guide

The box of fine lines around the bright chord is an affine guide within the supporting plane. The plane has dimension three, and only the chord belongs to its intersection with the polytope. The outline of the guide uses the chord direction and two further directions perpendicular to the support normal. In an ordinary flat picture the guide can look like a thick edge or a separate cage. Its purpose is to identify the contact plane as the lens turns.

Four-dimensional distances supply another simple invariant. At angular difference Δ, the source dot product is (cos Δ+cos 2Δ)/2. It depends on the gap in the sample index. Shifting both indices by one applies the same pair of ordinary rotations in the two coordinate planes, so this shift preserves the entire hull and all chord lengths. The source shape is fixed through the film as the chosen edge and guide change.

## Locate a crossing in shadow

Select the Axis aligned lens so the X′–Y′ shadow exposes the first circle. Choose four sample vertices occurring in cyclic order and identify the projected chords joining the alternating pairs. Their planar segments cross. Look at the same chords in the rotated view and change its angle to separate portions that the shadow hid. Pin the endpoints of one chord, then repeat with the other. Use two pins at a time and record their four source values so the two pairs remain identifiable.

An intersection of the interiors of two distinct convex-hull edges would make them intersect in a face of both. For edges with separate endpoints that is impossible here, since each has a supporting functional exposing precisely its own two vertices. The projected crossing demonstrates information loss. For a stronger check, choose one of the selected pairs and evaluate its f at the parameters of the other pair. Both values are strictly positive, so the other chord lies entirely on the positive side of the first supporting plane.

Equal spacing supplies the cyclic symmetry of this particular set. The exposed-edge proof works for any finite set of distinct parameter values on the same curve. Removing one sample would preserve every edge joining two remaining samples, since the old supporting functional still singles out those endpoints. The generator that shifts all indices by one would then lose its visible orbit on that modified set.

## Ask for a larger exposed set

Can the same device select three arbitrary samples? A product of three factors 1−cos(t−a) would generally introduce frequency three. Two new coordinate functions would restore the affine proof in six dimensions. In the present four coordinates there is an independent obstruction to exposing every triple as a triangular face. Any six points in ℝ⁴ are affinely dependent. Separate positive and negative coefficients of that dependence to get two disjoint groups with intersecting convex hulls. One group has at most three members. If all subsets of up to three vertices spanned faces, this smaller group would span one. The other group could never supply a convex combination in that face. This gives a route to compare how many chosen points can be exposed when extra harmonic coordinate pairs are added.
