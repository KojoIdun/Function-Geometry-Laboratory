## Start with two equally sized latitudes

Two wire spheres begin with the same source radius. One sits at positive fourth-coordinate height and the other has the opposite height. Their images lie in the plane where that fourth coordinate is zero. In the movie the image spheres differ plainly in size, and marked rays associate points on each source with points on its image. The larger image grows as the smaller one contracts. The change comes from the geometry of a ray projection from one pole of a three-sphere.

Write the four coordinates as (u,w), with u a real three-vector. The unit three-sphere satisfies ‖u‖²+w²=1. Holding w=h fixes a spherical latitude with radius √(1−h²) in the first three coordinates. Reversing w gives the other latitude, with the same radius. The wire meridians and parallels lie on these actual source spheres. The varying height h in the study sweeps both of them together.

## Follow a straight ray

Take the north pole N = (0,0,0,1). The line from N through a nonpolar source point (u,w) has the expression N+λ((u,w)−N). Its height is 1+λ(w−1). The line reaches the target plane w=0 at λ=1/(1−w). Its first three coordinates at that instant are u/(1−w). This is stereographic projection from the north pole. It preserves the direction of the first three components and changes their length by the stated factor.

At a positive source height the intersection occurs after the source point along the ray. At a negative height it occurs before that point. The highlighted rays in the scene record these positions. The two reflected source points with the same u therefore meet the target plane at different places, since their rays leave the pole at different slopes. The equator w=0 is fixed by this map, providing the reference wire sphere in the plane shared by the two images.

## Compute the reciprocal relation

An image point from height w has radius √(1−w²)/(1−w). Squaring and canceling the common factor gives ρ(w)² = (1+w)/(1−w). All the radii in the film are positive. Swapping w for −w inverts this ratio, so the radii satisfy ρ(h)ρ(−h)=1. The larger image belongs to the latitude closer to the pole. Increasing h increases its radius monotonically and moves its reflected image inward.

There is a stronger pointwise identity. Call the image of (u,w) the vector p. The image of (u,−w) is p/‖p‖² whenever p is nonzero. Both remain on the same radial line from the origin of the target plane. Reflection of the fourth source coordinate has become inversion in the unit sphere in the target. This is a precise correspondence between two operations on different spaces. It explains why the two image spheres carry related sizes without depending on the appearance of either camera view.

The radius relation predicts a secondary measurement. The spherical area of a target latitude is 4πρ², so the areas of the two images multiply to (4π)². In the source the reflected latitudes have equal areas because each has radius √(1−h²). A mesh can track the corresponding points while the exact area follows from the scale of the sphere. Counting projected pixels would measure the view and its occlusion instead.

## See which projection you are using

Pause near a frame where the source and target spheres look separated. Pick a bright marker on a source latitude and write down its four coordinates. Use the corresponding ray to find the target marker. Pin that marker and compute the predicted first three coordinates by dividing each source entry by 1−w. The source point and target point are distinct displayed objects on the same construction ray. Now alter the X–W angle without moving the playhead. This operation rotates the viewing coordinates of both points. It leaves their actual source-to-target association intact.

With the Axis aligned lens, the ordinary spatial view keeps u and omits w. The equally sized source latitudes then lie over one another. The target images may still be distinguished as different radii. The X′–Y′ shadow removes an additional component after the lens has rotated its axes. Some apparent scale changes or overlaps are therefore properties of that last projection. The pointwise formula tells which size relationship belongs to the stereographic construction specifically.

## Recover the hidden height

Try reversing the construction. For an image p in the plane, solve (1−w)p=u together with ‖u‖²+w²=1. The result is w=(‖p‖²−1)/(1+‖p‖²) and u=2p/(1+‖p‖²). Every finite target vector gives a source point short of the north pole. The south pole maps to the origin. As the source approaches the north pole, its image radius grows without bound.

An extension worth testing uses a path in the target plane that crosses the unit sphere and heads away from the origin. Recover w along the path with the inverse formula and determine when the source crosses its equator. Then invert every nonzero target point through the unit sphere and repeat. The recovered fourth coordinate changes sign along the paired path. Sampling finite images will always leave a gap around the north pole. You can shrink that gap by allowing larger image radii and quantify its size from the same inverse formula.
