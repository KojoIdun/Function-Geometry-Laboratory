## One joint position, three readings

A colored curve loops through the four-coordinate view, its three tinted arcs covering successive thirds of the same trajectory. The advancing blue head marks one configuration. Two companion marks show where that entire configuration will be one third and two thirds of an approximate period later. Each mark therefore includes the positions of all three bodies. The visible curve describes relative configurations, and the familiar figure eight is the planar path traced by each separate body once their individual positions are reconstructed.

The simulation uses equal masses and the convention G=m=1. At the initial time two bodies sit symmetrically at about (−0.970,0.243) and (0.970,−0.243), while the third sits at the origin. The first two velocities agree, and the third is their negative sum. The initial center of mass and its velocity are both zero. This is the standard rounded launch for the classical figure-eight solution.

## Why four position coordinates are enough

Three bodies in a plane would ordinarily supply six position coordinates. Removing the two coordinates of the center of mass leaves four. This study chooses mass-weighted Jacobi vectors u=(r₂−r₁)/√2 and v=√(2/3)(r₃−(r₁+r₂)/2). The first gives the internal separation of the first two bodies. The second gives the position of the third body relative to their midpoint. Their horizontal and vertical components are the four axes.

The factors are useful because this is an orthogonal coordinate choice on the zero-center-of-mass subspace. In particular, the sum of the three squared positional distances from the origin equals ‖u‖²+‖v‖². Given the four stored coordinates, recover r₃=√(2/3)v and r₁,r₂=−v/√6∓u/√2. The procedure applies separately to each planar component. The four coordinates recover positions alone. The integrator also tracks four independent relative velocity components, which are necessary to advance the gravitational system from a configuration.

In the unrotated spatial view you can read both components of u and the horizontal component of v. The fourth entry supplies the vertical position of the third body relative to the other two. Changing that entry alone changes the recovered triangle, even if its three visible Jacobi coordinates agree exactly. In a 2D shadow even more triangle information can disappear. This is where inspecting a source mark pays off. The projected figure may be a compact loop, while the recorded four-tuple still specifies a shape and orientation in the physical plane.

## Why the orbit can persist

The pairwise force on body i from body j is proportional to (rⱼ−rᵢ)/‖rⱼ−rᵢ‖³. Swapping i and j reverses it, so the sum of all internal forces vanishes. Because the forces point along the pair’s separation, their torques also cancel. The potential energy is the negative sum of the three reciprocal pair distances. Its gradient produces the forces, giving an exchange between kinetic and potential energy that conserves their total.

These identities also supply tests of the computed orbit. Over one approximate period of 6.325914, the sampled energy drift is around 1.2×10⁻¹⁰. The minimum sampled pair separation is about 0.691, away from collision. At the end, the difference from the starting position-and-velocity record is about 7.6×10⁻⁸. These numbers measure numerical agreement at the stated rounding and solver tolerances. A mathematical proof of the ideal orbit’s existence comes from the variational work of Chenciner and Montgomery.

## A time shift that relabels the bodies

The choreography has a special symmetry. After a third of the period, each body occupies the next body’s previous place along the planar eight. The cycle sends the ordered positions (r₁,r₂,r₃) to (r₂,r₃,r₁). Substituting this permutation into the definitions of u and v gives u′=−u/2+√3v/2 and v′=−√3u/2−v/2. This is a rotation by 120 degrees in the plane of the two Jacobi labels, acting simultaneously on their horizontal and vertical components.

The colored companion heads let you compare the temporal symmetry at one instant. The test applied to the computed path finds a largest coordinate mismatch of roughly 2.7×10⁻⁸ between a one-third time shift and the appropriate cyclic relabeling. The exact rotation describes a change of labels in configuration space. A turn of the studio camera changes the view of one of those records.

## Audit the rotating labels

Pause at a frame with three clearly separated heads and pin the primary head and its one-third-period companion. Read the source coordinates of both. Starting from the first pin, apply the two Jacobi formulas above to its x and y component pairs. Compare the result with the companion pin. Rounding and studio quantization limit the visible agreement. Repeat after a four-dimensional camera turn to see whether your numerical conclusion survives the change in the projected shape.

For a further study, change one mass slightly while keeping the center of mass and its velocity at zero. Compare several subsequent returns, each measured in the full position-and-velocity state. The within-run conservation laws would still apply, while the exchange symmetry between identical bodies would change. Ask how the return error and the time-shift relabeling error behave as the masses are made progressively more unequal. Their comparison would help separate generic conservation from the specific symmetry responsible for this choreography.
