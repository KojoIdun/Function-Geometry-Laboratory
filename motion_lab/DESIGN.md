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

- The 16 authored routes cover all 44 studies. Each route gives a concrete comparison. For example, the projection-collision route distinguishes a graph's critical point from a coordinate-chart pole, and the transport route compares preserved area, invertible contraction, and folding.
- In the studio you can step through exact saved samples, play at different speeds, or loop. The six plane rotations are applied in the order XY, XZ, YZ, XW, YW, ZW. A two-plane quarter-turn can bring an omitted component into view. A perspective control changes display depth only.
- Pin up to two original samples. A pin preserves its source frame and position while the camera changes. The coordinate readout reconstructs the source units up to studio quantization. Distance comparisons use normalized display coordinates before camera perspective. Connecting gaps between different frames compares those two samples and makes no assertion about an interpolated orbit.
- Going from one study to another can carry the same studio lens, section, and time fraction. The coordinate meanings and normalizations can change across studies. Pins belong to the originating sample space and are cleared on such a switch.
- Lens settings and pins can be encoded in a share link. PNG export records the current triple projection and section state. The offline viewer loads local geometry scripts and never requires Python to play or inspect the verified output.

## Reading the mathematics

The reader opens alongside the active study. Each story follows its actual source parameters through the render, gives an argument for the central mathematical claim, and proposes an experiment with the available controls. Each also leaves a specific question for further investigation. For example, the 120-cell story derives incidence reversal by polarity and asks what a projection could erase from the face structure. The harmonic caustic story computes the critical curve and counts inverse images along a real-axis crossing.

The equations and arguments apply under the assumptions stated in each story. The film and studio can expose the geometry of an argument or test a selected instance. Empirical trajectories, sections of sampled polylines, finite clouds, and views after dropping coordinates have their own limits. Each story identifies the distinction where it matters for that study.

The build checks that each study has a complete manuscript and packages the same UTF-8 text in the page, as individual downloads, and in a combined Markdown collection. An outline jump keeps the active study and lens URL, and the studio button continues from the current film position.

## The four-dimensional wave field

The four source coordinates are spatial. Schrödinger time advances independently of the lens and the recording clock. The odd combination of two dispersing Gaussian packets makes its complex value vanish on w=0 at every model time. Space-wide probability density changes even though the spatial L² norm is constant. The new field-zero route compares this symmetry-enforced hyperplane with a trefoil zero carrying spatial phase winding and with electromagnetic cancellation in an observer frame.

The wave film fits its camera to the contour, grid, and current lines. Some faint outer cloud samples can leave this framing. The projection studio includes the full sampled cloud and lets the viewer zoom out to inspect the tails.

## The self-turning 24-cell

Use the regular 24-cell vertex set V of all (±eᵢ±eⱼ)/√2 for i<j. Define the real degree-six polynomial H(x)=Σᵥ(v·x)⁶−(15/8)‖x‖⁶. The quartic sum is 3‖x‖⁴. Applying the Laplacian therefore gives ΔH=30·3‖x‖⁴−(15/8)·48‖x‖⁴=0. The Gaussian G and GH are homogeneous harmonic oscillator modes with energies 2 and 8, respectively. The constructed field superposes them and actively rotates in XY and ZW at angular speed 3/4 per unit of model time. The laboratory equation adds (3/4)L to the oscillator Hamiltonian, where L generates those simultaneous rotations.

The dual set consists of the eight axis vertices and sixteen signed half-coordinate vertices. A simultaneous π/4 rotation D of both planes exchanges these two vertex sets. Summing their degree-six moments gives (15/4)‖x‖⁶, so H(Dx)=−H(x). The body-frame density has the 24-cell symmetries at every instant. At one quarter and three quarters of the beat its linear-in-H interference term vanishes, giving the density the extra symmetry D. The two cages are geometric guides to those directions. The displayed density itself extends over ℝ⁴.

The full orthogonal symmetry count follows from the extrema of H on the unit sphere. Set u=x²+y² and v=z²+w², so u+v=1. The complex-coordinate formula in the story bounds 8|H|/3 by |5v−u|u²+|5u−v|v². For u between 1/6 and 5/6, the bound is 8uv−1, with equality to one only at u=v=1/2. Outside that interval the bound is |u−v|(1−6uv), with equality to one only at u=0 or v=0. The fourth-power phases at equality give exactly V for the maximum and V* for the minimum. The orthogonal group preserving H is therefore exactly the 24-cell group G. Its elements act simply transitively on the polytope's flags, counted as 24 octahedral facets, 12 edges in each facet, two faces per edge and two endpoints per edge, for an order of 1,152. The transformations reversing H form the coset DG. Comparing the degree-six term of the exact density after removal of its radial factor forces a symmetry to preserve H when the interference coefficient is nonzero. When it vanishes, a symmetry can preserve H or reverse its sign, since equality of the two squared polynomials factors into a product of their sum and difference. The density then has all 2,304 symmetries in G∪DG.

The studio can undo the rotating body frame before applying the lens, or align the current snapshot with an extra equal rotation in the two planes. Laboratory coordinates remain the point readout. The density readout follows both body-attached radius-two orbits and two fixed laboratory probes. In the body reference frame, measurements between samples from different times use each sample's own co-rotating coordinates. The studio samples the same model path as the film at 61 phases, so the nearest sample to a quarter beat approximates its exact symmetry.
