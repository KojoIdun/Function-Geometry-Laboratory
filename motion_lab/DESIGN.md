# Hyperspace Motion Lab

Function Geometry Laboratory's source-state principle is the core here: mathematical objects are sampled once and interpreted through several display maps. The subject can be a trajectory, parametrized surface, orbit, graph of a function, point cloud, or vector field. A trace only connects consecutive points when its producer declares a line.

## What the camera does

- The primary lens applies three ordered rotations in the x–w, y–w, and z–w planes of display four-space. It drops the transformed fourth coordinate and views the remaining three with an orthographic camera.
- The spatial view drops the original fourth coordinate and uses the shared camera.
- The planar shadow keeps x′ and y′ from the same rotated point and places them on a plane viewed obliquely in three dimensions.
- The studio can show an intersection or cloud slab against the source view, or isolate it. The normal is any coordinate after the four-space rotation. Polyline segments crossing that plane are intersected in linear sampled geometry. Clouds use an explicitly labeled thin slab, with no inference about unsampled points between particles.
- The display subtracts a common center and applies a uniform fit after any declared per-axis scale. Even scales preserve Euclidean geometry up to similarity. Uneven scales are display choices for quantities with different ranges or units.

These camera rotations are Euclidean and apply to display coordinates. Spacetime models that use Lorentz transformations perform those operations in the underlying sampler before the camera runs. Animation time is a 10-second presentation clock. It need not equal the model's integration or spacetime coordinate.

## Verification and limits

Each exported video is probed for actual frame count, frame rate, duration, resolution, codec, and pixel format. Studio views use 61 discrete phase samples from the film's 300 positions and encode display coordinates as signed 16-bit integers. The largest quantization error per normalized component is 1/(2·28000). The user can pause the film or change the studio camera and cross-section without changing source geometry.

The model build checks finite four-coordinate input, film/studio bounds, 4D orthogonal norm preservation, and equality of the studio shadow coordinates with the first two coordinates after the 4D display rotation. Individual studies test their mathematical properties, such as constant error norm, the cubic critical-value monodromy, unit-sphere fibers, null-cone invariants, and the energy of Hamiltonian flows. A numerical ODE has a stated error check and still represents a numerically solved trajectory.


## Connected comparison studio

- The authored routes cover all 42 studies. Each route gives a concrete comparison. For example, the projection-collision route distinguishes a graph's critical point from a coordinate-chart pole, and the transport route compares preserved area, invertible contraction, and folding.
- In the studio you can step through exact saved samples, play at different speeds, or loop. The six plane rotations are applied in the order XY, XZ, YZ, XW, YW, ZW. A two-plane quarter-turn can bring an omitted component into view. A perspective control changes display depth only.
- Pin up to two original samples. A pin preserves its source frame and position while the camera changes. The coordinate readout reconstructs the source units up to studio quantization. Distance comparisons use normalized display coordinates before camera perspective. Connecting gaps between different frames compares those two samples and makes no assertion about an interpolated orbit.
- Going from one study to another can carry the same studio lens, section, and time fraction. The coordinate meanings and normalizations can change across studies. Pins belong to the originating sample space and are cleared on such a switch.
- Lens settings and pins can be encoded in a share link. PNG export records the current triple projection and section state. The offline viewer loads local geometry scripts and never requires Python to play or inspect the verified output.
