# Projection Atlas

Explore 500 mathematically defined objects across 20 construction families. Each entry has its own source parameters, symmetry description, and animation settings. The constructions were developed independently for this collection. Establishing mathematical priority would require a literature review.

## Run locally

From the repository root, serve the gallery and open [localhost:3000](http://localhost:3000/).

```sh
python3 -m http.server 3000 --directory applications/web
```

The files run directly from a static HTTP server using native ES modules and WebGL, with a Canvas 2D fallback. Run the numerical checks with Node.js.

```sh
node applications/web/verify.mjs
```

## Explore the collection

- Use the wheel, arrow keys, or the object picker in the carousel. The carousel wraps between 001 and 500. **Browse grid** opens a scrollable gallery with search, a family filter, and animated previews.
- Play or pause the loop, scrub its phase, and adjust playback speed. Each object's camera stays fixed during playback.
- Use **5D deformation** to change the source shape. Switch between **Section** and **Depth color** in **3D view**. In the section view, adjust the section level and width or choose **Reset section**.
- Open **Construction** to read the source formula. The **Fourth coordinate** panel shows the current phase, depth, sample count, and a histogram of sampled depths.
- Choose **Save 3 frames** to download one PNG with the three prescribed keyframes.

## How the visualizer works

1. Sample the selected 5D set deterministically from its equations. Apply the optional radial deformation `D(x) = (1 + a A(x) + b B(x)) x`, where the smooth scalar terms preserve the listed source symmetries.
2. Rotate the last two coordinates `(s, t)` through the current angle `ψ` and retain `h = (s cos ψ + t sin ψ) / L` as the fourth coordinate. The normalization `L` is a fixed depth scale for the undeformed source. Use its exact value when available and a sampled estimate otherwise.
3. Apply the selected prompt's nonlinear 4D map. Its output has three spatial coordinates and a fourth coordinate `w`.
4. For a projection, place each sample at its three spatial coordinates and encode `w` by color. For a section, highlight samples within an adjustable thickness around the selected `w` value and show a faint full projection for context. The prompt gives the mathematical section. The browser approximates it with sampled geometry, so frame extrema and metrics are sample-based.
