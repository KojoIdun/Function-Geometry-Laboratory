## Follow one marker

Each trace in the film is a circle on the unit three-sphere. The traces are grouped in five colored bands, and two additional circles mark the polar cases. Follow a moving marker along a single trace. Its four real coordinates change constantly, although a particular three-coordinate quantity computed from them stays fixed. That contrast between motion in the source and a stationary image defines the Hopf fibration.

Write the source as a pair of complex numbers z₁ and z₂ with |z₁|² + |z₂|² = 1. This constraint cuts out the unit three-sphere S³ inside four real coordinates. Choose a polar angle θ and longitude φ. Start with z₁ = cos(θ/2) and z₂ = e^(iφ) sin(θ/2), then multiply both numbers by a common phase e^(iu). Changing u through one turn gives a circle on S³. The source can be written as cos(u) times the starting vector plus sin(u) times that vector multiplied by i. Those two vectors are orthogonal as real vectors and have unit length, so the circle is a great circle of the three-sphere.

## Find the constant image

The Hopf map sends the pair to the triple whose first two coordinates are the real and imaginary parts of 2 conjugate(z₁)z₂, and whose third coordinate is |z₁|² − |z₂|². The common phase cancels in the product and leaves the squared magnitudes unchanged. Substituting the parameterization gives (sin θ cos φ, sin θ sin φ, cos θ). Thus the color bands group source fibers whose images lie on shared latitudes of an ordinary sphere.

The identity 4|z₁|²|z₂|² + (|z₁|² − |z₂|²)² = (|z₁|² + |z₂|²)² proves that each image has norm one. The same three quantities determine both magnitudes and their relative phase whenever both magnitudes are nonzero. Two unit pairs over the same image can then differ only by a common phase. At the poles one component vanishes, and the phase of the remaining component still runs through a circle. This establishes that the displayed phase trajectories are complete fibers.

## Why two fibers link

Each point of S³ lies in one fiber, and different fibers are disjoint. Their stronger relation is linking. To see it, take one fiber and change complex orthonormal coordinates so its starting vector becomes (1,0). Its whole circle then becomes {(e^(iu),0)}. Any other fiber has a second complex component w that stays nonzero. As that fiber is traversed once, w goes around the origin once.

There is a useful way to turn the winding calculation into a geometric statement. In the complement of the circle w = 0, gradually shrink z to zero while preserving the unit norm by increasing the radius of w at its fixed phase. This deformation ends on the circle (0,w/|w|). Winding of w survives the deformation, and one winding gives linking number of magnitude one with the removed circle. The argument applies to every pair because the initial change of coordinates can put any chosen fiber in the first position.

There is also a quantitative measure of how close two fibers can get. For unit starting vectors a and b, the squared distance of two representatives equals two minus twice the real part of their complex inner product after an available phase change. Choose the phase that makes that inner product real and nonnegative. The minimum squared distance is 2−2|a†b|. Distinct projective lines have |a†b| below one by Cauchy–Schwarz, so they have positive minimum separation.

## Test motion against an invariant

Pause and choose the Axis aligned lens to identify the two polar fibers. One has z₂ = 0 and one has z₁ = 0. Select a point from either visible circle and read all four source coordinates. Turn the X–W or Y–W plane until the second circle comes into view if it is hard to distinguish. Record two points on the same polar fiber and use their magnitudes to compute the third Hopf coordinate. It will be +1 on one circle and −1 on the other.

Then try a nonpolar fiber before and after changing the playhead. Recompute one pair of Hopf coordinates by writing z₁ = a+ib and z₂ = c+id. The first two values are 2(ac+bd) and 2(ad−bc). Your selections can be visibly far apart in four dimensions and still agree in this image. A visual crossing of different curves can disappear after a lens rotation. Winding and equal Hopf images are properties of the source formulas.

## Add a view of your own

Choose two distinct base points and imagine adjoining the ordinary sphere to the studio as a comparison panel. Selecting a point on a circle would highlight the one point on that sphere, and selecting the sphere point would highlight the entire circle in the four-coordinate scene. Think about the information a single correspondence would have to retain to do both tasks. Now move the two chosen base points close together. Their fibers become close in the source while remaining disjoint and linked. This gives a setting in which closeness and winding can be investigated separately and tested by refining the sampled circles.
