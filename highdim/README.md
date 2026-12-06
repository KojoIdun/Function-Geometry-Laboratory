# In-Place Hyperspace

This branch of Function Geometry Laboratory studies transformations in four and five source dimensions. Each case has an analytic or explicitly numerical model, a live 300-frame timeline, study-specific evidence, a mathematical argument, and an experiment. A parametric model can represent a hypersurface or embedded level set within its declared source space. The sample coordinates are never reduced to a flat or spatial shadow.

The built studio is one self-contained HTML file. Download it and open it in a current browser to use the interactive studies offline. No GPU-specific rendering, network request, or Python service is required. Online view links store the study and the exact control settings. PNG and H.264 exports run locally.

## Build and verify

Run these commands from this directory with Node.js 20 or newer.

```sh
npm ci
npm run check
npm run build
```

Serve `dist` with your usual static server or open `dist/index.html`. Browser MP4 export uses WebCodecs and requires a browser exposing an H.264 encoder. On Intel macOS, use the following independent exporter with a current Node distribution and FFmpeg with libx264 installed. The optional Canvas package supports Intel macOS.

```sh
npm run films -- --list
npm run films -- --study STUDY_ID
npm run films -- --all
```

The exporter produces 1280×720 H.264, yuv420p MP4 at 30 fps for exactly 10 seconds. All 300 sampled states are encoded. The live timeline aims to present the same samples at 30 fps and can skip display draws when the device falls behind.

To build the complete offline release after exporting the collection, run `npm run build -- --films movies` with `zip` available. The studio then includes a player and download for each reference film and one ZIP for the whole collection.

The fixed-address glyph field and all-coordinate weave have the same underlying samples. Space toggles playback. The arrows step frames when focus is outside a control. Choose a sample through the selector to use the studio without relying on picking a small mark.
