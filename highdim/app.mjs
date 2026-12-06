import { Muxer, ArrayBufferTarget } from "mp4-muxer";
import { studies, studyById, familyNames } from "./catalog.mjs";
import { comparisons } from "./connections.mjs";
import { drawDisplay, drawFilmFrame, metricWitness, sampleAt, coordinateNames,
         coordinateScale, compactNumber, GROUP_COLORS, AXIS_COLORS } from "./display.mjs";

const el = id => document.getElementById(id);
const get = id => el(id).value;
const checked = id => el(id).checked;
const set = (id, content) => {
  if (el(id).textContent !== content) el(id).textContent = content;
};
const node = (name, text, className) => {
  const result = document.createElement(name);
  if (text !== undefined) result.textContent = text;
  if (className) result.className = className;
  return result;
};
const bound = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
const finite = (value, fallback, lo, hi) =>
  typeof value === "number" && Number.isFinite(value) ? bound(value, lo, hi) : fallback;
const byId = items => new Map(items.map(item => [String(item.id), item]));
const allowedGroups = 63;
const canvas = el("field");
const ctx = canvas.getContext("2d");
let study, axes, frame = 0, exactPhase = null, parameter = .5, order, mode = "glyph", groups = allowedGroups;
const hasFilms = document.body.dataset.films === "yes";
let pins = [], hovered, reference = null, witness, hits = [];
let focusPins = false;
let playing = false, baseTime = 0, startFrame = 0, animation = 0, pending = false;
let memo = new Map(), slots = [], calibration = 1, signature = "", loadedId = "";

function sample(which = frame, q = parameter, exact = null) {
  const phase = exact ?? which / 299;
  const key = phase + "/" + q;
  if (!memo.has(key)) {
    const state = study.sample(phase, q).map(item => ({...item, id: String(item.id)}));
    memo.set(key, state);
    if (memo.size > 26) memo.delete(memo.keys().next().value);
  }
  return memo.get(key);
}

function refState() { return reference ?? {frame: 0, q: parameter}; }

function takeScene(includeTrails = true) {
  const states = sample(frame, parameter, exactPhase);
  const prior = refState();
  const old = sample(prior.frame, prior.q, prior.phase);
  // Each material ID owns one address. An ID assigned later never shuffles existing glyphs.
  const known = new Set(slots);
  for (const item of states) {
    if (!known.has(item.id)) {
      known.add(item.id);
      slots.push(item.id);
    }
  }
  const activePins = focusPins && pins.length ? new Set(pins) : null;
  const mask = items => items.filter(item =>
    (groups & (1 << item.group)) && (!activePins || activePins.has(item.id)));
  const trails = includeTrails && checked("trail-toggle") && pins.length ?
    [30, 18, 7].map(gap => mask(sample(Math.max(0, frame - gap)))) : [];
  return { slots:activePins ? [...activePins] : slots, axes, order, mode,
    scale: calibration * Math.exp(Number(get("scale"))),
    samples: mask(states), reference: mask(old), allSamples: states, allReference: old,
    pins, hovered, trails, ghost: checked("reference-toggle"), showLabels: checked("label-toggle"),
    emphasized: Number(get("emphasis")) };
}

function paint() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(draw);
}

function draw() {
  pending = false;
  if (!study) return;
  const scene = takeScene();
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
  const width = Math.round(w * pixelRatio), height = Math.round(h * pixelRatio);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  hits = drawDisplay(ctx, w, h, scene);
  set("frame-readout", exactPhase === null ? (frame / 30).toFixed(2) + " s · " + (frame + 1) + "/300" :
    "Exact phase " + compactNumber(exactPhase, 7));
  set("secondary-readout", parameter.toFixed(2));
  set("scale-readout", compactNumber(scene.scale, 3));
  set("screen-caption", scene.mode === "glyph" ?
    "Fixed sample addresses · " + axes.length + " signed spokes per glyph" :
    "Every thread connects all " + axes.length + " source coordinates");
  const prior = refState();
  set("reference-readout", (reference ? "Saved reference" : "First-frame reference") +
    " · " + (prior.phase == null ? "frame " + (prior.frame + 1) : "exact phase " + compactNumber(prior.phase, 7)) +
    " · parameter " + prior.q.toFixed(2));
  witness = metricWitness(scene.allReference, scene.allSamples);
  const result = witness.pair;
  set("distance-change", result ? compactNumber(Math.abs(result.delta)) : "—");
  set("rms-change", compactNumber(witness.rms));
  set("metric-description", result && Math.abs(result.delta) > 1e-8 ?
    "This distance changed between the same two sample IDs, ruling out a rigid motion of these labelled states." :
    "The sampled pair distances agree to numerical tolerance at these settings.");
  el("witness-select").disabled = !result;
  el("focus-pins").disabled = !pins.length;
  el("focus-pins").setAttribute("aria-pressed", String(focusPins && Boolean(pins.length)));
  const measures = study.measure?.(exactPhase ?? frame / 299, parameter) ?? [];
  updateMeasurements(measures);
  updatePins(byId(scene.allSamples), byId(scene.allReference));
}

function updateMeasurements(measures) {
  const list = el("study-metrics");
  const key = JSON.stringify(measures);
  if (list.dataset.signature === key) return;
  list.dataset.signature = key;
  list.replaceChildren(...measures.map(({label, value}) => {
    const cell = node("div");
    cell.append(node("dt", label), node("dd", String(value)));
    return cell;
  }));
}

function updatePins(now, before) {
  const ids = pins.length ? pins : [hovered ?? get("sample-select")];
  const details = ids.map(id => {
    const sample = now.get(id);
    return [id, sample?.coords, before.get(id)?.coords];
  });
  const key = JSON.stringify([study.id, details]);
  if (signature === key) return;
  signature = key;
  const out = el("pin-list");
  out.replaceChildren(...details.map(([id, coords, old], index) => {
    const card = node("article", undefined, "pin");
    card.append(node("strong", (pins.length ? (index ? "B · " : "A · ") : "Sample · ") + (id || "—")));
    if (!coords) {
      card.append(node("p", "This sample has no position at the current state.", "quiet-text"));
      return card;
    }
    const dl = node("dl");
    for (const [axis, value] of coords.entries()) {
      const cell = node("div");
      cell.append(node("dt", axes[axis]), node("dd", compactNumber(value, 7)));
      dl.append(cell);
    }
    card.append(dl);
    if (old) {
      const delta = coords.map((value, axis) => value - old[axis]);
      card.append(node("p", "Change from reference  [" + delta.map(value => compactNumber(value, 4)).join(", ") + "]", "quiet-text"));
    }
    return card;
  }));
  if (details.length === 2 && details.every(([,coords]) => coords)) {
    const [a,b] = details.map(([,coords]) => coords);
    const distance = Math.hypot(...a.map((x,i) => x-b[i]));
    out.append(node("p","Full-coordinate A–B distance  " + compactNumber(distance,7),"quiet-text"));
  }
}

function setFrame(value) {
  exactPhase = null;
  el("exact-phase").value = "";
  frame = bound(Math.round(value), 0, 299);
  el("timeline").value = frame;
  paint();
}

function setExact(phase) {
  pause();
  const value = finite(phase, frame / 299, 0, 1);
  setFrame(value * 299);
  exactPhase = value;
  el("exact-phase").value = value;
  paint();
}

function pause() {
  if (!playing) return;
  playing = false;
  cancelAnimationFrame(animation);
  el("play").setAttribute("aria-pressed", "false");
  set("play", "Play");
}

function restartClock() {
  startFrame = frame;
  baseTime = performance.now();
}

function tick(now) {
  if (!playing) return;
  const count = startFrame + Math.floor((now - baseTime) * .03 * Number(get("speed")));
  if (!checked("loop") && count >= 300) {
    setFrame(299);
    pause();
  } else {
    if (frame !== count % 300) setFrame(count % 300);
    animation = requestAnimationFrame(tick);
  }
}

function play() {
  if (playing) { pause(); return; }
  if (frame >= 299) setFrame(0);
  else if (exactPhase !== null) setFrame(frame);
  playing = true;
  restartClock();
  set("play", "Pause");
  el("play").setAttribute("aria-pressed", "true");
  animation = requestAnimationFrame(tick);
}

function showModes(next) {
  mode = next;
  for (const button of document.querySelectorAll("[data-mode]"))
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  paint();
}

function appendOptions(select, pairs) {
  select.replaceChildren(...pairs.map(([value, label]) => {
    const option = node("option", label);
    option.value = value;
    return option;
  }));
}

function renderOrder() {
  el("axis-key").replaceChildren(...order.map(axis => {
    const item = node("span", axes[axis], "axis-swatch");
    item.style.setProperty("--ink", AXIS_COLORS[axis]);
    return item;
  }));
  el("coordinate-order").replaceChildren(...order.map((axis, index) => {
    const button = node("button", axes[axis] + " ←", "button quiet");
    button.type = "button";
    button.disabled = index === 0;
    button.setAttribute("aria-label", "Move " + axes[axis] + " one position left");
    button.addEventListener("click", () => {
      [order[index], order[index - 1]] = [order[index - 1], order[index]];
      renderOrder();
      paint();
    });
    return button;
  }));
}

function renderGroups() {
  const found = new Set([0,150,299].flatMap(f => sample(f).map(item => item.group)));
  el("group-controls").replaceChildren(...[...found].sort().map(group => {
    const button = node("button", "Group " + (group + 1), "button quiet swatch");
    button.type = "button";
    button.style.setProperty("--ink", GROUP_COLORS[group]);
    button.setAttribute("aria-pressed", String(Boolean(groups & (1 << group))));
    button.addEventListener("click", () => {
      groups ^= 1 << group;
      button.setAttribute("aria-pressed", String(Boolean(groups & (1 << group))));
      paint();
    });
    return button;
  }));
}

function buildReadings() {
  set("study-category", study.dimension + "D · " + study.family);
  set("study-title", study.title);
  set("study-summary", study.summary);
  set("study-law", study.law);
  set("study-proof", study.proof);
  set("study-experiment", study.experiment);
  set("study-caveat", study.caveat);
  set("study-extension", study.extension ?? "");
  set("secondary-name", study.secondary);
  el("study-essay").replaceChildren(...String(study.essay).trim().split(/\n\s*\n/)
    .filter(Boolean).map(text => node("p", text.trim())));
  el("study-reading").open = false;
}

function selectStudy(next, config = {}) {
  pause();
  study = next;
  axes = coordinateNames(study);
  loadedId = study.id;
  hovered = undefined;
  memo = new Map();
  parameter = finite(config.q, .5, 0, 1);
  el("secondary").value = parameter;
  setFrame(finite(config.f, 0, 0, 299));
  if (typeof config.s === "number") setExact(config.s);
  el("scale").value = finite(config.z, 0, -1.3, 1.3);
  const initialOrder = axes.map((_, index) => index);
  const sequence = config.o;
  order = Array.isArray(sequence) && sequence.length === axes.length &&
    initialOrder.every(value => sequence.includes(value)) ? sequence.slice() : initialOrder;
  const live = sample();
  slots = [...new Set([...sample(0,.5), ...sample(150,.5), ...sample(299,.5), ...live].map(item => item.id)
    .concat((study.conditionalIds ?? []).map(String)))];
  calibration = coordinateScale(study);
  pins = Array.isArray(config.p) ? config.p.filter(id => slots.includes(id)).slice(0, 2) : [];
  focusPins = config.c === true;
  groups = Math.round(finite(config.g, allowedGroups, 0, allowedGroups));
  reference = config.r && typeof config.r === "object" ? {
    frame: Math.round(finite(config.r.frame, 0, 0, 299)), q: finite(config.r.q, parameter, 0, 1),
    phase: finite(config.r.phase, null, 0, 1)
  } : null;
  el("reference-toggle").checked = config.a !== false;
  el("trail-toggle").checked = config.b !== false;
  el("label-toggle").checked = config.l !== false;
  appendOptions(el("emphasis"), [[-1, "None"], ...axes.map((axis, i) => [i, axis])]);
  el("emphasis").value = finite(config.e, -1, -1, axes.length - 1);
  appendOptions(el("sample-select"), slots.map(id => [id, id]));
  buildReadings();
  updateFilm();
  renderOrder();
  renderGroups();
  renderLibrary();
  renderComparison();
  showModes(config.m === "weave" ? "weave" : "glyph");
  set("message", "");
}

function updateFilm() {
  if (!hasFilms || !el("film-player").open) return;
  const file = "films/" + study.id + ".mp4";
  const player = el("packaged-film");
  if (player.getAttribute("src") !== file) {
    player.pause();
    player.src = file;
    player.setAttribute("aria-label", study.title + ", ten seconds");
    el("packaged-film-download").href = file;
    el("packaged-film-download").download = study.id + ".mp4";
  }
}

function renderComparison() {
  const route = comparisons[Number(get("comparison-select"))] ?? comparisons[0];
  set("comparison-reason", route.reason);
  el("comparison-stops").replaceChildren(...route.ids.flatMap(id => {
    const destination = studyById.get(id);
    if (!destination) return [];
    const button = node("button", destination.title, "button quiet");
    button.type = "button";
    button.setAttribute("aria-pressed", String(id === study?.id));
    button.addEventListener("click", () => {
      selectStudy(destination, {f:frame, s:exactPhase, m:mode});
      history.pushState(null, "", new URL(compareAddress()).hash);
      el("studio").scrollIntoView({block:"start"});
    });
    return [button];
  }));
}

function renderLibrary() {
  const query = get("search").trim().toLowerCase();
  const dimension = Number(get("dimensions")), family = get("families");
  const matches = studies.filter(item => (!dimension || item.dimension === dimension) &&
    (!family || item.family === family) &&
    (!query || [item.title, item.summary, item.law, item.family].join(" ").toLowerCase().includes(query)));
  set("library-count", matches.length + " of " + studies.length + " studies");
  el("library-grid").replaceChildren(...matches.map(item => {
    const card = node("button", undefined, "card");
    card.type = "button";
    card.dataset.study = item.id;
    card.setAttribute("aria-pressed", String(item.id === loadedId));
    card.append(node("span", item.dimension + "D · " + item.family, "tag"),
      node("span", item.title, "card-title"), node("span", item.law, "card-law"));
    card.addEventListener("click", () => {
      selectStudy(item);
      history.pushState(null, "", "#study=" + encodeURIComponent(item.id));
      el("studio").scrollIntoView({block: "start"});
    });
    return card;
  }));
}

function pin(id) {
  if (!id) return;
  if (pins.includes(id)) pins = pins.filter(value => value !== id);
  else pins = [...pins.slice(-1), id];
  paint();
}

function compareAddress() {
  const address = new URL(location.href);
  const state = {f: frame, s: exactPhase, q: parameter, z: Number(get("scale")), o: order,
    p: pins, c: focusPins, g: groups, r: reference, a: checked("reference-toggle"), b: checked("trail-toggle"),
    l: checked("label-toggle"), e: Number(get("emphasis")), m: mode};
  address.hash = new URLSearchParams({study: study.id, view: JSON.stringify(state)}).toString();
  return address.toString();
}

async function copyState() {
  const address = compareAddress();
  el("copy-state").dataset.url = address;
  try {
    await navigator.clipboard.writeText(address);
    set("message", "View copied");
  } catch {
    const input = node("input");
    input.type = "url";
    input.value = address;
    input.readOnly = true;
    el("message").replaceChildren(input);
    input.select();
  }
}

function saveBlob(blob, name) {
  if (!blob) return;
  const link = node("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function makeFilm() {
  const button = el("film-download");
  button.disabled = true;
  const movieStudy = study, q = parameter, source = takeScene(false), exportSlots = slots.slice();
  pause();
  let encoder;
  try {
    const codec = "avc1.42001f";
    const config = {codec, width: 1280, height: 720, framerate: 30, bitrate: 3900000,
      avc: {format: "avc"}};
    if (!window.VideoEncoder || !(await VideoEncoder.isConfigSupported(config)).supported) {
      set("message", "This browser can't encode H.264. The source includes an FFmpeg exporter.");
      return;
    }
    const target = new ArrayBufferTarget();
    const muxer = new Muxer({target, video: {codec: "avc", width: 1280, height: 720, frameRate: 30},
      fastStart: "in-memory"});
    let failure;
    encoder = new VideoEncoder({
      output: (chunk, metadata) => muxer.addVideoChunk(chunk, metadata),
      error: error => {failure = error;}
    });
    encoder.configure(config);
    const scratch = node("canvas");
    scratch.width = 1280;
    scratch.height = 720;
    const renderer = scratch.getContext("2d");
    const scene = {...source, slots:exportSlots, pins: [], hovered: undefined, ghost: false, trails: [], showLabels: true};
    for (let filmFrame = 0; filmFrame < 300; filmFrame++) {
      if (failure) throw failure;
      scene.samples = movieStudy.sample(filmFrame / 299, q).map(item => ({...item, id: String(item.id)}));
      drawFilmFrame(renderer, 1280, 720, movieStudy, scene, filmFrame);
      const timestamp = Math.round(filmFrame * 1e6 / 30);
      const end = Math.round((filmFrame + 1) * 1e6 / 30);
      const videoFrame = new VideoFrame(scratch, {timestamp, duration: end - timestamp});
      encoder.encode(videoFrame, {keyFrame: filmFrame % 60 === 0});
      videoFrame.close();
      if (filmFrame % 15 === 14) {
        set("message", "Encoding " + (filmFrame + 1) + " of 300 frames…");
        await encoder.flush();
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    }
    await encoder.flush();
    muxer.finalize();
    saveBlob(new Blob([target.buffer], {type: "video/mp4"}), movieStudy.id + ".mp4");
    set("message", "Saved 300 frames at 30 fps");
  } catch (error) {
    set("message", "MP4 export failed: " + (error.message || error));
  } finally {
    if (encoder && encoder.state !== "closed") encoder.close();
    button.disabled = false;
  }
}

function loadHash() {
  const query = new URLSearchParams(location.hash.slice(1));
  const id = query.get("study");
  if (!id && study) return;
  let config;
  try { config = JSON.parse(query.get("view")); } catch { config = {}; }
  const initial = studyById.get("dual-shell-balance") ?? studies[0];
  selectStudy(studyById.get(id) ?? initial, config ?? {});
}

el("play").addEventListener("click", play);
el("previous-frame").addEventListener("click", () => {pause(); setFrame(frame - 1);});
el("next-frame").addEventListener("click", () => {pause(); setFrame(frame + 1);});
el("timeline").addEventListener("input", () => {setFrame(Number(get("timeline"))); restartClock();});
el("speed").addEventListener("change", restartClock);
el("secondary").addEventListener("input", () => {
  parameter = Number(get("secondary"));
  paint();
});
el("capture").addEventListener("click", () => {reference = {frame, q: parameter, phase: exactPhase}; paint();});
el("clear-reference").addEventListener("click", () => {reference = null; paint();});
el("pin-select").addEventListener("click", () => pin(get("sample-select")));
el("sample-select").addEventListener("change", paint);
el("clear-pins").addEventListener("click", () => {pins = []; focusPins = false; paint();});
el("focus-pins").addEventListener("click", () => {focusPins = !focusPins; paint();});
el("witness-select").addEventListener("click", () => {
  if (witness?.pair) {pins = witness.pair.ids.slice(); paint();}
});
el("copy-state").addEventListener("click", copyState);
el("image-download").addEventListener("click", () => {
  const filename = study.id + "-full-coordinates.png";
  canvas.toBlob(blob => saveBlob(blob, filename), "image/png");
});
el("film-download").addEventListener("click", makeFilm);
el("film-player").addEventListener("toggle", () => {
  if (el("film-player").open) updateFilm();
  else el("packaged-film").pause();
});
el("exact-phase").addEventListener("change", () => {
  if (get("exact-phase") === "") setFrame(frame);
  else setExact(Number(get("exact-phase")));
});
for (const button of document.querySelectorAll("[data-phase]"))
  button.addEventListener("click", () => setExact(Number(button.dataset.phase)));
for (const id of ["reference-toggle", "trail-toggle", "label-toggle", "scale", "emphasis"])
  el(id).addEventListener("input", paint);
for (const id of ["search", "dimensions", "families"])
  el(id).addEventListener("input", renderLibrary);
el("comparison-select").addEventListener("change", renderComparison);
for (const button of document.querySelectorAll("[data-mode]"))
  button.addEventListener("click", () => showModes(button.dataset.mode));
function hit(event) {
  const box = canvas.getBoundingClientRect();
  return sampleAt(hits, event.clientX - box.left, event.clientY - box.top);
}
canvas.addEventListener("pointermove", event => {
  const next = hit(event);
  if (hovered !== next) {hovered = next; paint();}
});
canvas.addEventListener("pointerleave", () => {hovered = undefined; paint();});
canvas.addEventListener("click", event => pin(hit(event)));
window.addEventListener("hashchange", loadHash);
window.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.("button,input,select,summary,a")) return;
  if (event.code === "Space") {event.preventDefault(); play();}
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    pause();
    setFrame(frame + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
new ResizeObserver(paint).observe(canvas);
el("film-player").hidden = !hasFilms;
el("archive-download").hidden = !hasFilms;
appendOptions(el("families"), [["", "All families"], ...familyNames.map(name => [name, name])]);
appendOptions(el("comparison-select"), comparisons.map((route,i) => [i,route.title]));
set("catalog-link", "Explore " + studies.length + " studies ↓");
set("library-title", studies.length + " transformations");
loadHash();
