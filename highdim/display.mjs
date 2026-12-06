export const GROUP_COLORS = ["#66f8de", "#b3a1ff", "#ff9ad5", "#ffd784", "#8bbaff", "#ff9d89"];
export const AXIS_COLORS = ["#80faea", "#9fbbff", "#cb9aff", "#ffd785", "#7ee7fd"];
const BY_DIMENSION = {4: 9, 5: 8};

export function coordinateNames(study) {
  return study.axes ?? ["x₁", "x₂", "x₃", "x₄", "x₅"].slice(0, study.dimension);
}

export function coordinateScale(study) {
  const values = [0,.5,1].flatMap(phase=>study.sample(phase,.5)
    .flatMap(item=>item.coords.map(Math.abs))).sort((a,b)=>a-b);
  return Math.max(.12,values[Math.floor(values.length*.78)]||1);
}

export function metricWitness(before, after) {
  const old = new Map(before.map(item => [item.id, item.coords]));
  const paired = after.filter(item => old.has(item.id));
  let best = null;
  let displacement = 0;
  for (let i = 0; i < paired.length; i++) {
    const a = paired[i];
    const at = old.get(a.id);
    displacement += squaredDistance(a.coords, at);
    for (let j = 0; j < i; j++) {
      const b = paired[j];
      const was = Math.sqrt(squaredDistance(at, old.get(b.id)));
      const now = Math.sqrt(squaredDistance(a.coords, b.coords));
      const delta = now - was;
      if (!best || Math.abs(delta) > Math.abs(best.delta)) {
        best = { ids: [b.id, a.id], before: was, after: now, delta };
      }
    }
  }
  return { pair: best, rms: Math.sqrt(displacement / Math.max(paired.length, 1)), matched: paired.length };
}

function squaredDistance(a, b) {
  let value = 0;
  for (let i = 0; i < a.length; i++) value += (a[i] - b[i]) ** 2;
  return value;
}

export function compactNumber(value, digits = 4) {
  if (Math.abs(value) < 1e-10) return "0";
  return Number(value.toPrecision(digits)).toString();
}

function normalizedMagnitude(number, scale) {
  return 2 / Math.PI * Math.atan(number / scale);
}

function polyline(ctx, data, close = false) {
  if (!data.length) return;
  ctx.beginPath();
  ctx.moveTo(data[0][0], data[0][1]);
  for (let i = 1; i < data.length; i++) ctx.lineTo(data[i][0], data[i][1]);
  if (close) ctx.closePath();
}

function fillCircle(ctx, x, y, size) {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
}

function setBackground(ctx, w, h, dimension) {
  ctx.fillStyle = "#0b0e18";
  ctx.fillRect(0, 0, w, h);
  const hue = ctx.createRadialGradient(w * .24, h * .31, 10, w * .38, h * .46, Math.max(w, h) * .79);
  hue.addColorStop(0, dimension === 5 ? "#1e1d39" : "#122b32");
  hue.addColorStop(.56, "#101525");
  hue.addColorStop(1, "#0a0c15");
  ctx.fillStyle = hue;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#abb4d3";
  ctx.globalAlpha = .13;
  for (let i = 0; i < 119; i++) {
    const x = (i * 359.338 + 77.3) % w;
    const y = (i * 137.231 + 9.4) % h;
    fillCircle(ctx, x, y, i % 11 === 0 ? .85 : .48);
  }
  ctx.globalAlpha = 1;
}

function weaveSlots(context, scene, current, selection, hits) {
  const { ctx, w, h } = context;
  const { order, scale, ghost, trails, reference, axes, emphasized, showLabels } = scene;
  const unit = Math.max(.77, Math.min(1.2, w / 745));
  const edge = Math.max(29, w * .09);
  const top = h * .13, bottom = h * .84;
  const center = (top + bottom) / 2;
  const span = (bottom - top) / 2;
  const x = i => edge + i * (w - 2 * edge) / (order.length - 1);
  const y = v => center - normalizedMagnitude(v, scale) * span;
  const outline = item => order.map((axis, rank) => [x(rank), y(item.coords[axis])]);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = (11 * unit) + "px monospace";
  for (const tick of [-4, -2, -1, 0, 1, 2, 4]) {
    const z = y(tick * scale);
    ctx.strokeStyle = "#7684aa";
    ctx.globalAlpha = tick === 0 ? .32 : .13;
    ctx.setLineDash(tick === 0 ? [] : [2, 5]);
    polyline(ctx, [[edge - 8, z], [w - edge + 8, z]]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (showLabels && (w > 500 || Math.abs(tick) <= 2)) {
      ctx.fillStyle = "#b8c4df";
      ctx.globalAlpha = .65;
      ctx.fillText(compactNumber(tick * scale), edge - 18, z);
    }
  }
  order.forEach((axis, i) => {
    ctx.strokeStyle = AXIS_COLORS[axis];
    ctx.lineWidth = axis === emphasized ? 1.8 : 1;
    ctx.globalAlpha = axis === emphasized ? .78 : .37;
    polyline(ctx, [[x(i), top - 4], [x(i), bottom + 4]]);
    ctx.stroke();
    ctx.fillStyle = AXIS_COLORS[axis];
    ctx.globalAlpha = .98;
    ctx.font = "600 " + (14 * unit) + "px system-ui";
    ctx.fillText(axes[axis], x(i), bottom + 27, (w - edge) / order.length);
  });
  function strokeItems(items, alpha, width, onlySelected, dots) {
    for (const item of items) {
      const picked = selection.includes(item.id);
      if (onlySelected !== null && picked !== onlySelected) continue;
      const positions = outline(item);
      ctx.strokeStyle = GROUP_COLORS[item.group];
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width;
      polyline(ctx, positions);
      ctx.stroke();
      if (dots) {
        ctx.fillStyle = GROUP_COLORS[item.group];
        for (const [x, y] of positions) fillCircle(ctx, x, y, width + .6);
      }
    }
  }
  if (ghost) {
    ctx.setLineDash([3, 4]);
    strokeItems(reference, .13, .73, null, false);
    ctx.setLineDash([]);
  }
  trails.forEach((items, index) => strokeItems(items.filter(item => selection.includes(item.id)), .11 + index * .045, 1.15, null, false));
  strokeItems(current, selection.length ? .24 : .58, 1.06, false, false);
  strokeItems(current, .25, 5, true, false);
  strokeItems(current, 1, 2.1, true, true);
  for (const item of current) hits.push({ id: item.id, positions: outline(item) });
}

function glyphSlots(context, scene, current, selection, hits) {
  const { ctx, w, h } = context;
  const { scale, order, slots, ghost, reference, emphasized, trails, showLabels } = scene;
  const referenceById = new Map(reference.map(item => [item.id, item]));
  const trailById = trails.map(frame => new Map(frame.map(item => [item.id, item])));
  const active = new Map(current.map(item => [item.id, item]));
  const count = slots.length;
  const nominal = w < 540 ? 6 : BY_DIMENSION[scene.axes.length];
  const cols = Math.max(1, Math.min(count, nominal + (count > 96 && w >= 540 ? 3 : 0)));
  const rows = Math.ceil(count / cols);
  const pad = w < 540 ? 12 : 32;
  const dx = (w - 2 * pad) / cols;
  const dy = (h - 30) / Math.max(rows, 1);
  const base = Math.max(2, Math.min(dx, dy) * .30);
  const rays = order.map((axis, i) => {
    const angle = -Math.PI / 2 + 2 * Math.PI * i / order.length;
    return [axis, Math.cos(angle), Math.sin(angle)];
  });
  const pointFor = (cx, cy, radius, ux, uy) => [cx + radius * ux, cy + radius * uy];
  function positions(item, cx, cy) {
    return rays.map(([axis, ux, uy]) =>
      pointFor(cx, cy, base * (1 + .69 * normalizedMagnitude(item.coords[axis], scale)), ux, uy));
  }

  slots.forEach((id, n) => {
    const col = n % cols, row = Math.floor(n / cols);
    const last = row === rows - 1 ? Math.min(cols, count - row * cols) : cols;
    const offset = (cols - last) * dx / 2;
    const cx = pad + (col + .5) * dx + offset;
    const cy = 15 + (row + .5) * dy;
    const item = active.get(id);
    const picked = selection.includes(id);
    if (!item) return;
    if (picked) {
      ctx.strokeStyle = "#d5e7ff";
      ctx.lineWidth = .8;
      ctx.globalAlpha = .56;
      ctx.strokeRect(cx - dx * .43, cy - dy * .41, dx * .86, dy * .82);
    }
    const neutral = rays.map(([, ux, uy]) => pointFor(cx, cy, base, ux, uy));
    ctx.strokeStyle = "#91a3c7";
    ctx.lineWidth = .65;
    ctx.globalAlpha = .30;
    polyline(ctx, neutral, true);
    ctx.stroke();
    for (let i = 0; i < rays.length; i++) {
      const [axis, ux, uy] = rays[i];
      ctx.strokeStyle = AXIS_COLORS[axis];
      ctx.globalAlpha = axis === emphasized ? .72 : .30;
      polyline(ctx, [[cx, cy], pointFor(cx, cy, 1.56 * base, ux, uy)]);
      ctx.stroke();
    }
    const shadow = referenceById.get(id);
    if (ghost && shadow) {
      ctx.globalAlpha = .36;
      ctx.strokeStyle = "#bdc7e5";
      ctx.setLineDash([2, 3]);
      polyline(ctx, positions(shadow, cx, cy), true);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (picked) {
      trailById.forEach((trail, index) => {
        const previous = trail.get(id);
        if (!previous) return;
        ctx.globalAlpha = .17 + .11 * index;
        ctx.strokeStyle = GROUP_COLORS[item.group];
        polyline(ctx, positions(previous, cx, cy), true);
        ctx.stroke();
      });
    }
    const state = positions(item, cx, cy);
    ctx.strokeStyle = ctx.fillStyle = GROUP_COLORS[item.group];
    ctx.globalAlpha = picked ? .42 : .19;
    polyline(ctx, state, true);
    ctx.fill();
    ctx.lineWidth = picked ? 2.25 : 1.25;
    ctx.globalAlpha = picked ? 1 : .85;
    ctx.stroke();
    state.forEach(([x, y], i) => {
      ctx.fillStyle = AXIS_COLORS[order[i]];
      fillCircle(ctx, x, y, picked ? 2.15 : 1.13);
    });
    if (showLabels && picked && dy >= 30) {
      ctx.fillStyle = "#e6efff";
      ctx.globalAlpha = 1;
      ctx.font = "9px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(id, cx, cy + dy * .4, dx * .91);
    }
    hits.push({ id, positions: state, center: [cx, cy], hitRadius: Math.min(dx, dy) * .51 });
  });
}

export function drawDisplay(ctx, w, h, scene) {
  setBackground(ctx, w, h, scene.axes.length);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const selection = [...scene.pins, scene.hovered].filter(Boolean);
  const context = { ctx, w, h };
  const hits = [];
  if (scene.mode === "weave") weaveSlots(context, scene, scene.samples, selection, hits);
  else glyphSlots(context, scene, scene.samples, selection, hits);
  ctx.globalAlpha = 1;
  return hits;
}

export function sampleAt(hits, x, y) {
  let match = null;
  let best = hits[0]?.center ? Infinity : 13 ** 2;
  function squaredToSegment(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const s = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / Math.max(dx * dx + dy * dy, 1e-12)));
    return (x - a[0] - s * dx) ** 2 + (y - a[1] - s * dy) ** 2;
  }
  for (const item of hits) {
    if (item.center) {
      const value = (x - item.center[0]) ** 2 + (y - item.center[1]) ** 2;
      if (value < Math.min(best, item.hitRadius ** 2)) {
        match = item.id;
        best = value;
      }
    } else {
      for (let i = 1; i < item.positions.length; i++) {
        const value = squaredToSegment(item.positions[i - 1], item.positions[i]);
        if (value < best) {
          match = item.id;
          best = value;
        }
      }
    }
  }
  return match;
}

export function drawFilmFrame(ctx, w, h, study, scene, frame) {
  const unit = Math.min(w / 1280, h / 720);
  ctx.save();
  ctx.scale(unit, unit);
  ctx.fillStyle = "#0a0d17";
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "#81f6df";
  ctx.font = "600 17px monospace";
  ctx.fillText("IN-PLACE HYPERSPACE / " + study.dimension + "D", 47, 42);
  ctx.fillStyle = "#f4f3ff";
  ctx.font = "48px Georgia";
  ctx.fillText(study.title, 44, 105, 1140);
  ctx.fillStyle = "#a8b7ce";
  ctx.font = "15px sans-serif";
  ctx.fillText(study.family + "  •  " + scene.axes.length + " source coordinates per sample", 47, 133);
  ctx.fillStyle = "#97aaca";
  ctx.font = "16px monospace";
  ctx.textAlign = "right";
  ctx.fillText((frame / 30).toFixed(2) + " s", 1232, 41);
  ctx.textAlign = "left";
  ctx.save();
  ctx.translate(46, 159);
  drawDisplay(ctx, 1188, 482, scene);
  ctx.restore();
  ctx.fillStyle = "#a8b8d1";
  ctx.font = "16px sans-serif";
  ctx.fillText(study.law, 46, 671, 1188);
  ctx.fillStyle = "#222a40";
  ctx.fillRect(46, 691, 1188, 2);
  ctx.fillStyle = "#7df5dc";
  ctx.fillRect(46, 691, ((frame + 1) / 300) * 1188, 2);
  ctx.restore();
}
