# In-Place Hyperspace work and verification

## Branch and interpretation

- Established a separate branch for in-place deformation studies in four and five coordinates.
- Existing work focused heavily on a moving projection camera. The new data contract runs model changes before the display code and offers no camera rotation.
- Used fixed sample addresses and a coordinate-ruler weave. Both encode the entire coordinate tuple. Connected lines and polygons are encoding devices.
- Continued the old ten-second, 30 fps film format with one deterministic rendering clock and one shared model. Added local browser export and a separate reproducible FFmpeg path.

## Error log

- **Mistaking a changed appearance for a deformation.** Prevented this by computing an all-coordinate pair-distance witness from fixed sample identities and testing that visual controls leave both coordinates and witnesses unchanged.
- **Mistaking a screen slot or ribbon crossing for a source location.** The design keeps labels and raw vectors available and treats slot addresses strictly as layout. No geometric inference uses a screen crossing.
- **Changing a sample's identity near an intersection or collapse.** Model verification tests ID consistency across both controls. Two different IDs may legitimately occupy identical source coordinates.
- **Mistaking a dimension in the canvas for a model variable.** Ambient dimension is declared by each study and tested for each mark. Both renderers preserve that count on every view.
- **Confusing live playback rate and export timing.** Live play seeks the correct timeline sample for elapsed time. Exports encode all 300 frames and are checked with FFprobe.
- **Changing the mathematical reading when the reference moves.** Captured states store both phase and parameter, so a later parameter sweep leaves their source values fixed.
- **Hiding a finite symmetry event between two movie frames.** Added direct exact-phase entry and quarter presets. The movie grid stays uniform, while the instrument evaluates exact critical phases on request.
- **Treating a disappearing real root as a tracking bug.** Declared conditional witnesses where the mathematics requires them. The atlas reserves their slots and explains absence in the point readout.
- **Showing a coefficient rank change through a cloud that merely translates.** Reworked the moment model to vary its local congruence with the position. Checking the pairwise metric now finds the same non-rigid response as the analytic separation formula.

## Release checks

- The mathematical sweep passed all 100 study checks and 5,600 model states over phase and secondary parameter. Every study demonstrated a change in a source pair distance somewhere in its sweep.
- The 100 reading paths contain 837–941 words apiece, including shared family background, and the 12 authored comparisons link concrete mathematical witnesses.
- All 100 reference movies were encoded independently and checked for H.264, yuv420p, 1280×720, 300 frames, 30 fps, and ten-second duration. The offline package contains the same study library and reference movies.
- Chromium checks covered exact symmetry presets, reference capture across an independent parameter sweep, full-coordinate pinning, focused pin views, visual settings without source motion, phase carry between studies, local sharing, PNG export, bundled playback, and layouts from 320 to 1440 pixels. A custom browser-encoded H.264 download also passed the 300-frame timing check.
- The first offline ZIP exceeded the host's single-file limit. Enabled archive compression and verified that it packages the same 100 MP4s and standalone studio.
