/* Offline browser and encoded-film regression for the packaged laboratory. */
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { existsSync, readFileSync } = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const dist = path.resolve(__dirname, process.argv[2] ?? "dist");
const origin = "http://hyperspace-lab.test";
const filmCount = 44;
const routeCount = 16;
const sampleCount = 61;
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".mp4": "video/mp4",
};

function verifyGeometry(study) {
  assert.equal(study.studio, `geometry/${study.id}.js`);
  assert.equal(study.samples, sampleCount);
  const source = readFileSync(path.join(dist, study.studio), "utf8");
  const payload = /^window\.receiveMotionGeometry\("([a-z0-9-]+)",(\[[\s\S]*\])\);\s*$/.exec(source);
  assert.ok(payload, `Invalid geometry callback in ${study.studio}`);
  assert.equal(payload[1], study.id);
  const samples = JSON.parse(payload[2]);
  assert.equal(samples.length, sampleCount, study.id);
  assert.equal(samples[0][0], 0, study.id);
  assert.equal(samples.at(-1)[0], 299, study.id);
  assert.deepEqual(samples.map(entry => entry[0]),
    Array.from({ length: sampleCount }, (_, i) => Math.round(i * 299 / (sampleCount - 1))), study.id);
  for (const [frame, traces] of samples) {
    assert.ok(traces.length, `Missing traces in ${study.id} frame ${frame}`);
    for (const [ink, mode, weight, opacity, packed] of traces) {
      assert.ok(Number.isInteger(ink) && ink >= 0 && ink < study.palette.length);
      assert.ok(mode === "line" || mode === "points");
      assert.ok(weight > 0 && opacity >= 0 && opacity <= 1);
      const bytes = Buffer.from(packed, "base64");
      assert.ok(bytes.length > 0 && bytes.length % 8 === 0, study.id);
      assert.equal(bytes.toString("base64"), packed, study.id);
    }
  }
}

function verifyEncodedFilms(program) {
  const report = JSON.parse(readFileSync(path.join(dist, "timing.json"), "utf8"));
  assert.equal(report.curatedStudies, filmCount);
  assert.equal(report.connectionRoutes, routeCount);
  assert.equal(report.encodedFrames, filmCount * 300);
  assert.deepEqual(new Set(report.studies.map(study => study.id)),
    new Set(program.studies.map(study => study.id)));
  assert.equal(report.studies.length, filmCount);

  for (const study of program.studies) {
    const file = path.join(dist, "films", study.id + ".mp4");
    const probe = spawnSync(process.env.FFPROBE_PATH ?? "ffprobe", [
      "-v", "error", "-select_streams", "v:0", "-show_entries",
      "stream=codec_name,pix_fmt,width,height,r_frame_rate,avg_frame_rate,nb_frames,duration",
      "-of", "json", file,
    ], { encoding: "utf8" });
    assert.ifError(probe.error);
    assert.equal(probe.status, 0, probe.stderr);
    const [stream] = JSON.parse(probe.stdout).streams;
    assert.ok(stream, file);
    assert.deepEqual(
      [stream.codec_name, stream.pix_fmt, stream.r_frame_rate, stream.avg_frame_rate,
        Number(stream.nb_frames), Number(stream.duration)],
      ["h264", "yuv420p", "30/1", "30/1", 300, 10],
      study.id,
    );
    assert.ok(stream.width >= 1280 && stream.height >= 720, study.id);
    assert.deepEqual(study.timing, {
      frames: 300, fps: 30, seconds: 10, width: stream.width, height: stream.height, codec: "H.264",
    }, study.id);
    assert.deepEqual(report.studies.find(record => record.id === study.id),
      { id: study.id, ...study.timing });
    verifyGeometry(study);
  }
}

async function serveFromDisk(route) {
  const url = new URL(route.request().url());
  if (url.origin !== origin) {
    await route.abort("blockedbyclient");
    return;
  }
  const relative = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname).slice(1);
  const file = path.resolve(dist, relative);
  if (!file.startsWith(dist + path.sep) || !existsSync(file)) {
    await route.fulfill({ status: 404, body: "Asset is missing" });
    return;
  }
  const body = readFileSync(file);
  const contentType = contentTypes[path.extname(file)] ?? "application/octet-stream";
  const headers = { "accept-ranges": "bytes" };
  const range = /^bytes=(\d*)-(\d*)$/.exec(route.request().headers().range ?? "");
  if (range?.[1] || range?.[2]) {
    const start = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(body.length - 1, Number(range[2])) : body.length - 1;
    if (start > end || start >= body.length) {
      await route.fulfill({ status: 416, headers: { "content-range": `bytes */${body.length}` } });
      return;
    }
    headers["content-range"] = `bytes ${start}-${end}/${body.length}`;
    await route.fulfill({ status: 206, contentType, headers, body: body.subarray(start, end + 1) });
    return;
  }
  await route.fulfill({ status: 200, contentType, headers, body });
}

async function nextPaint(page) {
  await page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function setRange(page, selector, number) {
  await page.locator(selector).evaluate((input, value) => {
    input.value = String(value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, number);
  await nextPaint(page);
}

async function frameNumber(page) {
  const value = /Frame (\d+) of 300/.exec(await page.locator("#projection-status").innerText());
  assert.ok(value, await page.locator("#projection-status").innerText());
  return Number(value[1]);
}

async function waitForStudio(page) {
  await page.waitForFunction(() => /Frame \d+ of 300|section at/.test(
    document.getElementById("projection-status").textContent));
  await nextPaint(page);
}

async function filmMetadata(page, expected) {
  await page.waitForFunction(id => {
    const video = document.getElementById("film-video");
    return video.currentSrc.endsWith(`/films/${id}.mp4`) && (video.readyState >= 1 || video.error);
  }, expected.id);
  const actual = await page.locator("#film-video").evaluate(video => ({
    duration: video.duration, width: video.videoWidth, height: video.videoHeight,
    error: video.error?.code ?? null,
  }));
  assert.deepEqual(actual, { duration: 10, width: expected.timing.width, height: expected.timing.height, error: null });
}

async function canvasState(page) {
  return page.locator("#projection-panel canvas").evaluateAll(canvases => canvases.map(canvas => {
    const { width, height } = canvas;
    const { data } = canvas.getContext("2d").getImageData(0, 0, width, height);
    let hash = 2166136261;
    let brightPixels = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (Math.max(r, g, b) >= 110) brightPixels++;
      hash = Math.imul(hash ^ (r | g << 8 | b << 16), 16777619);
    }
    return { id: canvas.id, width, height, brightPixels, hash };
  }));
}

async function pickSamples(page) {
  const canvas = page.locator("#plot-4d");
  const candidates = await canvas.evaluate(element => {
    const { width, height } = element;
    const { data } = element.getContext("2d").getImageData(0, 0, width, height);
    const size = element.getBoundingClientRect();
    const picks = [];
    // Try high-contrast trace pixels from distinct regions of the view.
    for (let y = 10; y < height - 10; y += 2) {
      for (let x = 10; x < width - 10; x += 2) {
        const k = (y * width + x) * 4;
        if (Math.max(data[k], data[k + 1], data[k + 2]) < 170) continue;
        const point = { x: x * size.width / width, y: y * size.height / height };
        if (picks.every(old => Math.hypot(point.x - old.x, point.y - old.y) > 29)) picks.push(point);
        if (picks.length >= 18) return picks;
      }
    }
    return picks;
  });
  for (const position of candidates) {
    await canvas.click({ position });
    await nextPaint(page);
    const coordinates = await page.locator("#studio-point").innerText();
    if (/A at frame .*B at frame .*4D .*3D shadow .*2D shadow/.test(coordinates)) {
      await page.locator("#studio-clear-pins").click();
      await nextPaint(page);
      assert.doesNotMatch(await page.locator("#studio-point").innerText(), /A at frame/);
      return;
    }
  }
  assert.fail("Could not pin two visible trace samples across the linked projections");
}

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    page.setDefaultTimeout(7000);
    const errors = [];
    const geometryRequests = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => {
      const url = new URL(request.url());
      if (url.pathname.startsWith("/geometry/")) geometryRequests.push(url.pathname);
    });
    await page.route("**/*", serveFromDisk);
    await page.goto(origin + "/index.html");
    const program = await page.locator("#motion-data").evaluate(script => {
      const data = JSON.parse(script.textContent);
      return { starting: data.starting, studies: data.studies, routes: data.routes };
    });
    assert.equal(program.studies.length, filmCount);
    assert.equal(program.routes.length, routeCount);
    assert.equal(new Set(program.routes.map(route => route.id)).size, routeCount);
    assert.deepEqual(new Set(program.routes.flatMap(route => route.steps.map(step => step.study))),
      new Set(program.studies.map(study => study.id)));
    const manuscript = readFileSync(path.join(dist, "STORIES.md"), "utf8");
    for (const { id, title, story } of program.studies) {
      assert.equal(story.asset, `stories/${id}.md`);
      assert.ok(story.words >= 800 && story.words <= 920, id);
      assert.ok(story.sections.length >= 4 && story.sections.every(section =>
        section.title && section.paragraphs.length > 0), id);
      assert.ok(manuscript.includes("\n## " + title + "\n"), id);
      const file = readFileSync(path.join(dist, story.asset), "utf8");
      for (const { title, paragraphs } of story.sections) {
        assert.ok(file.includes("## " + title), id);
        assert.ok(file.replace(/\s+/g, " ").includes(paragraphs[0]), id);
      }
    }
    verifyEncodedFilms(program);
    const cards = page.locator("#gallery .study-card");
    assert.equal(await cards.count(), filmCount);
    const start = program.studies.find(study => study.id === program.starting);
    assert.equal(await page.locator("#film-title").innerText(), start.title);
    const decodesH264 = await page.locator("#film-video").evaluate(video =>
      Boolean(video.canPlayType('video/mp4; codecs="avc1.42E01E"')));
    if (decodesH264) await filmMetadata(page, start);

    const next = program.studies.find(study => study.id === "rotating-24-cell" && study.id !== start.id)
      ?? program.studies.find(study => study.id !== start.id);
    const filter = page.getByRole("button", { name: next.category, exact: true });
    await filter.click();
    assert.equal(await filter.getAttribute("aria-pressed"), "true");
    assert.equal(await cards.count(), program.studies.filter(study => study.category === next.category).length);
    await page.locator(`.study-card[data-study="${next.id}"]`).click();
    assert.equal(await page.locator("#film-title").innerText(), next.title);
    assert.equal(await page.locator(`.study-card[data-study="${next.id}"]`).getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator("#film-download").getAttribute("download"), next.id + ".mp4");
    assert.equal(await page.locator("#film-video").getAttribute("poster"), `films/${next.id}.jpg`);
    if (decodesH264) await filmMetadata(page, next);
    assert.equal(await page.locator("#study-story").getAttribute("open"), null);
    await page.getByRole("button", { name: "Read the story" }).click();
    assert.equal(await page.locator("#story-title").innerText(), next.title);
    assert.equal(await page.locator("#story-word-count").innerText(), next.story.words + " words");
    assert.equal(await page.locator("#story-outline a").count(), next.story.sections.length);
    assert.equal(await page.locator("#story-body p").count(),
      next.story.sections.flatMap(section => section.paragraphs).length);
    const filmLink = page.url();
    await page.locator("#story-outline a").last().click();
    assert.equal(page.url(), filmLink, "The story outline changed the selected view link");
    assert.equal(await page.locator("#story-download").getAttribute("href"), next.story.asset);
    await page.locator("#study-story summary").click();
    await page.getByRole("button", { name: "All", exact: true }).click();
    assert.equal(await cards.count(), filmCount);

    await page.locator("#study-search").fill(next.title);
    assert.equal(await cards.count(), 1);
    assert.equal(await cards.first().getAttribute("data-study"), next.id);
    assert.match(await page.locator("#study-count").innerText(), /\b1\b/);
    await page.locator("#study-search").fill("");
    assert.equal(await cards.count(), filmCount);
    assert.deepEqual(geometryRequests, [], "Geometry was requested while the film view was active");
    const geometryResponse = page.waitForResponse(response =>
      new URL(response.url()).pathname === "/" + next.studio);
    await page.locator("#show-projection").click();
    assert.equal(await page.locator("#film-panel").isHidden(), true);
    assert.equal(await page.locator("#projection-panel").isVisible(), true);
    assert.equal(await page.locator("#show-projection").getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator("#film-video").evaluate(video => video.paused), true);
    const response = await geometryResponse;
    assert.ok(response.ok());
    assert.match(response.headers()["content-type"], /javascript/);
    await waitForStudio(page);
    await setRange(page, "#projection-time", 0);
    assert.match(await page.locator("#projection-status").innerText(), /Frame 1 of 300/);
    const first = await canvasState(page);
    assert.equal(first.length, 3);
    assert.ok(first.every(view => view.width > 100 && view.height > 100 && view.brightPixels > 10),
      JSON.stringify(first));
    await page.locator("#studio-next").click();
    await nextPaint(page);
    assert.equal(await frameNumber(page), 6);
    await page.locator("#studio-prev").click();
    await nextPaint(page);
    assert.equal(await frameNumber(page), 1);
    await page.locator("#studio-speed").selectOption("2");
    await page.locator("#studio-loop").uncheck();
    await page.locator("#studio-play").click();
    assert.equal(await page.locator("#studio-play").innerText(), "Pause");
    assert.equal(await page.locator("#studio-play").getAttribute("aria-pressed"), "true");
    await page.waitForFunction(() => Number(document.getElementById("projection-time").value) >= 0.05);
    await page.locator("#studio-play").click();
    assert.equal(await page.locator("#studio-play").innerText(), "Play");
    assert.equal(await page.locator("#studio-play").getAttribute("aria-pressed"), "false");

    await setRange(page, "#projection-time", 0.45);
    const middleFrame = /Frame (\d+) of 300/.exec(await page.locator("#projection-status").innerText());
    assert.ok(middleFrame && Number(middleFrame[1]) > 1 && Number(middleFrame[1]) < 300);
    const middle = await canvasState(page);
    assert.ok(middle.some((view, i) => view.hash !== first[i].hash), "Scrub did not alter canvas pixels");
    await setRange(page, "#projection-time", 1);
    assert.equal(await page.locator("#projection-time-label").innerText(), "9.97 s");
    assert.match(await page.locator("#projection-status").innerText(), /Frame 300 of 300/);
    const last = await canvasState(page);

    await page.locator("#projection-plane").selectOption("yw");
    await setRange(page, "#projection-angle", 40);
    const rotated = await canvasState(page);
    assert.notEqual(rotated.find(view => view.id === "plot-4d").hash,
      last.find(view => view.id === "plot-4d").hash);
    await page.locator("#projection-slice").check();
    await nextPaint(page);
    assert.equal(await page.locator("#projection-slice-depth").isEnabled(), true);
    const section = /W′ section at 0\.00 · (\d+) marks/.exec(await page.locator("#projection-status").innerText());
    assert.ok(section && Number(section[1]) > 0, "The W′ section did not report actual marks");
    const sliced = await canvasState(page);
    assert.notEqual(sliced.find(view => view.id === "plot-4d").hash,
      rotated.find(view => view.id === "plot-4d").hash);
    await setRange(page, "#projection-slice-depth", 20);
    assert.equal(await page.locator("#projection-slice-label").innerText(), "0.20");
    assert.match(await page.locator("#projection-status").innerText(), /W′ section at 0\.20/);
    await page.locator("#projection-reset").click();
    await nextPaint(page);
    assert.equal(await page.locator("#projection-slice").isChecked(), false);
    assert.equal(await page.locator("#projection-slice-depth").isDisabled(), true);
    assert.equal(await page.locator("#projection-angle").inputValue(), "0");

    const unfold = page.locator("[data-lens-preset='unfold']");
    await unfold.click();
    await nextPaint(page);
    assert.equal(await unfold.getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator("#projection-xw-label").textContent(), "90°");
    const beforePlane = await canvasState(page);
    await page.getByText("Rotation planes and display", { exact: true }).click();
    await setRange(page, "#projection-yz", 38);
    assert.equal(await page.locator("#projection-yz-label").innerText(), "38°");
    await page.locator("#studio-perspective").check();
    await setRange(page, "#studio-zoom", 1.15);
    const afterPlane = await canvasState(page);
    assert.notEqual(afterPlane.find(view => view.id === "plot-4d").hash,
      beforePlane.find(view => view.id === "plot-4d").hash);

    await page.locator("#projection-slice").check();
    await page.locator("#studio-axis").selectOption("0");
    await setRange(page, "#studio-thickness", 0.08);
    await page.locator("#studio-isolate").check();
    await nextPaint(page);
    const xSection = /X′ section at 0\.00 · (\d+) marks · cloud half-width 0\.080/.exec(
      await page.locator("#projection-status").innerText());
    assert.ok(xSection && Number(xSection[1]) > 0, "An X′ section failed to produce any marks");
    await page.locator("#projection-slice").uncheck();
    await page.locator("#projection-reset").click();
    await nextPaint(page);
    await pickSamples(page);

    await page.getByText("Layers", { exact: true }).click();
    const colors = page.getByRole("checkbox", { name: /^Color layer / });
    assert.equal(await colors.count(), next.palette.length);
    const colorOn = await canvasState(page);
    for (const toggle of await colors.all()) await toggle.uncheck();
    await nextPaint(page);
    const colorOff = await canvasState(page);
    assert.ok(colorOff.every((view, i) => view.hash !== colorOn[i].hash), "Layer toggles left a view unchanged");
    for (const toggle of await colors.all()) await toggle.check();
    await nextPaint(page);

    const downloadEvent = page.waitForEvent("download");
    await page.locator("#studio-download-view").click();
    const download = await downloadEvent;
    assert.equal(download.suggestedFilename(), next.id + "-projection.png");
    const image = readFileSync(await download.path());
    assert.deepEqual(image.subarray(0, 8), Buffer.from([0x89, 80, 78, 71, 13, 10, 26, 10]));
    assert.ok(image.length > 10000, "The exported projection appears empty");

    await setRange(page, "#projection-time", 0.62);
    await setRange(page, "#projection-angle", 26);
    const sharedFrame = await frameNumber(page);
    const copy = page.locator("#studio-copy-view");
    await copy.click();
    const share = new URL(await copy.getAttribute("data-url"));
    assert.equal(share.origin, origin);
    assert.ok(share.hash.startsWith(`#${next.id}/studio?`));
    const shared = await browser.newPage({ viewport: { width: 1024, height: 850 } });
    try {
      shared.setDefaultTimeout(7000);
      shared.on("pageerror", error => errors.push(error.message));
      await shared.route("**/*", serveFromDisk);
      await shared.goto(share.href);
      await waitForStudio(shared);
      assert.equal(await shared.locator("#film-title").innerText(), next.title);
      assert.equal(await shared.locator("#projection-angle").inputValue(), "26");
      assert.equal(await frameNumber(shared), sharedFrame);
    } finally {
      await shared.close();
    }

    await setRange(page, "#projection-time", 1);
    await page.locator("#show-film").click();
    assert.equal(await page.locator("#film-panel").isVisible(), true);
    assert.equal(await page.locator("#projection-panel").isHidden(), true);
    if (decodesH264) {
      const timing = await page.locator("#film-video").evaluate(video => video.currentTime);
      assert.ok(Math.abs(timing - 299 / 30) < 0.05, `Film/studio synchronization failed at ${timing}`);
    }

    const route = program.routes.find(item => item.id === "four-coordinates-three-metrics") ?? program.routes[0];
    const select = page.locator("#route-select");
    assert.equal(await select.locator("option").count(), routeCount);
    await select.selectOption(route.id);
    assert.equal(await page.locator("#route-title").innerText(), route.title);
    assert.ok(await page.locator("#route-graph").locator("g, circle, rect, path").count() > 0);
    await page.locator("#route-stops button").first().click();
    const routeStart = program.studies.find(study => study.id === route.steps[0].study);
    assert.equal(await page.locator("#film-title").innerText(), routeStart.title);
    if (await page.locator("#projection-panel").isHidden()) await page.locator("#show-projection").click();
    await waitForStudio(page);
    await setRange(page, "#projection-time", 0.42);
    await setRange(page, "#projection-angle", 31);
    const carriedSample = await frameNumber(page);
    await page.locator("#route-next").click();
    const routeNext = program.studies.find(study => study.id === route.steps[1].study);
    assert.equal(await page.locator("#film-title").innerText(), routeNext.title);
    assert.equal(await page.locator("#projection-panel").isVisible(), true);
    await waitForStudio(page);
    assert.equal(await page.locator("#projection-angle").inputValue(), "31");
    assert.equal(await frameNumber(page), carriedSample);

    const deepStory = program.studies.find(study => study.id === "four-dimensional-wave-field");
    await page.goto(origin + "/index.html#" + deepStory.id + "/story");
    await page.locator("#story-title").waitFor({ state: "visible" });
    assert.equal(await page.locator("#story-title").innerText(), deepStory.title);
    assert.equal(await page.locator("#film-legend li").count(), 5);
    assert.ok(deepStory.layerLabels.some(label => /incoherent/i.test(label)));
    await page.getByRole("button", { name: "Investigate in the studio" }).click();
    await waitForStudio(page);
    assert.equal(await page.locator("#film-title").innerText(), deepStory.title);
    assert.equal(await page.getByRole("checkbox", { name: /incoherent/i }).count(), 1);
    await page.locator('[data-lens-preset="axis"]').click();
    await setRange(page, "#projection-time", 0.51);
    const waveFrame = await frameNumber(page);
    const overlappingLobes = await canvasState(page);
    await page.locator("#projection-plane").selectOption("xw");
    await setRange(page, "#projection-angle", 90);
    assert.equal(await frameNumber(page), waveFrame);
    assert.notEqual((await canvasState(page))[0].hash, overlappingLobes[0].hash);
    await page.locator('[data-lens-preset="axis"]').click();
    await page.locator("#projection-slice").check();
    await page.locator("#studio-isolate").check();
    await nextPaint(page);
    assert.match(await page.locator("#projection-status").innerText(), /W′ section at 0\.00 · [1-9]\d* marks/);
    assert.equal(await page.locator("#model-frame-controls").isHidden(), true);

    const turning = program.studies.find(study => study.id === "self-turning-24-cell");
    await page.goto(origin + "/index.html#" + turning.id + "/story");
    await page.locator("#story-title").waitFor({ state: "visible" });
    assert.equal(await page.locator("#story-title").innerText(), turning.title);
    if (decodesH264) await filmMetadata(page, turning);
    await page.getByRole("button", { name: "Investigate in the studio" }).click();
    await waitForStudio(page);
    const modelFrame = page.locator("#studio-model-frame");
    const modelReadout = page.locator("#studio-model-readout");
    assert.equal(await modelFrame.isVisible(), true);
    await setRange(page, "#projection-time", 0);
    assert.match(await modelReadout.innerText(), /Original 4\.00× · Dual 0\.00× · Fixed A 4\.00× · Fixed B 0\.00×/);
    await setRange(page, "#projection-time", 0.5);
    assert.match(await modelReadout.innerText(), /Original 0\.00× · Dual 4\.00×/);
    await setRange(page, "#projection-time", 1);
    assert.match(await modelReadout.innerText(), /Original 4\.00× · Dual 0\.00× · Fixed A 0\.00× · Fixed B 4\.00×/);
    const laboratory = await canvasState(page);
    await modelFrame.selectOption("body");
    await nextPaint(page);
    assert.match(await page.locator("#studio-model-state").innerText(), /45\.0°.*body frame/);
    assert.notEqual((await canvasState(page))[0].hash, laboratory[0].hash);
    await page.locator('[data-lens-preset="axis"]').click();
    assert.equal(await modelFrame.inputValue(), "body", "The lens reset the model frame");
    const fieldFrame = await frameNumber(page);
    const valuesBeforeTurn = await modelReadout.innerText();
    const beforeBodyTurn = await canvasState(page);
    await setRange(page, "#studio-model-angle", 58);
    assert.equal(await frameNumber(page), fieldFrame);
    assert.equal(await modelReadout.innerText(), valuesBeforeTurn);
    assert.notEqual((await canvasState(page))[0].hash, beforeBodyTurn[0].hash);
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 960 });
      for (const id of ["show-film", "show-projection"]) {
        await page.locator("#" + id).click();
        await nextPaint(page);
        const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        assert.ok(fits, `Horizontal overflow at ${width}px in ${id} with the story open`);
      }
    }
    await page.locator("#studio-copy-view").click();
    const modelShare = await page.locator("#studio-copy-view").getAttribute("data-url");
    await page.goto(modelShare);
    await waitForStudio(page);
    assert.equal(await modelFrame.inputValue(), "body");
    assert.equal(await page.locator("#studio-model-angle").inputValue(), "58");
    assert.equal(await frameNumber(page), fieldFrame);
    assert.deepEqual(errors, []);
    console.log(
      `Verified ${filmCount} films at 30 fps for 10 seconds each, ${filmCount * sampleCount} geometry samples, and ${routeCount} routes.`,
      decodesH264 ? "Chromium decoded both selected videos." : "This Chromium has no H.264 decoder.",
      "Search, lazy loading, synchronization, rotation, playback, sections, pins, layers, model frames and readouts, PNG export, shared views, route carry, story links, and 320–1440px layouts passed.",
    );
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
