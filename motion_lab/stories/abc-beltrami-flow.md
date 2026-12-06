## Nine trajectories through a steady lattice

Bright tips travel along nine curved paths while short arrows hover on a regular lattice. The full traces stay faint, and each brighter wake marks a recent part of its trajectory. Even a single view suggests winding and stretching. Turn the four-dimensional lens and the tails acquire a different ordering because their fourth coordinate records when the tracer reached each point. The arrow lattice represents the same steady velocity field throughout the movie.

The source field has angular spatial coordinates (x,y,z), each periodic with period 2π. The integrated trajectories use unwrapped coordinates, so a path crossing a periodic boundary continues smoothly across the displayed window. The fourth coordinate t records integration time. The film advances an active front from t=0 to t=5.7 and then brings it back through the record. During the return portion, the trajectories themselves keep the same forward-time definition.

## Why the field is divergence free and Beltrami

The velocity components are vₓ=A sin z+C cos y, vᵧ=B sin x+A cos z and v_z=C sin y+B cos x, with A=1, B=0.84 and C=0.72. The first component is independent of x, the second is independent of y, and the third is independent of z. Hence each contribution to ∇·v vanishes separately. This is an exact local statement about the vector field at every location.

For curl, the x component is ∂ᵧv_z−∂_zvᵧ=C cos y+A sin z, which equals vₓ. The y component is ∂_zvₓ−∂ₓv_z=A cos z+B sin x, which equals vᵧ. The z component is ∂ₓvᵧ−∂ᵧvₓ=B cos x+C sin y, which equals v_z. Thus ∇×v=v. A vector field parallel to its own curl is called Beltrami. Here their magnitude and direction agree point by point. That relation describes local rotation of the velocity field. A tracer's individual path follows the varying velocity it encounters.

The helicity density v·(∇×v) is therefore |v|². Integrating over one full periodic spatial box gives (2π)³(A²+B²+C²). The mixed sine and cosine terms average to zero, while each amplitude occurs once with a squared sine and once with a squared cosine. This supplies a global quantity that follows directly from the pointwise curl identity.

## A volume metric for the moving cloud

Let Φₜ map an initial point to its position at time t and write J=DΦₜ for its derivative with respect to the starting location. Differentiating the trajectory equation gives J̇=Dv(Φₜ)J. A determinant changes at the rate det(J) tr(J⁻¹J̇). The cyclic identity for trace reduces the latter factor to tr(Dv)=∇·v. Consequently det J starts at one and remains one as the exact flow moves an infinitesimal volume. Stretching along some directions can be balanced by compression along others.

Because v×(∇×v)=0, the vector identity (v·∇)v=∇(|v|²/2)−v×(∇×v) becomes a pure gradient. Taking pressure p=−|v|²/2 up to an additive constant gives a steady solution of the incompressible inviscid Euler equation. This puts the volume and curl checks in one physical model. Individual speed can nevertheless vary along a path. The steady pressure gradient can accelerate a tracer, and conservation of volume constrains a group of trajectories through the flow derivative.

## What integration and the display establish

The nine paths are produced by a finite adaptive numerical integration of the same velocity equation. A dense interpolant supplies the full recorded trail and a short wake ending at the active time. Small arrows are sampled at 27 fixed spatial locations. The data attach the active time to those arrows and their tips, while the trajectory samples keep the times assigned by the integrator. The drawing therefore gives several kinds of temporal information in the same scene, even though the underlying field itself stays steady.

Nearby projected filaments may move differently or cross in a shadow. A crossing in a view can represent separated points or distinct times. At any single finite numerical resolution the nine colored paths supply examples of tracer histories. Volume preservation and the Beltrami property are established independently by the analytic derivatives. Diagnosing sensitive dependence would require a separate separation experiment with controlled initial offsets and time scales.

## Read space and time separately

In the axis-aligned lens, leave the first three coordinates visible and compare a bright head with the nearest lattice arrow. They can point differently because an arrow summarizes the field at a fixed sampled site and a head moves through other locations. Then mix the time coordinate into the large projection. Sample order now affects the apparent geometry. A section in t selects observations at a common normalized time across the nine paths. Use pins to read those times back in the source units.

A follow-up can launch four tracers at the vertices of a tiny tetrahedron and follow their oriented volume relative to its initial value. Start with one tetrahedron near a particularly stretched portion of a path. Repeat at smaller initial widths to bring the simplex estimate closer to the infinitesimal derivative calculation, and tighten the solver tolerances in a separate sweep. If the volume ratio approaches one while edge lengths change relative to one another, both aspects of the analytic result become measurable in one visual experiment.
