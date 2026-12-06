const TAU = 2 * Math.PI;
const wrap = (x, period = 1) => ((x % period) + period) % period;
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
const lerp = (a, b, t) => a + (b - a) * t;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0],
];

function unit(v, fallback = [1, 0, 0]) {
  const norm = Math.hypot(...v);
  return norm > 1e-8 ? v.map(x => x / norm) : fallback;
}

function normalTo(tangent, previous) {
  const seed = previous ?? (Math.abs(tangent[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0]);
  const along = dot(tangent, seed);
  const perpendicular = seed.map((value, i) => value - along * tangent[i]);
  if (Math.hypot(...perpendicular) > 1e-6) return unit(perpendicular);
  return unit(cross(tangent, Math.abs(tangent[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
}

function projection(dimension, phase, slice) {
  const turn = TAU * phase;
  const tilt = 0.61 * Math.sin(turn) + 0.23 + 0.38 * slice;
  const fifth = 0.74 * Math.cos(turn + 0.65) - 0.22 * slice;
  const bend = 0.49 * Math.cos(2 * turn + 0.48) - 0.3 * slice;
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const p = Math.cos(fifth), q = Math.sin(fifth);
  const r = Math.cos(bend), b = Math.sin(bend);
  const flare = 0.16 * Math.sin(turn - 0.23);
  return ([x, y, z, h, v]) => {
    const retained = dimension === 5 ? p * h + q * v : h;
    const rotatedX = c * x + s * retained;
    const rotatedDepth = c * retained - s * x;
    const w = r * rotatedDepth - b * z;
    const rotatedZ = r * z + b * rotatedDepth;
    const scale = 0.97 * Math.exp(flare * w);
    return [rotatedX * scale, y * scale, rotatedZ * scale, w];
  };
}

function target(dimension, phase, slice, quality) {
  return {
    triangles: [], lines: [], project: projection(dimension, phase, slice),
    sides: quality >= 22 ? 7 : 5,
  };
}

function output(mesh, topology) {
  return {
    triangles: Float32Array.from(mesh.triangles),
    lines: Float32Array.from(mesh.lines),
    topology,
  };
}

function drawCurve(mesh, curve, steps, {
  closed = false, ribbon = false, twist = 0, width = 0.035, start = 0, end = 1,
} = {}) {
  const centers = Array.from({ length: steps + 1 }, (_, i) => curve(lerp(start, end, i / steps)));
  const tangents = centers.map((_, i) => {
    const previous = centers[i === 0 ? (closed ? steps - 1 : 0) : i - 1];
    const next = centers[i === steps ? (closed ? 1 : steps) : i + 1];
    return unit([next[0] - previous[0], next[1] - previous[1], next[2] - previous[2]]);
  });
  const normals = [];
  for (const tangent of tangents) normals.push(normalTo(tangent, normals.at(-1)));
  const first = normals[0];
  const firstBinormal = cross(tangents[0], first);
  const holonomy = closed ? Math.atan2(dot(normals.at(-1), firstBinormal), dot(normals.at(-1), first)) : 0;
  const across = ribbon ? 3 : mesh.sides;
  let previousRow;
  for (let i = 0; i <= steps; i++) {
    const row = [];
    const tangent = tangents[i];
    const n = normals[i];
    const binormal = cross(tangent, n);
    const center = centers[i];
    const parameter = lerp(start, end, i / steps);
    const angle = twist * Math.PI * parameter - holonomy * i / steps;
    const radius = typeof width === 'function' ? width(parameter) : width;
    for (let j = 0; j < across; j++) {
      const phi = ribbon ? angle : TAU * j / across + angle;
      const distance = ribbon ? radius * (j - 1) : radius;
      const nx = Math.cos(phi), ny = Math.sin(phi);
      row.push(mesh.project([
        center[0] + distance * (nx * n[0] + ny * binormal[0]),
        center[1] + distance * (nx * n[1] + ny * binormal[1]),
        center[2] + distance * (nx * n[2] + ny * binormal[2]),
        center[3], center[4],
      ]));
    }
    if (previousRow) {
      const faces = ribbon ? across - 1 : across;
      for (let j = 0; j < faces; j++) {
        const k = (j + 1) % across;
        const a = previousRow[j], b = row[j], c = row[k], d = previousRow[k];
        mesh.triangles.push(...a, ...b, ...c, ...a, ...c, ...d);
        if (ribbon || j % 2 === 0) mesh.lines.push(...a, ...b);
      }
    }
    if (i % Math.max(2, Math.floor(steps / 9)) === 0 || i === steps) {
      for (let j = 0; j < across - (ribbon ? 1 : 0); j++) mesh.lines.push(...row[j], ...row[(j + 1) % across]);
    }
    if (!ribbon && !closed && (i === 0 || i === steps)) {
      const cap = mesh.project(center);
      for (let j = 0; j < across; j++) {
        const a = row[j], b = row[(j + 1) % across];
        if (i === 0) mesh.triangles.push(...cap, ...b, ...a);
        else mesh.triangles.push(...cap, ...a, ...b);
      }
    }
    previousRow = row;
  }
}

function seam(phase, slice, offset = 0) {
  const amount = Math.max(0, 0.69 * Math.sin(TAU * (phase + offset)) + 0.74 * slice - 0.08);
  return Math.min(0.38, 0.48 * amount ** 2);
}

function band(mesh, curve, steps, gap, options = {}, cuts = 1) {
  if (gap <= 0) {
    drawCurve(mesh, curve, steps, { ...options, closed: true });
    return 1;
  }
  const subdivisions = Math.max(5, Math.round(steps / cuts));
  for (let i = 0; i < cuts; i++) {
    drawCurve(mesh, curve, subdivisions, {
      ...options, start: (i + gap / 2) / cuts, end: (i + 1 - gap / 2) / cuts,
    });
  }
  return cuts;
}

function entry(id, title, family, dimension, representation, construction, setup, builder, symmetry) {
  return {
    id: String(id), title, family, dimension, representation, construction, symmetry,
    build(t, slice, quality) {
      const phase = wrap(t);
      const depth = clamp(slice, -0.55, 0.55);
      const resolution = clamp(Math.round(quality), 8, 40);
      const mesh = target(dimension, phase, depth, resolution);
      const topology = builder(mesh, setup, phase, depth, resolution);
      return output(mesh, topology);
    },
  };
}

const cables = [
  ['Trefoil with one seam', 2, 3, 1, 1], ['Two linked windings', 1, 2, 2, 2],
  ['Three interlocked torus fibers', 1, 1, 3, 3], ['Double cinquefoil cables', 2, 5, 2, 1],
  ['Four positive-slope cables', 1, 3, 4, 2], ['Opposite-slope trefoil fibers', 2, -3, 3, 2],
  ['Split crossed-slope quintet', 1, -1, 5, 3], ['Twin septafoil ribbons', 2, 7, 2, 2],
  ['Triple high-winding cables', 3, 4, 3, 3], ['Alternating seven-strand torus link', 1, -2, 7, 2],
];

function torusCable(mesh, [, p, q, components, cuts], phase, slice, quality) {
  let pieces = 0;
  const radius = 0.77;
  const a = radius * Math.cos(0.82 + 0.13 * Math.sin(TAU * phase));
  const b = Math.sqrt(radius ** 2 - a ** 2);
  for (let lane = 0; lane < components; lane++) {
    const offset = TAU * lane / (components * p);
    function curve(u) {
      const theta = TAU * u;
      const beta = q * theta + offset;
      return [a * Math.cos(p * theta), a * Math.sin(p * theta), b * Math.cos(beta), b * Math.sin(beta), 0.15 * Math.cos(p * theta - beta)];
    }
    pieces += band(mesh, curve, Math.max(quality + 8, 11 * Math.max(p, Math.abs(q))), seam(phase, slice), {
      width: components > 4 ? 0.026 : 0.041,
    }, cuts);
  }
  return { componentCount: pieces, closedComponents: seam(phase, slice) === 0 ? components : 0 };
}

const braids = [
  ['Positive three-crossing closure', 2, [1, 1, 1]], ['Alternating figure-eight closure', 3, [1, -2, 1, -2]],
  ['Five-crossing two-strand closure', 2, [1, 1, 1, 1, 1]], ['Three mixed full twists', 3, [1, 2, 1, 2, 1, -2, 1, -2]],
  ['Four-strand interleaved closure', 4, [1, 3, -2, 1, 3, -2, 1]], ['Six alternating crossings', 3, [1, -2, 1, -2, 1, -2]],
  ['Two commuting crossing pairs', 4, [1, 1, 3, 3, 3]], ['One central inverse commutator', 4, [1, 2, -1, -2, 3, 3, -2]],
  ['Five-strand staggered closure', 5, [1, 3, 2, 4, -2, 3, -4, 1]], ['Five-strand reflected block', 5, [4, -3, 2, -1, 4, 3, -2, 1, 2, 3]],
];

function prepareBraid([title, count, word]) {
  const laneByStrand = Array.from({ length: count }, (_, index) => index);
  const before = [laneByStrand.slice()];
  for (const token of word) {
    const lane = Math.abs(token) - 1;
    const a = laneByStrand.indexOf(lane), b = laneByStrand.indexOf(lane + 1);
    [laneByStrand[a], laneByStrand[b]] = [laneByStrand[b], laneByStrand[a]];
    before.push(laneByStrand.slice());
  }
  const seen = new Set();
  const cycles = [];
  for (let strand = 0; strand < count; strand++) {
    if (seen.has(strand)) continue;
    const cycle = [];
    let index = strand;
    do {
      cycle.push(index);
      seen.add(index);
      index = laneByStrand[index];
    } while (index !== strand);
    cycles.push(cycle);
  }
  return { title, count, word, before, cycles };
}

function braidClosure(mesh, { count, word, before, cycles }, phase, slice, quality) {
  let pieces = 0, closedComponents = 0;
  for (const [component, cycle] of cycles.entries()) {
    function curve(u) {
      const travel = u * cycle.length;
      const revolution = Math.min(cycle.length - 1, Math.floor(travel));
      const unitPhase = travel - revolution;
      const local = unitPhase * word.length;
      const step = Math.min(word.length - 1, Math.floor(local));
      const f = local - step;
      const strand = cycle[revolution];
      const initial = before[step][strand];
      const final = before[step + 1][strand];
      const smooth = 0.5 - 0.5 * Math.cos(Math.PI * f);
      const exchange = initial === final ? 0 : Math.sign((final - initial) * word[step]) * Math.sin(Math.PI * f);
      const lane = lerp(initial, final, smooth) - (count - 1) / 2;
      const radius = 0.62 + 0.128 * lane;
      const theta = TAU * unitPhase;
      return [
        radius * Math.cos(theta), radius * Math.sin(theta), 0.075 * exchange + 0.14 * Math.sin(2 * theta),
        0.15 * exchange + 0.20 * Math.cos(theta + 0.33 * lane),
        0.14 * Math.sin(theta + 0.62 * lane + TAU * phase),
      ];
    }
    const gap = seam(phase, slice, component / 6);
    pieces += band(mesh, curve, Math.max(quality, 7 * word.length * cycle.length), gap, { width: 0.033 }, cycle.length);
    if (gap === 0) closedComponents++;
  }
  return { componentCount: pieces, closedComponents, permutationCycles: cycles.map(cycle => cycle.length) };
}

function ring(count, height = 0, shift = 0) {
  const radius = Math.sqrt(1 - height ** 2);
  return Array.from({ length: count }, (_, i) => {
    const angle = TAU * (i / count + shift);
    return [radius * Math.cos(angle), radius * Math.sin(angle), height];
  });
}

const poles = [[0, 0, -1], [0, 0, 1]];
const cube = Array.from({ length: 8 }, (_, k) => unit([k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1]));
const octa = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], ...poles];
const golden = (1 + Math.sqrt(5)) / 2;
const icosa = [];
for (const a of [-1, 1]) for (const b of [-golden, golden]) {
  icosa.push(unit([0, a, b]), unit([a, b, 0]), unit([b, 0, a]));
}
const hopfBases = [
  ['Tetrahedral Hopf bundle', cube.filter(v => v[0] * v[1] * v[2] > 0), 'regular tetrahedron'],
  ['Octahedral Hopf bundle', octa, 'coordinate octahedron'],
  ['Cubical Hopf bundle', cube, 'cube'],
  ['Icosahedral Hopf bundle', icosa, 'regular icosahedron'],
  ['Triangular bipyramid bundle', [...ring(3), ...poles], 'triangular bipyramid'],
  ['Square antiprism bundle', [...ring(4, 0.45), ...ring(4, -0.45, 1 / 8)], 'square antiprism'],
  ['Pentagonal prism bundle', [...ring(5, 0.5), ...ring(5, -0.5)], 'pentagonal prism'],
  ['Hexagonal dipyramid bundle', [...ring(6), ...poles], 'hexagonal dipyramid'],
  ['Dual triangle bundles with polar fibers', [...ring(3, 0.46), ...ring(3, -0.46, 1 / 6), ...poles], 'two staggered triangles and the poles'],
  ['Triple ring Hopf bundle', [...ring(4, 0.65), ...ring(4, 0, 1 / 8), ...ring(4, -0.65)], 'three staggered square latitudes'],
];

function hopfBundle(mesh, [, points], phase, slice, quality) {
  let pieces = 0;
  for (const [x, y, z] of points) {
    const alpha = Math.atan2(y, x);
    const a = 0.78 * Math.sqrt((1 + z) / 2);
    const b = 0.78 * Math.sqrt((1 - z) / 2);
    function curve(u) {
      const angle = TAU * u;
      return [a * Math.cos(angle), a * Math.sin(angle), b * Math.cos(angle - alpha), b * Math.sin(angle - alpha), 0.20 * z];
    }
    pieces += band(mesh, curve, quality + 10, seam(phase, slice, 0.10 * z), { width: 0.023 }, 2);
  }
  return { componentCount: pieces, underlyingFibers: points.length };
}

const twistPatterns = [
  ['Single alternating Möbius band', [1], 3], ['Nested untwisted and twisted bands', [0, 1], 2],
  ['Twin opposite-handed Möbius strips', [-1, 1], 4], ['Annular strips with opposed full turns', [2, -2], 5],
  ['Three-band twist ladder', [0, 1, 2], 3], ['Triple Möbius wreath', [1, 1, 1], 5],
  ['Three unequal half-twist ribbons', [-3, 1, 2], 4], ['Four alternating handedness bands', [-1, 1, -1, 1], 6],
  ['Four-band orientable and nonorientable fan', [0, 0, 1, 3], 4],
  ['Five signed concentric strips', [-3, -2, 0, 1, 2], 7],
];

function twistWreath(mesh, [, twists, frequency], phase, slice, quality) {
  let openStrips = 0;
  for (const [index, twist] of twists.entries()) {
    function curve(u) {
      const a = TAU * u;
      const r = 0.36 + 0.104 * index + 0.055 * Math.cos(frequency * a + index * Math.PI);
      return [
        r * Math.cos(a), r * Math.sin(a), 0.18 * Math.sin(frequency * a + index * Math.PI),
        0.24 * Math.cos(2 * a - 0.6 * index + TAU * phase), 0.13 * Math.sin(a + 0.4 * index),
      ];
    }
    const gap = seam(phase, slice, index * 0.07);
    const cuts = index % 2 + 1;
    band(mesh, curve, Math.max(quality + 10, 10 * frequency), gap, {
      ribbon: true, width: u => 0.053 + 0.012 * Math.cos(TAU * frequency * u), twist,
    }, cuts);
    if (gap > 0) openStrips += cuts;
  }
  return { openStrips, nonorientableClosures: twists.filter((twist, index) => twist % 2 !== 0 && seam(phase, slice, index * 0.07) === 0).length };
}

const circulants = [
  ['Hexagonal rim with diameters', 6, [1, 3]], ['Heptagonal second-neighbor cage', 7, [1, 2]],
  ['Two four-cycles with diagonal bridges', 8, [2, 4]], ['Octagonal Möbius ladder', 8, [1, 4]],
  ['Three triangular components', 9, [3]], ['Nine-node alternating chord cage', 9, [2, 3]],
  ['Decagonal double pentagon', 10, [2, 5]], ['Eleven-node mixed skip graph', 11, [1, 3, 5]],
  ['Twelve-node antipodal chord ring', 12, [1, 4, 6]], ['Thirteen-node sparse star cage', 13, [3, 5]],
];

function between(a, b, bulge) {
  return t => a.map((value, i) => lerp(value, b[i], t) + Math.sin(Math.PI * t) * bulge[i]);
}

function gatedEdge(mesh, curve, steps, gap, options) {
  if (gap <= 0) {
    drawCurve(mesh, curve, steps, options);
    return 1;
  }
  const half = Math.max(3, Math.ceil(steps / 2));
  drawCurve(mesh, curve, half, { ...options, end: (1 - gap) / 2 });
  drawCurve(mesh, curve, half, { ...options, start: (1 + gap) / 2 });
  return 0;
}

function circulantNet(mesh, [, n, skips], phase, slice, quality) {
  const nodes = Array.from({ length: n }, (_, i) => {
    const a = TAU * i / n;
    return [0.72 * Math.cos(a), 0.72 * Math.sin(a), 0.16 * Math.cos(2 * a), 0.28 * Math.sin(2 * a), 0.17 * Math.sin(3 * a)];
  });
  let intactEdges = 0, edgeCount = 0;
  for (const [order, skip] of skips.entries()) {
    for (let i = 0; i < n; i++) {
      const j = (i + skip) % n;
      if (2 * skip === n && i > j) continue;
      const a = nodes[i], b = nodes[j];
      const theta = TAU * (i + skip / 2) / n;
      const bulge = [0.10 * Math.cos(theta), 0.10 * Math.sin(theta), 0.14 + 0.10 * order, 0.22 * Math.sin(theta), 0.16 * Math.cos(theta)];
      const gap = order === 0 ? 0.76 * seam(phase, slice, 0.16) : seam(phase, slice, 0.19 * order + 0.3);
      intactEdges += gatedEdge(mesh, between(a, b, bulge), Math.max(5, Math.round(quality / 3)), gap, { width: 0.025 });
      edgeCount++;
    }
  }
  return { vertices: n, edgeCount, intactEdges };
}

const bipartite = [
  ['Complete two-by-three fiber join', [7, 7]],
  ['Four-by-four crown incidence', [14, 13, 11, 7]],
  ['Staircase incidence curtain', [1, 3, 7, 15, 31]],
  ['Fano plane point-line incidence', [11, 22, 44, 88, 49, 98, 69]],
  ['Triangular prism face-vertex join', [7, 56, 27, 54, 45]],
  ['Square-cycle edge incidence', [3, 6, 12, 9]],
  ['Cube vertex-face weave', [15, 240, 51, 204, 85, 170]],
  ['Paired star blocks with shared hinge', [7, 25, 42, 52]],
  ['Six-step alternating fan join', [35, 6, 28, 49, 50, 13]],
  ['Tetrahedral edge-face incidence', [3, 5, 9, 6, 10, 12]],
];

function bipartiteNet(mesh, [, rows], phase, slice, quality) {
  const columns = Math.floor(Math.log2(Math.max(...rows))) + 1;
  const left = Array.from({ length: rows.length }, (_, i) => {
    const a = TAU * i / rows.length;
    return [-0.42, 0.51 * Math.cos(a), 0.51 * Math.sin(a), 0.22 * Math.sin(a), 0.18 * Math.cos(2 * a)];
  });
  const right = Array.from({ length: columns }, (_, i) => {
    const a = TAU * (i + 0.5) / columns;
    return [0.42, 0.51 * Math.cos(a), 0.51 * Math.sin(a), 0.22 * Math.cos(a), 0.18 * Math.sin(2 * a)];
  });
  let intactEdges = 0, edgeCount = 0;
  for (const [i, mask] of rows.entries()) {
    for (let j = 0; j < columns; j++) {
      if ((mask & (1 << j)) === 0) continue;
      const angle = TAU * (i / rows.length + j / columns);
      const bulge = [0, 0.12 * Math.cos(angle), 0.12 * Math.sin(angle), 0.19 * Math.cos(angle), 0.20 * Math.sin(angle)];
      const gap = seam(phase, slice, 0.12 * ((i + j) % 4));
      intactEdges += gatedEdge(mesh, between(left[i], right[j], bulge), Math.max(5, Math.round(quality / 3)), gap, {
        ribbon: true, width: 0.031, twist: (i + j) % 3 - 1,
      });
      edgeCount++;
    }
  }
  return { left: rows.length, right: columns, edgeCount, intactEdges };
}

const suspensions = [
  ['Three-band cyclic suspension', [2, 3, 1]], ['One reversing transposition', [-2, 1, 3]],
  ['Three fixed sheets of mixed orientation', [1, -2, -3]],
  ['Pair of transposed sheet couples', [2, 1, 4, 3]],
  ['Four-sheet signed cycle', [2, -3, 4, 1]],
  ['Twisted fixed sheet and triple orbit', [-1, 3, -4, 2]],
  ['Five-sheet long cycle with double reversal', [2, -3, 4, -5, 1]],
  ['Disjoint signed cycle and reversal', [-2, 1, 4, 5, 3, -6]],
  ['Six bands in three signed transpositions', [-2, 1, -4, 3, 6, 5]],
  ['Unequal four- and three-band orbits', [2, 3, -4, 1, 6, -7, 5]],
];

function prepareSuspension([title, map]) {
  const seen = new Set();
  const cycles = [];
  for (let i = 0; i < map.length; i++) {
    if (seen.has(i)) continue;
    let current = i;
    let flipped = 0;
    const orbit = [];
    do {
      seen.add(current);
      orbit.push(current);
      flipped += map[current] < 0 ? 1 : 0;
      current = Math.abs(map[current]) - 1;
    } while (current !== i);
    cycles.push({ orbit, flipped });
  }
  return { title, map, cycles };
}

function suspension(mesh, { map, cycles }, phase, slice, quality) {
  let openBands = 0, mobiusBands = 0;
  for (const [index, { orbit, flipped }] of cycles.entries()) {
    function curve(u) {
      const count = orbit.length;
      const k = Math.min(count - 1, Math.floor(u * count));
      const t = u * count - k;
      const first = orbit[k], next = orbit[(k + 1) % count];
      const angle = TAU * t;
      const interpolation = t * t * (3 - 2 * t);
      const level = lerp(first, next, interpolation) - (map.length - 1) / 2;
      const cosine = Math.cos(angle), sine = Math.sin(angle);
      const radius = 0.49 + 0.12 * Math.cos(angle + (first + next) * 0.43) * Math.sin(Math.PI * t) ** 2;
      return [radius * cosine, radius * sine, 0.16 * level, 0.23 * Math.sin(angle + 0.38 * level), 0.16 * Math.sin(Math.PI * t) ** 2 * Math.sign(next - first)];
    }
    const gap = seam(phase, slice, 0.13 * index + 0.34);
    band(mesh, curve, Math.max(quality + 10, 13 * orbit.length), gap, {
      ribbon: true, width: 0.072, twist: flipped,
    }, orbit.length);
    if (gap > 0) openBands += orbit.length;
    else mobiusBands += flipped % 2;
  }
  return { openBands, mobiusBands, cycleLengths: cycles.map(cycle => cycle.orbit.length) };
}

function contourPaths(n, low, high, value, lift, periodic = false, knots = []) {
  const step = (high - low) / n;
  const uniform = Array.from({ length: n + 1 }, (_, i) => low + i * step);
  function axis(coordinate) {
    return [...uniform, ...knots.map(point => point[coordinate])].sort((a, b) => a - b)
      .filter((current, i, sorted) => i === 0 || current - sorted[i - 1] > 1e-10);
  }
  const xs = axis(0), ys = axis(1);
  const nx = xs.length - 1, ny = ys.length - 1;
  const stride = nx + 1;
  const values = new Float64Array(stride * (ny + 1));
  const nodes = new Map();
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = xs[periodic && i === nx ? 0 : i];
    const y = ys[periodic && j === ny ? 0 : j];
    values[i + j * stride] = value(x, y);
  }
  const latticeKey = (i, j) => periodic ? (i % nx) + (j % ny) * nx : i + j * stride;
  function crossing(a, b, fa, fb) {
    const ka = latticeKey(...a), kb = latticeKey(...b);
    const key = ka < kb ? ka + ':' + kb : kb + ':' + ka;
    if (!nodes.has(key)) {
      const at = t => [lerp(xs[a[0]], xs[b[0]], t), lerp(ys[a[1]], ys[b[1]], t)];
      let lower = 0, upper = 1;
      for (let i = 0; i < 5; i++) {
        const middle = (lower + upper) / 2;
        if ((value(...at(middle)) >= 0) === (fa >= 0)) lower = middle;
        else upper = middle;
      }
      const parameters = at(clamp(fa / (fa - fb), lower, upper));
      nodes.set(key, { point: lift(...parameters), parameters, adjacent: [], seen: false });
    }
    return nodes.get(key);
  }
  function connect(a, b) {
    a.adjacent.push(b);
    b.adjacent.push(a);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    const samples = corners.map(([x, y]) => values[x + y * stride]);
    const crossings = [];
    for (let e = 0; e < 4; e++) {
      const f = (e + 1) % 4;
      if ((samples[e] >= 0) !== (samples[f] >= 0)) crossings.push(crossing(corners[e], corners[f], samples[e], samples[f]));
    }
    if (crossings.length === 2) connect(...crossings);
    if (crossings.length === 4) {
      const middle = value((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2);
      if ((middle >= 0) === (samples[0] >= 0)) {
        connect(crossings[0], crossings[1]);
        connect(crossings[2], crossings[3]);
      } else {
        connect(crossings[0], crossings[3]);
        connect(crossings[1], crossings[2]);
      }
    }
  }
  const paths = [];
  const ordered = [...nodes.values()].sort((a, b) => a.adjacent.length - b.adjacent.length);
  for (const first of ordered) {
    if (first.seen) continue;
    const points = [];
    const parameters = [];
    let previous, current = first;
    do {
      points.push(current.point);
      parameters.push(current.parameters);
      current.seen = true;
      const next = current.adjacent.find(neighbor => neighbor !== previous);
      previous = current;
      current = next;
    } while (current && !current.seen);
    const closed = current === first;
    if (points.length >= (closed ? 3 : 2)) paths.push({ points, closed, parameters });
  }
  return paths;
}

function polyline(points, closed = false) {
  const vertices = closed ? [...points, points[0]] : points;
  return u => {
    const scaled = u * (vertices.length - 1);
    const i = Math.min(vertices.length - 2, Math.floor(scaled));
    return vertices[i].map((value, j) => lerp(value, vertices[i + 1][j], scaled - i));
  };
}

const polygonRoots = (n, r, shift = 0) => ring(n, 0, shift).map(([x, y]) => [r * x, r * y]);
const lemniscates = [
  ['Two-lobed polynomial level', [[-0.49, 0], [0.49, 0]], 0.49 ** 2],
  ['Triangular cubic lemniscate', polygonRoots(3, 0.51), 0.51 ** 3],
  ['Quadrilateral four-root level', polygonRoots(4, 0.54, 1 / 8), 0.54 ** 4],
  ['Five-root ring saddle', polygonRoots(5, 0.55), 0.55 ** 5],
  ['Two squared roots and a central root', [[-0.51, 0], [-0.51, 0], [0, 0], [0.51, 0], [0.51, 0]], 0.0095],
  ['Two triangular root clusters', [...polygonRoots(3, 0.22).map(([x, y]) => [x - 0.35, y]), ...polygonRoots(3, 0.22, 1 / 6).map(([x, y]) => [x + 0.35, y])], 0.010],
  ['Pentagonal ring with central double root', [[0, 0], [0, 0], ...polygonRoots(5, 0.57)], 0.007],
  ['Two nested triangle root rings', [...polygonRoots(3, 0.58), ...polygonRoots(3, 0.24, 1 / 6)], 0.010],
  ['Three double roots on a triangle', [...polygonRoots(3, 0.54), ...polygonRoots(3, 0.54)], 0.54 ** 6],
  ['Square arrangement with offset twin roots', [[-0.24, 0], [0.24, 0], ...polygonRoots(4, 0.59, 1 / 8)], 0.010],
];

const polynomialDefinitions = [
  ['{−0.49, 0.49}', '0.49²'],
  ['{0.51 exp(2πij/3) : j=0,1,2}', '0.51³'],
  ['{0.54 exp(2πi(j/4+1/8)) : j=0,1,2,3}', '0.54⁴'],
  ['{0.55 exp(2πij/5) : j=0,…,4}', '0.55⁵'],
  ['{−0.51, −0.51, 0, 0.51, 0.51}', '0.0095'],
  ['{−0.35+0.22 exp(2πij/3), 0.35+0.22 exp(2πi(j/3+1/6)) : j=0,1,2}', '0.010'],
  ['{0, 0} together with {0.57 exp(2πij/5) : j=0,…,4}', '0.007'],
  ['{0.58 exp(2πij/3), 0.24 exp(2πi(j/3+1/6)) : j=0,1,2}', '0.010'],
  ['{0.54 exp(2πij/3) : j=0,1,2}, each root repeated twice', '0.54⁶'],
  ['{−0.24, 0.24} together with {0.59 exp(2πi(j/4+1/8)) : j=0,1,2,3}', '0.010'],
];

function lemniscate(mesh, [, roots, threshold], phase, slice, quality) {
  const rho = threshold * Math.exp(1.34 * Math.sin(TAU * phase) + 0.83 * slice);
  function value(x, y) {
    let squared = 1;
    for (const [a, b] of roots) squared *= (x - a) ** 2 + (y - b) ** 2;
    return squared - rho ** 2;
  }
  function lift(x, y) {
    return [0.85 * x, 0.85 * y, 0.36 * (x * x - y * y), 0.57 * x * y, 0.19 * x * y * (x + y)];
  }
  const bound = Math.max(0.94, Math.max(...roots.map(root => Math.hypot(...root))) + 1.01 * rho ** (1 / roots.length));
  const paths = contourPaths(quality * 2 + 8, -bound, bound, value, lift, false, roots);
  for (const { points, closed } of paths) drawCurve(mesh, polyline(points, closed), Math.min(quality * 7, Math.max(5, points.length)), {
    closed, width: 0.034,
  });
  return { level: rho, contourCount: paths.length, loops: paths.filter(path => path.closed).length };
}

const torusHeights = [
  ['Torus meridians with a longitude pulse', [[1, 1, 0], [0.35, 0, 1]]],
  ['Two crossing torus winding frequencies', [[1, 2, 1], [0.42, 1, -1]]],
  ['Six-cell torus leaf arrangement', [[0.78, 3, 0], [0.52, 0, 2]]],
  ['Diagonal torus branches with opposite turns', [[0.76, 2, -2], [0.46, 1, 3]]],
  ['Triple torus resonance', [[0.56, 1, 1], [0.35, 2, -1], [0.28, 0, 3]]],
  ['Even checkerboard torus leaves', [[0.56, 2, 2], [0.48, 2, -2]]],
  ['Long and transverse torus leaves', [[0.73, 3, 2], [0.36, 0, 1], [0.22, 1, -2]]],
  ['Torus saddles with four azimuthal sources', [[0.70, 4, 0], [0.65, 1, 2]]],
  ['Three-wave torus critical lattice', [[0.48, 2, 1], [0.48, 1, -2], [0.39, 3, 0]]],
  ['Coupled torus winding with secondary necks', [[0.56, 3, 2], [0.45, 3, -2], [0.34, 0, 4]]],
];

function heightValue(terms, a, b) {
  return terms.reduce((height, [weight, p, q]) => height + weight * Math.cos(p * a + q * b), 0);
}

const heightRanges = new Map(torusHeights.map(spec => {
  const samples = [];
  for (let j = 0; j < 28; j++) for (let i = 0; i < 28; i++) {
    samples.push(heightValue(spec[1], TAU * i / 28, TAU * j / 28));
  }
  return [spec[1], 0.84 * Math.min(-Math.min(...samples), Math.max(...samples))];
}));

function winding(parameters) {
  const turns = [0, 0];
  for (let i = 0; i < parameters.length; i++) {
    const current = parameters[i], next = parameters[(i + 1) % parameters.length];
    for (let j = 0; j < 2; j++) turns[j] += wrap(next[j] - current[j] + Math.PI, TAU) - Math.PI;
  }
  const [m, n] = turns.map(total => Math.round(total / TAU));
  return m < 0 || (m === 0 && n < 0) ? [-m, -n] : [m, n];
}

function torusLeaves(mesh, [, terms], phase, slice, quality) {
  const level = heightRanges.get(terms) * (0.77 * Math.sin(TAU * phase) + 0.40 * slice);
  function value(a, b) {
    return heightValue(terms, a, b) - level;
  }
  function lift(a, b) {
    const radius = 0.62 + 0.24 * Math.cos(b);
    return [radius * Math.cos(a), radius * Math.sin(a), 0.24 * Math.sin(b), 0.52 * level, 0.20 * Math.sin(a - 2 * b)];
  }
  const paths = contourPaths(quality * 2 + 8, 0, TAU, value, lift, true);
  for (const { points, closed } of paths) drawCurve(mesh, polyline(points, closed), Math.min(quality * 5, Math.max(5, points.length)), {
    closed, ribbon: true, width: 0.029,
  });
  const homology = paths.filter(path => path.closed).map(path => winding(path.parameters).join(',')).sort();
  return { level, leafCount: paths.length, closedLeaves: homology.length, homology };
}

const grammars = [
  ['Binary branch grafts', 'A', { A: 'F[+A][-A]F', B: 'F' }, 3, 0.72],
  ['Alternating fork and spine', 'A', { A: 'F[+B]FA', B: 'F[-A]^B' }, 3, 0.89],
  ['Ternary branch returns', 'A', { A: 'F[+A][-B][^B]', B: 'F[&A]F' }, 3, 1.05],
  ['Level-swapping ribbon boughs', 'A', { A: 'F^B[+B]A', B: 'F&F[-A]' }, 3, 0.96],
  ['Opposed dovetail branches', 'A[--B]', { A: 'F[+^A]F[-B]', B: 'F[+A]&F' }, 3, 1.19],
  ['Bracketed radial mirror', 'A[++A][--A]', { A: 'F[+B][-B]A', B: 'F^F' }, 2, 0.93],
  ['Five armature paths with terminal links', 'A[+A][-A][++B][--B]', { A: 'F[++B][--B]A', B: 'F^F&F' }, 2, 0.78],
  ['Depth hinge and crossbar grammar', 'A', { A: 'F[+B&F][-B^F]^A', B: 'F[F+A][F-A]' }, 3, 0.82],
  ['Branch grafts with paired ceiling paths', 'A[^^B][&&B]', { A: 'F[+A]FB', B: 'F[-B][+^A]' }, 3, 0.68],
  ['Interleaved recursive terminal fans', 'A[+B][-B]', { A: 'F^F[+A][-B]', B: 'F&F[^A][&B]' }, 3, 1.12],
];

function prepareGrammar([title, axiom, rules, generations, angle]) {
  let word = axiom;
  for (let i = 0; i < generations; i++) word = [...word].map(token => rules[token] ?? token).join('');
  let point = [0, 0, 0, 0, 0];
  let yaw = -Math.PI / 3;
  let pitch = 0.17;
  let path = [point];
  const paths = [path];
  const stack = [];
  for (const token of word) {
    if (token === '[') {
      stack.push([point, yaw, pitch, path]);
      path = [point];
      paths.push(path);
    } else if (token === ']') {
      [point, yaw, pitch, path] = stack.pop();
    } else if (token === '+') yaw += angle;
    else if (token === '-') yaw -= angle;
    else if (token === '^') pitch += 0.6 * angle;
    else if (token === '&') pitch -= 0.6 * angle;
    else {
      const length = 0.85 ** stack.length;
      const direction = [
        Math.cos(yaw) * Math.cos(pitch), Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch),
        0.42 * Math.sin(yaw + pitch), 0.36 * Math.cos(2 * yaw - pitch),
      ];
      point = point.map((coordinate, i) => coordinate + length * direction[i]);
      path.push(point);
    }
  }
  const strokes = paths.filter(points => points.length > 1);
  const coordinates = strokes.flat();
  const middle = point.map((_, i) => (Math.min(...coordinates.map(p => p[i])) + Math.max(...coordinates.map(p => p[i]))) / 2);
  const scale = 0.82 / Math.max(...coordinates.map(p => Math.hypot(...p.map((x, i) => x - middle[i]))));
  const normalized = strokes.map(points => points.map(p => p.map((x, i) => scale * (x - middle[i]))));
  const starts = new Set(strokes.slice(1).map(points => points[0]));
  const terminals = normalized.flatMap((points, i) => starts.has(strokes[i].at(-1)) ? [] : [points.at(-1)]);
  return { title, axiom, rules, generations, strokes: normalized, terminals };
}

function recursiveGrafts(mesh, { strokes, terminals }, phase, slice, quality) {
  for (const points of strokes) drawCurve(mesh, polyline(points), Math.max(4, points.length * 2), {
    ribbon: true, width: 0.027,
  });
  let intactGrafts = 0;
  for (let i = 0; i + 1 < terminals.length; i += 2) {
    const a = terminals[i], b = terminals[i + 1];
    const gap = seam(phase, slice, i * 0.082);
    intactGrafts += gatedEdge(mesh, between(a, b, [0, 0.04, 0.13, 0.11, -0.09]), Math.max(4, Math.round(quality / 5)), gap, {
      width: 0.018,
    });
  }
  return { strokes: strokes.length, grafts: Math.floor(terminals.length / 2), intactGrafts };
}

const groups = [
  {
    family: 'Clifford torus cables', specs: cables, dimension: i => i % 2 === 0 ? 4 : 5,
    representation: 'fibers', build: torusCable, symmetry: 'Cyclic arrangement in the fiber coordinates',
    define: ([, p, q, components, cuts]) =>
      `On the product of two circles, take ${components} components with coprime winding ${p}:${q}. Each has angle offsets 2πj/(${components}·${p}) in the second circle. The fifth-coordinate lift, when used, is the cosine of the angle difference. Open ${cuts} evenly spaced seams whenever the periodic cut width is positive.`,
  },
  {
    family: 'Signed braid closures', specs: braids.map(prepareBraid), dimension: () => 5,
    representation: 'fibers', build: braidClosure, symmetry: 'Component cycles of a signed braid word',
    define: ({ count, word, cycles }) =>
      `On ${count} lanes, perform adjacent exchanges [${word.join(', ')}] with signed height separation, then identify equal radial lanes after one revolution. This gives permutation cycles of lengths ${cycles.map(cycle => cycle.length).join(', ')}. A periodic section separates the component at its marked passages.`,
  },
  {
    family: 'Finite Hopf bundles', specs: hopfBases, dimension: () => 4,
    representation: 'fibers', build: hopfBundle, symmetry: 'Hopf-circle action before the cuts',
    define: ([, points, configuration]) =>
      `Lift the ${points.length} unit directions of a ${configuration} through the Hopf map on S³. The fiber over a base point of height z has circle amplitudes √((1+z)/2) and √((1−z)/2), with a phase offset fixed by base longitude. Two opposite fiber intervals open at positive cut width.`,
  },
  {
    family: 'Twisted ribbon wreaths', specs: twistPatterns, dimension: i => i % 2 ? 5 : 4,
    representation: 'ribbons', build: twistWreath, symmetry: 'Periodic corolla sectors on each ribbon',
    define: ([, twists, frequency]) =>
      `Lift concentric ${frequency}-fold corrugated curves and thicken them into ribbons with signed half-turn counts [${twists.join(', ')}]. Every odd count gives a Möbius strip and every even count gives an annulus before the moving seams open.`,
  },
  {
    family: 'Circulant fiber graphs', specs: circulants, dimension: i => i % 2 ? 4 : 5,
    representation: 'fibers', build: circulantNet, symmetry: 'Cyclic vertex automorphisms of the source graph',
    define: ([, n, skips]) =>
      `Use the circulant graph on ℤ/${n} with undirected steps [${skips.join(', ')}]. Lift the regular cyclic vertex directions through angular moments and join incident pairs with tubes along raised arcs. On each step orbit both tube ends survive while a mid-edge gap opens or closes.`,
  },
  {
    family: 'Bipartite incidence ribbons', specs: bipartite, dimension: () => 5,
    representation: 'ribbons', build: bipartiteNet, symmetry: 'Bipartite incidence preserved off the moving gaps',
    define: ([, rows]) =>
      `Put the two vertex classes on parallel circles. The binary rows [${rows.map(n => n.toString(2)).join(', ')}] encode the columns incident to each left vertex, with bit zero on the right. Realize each incidence by one lifted ruled strip whose middle can separate into two arcs.`,
  },
  {
    family: 'Signed interval suspensions', specs: suspensions.map(prepareSuspension), dimension: i => i % 2 ? 4 : 5,
    representation: 'ribbons', build: suspension, symmetry: 'Signed sheet cycles',
    define: ({ map, cycles }) =>
      `Suspend the interval permutation [${map.join(', ')}] around a circle, reversing the interval when the permutation entry is negative. The cyclic sheet orbits have lengths ${cycles.map(cycle => cycle.orbit.length).join(', ')}. Odd reversal parity gives a Möbius band. The periodic cuts detach whole passages.`,
  },
  {
    family: 'Polynomial contour fibers', specs: lemniscates, dimension: i => i % 2 ? 4 : 5,
    representation: 'fibers', build: lemniscate, symmetry: 'Root-set symmetries of the polynomial level',
    define: (_, variant) => {
      const [roots, level] = polynomialDefinitions[variant];
      return `Take |∏(z−a)|=ρ over the roots ${roots} with multiplicity. Sweep ρ=${level} exp(1.34 sin(2πt)+0.83s). Embed the level curves with quadratic and cubic coordinate functions and draw their tubes. Contour loops can merge or split at critical levels.`;
    },
  },
  {
    family: 'Torus height foliations', specs: torusHeights, dimension: () => 5,
    representation: 'ribbons', build: torusLeaves, symmetry: 'Integer-frequency identifications on the two-torus',
    define: ([, terms]) =>
      `On a two-torus, follow a moving level of H(a,b)=${terms.map(([w, p, q]) => w + ' cos(' + p + 'a' + (q < 0 ? '−' + -q : '+' + q) + 'b)').join(' + ')}. Embed the level with a fifth angular harmonic and draw its narrow bands. At saddle levels, leaves can change their connectivity.`,
  },
  {
    family: 'Recursive branch grafts', specs: grammars.map(prepareGrammar), dimension: i => i % 2 ? 4 : 5,
    representation: 'ribbons', build: recursiveGrafts, symmetry: 'Repeated finite branch substitutions',
    define: ({ axiom, rules, generations, strokes, terminals }) =>
      `Apply the substitutions A→${rules.A} and B→${rules.B} to ${axiom} for ${generations} generations, with bracketed branches and signed yaw and pitch. Embed the ${strokes.length} resulting strokes and pair ${terminals.length} tips in traversal order. Paired tips grow complementary arcs that meet at a periodic graft.`,
  },
];

export const objects = groups.flatMap((group, index) => group.specs.map((spec, variant) => entry(
  401 + index * 10 + variant,
  Array.isArray(spec) ? spec[0] : spec.title,
  group.family,
  group.dimension(variant),
  group.representation,
  group.define(spec, variant),
  spec,
  group.build,
  group.symmetry,
)));
