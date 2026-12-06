import { createRenderer } from './renderer.mjs';

const THUMBNAIL_SAMPLES = 2304;
const THUMBNAIL_FRAME_MS = 90;

function element(tag, className, content) {
  const node = document.createElement(tag);
  node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function addField(parent, label, control) {
  const field = element('label', 'projection-grid-field');
  field.append(element('span', '', label), control);
  parent.append(field);
}

function makeTile(item, index, onChoose) {
  const button = element('button', 'projection-grid-tile');
  button.type = 'button';
  button.dataset.index = index;
  const preview = element('span', 'projection-grid-thumbnail');
  preview.setAttribute('aria-hidden', 'true');
  const label = element('span', 'projection-grid-label');
  const family = element('span', 'projection-grid-family', item.family);
  const title = element('span', 'projection-grid-title', item.title);
  const id = element('span', 'projection-grid-id', item.id);
  label.append(family, title, id);
  button.append(preview, label);
  button.addEventListener('click', () => onChoose(index));
  return { button, preview };
}

export function createGrid({ host, catalog, rendererModels, getClock, onChoose }) {
  host.classList.add('projection-grid');
  const filters = element('div', 'projection-grid-filters');
  const search = element('input', 'projection-grid-search');
  search.type = 'search';
  search.placeholder = 'Title, object ID, or formula';
  search.autocomplete = 'off';
  addField(filters, 'Search objects', search);

  const familyPicker = element('select', 'projection-grid-family-picker');
  familyPicker.add(new Option('All families', ''));
  const families = new Set(catalog.map(item => item.family));
  for (const family of families) familyPicker.add(new Option(family, family));
  addField(filters, 'Family', familyPicker);

  const status = element('p', 'projection-grid-status');
  status.setAttribute('role', 'status');
  filters.append(status);

  const viewport = element('div', 'projection-grid-viewport');
  const scroller = element('div', 'projection-grid-scroll');
  const list = element('div', 'projection-grid-list');
  const canvas = element('canvas', 'projection-grid-canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const empty = element('p', 'projection-grid-empty', 'No objects match your search.');
  empty.hidden = true;
  scroller.append(list, empty);
  viewport.append(scroller, canvas);
  host.append(filters, viewport);

  const tiles = catalog.map((item, index) => makeTile(item, index, onChoose));
  const searchText = catalog.map(item => [
    item.id, Number(item.id), item.family, item.title, item.definition, item.sourceSymmetry,
  ].join(' ').toLowerCase());
  const visible = new Set();
  let matches = [];
  let renderer;
  let frame = 0;
  let lastFrame = -Infinity;
  let lastClock;
  let selected = -1;
  let open = false;
  let hasOpened = false;
  let dirty = true;

  const intersections = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const index = Number(entry.target.dataset.index);
      if (entry.isIntersecting) visible.add(index);
      else visible.delete(index);
    }
    dirty = true;
  }, { root: scroller });

  const viewportSize = new ResizeObserver(() => {
    if (open && renderer) renderer.resize();
    dirty = true;
  });
  viewportSize.observe(viewport);

  function refreshTiles() {
    const query = search.value.toLowerCase().trim().replace(/^#/, '').split(/\s+/).filter(Boolean);
    const exactId = query.length === 1 && /^\d{1,3}$/.test(query[0]) ? Number(query[0]) : 0;
    const family = familyPicker.value;
    matches = catalog.flatMap((item, index) => {
      const matchingFamily = !family || family === item.family;
      const matchingText = exactId ? Number(item.id) === exactId : query.every(word => searchText[index].includes(word));
      return matchingFamily && matchingText ? [index] : [];
    });

    intersections.disconnect();
    visible.clear();
    list.replaceChildren(...matches.map(index => tiles[index].button));
    for (const index of matches) intersections.observe(tiles[index].button);
    status.textContent = `${matches.length} of ${catalog.length} objects`;
    empty.hidden = matches.length > 0;
    scroller.scrollTop = 0;
    dirty = true;
  }

  function drawVisible(clock) {
    const area = canvas.getBoundingClientRect();
    const entries = [];
    for (const index of visible) {
      const bounds = tiles[index].preview.getBoundingClientRect();
      if (bounds.bottom <= area.top || bounds.top >= area.bottom) continue;
      const item = catalog[index];
      const phase = (clock / item.duration) % 1;
      const model = rendererModels(item, THUMBNAIL_SAMPLES);
      entries.push({
        model, item, phase, strength: 1,
        x: bounds.left - area.left + bounds.width / 2,
        y: bounds.top - area.top + bounds.height / 2,
        scale: Math.min(bounds.width, bounds.height) * .32,
        opacity: 1,
        mode: 'projection',
      });
    }
    renderer.draw(entries);
  }

  function animate(now) {
    if (!open) return;
    const clock = getClock();
    if (dirty || (clock !== lastClock && now - lastFrame >= THUMBNAIL_FRAME_MS)) {
      drawVisible(clock);
      lastFrame = now;
      lastClock = clock;
      dirty = false;
    }
    frame = requestAnimationFrame(animate);
  }

  function centerSelectedTile() {
    if (!matches.includes(selected)) return;
    const tile = tiles[selected].button;
    const scrollBounds = scroller.getBoundingClientRect();
    const tileBounds = tile.getBoundingClientRect();
    if (tileBounds.top >= scrollBounds.top && tileBounds.bottom <= scrollBounds.bottom) return;
    const offset = tileBounds.top - scrollBounds.top - (scrollBounds.height - tileBounds.height) / 2;
    scroller.scrollTop += offset;
  }

  search.addEventListener('input', refreshTiles);
  familyPicker.addEventListener('change', refreshTiles);
  scroller.addEventListener('scroll', () => { dirty = true; }, { passive: true });
  refreshTiles();

  return {
    setOpen(nextOpen, selectedIndex) {
      if (tiles[selected]) tiles[selected].button.removeAttribute('aria-current');
      selected = selectedIndex;
      if (tiles[selected]) tiles[selected].button.setAttribute('aria-current', 'true');
      open = nextOpen;
      cancelAnimationFrame(frame);
      if (!open) return;
      renderer ??= createRenderer(canvas);
      frame = requestAnimationFrame(now => {
        if (!open) return;
        renderer.resize();
        if (!hasOpened) centerSelectedTile();
        hasOpened = true;
        search.focus({ preventScroll: true });
        dirty = true;
        animate(now);
      });
    },
  };
}
