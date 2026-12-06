const TAU = 2 * Math.PI;
const STYLES = [
  ['Stepped', (x, y, z) => [0.86 * x, y + 0.31 * x * x, 1.12 * z]],
  ['Raked', (x, y, z) => [x + 0.34 * y * z, 0.96 * y, 0.84 * z]],
  ['Scalloped', (x, y, z) => [x, y, z + 0.18 * Math.sin(8 * x) * Math.cos(6 * y)]],
  ['Bellied', (x, y, z) => [x * (1.22 - 0.32 * z * z), 0.86 * y, z]],
  ['Wound', (x, y, z) => {
    const a = 1.55 * z;
    return [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y, z];
  }],
  ['Arched', (x, y, z) => [0.95 * x, 1.07 * y, z + 0.43 * (x * x - y * y)]],
  ['Serrated', (x, y, z) => [x + 0.16 * Math.sin(12 * z), y - 0.14 * Math.sin(9 * z), z]],
  ['Pleated', (x, y, z) => [x, y * (1 + 0.35 * Math.cos(9 * z)), z + 0.19 * x]],
  ['Crossed', (x, y, z) => [x + 0.25 * z, y + 0.48 * x * x, 0.78 * z]],
  ['Ribbed', (x, y, z) => [x, y, z + 0.28 * Math.sin(6 * y) + 0.17 * x * y]],
];

const PUNCTURE_ORDER = [
  [2, 1], [1, 2], [3, 2], [2, 3], [1, 0], [4, 1], [0, 1], [4, 3], [0, 3], [3, 0],
  [3, 3], [1, 3], [2, 0], [4, 0], [0, 0], [2, 2], [4, 2], [0, 2], [1, 1], [3, 1],
];

function punctures(count, pattern) {
  return PUNCTURE_ORDER.slice(0, count).map(([column, row], index) => {
    const x = (pattern % 2 ? 4 - column : column) * 0.159 + 0.182;
    const y = (pattern % 3 ? row : 3 - row) * 0.184 + 0.224;
    const dx = 0.041 + 0.007 * ((index + pattern) % 3);
    const dy = 0.045 + 0.008 * ((2 * index + pattern) % 3);
    return [x - dx, x + dx, y - dy, y + dy];
  });
}

function movingApertures(t, style) {
  const holes = [];
  const opening = 0.085 + 0.005 * style;
  const length = 0.53 - 0.006 * style;
  function openAt(x, y, from, duration) {
    if (t <= from || t >= from + duration) return;
    const aperture = Math.sin(Math.PI * (t - from) / duration) ** 1.4;
    if (aperture < 0.0001) return;
    const dx = 0.051 * aperture;
    const dy = (0.074 + 0.003 * style) * aperture;
    holes.push([x - dx, x + dx, y - dy, y + dy]);
  }
  openAt(0.065, 0.50 + 0.024 * Math.sin(style), opening, length);
  if (style === 3 || style === 6 || style === 8) {
    openAt(0.935, 0.50 - 0.024 * Math.sin(style), opening + 0.10, length - 0.08);
  }
  return holes;
}

function sphere(u, v) {
  const theta = TAU * u;
  const latitude = Math.PI * v;
  const x = Math.sin(latitude) * Math.cos(theta);
  const y = Math.sin(latitude) * Math.sin(theta);
  const z = Math.cos(latitude);
  return [x, y, z, 0.62 * x * y + 0.21 * z * z, 0.46 * x * z + 0.37 * y * y];
}

function torus(u, v) {
  const theta = TAU * (u - 0.25);
  const meridian = TAU * (v - 0.5);
  const radius = 0.64 + 0.30 * Math.cos(meridian);
  return [
    radius * Math.cos(theta), radius * Math.sin(theta), 0.30 * Math.sin(meridian),
    0.48 * Math.sin(2 * theta + meridian), 0.36 * Math.cos(2 * meridian - theta),
  ];
}

function moebius(u, v) {
  const theta = TAU * u;
  const width = 0.44 * (2 * v - 1);
  const radius = 0.68 + width * Math.cos(theta / 2);
  return [
    radius * Math.cos(theta), radius * Math.sin(theta), width * Math.sin(theta / 2),
    width * Math.cos(3 * theta / 2) + 0.18 * Math.cos(2 * theta), 0.37 * Math.sin(3 * theta) + 0.50 * width ** 2,
  ];
}

function klein(u, v) {
  const theta = TAU * u;
  const meridian = TAU * v;
  const radius = 0.69 + 0.31 * Math.cos(meridian);
  return [
    radius * Math.cos(theta), radius * Math.sin(theta),
    0.44 * Math.sin(meridian) * Math.cos(theta / 2), 0.57 * Math.sin(meridian) * Math.sin(theta / 2),
    0.33 * Math.cos(3 * theta) * Math.cos(meridian) + 0.28 * Math.sin(2 * theta),
  ];
}

function projective(u, v) {
  const longitude = TAU * u;
  const latitude = Math.PI * v / 2;
  const x = Math.sin(latitude) * Math.cos(longitude);
  const y = Math.sin(latitude) * Math.sin(longitude);
  const z = Math.cos(latitude);
  return [x * x - y * y, 2 * x * y, 2 * x * z, 2 * y * z, 0.55 * (1 - 3 * z * z)];
}

function openSheet(u, v) {
  const x = 2 * u - 1;
  const y = 1.63 * v - 0.815;
  return [x, y, 0.61 * (x * x - y * y), 0.48 * Math.sin(4 * x) * Math.cos(3 * y), 0.38 * Math.cos(6 * y - 2 * x)];
}

function petal(u, v, direction, n) {
  const theta = TAU * u;
  const polar = Math.PI * v;
  const length = 0.52 * (1 - Math.cos(polar));
  const radius = 0.21 * Math.sin(Math.PI / n) * Math.sin(polar) ** 2 * (1 + 0.18 * Math.cos(4 * theta));
  const cross = radius * Math.cos(theta);
  const height = radius * Math.sin(theta);
  return [
    length * Math.cos(direction) - cross * Math.sin(direction),
    length * Math.sin(direction) + cross * Math.cos(direction), height,
    0.42 * length * Math.cos(2 * theta) * Math.sin(polar), 0.30 * length * Math.sin(3 * theta) * Math.sin(polar),
  ];
}

function place(source, style, dimension, scale = 1, dx = 0, dy = 0, dz = 0, turn = 0) {
  const deform = STYLES[style][1];
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  return (u, v) => {
    const [x, y, z, s, t] = source(u, v);
    const [a, b, c] = deform(x, y, z);
    return [
      dx + scale * (cos * a - sin * b), dy + scale * (sin * a + cos * b), dz + scale * c,
      scale * s, dimension === 5 ? scale * t : 0,
    ];
  };
}

function axisKnots(resolution, axis, holes, seamHoles) {
  const entries = new Set(Array.from({ length: resolution + 1 }, (_, i) => i / resolution));
  for (const hole of holes) {
    entries.add(hole[axis]);
    entries.add(hole[axis + 1]);
  }
  for (const hole of seamHoles) {
    const start = hole[axis];
    const end = hole[axis + 1];
    for (const knot of entries) {
      if (knot > start && knot < end) entries.delete(knot);
    }
    for (let i = 0; i <= 4; i++) entries.add(start + (end - start) * i / 4);
  }
  return uniqueKnots([...entries]);
}

function newMesh() {
  return { vertices: [], triangles: [], lines: [] };
}

function uniqueKnots(knots) {
  return knots.sort((a, b) => a - b).filter((value, i, ordered) => !i || value - ordered[i - 1] > 1e-10);
}

function addChart(mesh, source, quality, holes = [], seamHoles = [], quotient) {
  let uk = axisKnots(quality, 0, holes, seamHoles);
  let vk = axisKnots(quality, 2, holes, seamHoles);
  // The two copies of an identified edge need matching mesh subdivisions.
  if (quotient === moebius || quotient === klein) {
    vk = uniqueKnots([...vk, ...vk.map(v => 1 - v)]);
  } else if (quotient === projective) {
    uk = uniqueKnots([...uk, ...uk.map(u => (u + 0.5) % 1)]);
  }
  const start = mesh.vertices.length / 5;
  const columns = uk.length;
  const rows = vk.length;
  for (const v of vk) {
    for (const u of uk) mesh.vertices.push(...source(u, v));
  }

  const included = new Uint8Array((columns - 1) * (rows - 1));
  const cellColumns = columns - 1;
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < columns - 1; i++) {
      const u = (uk[i] + uk[i + 1]) / 2;
      const v = (vk[j] + vk[j + 1]) / 2;
      if (!holes.some(([a, b, c, d]) => u > a && u < b && v > c && v < d)) {
        included[j * cellColumns + i] = 1;
      }
    }
  }
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < columns - 1; i++) {
      const cell = j * cellColumns + i;
      if (!included[cell]) continue;
      const a = start + j * columns + i;
      const b = a + 1;
      const d = a + columns;
      const c = d + 1;
      mesh.triangles.push(a, b, c, a, c, d);
      mesh.lines.push(b, c, c, d);
      if (!i || !included[cell - 1]) mesh.lines.push(d, a);
      if (!j || !included[cell - cellColumns]) mesh.lines.push(a, b);
    }
  }
}

const RIGHT_MOUTH = [0.185, 0.315, 0.397, 0.603];
const LEFT_MOUTH = [0.685, 0.815, 0.397, 0.603];

function rim(source, hole, reflect) {
  const [u0, u1, v0, v1] = hole;
  const corners = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  return corners.flatMap(([u, v], i) => {
    const [nextU, nextV] = corners[(i + 1) % 4];
    return Array.from({ length: 4 }, (_, step) => {
      const s = u + (nextU - u) * step / 4;
      const t = v + (nextV - v) * step / 4;
      return source(reflect ? u0 + u1 - s : s, t);
    });
  });
}

function addNeck(mesh, first, last, quality, bow, hiddenBow) {
  const levels = Math.max(5, Math.ceil(quality / 2));
  const ring = first.length;
  const offset = mesh.vertices.length / 5;
  for (let row = 0; row <= levels; row++) {
    const s = row / levels;
    const bend = Math.sin(Math.PI * s);
    for (let column = 0; column < ring; column++) {
      const p = first[column];
      const q = last[column];
      mesh.vertices.push(
        (1 - s) * p[0] + s * q[0], (1 - s) * p[1] + s * q[1],
        (1 - s) * p[2] + s * q[2] + bow * bend,
        (1 - s) * p[3] + s * q[3] + hiddenBow * bend,
        (1 - s) * p[4] + s * q[4],
      );
    }
  }
  for (let row = 0; row < levels; row++) {
    for (let column = 0; column < ring; column++) {
      const a = offset + row * ring + column;
      const b = offset + row * ring + (column + 1) % ring;
      const c = b + ring;
      const d = a + ring;
      mesh.triangles.push(a, b, c, a, c, d);
      mesh.lines.push(a, d, a, b);
      if (row === levels - 1) mesh.lines.push(c, d);
    }
  }
}

function stitchedTori(mesh, quality, dimension, style, length, open, cyclic, apertures) {
  const size = 1.32 / length;
  const spacing = 2.22 * size;
  const charts = [];
  for (let i = 0; i < length; i++) {
    const x = (i - (length - 1) / 2) * spacing;
    const z = 0.12 * Math.sin(i + style);
    const source = place(torus, (style + i) % STYLES.length, dimension, size, x, 0, z);
    const mouths = [];
    if (i > 0 || cyclic) mouths.push(LEFT_MOUTH);
    if (i < length - 1 || cyclic) mouths.push(RIGHT_MOUTH);
    const outlets = PUNCTURE_ORDER
      .map(([column, row]) => [0.1 + column * 0.198, [0.16, 0.31, 0.69, 0.84][row]])
      .slice(0, i === 0 ? open : 0)
      .map(([u, v]) => [u - 0.047, u + 0.047, v - 0.047, v + 0.047]);
    // Keep moving cuts away from the fixed subdivisions that weld the neck rims.
    const active = i === 0 ? apertures.map(([u0, u1, v0, v1]) => {
      const center = u0 < 0.5 ? 0.06 : 0.94;
      const halfWidth = (v1 - v0) * 0.21;
      return [u0, u1, center - halfWidth, center + halfWidth];
    }) : [];
    addChart(mesh, source, Math.max(9, Math.ceil(quality * 0.72)), [...mouths, ...outlets, ...active], mouths);
    charts.push(source);
  }
  for (let i = 0; i < charts.length - 1; i++) {
    addNeck(
      mesh, rim(charts[i], RIGHT_MOUTH, false), rim(charts[i + 1], LEFT_MOUTH, true),
      quality, 0.17 * Math.cos(i + style), 0.13,
    );
  }
  if (cyclic) {
    addNeck(
      mesh, rim(charts.at(-1), RIGHT_MOUTH, false), rim(charts[0], LEFT_MOUTH, true),
      quality, 1.19, 0.91,
    );
  }
}

function assemble(mesh, quality, dimension, style, members, sources, apertures) {
  const n = members.length;
  const size = 0.54 * Math.sin(Math.PI / n);
  for (let i = 0; i < n; i++) {
    const [type, holes] = members[i];
    const theta = TAU * i / n + 0.24 * style;
    const source = place(sources[type], (style + i) % STYLES.length, dimension, size,
      0.97 * Math.cos(theta), 0.97 * Math.sin(theta), 0.17 * Math.cos(2 * theta), theta + Math.PI / 4);
    const boundary = punctures(holes, style + i);
    if (i === 0) boundary.push(...apertures);
    addChart(mesh, source, Math.max(8, Math.ceil(quality * 0.67)), boundary, [], sources[type]);
  }
}

function petalAtlas(mesh, quality, dimension, style, count, open, apertures) {
  for (let i = 0; i < count; i++) {
    const source = (u, v) => {
      const [x, y, z, w, k] = petal(u, v, TAU * i / count + 0.11 * style, count);
      const r = 1 + 0.12 * Math.cos(2 * TAU * u) * Math.sin(Math.PI * v);
      return [x, y, z * r, w + 0.22 * z * Math.sin(style + i), dimension === 5 ? k : 0];
    };
    const boundary = i === 0 ? [...punctures(open, style), ...apertures] : [];
    addChart(mesh, source, Math.max(8, Math.ceil(quality * 0.59)), boundary);
  }
}

function meshRadius(vertices) {
  let radius = 0;
  for (let i = 0; i < vertices.length; i += 5) {
    radius = Math.max(radius, Math.hypot(vertices[i], vertices[i + 1], vertices[i + 2], vertices[i + 3], vertices[i + 4]));
  }
  return radius;
}

function finishMesh(mesh, radius = meshRadius(mesh.vertices)) {
  return {
    radius,
    source: Float32Array.from(mesh.vertices, coordinate => 0.96 * coordinate / radius),
    triangles: Uint32Array.from(mesh.triangles),
    lines: Uint32Array.from(mesh.lines),
  };
}

function emit(indices, projected) {
  const output = new Float32Array(indices.length * 4);
  for (let i = 0; i < indices.length; i++) {
    const source = 4 * indices[i];
    const target = 4 * i;
    output[target] = projected[source];
    output[target + 1] = projected[source + 1];
    output[target + 2] = projected[source + 2];
    output[target + 3] = projected[source + 3];
  }
  return output;
}

function renderMesh(mesh, dimension, t, slice, style) {
  const theta = TAU * t;
  const a = theta + 0.25 * style;
  const b = 0.56 * Math.sin(theta + 0.47 * style);
  const c = 0.29 * Math.cos(2 * theta + 0.31 * style);
  const ca = dimension === 5 ? Math.cos(a) : 1;
  const sa = dimension === 5 ? Math.sin(a) : 0;
  const cb = Math.cos(b);
  const sb = Math.sin(b);
  const cc = Math.cos(c);
  const sc = Math.sin(c);
  const p = mesh.source;
  const projected = new Float32Array(4 * p.length / 5);
  for (let i = 0, j = 0; i < p.length; i += 5, j += 4) {
    const depth = p[i + 3] * ca + p[i + 4] * sa;
    const z = cb * p[i + 2] - sb * depth;
    const middle = sb * p[i + 2] + cb * depth;
    const y = cc * p[i + 1] - sc * middle;
    const w = sc * p[i + 1] + cc * middle;
    const delta = w - slice;
    const lens = 1 + 0.12 * delta / (1 + delta * delta) + 0.10 * w * w;
    projected[j] = lens * p[i];
    projected[j + 1] = lens * y;
    projected[j + 2] = lens * z;
    projected[j + 3] = w;
  }
  return { triangles: emit(mesh.triangles, projected), lines: emit(mesh.lines, projected) };
}

function defineObject(id, title, family, dimension, construction, generate, style) {
  const cache = new Map();
  return {
    id,
    title,
    family,
    dimension,
    representation: 'surface',
    construction: `${construction} During the loop, ${[3, 6, 8].includes(style) ? 'two distinct chart apertures open and reseal' : 'a chart aperture opens and reseals'}. Each is a pulsed rectangle removed from the source, so every active aperture adds one boundary component. Its intrinsic dimension is two. Ambient ℝ${dimension === 5 ? '⁵' : '⁴'} is rotated and orthographically projected, then a depth-dependent 4D dilation changes the visible shape. The fourth-coordinate color stores the signed retained depth w.`,
    build(t, slice, quality) {
      const resolution = Math.max(7, Math.min(48, Math.round(quality)));
      if (!cache.has(resolution)) {
        const mesh = newMesh();
        generate(mesh, resolution, []);
        if (cache.size === 2) cache.delete(cache.keys().next().value);
        cache.set(resolution, finishMesh(mesh));
      }
      const closed = cache.get(resolution);
      const apertures = movingApertures(t, style);
      if (!apertures.length) return renderMesh(closed, dimension, t, slice, style);
      const mesh = newMesh();
      generate(mesh, resolution, apertures);
      return renderMesh(finishMesh(mesh, closed.radius), dimension, t, slice, style);
    },
  };
}

const quotientDefinitions = [
  ['Punctured Spheres', 'sphere', sphere,
    'A latitude–longitude atlas identifies both polar circles to points and glues the two meridian edges. The lift adds x·y and x·z quadratic terms.',
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['Perforated Tori', 'torus', torus,
    'The domain S¹ × S¹ wraps in both directions with a circular meridian. Its hidden cosine and sine harmonics couple the two angular cycles.',
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['Möbius Surfaces', 'Möbius strip', moebius,
    'The angular ends are sewn with (0,v) ~ (1,1−v), so the long edges form one boundary. Half-angle hidden coordinates respect the reversed seam.',
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['Klein Surfaces', 'Klein bottle', klein,
    'The meridian is periodic and the other seam reverses it, giving a closed Klein bottle before the bore. Two half-angle coordinates separate the lobes in ℝ⁴.',
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ['Projective Surfaces', 'projective plane', projective,
    'Map a hemisphere by even quadratic coordinates (x²−y²,2xy,2xz,2yz), adding .55(1−3z²) in ℝ⁵. Equator antipodes produce one projective crosscap.',
    [0, 11, 12, 13, 14, 15, 16, 17, 18, 19]],
];

const disconnectedAssemblies = [
  [['sphere', 0], ['torus', 0]],
  [['sphere', 1], ['torus', 3]],
  [['sphere', 2], ['torus', 1]],
  [['sphere', 0], ['sphere', 3], ['torus', 2]],
  [['sphere', 1], ['sphere', 2], ['torus', 0]],
  [['sphere', 4], ['torus', 1], ['torus', 1]],
  [['sphere', 0], ['torus', 0], ['torus', 2]],
  [['sphere', 1], ['sphere', 3], ['sphere', 4], ['torus', 1]],
  [['sphere', 2], ['torus', 0], ['torus', 3], ['torus', 4]],
  [['sphere', 0], ['sphere', 1], ['torus', 1], ['torus', 2], ['torus', 4]],
];

const openAssemblies = [
  [['sheet', 0], ['möbius', 0]],
  [['sheet', 1], ['möbius', 2]],
  [['sheet', 2], ['möbius', 1]],
  [['sheet', 3], ['klein', 0]],
  [['sheet', 1], ['klein', 1], ['möbius', 0]],
  [['sheet', 2], ['sheet', 3], ['möbius', 2]],
  [['sheet', 0], ['klein', 2], ['klein', 3]],
  [['sheet', 4], ['möbius', 0], ['möbius', 1], ['klein', 2]],
  [['sheet', 2], ['sheet', 4], ['klein', 0], ['klein', 1]],
  [['sheet', 0], ['sheet', 1], ['sheet', 3], ['möbius', 2], ['klein', 1]],
];

const handleChains = [[2, 0], [2, 1], [2, 2], [2, 3], [3, 0], [3, 1], [3, 2], [3, 3], [4, 0], [4, 1]];
const handleCycles = [[2, 4], [2, 5], [2, 6], [2, 7], [3, 4], [3, 5], [3, 6], [3, 7], [4, 4], [4, 5]];
const componentSources = { sphere, torus, sheet: openSheet, 'möbius': moebius, klein };

function boreDescription(count) {
  return count
    ? `Delete the interiors of ${count} disjoint rectangles in the chart, retaining each perimeter as a boundary.`
    : 'Retain the entire quotient chart.';
}

function componentDescription(components) {
  return components.map(([type, count]) => `${type} (${count} bores)`).join(', ');
}

export const objects = [];

for (const [family, type, source, description, bores] of quotientDefinitions) {
  for (let i = 0; i < 10; i++) {
    const dimension = i % 3 === 0 ? 4 : 5;
    const count = bores[i];
    objects.push(defineObject(
      201 + objects.length, `${STYLES[i][0]} ${type}`, family, dimension,
      `${description} ${boreDescription(count)} Apply the ${STYLES[i][0].toLowerCase()} coordinate shear before projection.`,
      (mesh, quality, apertures) => addChart(mesh, place(source, i, dimension), quality, [...punctures(count, i), ...apertures], [], source), i,
    ));
  }
}

for (let i = 0; i < 10; i++) {
  const dimension = i % 2 ? 4 : 5;
  const [length, open] = handleChains[i];
  objects.push(defineObject(
    201 + objects.length, `${STYLES[i][0]} handle chain`, 'Stitched Tori', dimension,
    `Place ${length} tori in a row. Remove facing chart rectangles and sew each pair of perimeters with an interpolated annular neck. Reversing the boundary parameter at one end keeps the connected sum orientable. The resulting surface has genus ${length} and ${open} remaining open bores.`,
    (mesh, quality, apertures) => stitchedTori(mesh, quality, dimension, i, length, open, false, apertures), i,
  ));
}

for (const [family, members] of [['Sphere and Torus Assemblies', disconnectedAssemblies], ['Open Surface Assemblies', openAssemblies]]) {
  for (let i = 0; i < 10; i++) {
    const dimension = i % 3 === 2 ? 4 : 5;
    const components = members[i];
    objects.push(defineObject(
      201 + objects.length, `${STYLES[i][0]} ${family === 'Open Surface Assemblies' ? 'open assembly' : 'surface assembly'}`, family, dimension,
      `Build the disjoint union of ${componentDescription(components)}. Each member has its own chart and the indicated number of chart interiors removed. Separation in the source space keeps all ${components.length} components distinct even when their projections overlap.`,
      (mesh, quality, apertures) => assemble(mesh, quality, dimension, i, components, componentSources, apertures), i,
    ));
  }
}

for (let i = 0; i < 10; i++) {
  const dimension = i % 3 === 1 ? 4 : 5;
  const count = 2 + Math.floor(i / 2);
  const open = i % 2;
  objects.push(defineObject(
    201 + objects.length, `${STYLES[i][0]} petal junction`, 'Point-Joined Surfaces', dimension,
    `Join ${count} tapered sphere charts by identifying one pole of every chart to a shared point. The lobes occupy separate angular sectors. The shared point is singular, with ${count} disjoint sheets in its punctured neighborhood. ${open ? 'Bore one chart away from the shared point.' : 'Every sheet has no free boundary.'}`,
    (mesh, quality, apertures) => petalAtlas(mesh, quality, dimension, i, count, open, apertures), i,
  ));
}

for (let i = 0; i < 10; i++) {
  const dimension = i % 2 ? 5 : 4;
  const [length, open] = handleCycles[i];
  objects.push(defineObject(
    201 + objects.length, `${STYLES[i][0]} returning handle`, 'Cyclic Surface Surgeries', dimension,
    `Start with ${length} tori. Remove and sew pairs of facing rectangles to join them in a chain. Add a returning annular bridge between the two free ends, routed through the retained hidden coordinate. This adds one handle, leaving an orientable genus-${length + 1} surface with ${open} free boundary components.`,
    (mesh, quality, apertures) => stitchedTori(mesh, quality, dimension, i, length, open, true, apertures), i,
  ));
}
