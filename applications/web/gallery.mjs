import { catalog, defaultSlice } from './rebuild/catalog.mjs';
import { createGrid } from './grid.mjs';
import { createRenderer } from './rebuild/renderer.mjs';
import { getModel, measure } from './rebuild/scene.mjs';

const elements = Object.fromEntries([
  'gallery', 'universe', 'object-title', 'object-family', 'object-index', 'previous', 'next',
  'pause', 'phase', 'speed', 'deform', 'slice', 'slice-width', 'mode', 'atlas', 'phase-value',
  'depth-value', 'population-value', 'source-symmetry', 'spatial-symmetry', 'diagram',
  'object-formula', 'plate', 'reset-slice', 'grid-toggle', 'grid-view', 'projection-status',
  'atlas-dimension', 'deform-label', 'geometry-count-label',
].map(id => [id, document.getElementById(id)]));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, lower, upper) => Math.max(lower, Math.min(upper, value));
const wrap = (value, period) => ((value % period) + period) % period;
const indexAt = position => wrap(Math.round(position), catalog.length);
const phaseOf = (item, time) => wrap(time / item.duration, 1);
const defaultWidth = Number(elements['slice-width'].value);
const keyTransitions = new Map([['ArrowLeft', -1], ['ArrowRight', 1]]);

let renderer;
const featured = catalog.findIndex(item => item.id === '404');
let position = Math.max(0, featured);
let target = position;
let selectedIndex = -1;
let clock = 0;
let paused = reducedMotion.matches;
let scrubbing = false;
let sliceOverride = null;
let modeOverride = null;
let gesture = null;
let wheelOrigin = null;
let wheelTimer;
let previousFrame = null;
let lastReportTime = -Infinity;
let gridOpen = false;
let viewportWidth = 1;
let viewportHeight = 1;

const grid = createGrid({
  host: elements['grid-view'],
  catalog,
  rendererModels: getModel,
  getClock: () => clock,
  onChoose(index) {
    modeOverride = null;
    sliceOverride = null;
    setViewSelect(catalog[index]);
    jumpTo(index);
    setGridOpen(false, elements.universe);
  },
});

function modeFor(item) {
  return modeOverride ?? item.mode;
}

function setViewSelect(item) {
  const section = modeFor(item) === 'section';
  elements.mode.value = section ? 'slice' : 'shadow';
  elements.slice.disabled = !section;
  elements['slice-width'].disabled = !section;
}

function select(index) {
  if (index === selectedIndex) return;
  selectedIndex = index;
  lastReportTime = -Infinity;
  const item = catalog[index];
  elements['object-title'].textContent = item.title;
  elements['object-family'].textContent = item.family;
  elements['object-index'].textContent = `${item.id} / ${catalog.length}`;
  elements['object-formula'].textContent = item.definition;
  elements['source-symmetry'].textContent = item.sourceSymmetry;
  elements['spatial-symmetry'].textContent = item.spatialSymmetry;
  elements.atlas.value = String(index);
  elements['atlas-dimension'].textContent = item.dimension === 5 ? '5D → 4D → 3D' : '4D → 3D';
  elements['deform-label'].textContent = item.field ? 'Section tilt' : '4D rotation';
  elements['geometry-count-label'].textContent = item.lineOnly ? 'Segments' : 'Faces';
  setViewSelect(item);
}

function makeAtlasOptions() {
  const fragment = document.createDocumentFragment();
  let group;
  for (const [index, item] of catalog.entries()) {
    if (!group || group.label !== item.family) {
      group = document.createElement('optgroup');
      group.label = item.family;
      fragment.append(group);
    }
    group.append(new Option(`${item.id} · ${item.title}`, String(index)));
  }
  elements.atlas.replaceChildren(fragment);
}

function setPaused(next) {
  paused = next;
  elements.pause.textContent = paused ? 'Play' : 'Pause';
  elements.pause.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  elements.pause.setAttribute('aria-pressed', String(paused));
}

function cancelWheel() {
  clearTimeout(wheelTimer);
  wheelOrigin = null;
}

function setGridOpen(open, focusTarget) {
  if (open === gridOpen) return;
  cancelWheel();
  if (gesture && elements.universe.hasPointerCapture(gesture.pointerId)) {
    elements.universe.releasePointerCapture(gesture.pointerId);
  }
  gesture = null;
  target = Math.round(target);
  gridOpen = open;
  elements.gallery.classList.toggle('is-grid', open);
  elements['grid-view'].hidden = !open;
  elements['grid-toggle'].setAttribute('aria-pressed', String(open));
  elements['grid-toggle'].textContent = open ? 'Carousel' : 'Browse grid';
  grid.setOpen(open, indexAt(target));
  if (!open) {
    resize();
    lastReportTime = -Infinity;
    focusTarget?.focus({ preventScroll: true });
  }
}

function jumpTo(index) {
  cancelWheel();
  const closest = index + Math.round((position - index) / catalog.length) * catalog.length;
  const shift = closest - position;
  if (Math.abs(shift) > 1.25) position = closest - Math.sign(shift) * 0.44;
  target = closest;
}

function step(change) {
  cancelWheel();
  if (!gesture) target = Math.round(target) + change;
}

function cardSpacing() {
  return clamp(viewportWidth * 0.27, 120, 368);
}

function snapTarget(origin) {
  const nearest = Math.round(target);
  const offset = target - origin;
  target = nearest === origin && Math.abs(offset) > 0.19 ? origin + Math.sign(offset) : nearest;
}

function resize() {
  viewportWidth = elements.universe.clientWidth || 1;
  viewportHeight = elements.universe.clientHeight || 1;
  renderer?.resize();
}

function renderHistogram(stats, mode) {
  const chart = elements.diagram;
  const context = chart.getContext('2d');
  if (!context) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = Math.round(chart.clientWidth * ratio);
  const height = Math.round(chart.clientHeight * ratio);
  if (!width || !height) return;
  if (chart.width !== width || chart.height !== height) {
    chart.width = width;
    chart.height = height;
  }
  context.clearRect(0, 0, width, height);
  const bins = stats.histogram;
  if (!bins?.length) return;
  const maximumBin = Math.max(1, ...bins);
  const stepWidth = width / bins.length;
  const gradient = context.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, '#708cf0');
  gradient.addColorStop(0.5, '#c9d8fc');
  gradient.addColorStop(1, '#e7a37d');
  context.fillStyle = gradient;
  context.globalAlpha = 0.75;
  for (let i = 0; i < bins.length; i++) {
    const barHeight = (height - 2) * Math.sqrt(bins[i] / maximumBin);
    context.fillRect(i * stepWidth, height - barHeight, Math.max(1, stepWidth - ratio), barHeight);
  }
  context.globalAlpha = 1;
  context.strokeStyle = '#9aabd977';
  context.beginPath();
  context.moveTo(0, height - 0.5);
  context.lineTo(width, height - 0.5);
  context.stroke();
  const span = stats.maximum - stats.minimum;
  if (mode === 'section' && span > 0) {
    const marker = clamp((stats.center - stats.minimum) / span, 0, 1) * width;
    const band = (stats.width / span) * width;
    context.fillStyle = '#e9eef526';
    context.fillRect(marker - band / 2, 0, band, height);
    context.fillStyle = '#eef4ff';
    context.fillRect(clamp(marker, 0, width - ratio), 0, ratio, height);
  }
}

function report(timestamp, entry) {
  const { phase, level, mode, stats } = entry;
  if (!scrubbing) elements.phase.value = String(phase);
  if (sliceOverride === null) elements.slice.value = String(level);
  if (timestamp - lastReportTime < 100) return;
  lastReportTime = timestamp;
  elements['phase-value'].textContent = phase.toFixed(3);
  elements['depth-value'].textContent = mode === 'section'
    ? stats.center.toFixed(2)
    : `${stats.minimum.toFixed(2)} / ${stats.maximum.toFixed(2)}`;
  const total = stats.count;
  elements['population-value'].textContent = total.toLocaleString();
  renderHistogram(stats, mode);
}

function drawGallery(timestamp) {
  const centerIndex = Math.round(position);
  const spacing = cardSpacing();
  const size = Math.min(viewportWidth * 0.28, viewportHeight * 0.30, 330);
  const nearby = Math.ceil(viewportWidth / (2 * spacing)) + 1;
  const strength = Number(elements.deform.value);
  const width = Number(elements['slice-width'].value);
  const renderables = [];
  let focused;
  for (let index = centerIndex - nearby; index <= centerIndex + nearby; index++) {
    const displacement = index - position;
    const proximity = Math.exp(-3.2 * displacement * displacement);
    const x = viewportWidth / 2 + displacement * spacing;
    const y = viewportHeight * (viewportWidth < 680 ? 0.41 : 0.46) + 12 * (1 - proximity);
    const scale = size * (0.36 + 0.64 * proximity);
    if (x + scale < 0 || x - scale > viewportWidth) continue;
    const item = catalog[indexAt(index)];
    const main = index === centerIndex;
    const phase = phaseOf(item, clock);
    const mode = main ? modeFor(item) : item.mode;
    const level = main && sliceOverride !== null ? sliceOverride : defaultSlice(item, phase);
    const model = getModel(item, main ? 9216 : 1296);
    if (!model) continue;
    const stats = measure(model, item, phase, strength, level, main ? width : defaultWidth);
    const opacity = 0.36 + 0.64 * proximity;
    const entry = { model, item, phase, strength, stats, x, y, scale, opacity, mode, level };
    if (main) focused = entry;
    else renderables.push(entry);
  }
  if (focused) {
    renderables.push(focused);
    report(timestamp, focused);
  }
  renderer.draw(renderables);
}

function frame(timestamp) {
  const elapsed = previousFrame === null ? 0 : Math.min(0.25, (timestamp - previousFrame) / 1000);
  previousFrame = timestamp;
  if (!paused && !scrubbing) clock += elapsed * Number(elements.speed.value);
  if (!gridOpen) {
    if (!gesture) {
      position += (target - position) * (1 - Math.exp(-elapsed * 15));
      if (Math.abs(target - position) < 0.001) position = target;
    }
    select(indexAt(position));
    drawGallery(timestamp);
  }
  requestAnimationFrame(frame);
}

async function savePlate() {
  const item = catalog[indexAt(position)];
  const button = elements.plate;
  const mode = modeFor(item);
  const strength = Number(elements.deform.value);
  const band = Number(elements['slice-width'].value);
  const model = getModel(item, 18432);
  if (!model) return;
  const canvas = document.createElement('canvas');
  const panelWidth = 560;
  const panelHeight = 470;
  canvas.style.cssText = `position:fixed;left:-10000px;top:0;width:${panelWidth}px;height:${panelHeight}px;pointer-events:none`;
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  let capture;
  button.disabled = true;
  button.textContent = 'Saving…';
  try {
    capture = createRenderer(canvas, { preserveDrawingBuffer: true });
    capture.resize();
    const output = document.createElement('canvas');
    output.width = panelWidth * 3;
    output.height = panelHeight + 104;
    const context = output.getContext('2d');
    context.fillStyle = '#090e1f';
    context.fillRect(0, 0, output.width, output.height);
    context.fillStyle = '#edf3ff';
    context.font = '600 28px system-ui';
    context.fillText(`${item.id} · ${item.family} · ${item.title}`, 28, 47);
    const times = item.keyframes?.length === 3 ? item.keyframes : [0, 0.33, 0.67];
    for (const [index, phase] of times.entries()) {
      const level = sliceOverride ?? defaultSlice(item, phase);
      const state = measure(model, item, phase, strength, level, band);
      capture.draw([{ model, item, phase, strength, stats:state, x:panelWidth/2, y:panelHeight/2, scale:168, opacity:1, mode }]);
      const stats = measure(model, item, phase, strength, level, band);
      const x = panelWidth * index;
      context.drawImage(canvas, x, 62, panelWidth, panelHeight);
      context.fillStyle = '#bdcbea';
      context.font = '400 18px system-ui';
      const label = mode === 'section' ? `Phase ${phase.toFixed(2)} · w ${stats.center.toFixed(2)}` : `Phase ${phase.toFixed(2)} · w ${stats.minimum.toFixed(2)} / ${stats.maximum.toFixed(2)}`;
      context.fillText(label, x + 25, panelHeight + 79);
    }
    const png = await new Promise(resolve => output.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('The browser could not encode the still.');
    const url = URL.createObjectURL(png);
    const link = document.createElement('a');
    link.href = url;
    link.download = `projection-${item.id}-three-frames.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1_000);
  } catch (error) {
    elements['projection-status'].textContent = `Download failed. ${error.message}`;
  } finally {
    capture?.dispose();
    canvas.remove();
    button.disabled = false;
    button.textContent = 'Save 3 frames';
  }
}

elements.previous.addEventListener('click', () => step(-1));
elements.next.addEventListener('click', () => step(1));
elements.pause.addEventListener('click', () => setPaused(!paused));
elements.plate.addEventListener('click', savePlate);
elements['grid-toggle'].addEventListener('click', () => setGridOpen(!gridOpen, elements['grid-toggle']));
elements.atlas.addEventListener('change', () => {
  jumpTo(Number(elements.atlas.value));
  if (gridOpen) setGridOpen(false, elements.universe);
});
elements.mode.addEventListener('change', () => {
  modeOverride = elements.mode.value === 'slice' ? 'section' : 'projection';
  setViewSelect(catalog[indexAt(position)]);
  lastReportTime = -Infinity;
});
elements['reset-slice'].addEventListener('click', () => {
  sliceOverride = null;
  elements['slice-width'].value = String(defaultWidth);
  lastReportTime = -Infinity;
});
elements.slice.addEventListener('input', () => {
  sliceOverride = Number(elements.slice.value);
  lastReportTime = -Infinity;
});
elements['slice-width'].addEventListener('input', () => { lastReportTime = -Infinity; });
elements.deform.addEventListener('input', () => { lastReportTime = -Infinity; });
elements.phase.addEventListener('pointerdown', () => { scrubbing = true; });
window.addEventListener('pointerup', () => { scrubbing = false; });
window.addEventListener('pointercancel', () => { scrubbing = false; });
elements.phase.addEventListener('input', () => {
  const { duration } = catalog[indexAt(position)];
  clock = (Math.floor(clock / duration) + Number(elements.phase.value)) * duration;
  lastReportTime = -Infinity;
});

elements.universe.addEventListener('wheel', event => {
  if (event.ctrlKey || gridOpen) return;
  event.preventDefault();
  if (gesture) return;
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  const multiplier = event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? viewportWidth : 1;
  if (wheelOrigin === null) wheelOrigin = Math.round(target);
  target += clamp(delta * multiplier / (cardSpacing() * 0.8), -2.7, 2.7);
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => {
    snapTarget(wheelOrigin);
    wheelOrigin = null;
  }, 125);
}, { passive: false });

elements.universe.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || gridOpen) return;
  cancelWheel();
  gesture = { pointerId: event.pointerId, x: event.clientX, position };
  target = position;
  elements.universe.setPointerCapture(event.pointerId);
});
elements.universe.addEventListener('pointermove', event => {
  if (gesture?.pointerId !== event.pointerId) return;
  position = gesture.position + (gesture.x - event.clientX) / cardSpacing();
  target = position;
});
function endDrag(event) {
  if (gesture?.pointerId !== event.pointerId) return;
  const { x, position: start } = gesture;
  gesture = null;
  if (event.type === 'pointerup' && Math.abs(x - event.clientX) < 6) {
    const offset = (event.clientX - viewportWidth / 2) / cardSpacing();
    target = Math.round(position) + Math.round(offset);
  } else {
    snapTarget(Math.round(start));
  }
}
elements.universe.addEventListener('pointerup', endDrag);
elements.universe.addEventListener('pointercancel', endDrag);
elements.universe.addEventListener('lostpointercapture', endDrag);

window.addEventListener('keydown', event => {
  if (gridOpen && event.key === 'Escape') {
    event.preventDefault();
    setGridOpen(false, elements['grid-toggle']);
    return;
  }
  if (gridOpen || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.target instanceof Element && event.target.closest('input, textarea, select, button, summary, [contenteditable]')) return;
  if (keyTransitions.has(event.key)) {
    event.preventDefault();
    step(keyTransitions.get(event.key));
  }
});

makeAtlasOptions();
setPaused(paused);
select(indexAt(position));
try {
  renderer = createRenderer(elements.universe, { opaqueBackground:true });
  if (renderer.software) elements.gallery.dataset.softwareRenderer = "";
  elements.gallery.dataset.renderBackend = renderer.backend;
  resize();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(elements.universe);
  else window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
} catch (error) {
  const status = elements['projection-status'];
  status.className = 'projection-error glass';
  status.textContent = `Projection renderer could not start. ${error.message}`;
}
