# Hyperspace Motion Lab

A branch of Function Geometry Laboratory for inspecting geometry through motion. Each of the 44 films is a 300-frame, 10-second H.264 render with linked projections of one sampled mathematical object. Sixteen connection routes offer specific comparisons across the collection. Every study has an 800-word or longer story beside its film and studio. The complete manuscript is available as `STORIES.md`. Open the offline archive and double-click `index.html`. It runs without a server, Python, WebGL, or an internet connection. Keep the `films`, `geometry`, and `stories` directories beside the page.

## Build from source

From the parent directory of `motion_lab`, install the Python requirements and make FFmpeg and FFprobe available on PATH. Then run:

```sh
python -m pip install -r motion_lab/requirements.txt
python -m motion_lab.build --jobs 3
```

This produces `motion_lab/dist/index.html`, the films, and both archives. Use `--only STUDY_ID` to render one model, or `--no-render` to verify and assemble already encoded films. Use `--force` after updating the shared renderer or a model. The build rejects files that do not have 300 frames and an exact 10-second duration at 30 fps.

The bundled films use H.264/yuv420p for Intel MacBook playback. A browser with Canvas 2D provides the linked projection studio. Its 61 phase samples per study are loaded on demand. Actual playback smoothness remains a function of the device and browser. The 30 fps export describes the encoded timing.

## Build a new study

A study declares four coordinates, a deterministic sampler, the source camera orientation, a mathematical relationship, and an invariant or observation. A trace is a batch of points or a polyline. Add related studies in a module listed in `build.py`. The film and the interactive studio derive their points from that same sampler.

Add `stories/STUDY_ID.md` with four to seven sections and 800–920 words of body text. Ground the derivation in the model actually rendered. Explain what moving the lens can reveal, what the encoded samples can check, and what the proof requires. Give the reader a studio experiment they can carry out, including how to find a useful pair of samples or orient the section.

Read [the design and validation notes](DESIGN.md) for the meaning of motion, normalization, shadows, and sections. Browser regression checks live in `check-browser.cjs`. Run them with a Playwright-equipped Node.js environment and Chromium available on PATH at `/usr/bin/chromium` or via `CHROMIUM_PATH`.
