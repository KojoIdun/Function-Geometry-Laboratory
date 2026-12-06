# Hyperspace Motion Lab

Function Geometry Laboratory's source-state principle is the core here: mathematical objects are sampled once and interpreted through several display maps. The subject can be a trajectory, parametrized surface, orbit, graph of a function, point cloud, or vector field. A trace only connects consecutive points when its producer declares a line.

## What the camera does

- The primary lens applies three ordered rotations in the x–w, y–w, and z–w planes of display four-space. It drops the transformed fourth coordinate and views the remaining three with an orthographic camera.
- The spatial view drops the original fourth coordinate and uses the shared camera.
- The planar shadow keeps x′ and y′ from the same rotated point and places them on a plane viewed obliquely in three dimensions.
- The studio can isolate a cross-section at a chosen w′. Polyline segments crossing that plane are intersected in linear sampled geometry. Clouds use an explicitly labeled thin slab, with no inference about unsampled points between particles.
- The display subtracts a common center and applies a uniform fit after any declared per-axis scale. Even scales preserve Euclidean geometry up to similarity. Uneven scales are display choices for quantities with different ranges or units.

These camera rotations are Euclidean and apply to display coordinates. Spacetime models that use Lorentz transformations perform those operations in the underlying sampler before the camera runs. Animation time is a 10-second presentation clock. It need not equal the model's integration or spacetime coordinate.

## Verification and limits

Each exported video is probed for actual frame count, frame rate, duration, resolution, codec, and pixel format. Studio views use 21 discrete phase samples from the film's 300 positions and encode display coordinates as signed 16-bit integers. The largest quantization error per normalized component is 1/(2·28000). The user can pause the film or change the studio camera and cross-section without changing source geometry.

The model build checks finite four-coordinate input, film/studio bounds, 4D orthogonal norm preservation, and equality of the studio shadow coordinates with the first two coordinates after the 4D display rotation. Individual studies test their mathematical properties, such as constant error norm, the cubic critical-value monodromy, unit-sphere fibers, null-cone invariants, and the energy of Hamiltonian flows. A numerical ODE has a stated error check and still represents a numerically solved trajectory.
