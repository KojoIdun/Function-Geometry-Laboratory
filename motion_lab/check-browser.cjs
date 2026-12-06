/* Offline browser and encoded-film regression for the packaged laboratory. */
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { existsSync, readFileSync } = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const dist = path.resolve(__dirname, process.argv[2] ?? "dist");
const origin = "http://hyperspace-lab.test";
const filmCount = 18;
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
};

function verifyEncodedFilms(program) {
  const report = JSON.parse(readFileSync(path.join(dist, "timing.json"), "utf8"));
  assert.equal(report.curatedStudies, filmCount);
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
    assert.equal(study.studio[0][0], 0);
    assert.equal(study.studio.at(-1)[0], 299);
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

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium", args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", serveFromDisk);
    await page.goto(origin + "/index.html");
    const program = await page.locator("#motion-data").evaluate(script => {
      const data = JSON.parse(script.textContent);
      return { starting: data.starting, studies: data.studies.map(study => ({
        id: study.id, title: study.title, category: study.category, timing: study.timing,
        studio: [[study.studio[0][0]], [study.studio.at(-1)[0]]],
      })) };
    });
    assert.equal(program.studies.length, filmCount);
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
    await page.getByRole("button", { name: "All", exact: true }).click();
    assert.equal(await cards.count(), filmCount);

    await page.locator("#show-projection").click();
    assert.equal(await page.locator("#film-panel").isHidden(), true);
    assert.equal(await page.locator("#projection-panel").isVisible(), true);
    assert.equal(await page.locator("#show-projection").getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator("#film-video").evaluate(video => video.paused), true);
    await setRange(page, "#projection-time", 0);
    assert.match(await page.locator("#projection-status").innerText(), /Frame 1 of 300/);
    const first = await canvasState(page);
    assert.equal(first.length, 3);
    assert.ok(first.every(view => view.width > 100 && view.height > 100 && view.brightPixels > 10),
      JSON.stringify(first));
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

    await page.locator("#show-film").click();
    assert.equal(await page.locator("#film-panel").isVisible(), true);
    assert.equal(await page.locator("#projection-panel").isHidden(), true);
    if (decodesH264) {
      const timing = await page.locator("#film-video").evaluate(video => video.currentTime);
      assert.ok(Math.abs(timing - 299 / 30) < 0.05, `Film/studio synchronization failed at ${timing}`);
    }
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 960 });
      for (const id of ["show-film", "show-projection"]) {
        await page.locator("#" + id).click();
        await nextPaint(page);
        const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        assert.ok(fits, `Horizontal overflow at ${width}px in ${id}`);
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      `Verified ${filmCount} films and ${filmCount * 300} encoded frames at exactly 30 fps and 10 seconds.`,
      decodesH264 ? "Chromium decoded both selected videos." : "This Chromium has no H.264 decoder.",
      "Filters, synchronization, 4D rotation, W′ slices, canvases, and 320–1440px layouts passed.",
    );
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
