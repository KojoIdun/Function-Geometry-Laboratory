# Design and verification log

## Hyperspace Motion Lab branch

- Built a new collection around visual mechanisms with different meanings. A moving point may be a solved state, a transported sample, an inverse root, a bundle fiber marker, or an event with its own physical time. The playback clock and the artistic camera live outside those definitions.
- Kept the prior FGL notes intact. The equal-error study uses the original laboratory idea of following a constant objective in an actual sampled level set and extends the example to four residual coordinates.
- Added 18 individually modeled studies. Display subjects include flows, polytopes, complex graphs, spacetime, topology, Gaussian deformations, Hamiltonian directions, and changing norms.
- Corrected the first render's underfilled primary view by fitting each film over its full rotation with one uniform geometric magnification. Added subject-specific palettes and timed cues drawn without altering the data. The two side views include a coordinate shadow drawn on an oblique plane.
- A projected crossing does not imply a coincidence in four coordinates. The projective-plane and Klein-bottle models preserve their defining identifications in source space. The studio's adjustable section contrasts an intersection and a shadow.
- Point clouds enter the slider section as a thin slab, while polylines use segment-plane intersections. This prevents claiming to have reconstructed an unobserved continuous surface from particles or long chords.
- Video encoding and verification are independent. FFprobe checks the encoded 300 frames, both fixed frame-rate fields, the exact 10-second duration, and Intel Mac-friendly H.264/yuv420p.
- The 90 MB offline archive is intentionally absent as a single hosted static asset. The online control builds the ZIP locally from the same individual assets. The source build also produces a complete standalone ZIP directly.

## Connected expansion

- Added 24 studies to reach 42. New geometric phenomena include reciprocal Julia boundaries, dual regular polytopes, a 4D moment-curve hull, a trefoil phase singularity, the Talbot revival, a Duffing separatrix, and a frame where a magnetic field vanishes. Model-specific regressions verify degree, incidences, winding, conserved quantities, or residuals as appropriate.
- Authored 14 connection routes with 54 steps, more than one outgoing comparison for many studies, and direct access to every study. Each route states what can be compared and what depends on the original model.
- Corrected a phase-alignment error in the first release: a movie computed model phase as frame index divided by 300, while the studio divided by 299. Both now divide by 299. Frame 299 remains at presentation time 299/30 seconds, and the encoded stream lasts exactly 10 seconds.
- Expanded playback, all six four-coordinate rotation planes, per-axis sections, a cloud-thickness control, depth and framing controls, color layers, two linked pins with distance readouts, view export, and shareable studio state. The viewer transfers lenses between studies and keeps model-specific coordinate meanings separate.
- Regraded the scene palettes and accent strokes while keeping the original collection and interface. The 42 films were independently probed for 30 fps, 300 frames, 10 seconds, and portable H.264 encoding. The offline studio requests a single geometry file when a study is opened.

The expanded Chromium regression independently checks all 2,562 geometry frames and the 42 encoded videos. It also covers lazy loading, cross-study lens carry, two pinned samples, arbitrary section normals, share links, actual PNG export, and layout widths from 320 to 1440 pixels.
