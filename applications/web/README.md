# Projection Atlas

Projection Atlas contains 500 animated constructions in four or five dimensions. The carousel and searchable grid share one catalog. The 3D view takes a section or projection of each source and colors it by hidden coordinates and loop phase. Bright grids trace chart lines or coordinate levels on the surface.

Run the atlas from the repository root.

```sh
python3 -m http.server 3000 --directory applications/web
```

Open `http://localhost:3000/` in the browser on the machine running the server. Use the mouse wheel, drag, the arrow buttons, or keyboard arrows to browse. Select **Browse grid** to filter by family, formula, title, or ID. **Construction** shows how the selected object was built. **Save 3 frames** exports a PNG with three phases.

| IDs | Geometry | Representation |
| --- | --- | --- |
| 001–100 | Analytic angular fields and critical-level surgeries | Implicit isosurfaces and coordinate grids |
| 101–200 | Constructive solids with docking, cuts, cavities, and welding | Meshed sections of implicit fields |
| 201–300 | Quotient charts, stitched handles, singular joins, and assemblies | Parametric surfaces with UV line grids and animated apertures |
| 301–400 | Cellular products, joins, lofts, and incidence complexes | Simplex sections, polyhedral shadows, and section contours |
| 401–500 | Knotted fibers, braids, suspensions, and branching graphs | Ruled ribbons, tubular meshes, and fiber linework |

Constructions share algorithms and mathematical building blocks. Catalog entries combine different field terms, Boolean operations, charts, face lattices, attachments, braid words, or graph structures. Their projected topology can change as a section crosses a critical level. Some parametric constructions change the source surface itself, for example when a chart aperture opens or a ribbon seam separates.

For an implicit field, the viewer samples a tilted affine section in the source coordinates and extracts the zero isosurface with marching tetrahedra. The **Section tilt** control sets the tilt amplitude and **Section width** sets the span of hidden coordinates used by that tilt. For a parametric projection, **4D rotation** changes the amplitude of an additional coordinate-plane rotation. Section mode can clip that surface to a band of retained depth. Polyhedral section entries construct their exact plane cuts before rendering. The histogram measures the displayed mesh's face or segment samples, and does not represent geometric area.

WebGL2 draws triangles and linework, with Canvas2D as a fallback. The display animates on the browser's refresh clock, targeting 60 FPS. Workers rebuild moving geometry independently, with lower detail for thumbnails and higher detail for the focused view. The achieved display rate and geometry update rate depend on the device and construction. The renderer lowers raster resolution under sustained load. Implicit triangulation and sampled charts can miss features below their tessellation resolution.

Verify catalog coverage, geometry output, motion, and loop closure with Node.

```sh
node applications/web/rebuild/verify.mjs
```
