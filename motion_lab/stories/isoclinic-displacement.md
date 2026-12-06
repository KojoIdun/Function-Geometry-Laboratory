## Two families leave the same vertices

A wire framework of the 24-cell marks the starting points. From each point, a turquoise arc and an amber arc sweep out two versions of the same question. How far has this unit direction moved? In some projections one arc family seems unevenly stretched. At another viewing angle the difference appears to change sides. The model singles out a quantity that belongs to the original four coordinates, the inner product of a starting direction with its endpoint. It assigns each displacement a well-defined spherical angle.

The source contains 24 unit directions and the displayed edges between adjacent directions. The brighter arcs use one angle a in each of two orthogonal coordinate planes. The other arcs use a in the first plane and b=0.31a in the second. During the film a varies from 0.22 to 1.02 radians. A frame presents both families of motions at one chosen pair of angles, with each individual arc sampled at 31 points from its initial direction to its endpoint.

## One inner product explains the two cases

Write a vector v=(x,y,z,w), and let R(a,b) rotate its (x,y) pair through a and its (z,w) pair through b. In the first plane, multiplication by the rotation matrix sends (x,y) to (x cos a−y sin a,x sin a+y cos a). Taking the dot product with the original pair cancels the mixed terms. The contribution is (x²+y²) cos a. Performing the same multiplication in the second plane gives the full identity v·R(a,b)v=(x²+y²) cos a+(z²+w²) cos b.

For a unit source and a=b, the two weights add to one. Every source therefore has inner product cos a with its endpoint and spherical angle a for the range shown. This is an isoclinic rotation. With unequal angles the same expression is a weighted average of two distinct cosines. A direction supported mainly in one plane receives a different displacement than a direction supported mainly in the other. Unit length is preserved by either transformation since the two plane rotations are orthogonal.

## Distances on the sphere and in its ambient space

For unit vectors v and u, the squared chord distance is ‖u−v‖²=2−2v·u. In the equal-angle case this becomes 4 sin²(a/2). Every source direction therefore traces the same endpoint chord length. More is true along each turquoise arc. Define J to rotate each plane through a quarter turn. Then Jv is orthogonal to v, with the same norm, and R(t,t)v=cos t v+sin t Jv. The arc lies on the great circle in the plane spanned by v and Jv and has length a for a unit source.

For the unequal-angle path, parameterize its two angles as at and bt with 0≤t≤1. Writing s=x²+y², its speed is √(sa²+(1−s)b²), constant along that curve. The spherical distance between its endpoints is arccos(s cos a+(1−s) cos b). Path length and endpoint distance express distinct geometric measurements even when both are evaluated in all four coordinates. An unequal-angle arc generally leaves the two-plane determined by its endpoints and follows a trajectory on a product of two circles.

## What survives choosing another lens

In a common orthogonal coordinate change, both v and R(a,b)v are transformed by the same matrix Q. Their inner product is preserved because QᵀQ=I. A view that subsequently drops a coordinate can shorten the visible chord by an amount depending on the component discarded. For a difference vector d, dropping the fourth coordinate gives squared length ‖d‖²−d₄² in the retained three coordinates. A second drop makes a further reduction. Perspective can then change apparent screen distances through depth.

The study samples the 24-cell to make the direction dependence concrete. It evaluates the predicted inner products for the whole vertex set and checks that the unequal-angle results have nonzero spread. The algebraic identity applies to every four-dimensional unit direction. That distinction matters if several sampled vertices happen to share a plane-energy weight s. Their matching endpoint angles are explained by a common value of s, and the formula identifies the actual set of directions that would give each angle.

Here the eight coordinate-axis vertices split evenly between s=0 and s=1. The sixteen vertices with four entries of magnitude one half all have s=1/2. Consequently the amber family has exactly three endpoint angular distances at each displayed value of a, corresponding to the two extreme weights and their midpoint.

## Test the claim with paired endpoints

Pause near a large a. Use color layers to isolate the two arc families in turn and pin a start with its matched endpoint. Try one pair dominated by the first plane and another dominated by the second. In the turquoise family the full display distance should match, up to picking and sample quantization. In the amber family compare the distance variation with the squared coordinate weights above. Rotate a viewing plane and check how the two-dimensional and three-dimensional distances change for those same pins.

An extension is to multiply two equal-angle rotations expressed in different coordinate planes, then compute the symmetric part (R+Rᵀ)/2 of the product. A map has a constant value of v·Rv over unit v exactly when that symmetric part is a scalar matrix, by the spectral theorem for real symmetric matrices. This criterion tests equal displacement directly in any basis and points toward the quaternionic structure behind four-dimensional rotations.
