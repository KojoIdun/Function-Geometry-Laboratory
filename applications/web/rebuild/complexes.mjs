const TAU = 2 * Math.PI;
const EPSILON = 1e-8;
const PHI = (1 + Math.sqrt(5)) / 2;
const TRIANGLE_PAIRS = [[0, 1], [0, 2], [1, 2]];
const TETRAHEDRON_PAIRS = [...TRIANGLE_PAIRS, [0, 3], [1, 3], [2, 3]];
const DROP_AXIS = [1, 2, 3].map(value => value / Math.sqrt(14));

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const length = (p) => Math.hypot(p[0], p[1], p[2]);
const signs = [-1, 1];
const cube = signs.flatMap(x => signs.flatMap(y => signs.map(z => [x, y, z])));
const axes = signs.flatMap(s => [[s, 0, 0], [0, s, 0], [0, 0, s]]);
const cyclic = ([x, y, z]) => [[x, y, z], [y, z, x], [z, x, y]];
const signedTriples = (a, b) => signs.flatMap(s => signs.flatMap(t => cyclic([0, s * a, t * b])));

function polygon(count, radius = 1, start = 0) {
  return Array.from({ length: count }, (_, index) => {
    const angle = start + (TAU * index) / count;
    return [radius * Math.cos(angle), radius * Math.sin(angle)];
  });
}

function axialHull(count, skew) {
  return signs.flatMap(sign => polygon(count, 1, sign > 0 ? skew : 0).map(([x, y]) => [x, y, sign * 0.65]));
}

function center(points) {
  const average = [0, 0, 0];
  for (const point of points) {
    average[0] += point[0];
    average[1] += point[1];
    average[2] += point[2];
  }
  return average.map(value => value / points.length);
}

function cyclicOrder(indices, getPoint, normal) {
  const origin = center(indices.map(getPoint));
  const a = subtract(getPoint(indices[0]), origin);
  const normalLength = length(normal);
  const b = cross(normal, a).map(value => value / normalLength);
  return [...indices].sort((i, j) => {
    const pointA = subtract(getPoint(i), origin);
    const pointB = subtract(getPoint(j), origin);
    return Math.atan2(dot(pointA, b), dot(pointA, a)) - Math.atan2(dot(pointB, b), dot(pointB, a));
  });
}

function convexFaces(points) {
  const faces = new Map();
  for (let a = 0; a < points.length - 2; a += 1) {
    for (let b = a + 1; b < points.length - 1; b += 1) {
      for (let c = b + 1; c < points.length; c += 1) {
        let normal = cross(subtract(points[b], points[a]), subtract(points[c], points[a]));
        if (length(normal) < EPSILON) continue;
        const depths = points.map(point => dot(normal, subtract(point, points[a])));
        const positive = depths.some(depth => depth > EPSILON);
        if (positive && depths.some(depth => depth < -EPSILON)) continue;
        const indices = depths.flatMap((depth, i) => Math.abs(depth) <= EPSILON ? [i] : []);
        const key = indices.join(',');
        if (faces.has(key)) continue;
        if (positive) normal = normal.map(value => -value);
        faces.set(key, cyclicOrder(indices, i => points[i], normal));
      }
    }
  }
  return [...faces.values()];
}

function seed(name, definition, vertices) {
  const scale = 0.94 / Math.max(...vertices.map(length));
  const points = vertices.map(point => point.map(value => scale * value));
  const faces = convexFaces(points);
  const edges = new Map();
  const triangles = [];
  const centers = [];
  faces.forEach((face, f) => {
    centers.push(center(face.map(i => points[i])));
    for (let i = 0; i < face.length; i += 1) {
      const [a, b] = [face[i], face[(i + 1) % face.length]].sort((x, y) => x - y);
      const key = `${a}:${b}`;
      if (!edges.has(key)) edges.set(key, { a, b, faces: [] });
      edges.get(key).faces.push(f);
    }
    // A central fan keeps the subdivision invariant under the seed's symmetries.
    for (let i = 0; i < face.length; i += 1) {
      triangles.push([face[i], face[(i + 1) % face.length], points.length + f]);
    }
  });
  return { name, definition, points, faces, centers, edges: [...edges.values()], triangles, surface: [...points, ...centers] };
}

const SEEDS = [
  seed('Tetrahedral', 'cube corners whose sign product is +1', cube.filter(([x, y, z]) => x * y * z > 0)),
  seed('Octahedral', 'the six signed coordinate unit vectors', axes),
  seed('Cubical', 'all eight sign choices of (1,1,1)', cube),
  seed('Icosahedral', 'cyclic permutations of (0,±1,±φ), with independent signs and φ=(1+√5)/2', signedTriples(1, PHI)),
  seed('Dodecahedral', 'cube corners and cyclic permutations of (0,±1/φ,±φ), with independent signs and φ=(1+√5)/2', [...cube, ...signedTriples(1 / PHI, PHI)]),
  seed('Triangular-prism', 'two aligned regular triangles of radius 1 at z=±0.65', axialHull(3, 0)),
  seed('Hexagonal-prism', 'two aligned regular hexagons of radius 1 at z=±0.65', axialHull(6, 0)),
  seed('Square-antiprism', 'two regular squares of radius 1 at z=±0.65, with the upper square turned π/4', axialHull(4, Math.PI / 4)),
  seed('Cuboctahedral', 'cyclic permutations of (0,±1,±1) with independent signs', signedTriples(1, 1)),
  seed('Rhombic-dodecahedral', 'cube corners and the six signed coordinate vectors of length 2', [...cube, ...axes.map(point => point.map(value => 2 * value))]),
];

function complex() {
  return { points: [], faces: [], cells: [] };
}

function pointAt(target, point, w = 0, q = 0, scale = 1) {
  const index = target.points.length;
  target.points.push([scale * point[0], scale * point[1], scale * point[2], w, q]);
  return index;
}

function layer(target, points, w = 0, q = 0, scale = 1) {
  return points.map(point => pointAt(target, point, w, q, scale));
}

function quadrilateral(faces, a, b, c, d) {
  faces.push([a, b, c], [a, c, d]);
}

function prism(cells, triangle, lower, upper) {
  const [a, b, c] = [...triangle].sort((x, y) => x - y);
  cells.push(
    [lower[a], lower[b], lower[c], upper[c]],
    [lower[a], lower[b], upper[b], upper[c]],
    [lower[a], upper[a], upper[b], upper[c]],
  );
}

function suspendedPanels(seedShape) {
  const target = complex();
  for (const scale of [1, 0.48]) {
    const base = layer(target, seedShape.surface, 0, 0, scale);
    for (const depth of [-0.92, 0.92]) {
      const tip = pointAt(target, [0, 0, 0], scale * depth);
      for (const face of seedShape.triangles) target.cells.push([...face.map(i => base[i]), tip]);
    }
  }
  return target;
}

function prismSeams(seedShape) {
  const target = complex();
  const lower = layer(target, seedShape.surface, -0.78, 0, 0.72);
  const waist = layer(target, seedShape.surface, 0, 0, 1.10);
  const upper = layer(target, seedShape.surface, 0.78, 0, 0.88);
  for (const face of seedShape.triangles) {
    prism(target.cells, face, lower, waist);
    prism(target.cells, face, waist, upper);
  }
  return target;
}

function apertureBelts(seedShape) {
  const target = complex();
  const count = 5;
  const depths = [...polygon(count, 0.90), ...polygon(count, 0.42)];
  const layers = seedShape.points.map(point => depths.map(([w, q]) => pointAt(target, point, w, q)));
  const annulus = [];
  for (let i = 0; i < count; i += 1) {
    const j = (i + 1) % count;
    quadrilateral(annulus, i, j, count + j, count + i);
  }
  for (const { a, b } of seedShape.edges) {
    for (const face of annulus) prism(target.cells, face, layers[a], layers[b]);
  }
  return target;
}

function polarRails(seedShape) {
  const target = complex();
  const levels = polygon(5, 0.88).map(([w, q]) => layer(target, seedShape.points, w, q));
  for (const { a, b } of seedShape.edges) {
    for (let i = 0; i < levels.length; i += 1) {
      const lower = levels[i];
      const upper = levels[(i + 1) % levels.length];
      quadrilateral(target.faces, lower[a], lower[b], upper[b], upper[a]);
    }
  }
  return target;
}

function freeChambers(seedShape) {
  const target = complex();
  const base = layer(target, seedShape.points);
  const rim = polygon(7, 0.94).map(([w, q]) => pointAt(target, [0, 0, 0], w, q));
  for (const { a, b } of seedShape.edges) {
    for (let i = 0; i < rim.length; i += 1) {
      target.cells.push([base[a], base[b], rim[i], rim[(i + 1) % rim.length]]);
    }
  }
  return target;
}

function windowCollars(seedShape) {
  const target = complex();
  const base = layer(target, seedShape.points);
  seedShape.faces.forEach((face, f) => {
    const pivot = seedShape.centers[f];
    const innerPoints = face.map(i => pivot.map((coordinate, j) => coordinate + 0.52 * (seedShape.points[i][j] - coordinate)));
    for (const [w, q] of polygon(3, 0.78)) {
      const inner = layer(target, innerPoints, w, q);
      for (let i = 0; i < face.length; i += 1) {
        const j = (i + 1) % face.length;
        quadrilateral(target.faces, base[face[i]], base[face[j]], inner[j], inner[i]);
      }
    }
  });
  return target;
}

function flagSails(seedShape) {
  const target = complex();
  const base = layer(target, seedShape.points);
  const apexLayers = [-0.86, 0.86].map(w => layer(target, seedShape.centers, w, 0, 1.05));
  for (const { a, b, faces } of seedShape.edges) {
    for (const apices of apexLayers) {
      for (const f of faces) target.faces.push([base[a], base[b], apices[f]]);
    }
  }
  return target;
}

function faceWheels(seedShape) {
  const target = complex();
  const rim = polygon(6, 0.85).map(([w, q]) => layer(target, seedShape.surface, w, q));
  for (const face of seedShape.triangles) {
    for (let i = 0; i < rim.length; i += 1) prism(target.cells, face, rim[i], rim[(i + 1) % rim.length]);
  }
  return target;
}

function ridgeBridges(seedShape) {
  const target = complex();
  const base = layer(target, seedShape.points);
  const lifted = polygon(4, 0.90, Math.PI / 4).map(([w, q]) => layer(target, seedShape.centers, w, q));
  for (const { a, b, faces: [f, g] } of seedShape.edges) {
    const midpoint = pointAt(target, center([seedShape.centers[f], seedShape.centers[g]]));
    for (let i = 0; i < lifted.length; i += 1) {
      target.cells.push([base[a], base[b], midpoint, lifted[i][f]],
        [base[a], base[b], midpoint, lifted[(i + 2) % lifted.length][g]]);
    }
  }
  return target;
}

function cellularBook(seedShape) {
  const target = complex();
  const spine = layer(target, seedShape.surface, 0, 0, 0.82);
  const covers = polygon(3, 0.98).map(([w, q]) => layer(target, seedShape.surface, w, q));
  for (const face of seedShape.triangles) {
    for (const cover of covers) prism(target.cells, face, spine, cover);
  }
  return target;
}

const FAMILIES = [
  {
    name: 'Nested double-cone sections', title: 'nested double-cone section', dimension: 4, make: suspendedPanels,
    definition: 'Triangulate each seed facet with its centroid. Place the triangles at w=0 and join each to either tip (0,0,0,±0.92), giving two cones over the boundary with a common equator. Include a second copy of the shell scaled by 0.48 about the origin. A central section meets both nested shells. A section near a depth extremum loses the inner shell.',
  },
  {
    name: 'Three-level facet lofts', title: 'three-level facet loft', dimension: 4, make: prismSeams,
    definition: 'Cone each facet perimeter to its centroid. Make aligned layers of that boundary at w=−0.78,0,0.78 with spatial scales 0.72,1.10,0.88. Join matching triangular faces across both consecutive layers by triangular frusta.',
  },
  {
    name: 'Annular edge complexes', title: 'annular edge complex', dimension: 5, make: apertureBelts,
    definition: 'In the orthogonal (w,q) plane take the closed annulus between concentric regular pentagons of circumradii 0.42 and 0.90, both with a vertex on the positive w-axis. Multiply each seed edge by the annulus, identifying products along common edge endpoints.',
  },
  {
    name: 'Polygonal edge rails', title: 'pentagonal edge rail', dimension: 5, make: polarRails, shadow: true,
    definition: 'Multiply the seed edge graph by the boundary of the regular pentagon of radius 0.88 in the (w,q) plane with a vertex on the positive w-axis. Its sheets are edge-by-edge rectangles and meet in pentagonal junctions at seed vertices.',
  },
  {
    name: 'Free-sum edge cells', title: 'free-sum edge cell', dimension: 5, make: freeChambers,
    definition: 'Put the seed edge graph at w=q=0. In the orthogonal depth plane place a regular heptagonal boundary of radius 0.94 with a vertex on the positive w-axis. Form one tetrahedron from the endpoints of each seed edge and the endpoints of each heptagon edge.',
  },
  {
    name: 'Windowed facet collars', title: 'windowed facet collar', dimension: 5, make: windowCollars, shadow: true,
    definition: 'For each seed facet keep its perimeter at w=q=0. Scale that polygon by 0.52 about its centroid and place three copies at the vertices of an equilateral depth triangle of radius 0.78, one on the positive w-axis. Join each inner perimeter to the outer perimeter with trapezoidal strips, leaving their centers empty.',
  },
  {
    name: 'Edge–facet incidence sails', title: 'edge–facet incidence sail', dimension: 4, make: flagSails, shadow: true,
    definition: 'Put the seed edges at w=0. For each edge–facet incidence add the two triangles spanned by the ends of the edge and the corresponding facet centroid scaled by 1.05 at w=±0.86. Four sheets meet at every seed edge.',
  },
  {
    name: 'Hexagonal facet products', title: 'hexagonal facet product', dimension: 5, make: faceWheels,
    definition: 'Multiply the seed boundary by the edge cycle of the regular hexagon of radius 0.85 in the orthogonal (w,q) plane, with a vertex on the positive w-axis. Centroid-fan facet triangles times hexagon edges give triangular prism cells. The source has topology S²×S¹.',
  },
  {
    name: 'Opposite rim ridge cells', title: 'opposite rim ridge cell', dimension: 5, make: ridgeBridges,
    definition: 'Place the seed edge graph at w=q=0. For each edge use the centroids of its two incident facets. Place the centroids at opposite vertices of a depth-plane square of radius 0.90 turned π/4, and form tetrahedra with the ends of the edge. Use all four antipodal assignments. Their shared triangle has the ends of the seed edge and the midpoint of the centroids as its vertices.',
  },
  {
    name: 'Three-page facet complexes', title: 'three-page facet complex', dimension: 5, make: cellularBook,
    definition: 'Start with the seed boundary scaled by 0.82 at w=q=0. Put three full-size copies at the vertices of the equilateral depth triangle of radius 0.98 with a vertex on the positive w-axis. Match facets along each radial segment from the scaled boundary to its copy, creating three 3D pages attached to one common 2D spine.',
  },
];

function rotatedPoints(points, dimension, phase, orientation, shadow) {
  const angle = phase * TAU;
  const depthAngle = angle + orientation;
  const cosineDepth = Math.cos(depthAngle);
  const sineDepth = Math.sin(depthAngle);
  const tilt = 0.45 + 0.20 * Math.sin(depthAngle + 0.6);
  const tiltCosineOffset = Math.cos(tilt) - 1;
  const tiltSine = Math.sin(tilt);
  const a = 0.57 + 0.41 * Math.sin(angle + orientation);
  const b = 0.48 * Math.cos(angle + 0.8 * orientation);
  const c = 0.30 * Math.sin(2 * angle + orientation - 0.4);
  const ca = Math.cos(a), sa = Math.sin(a);
  const cb = Math.cos(b), sb = Math.sin(b);
  const cc = Math.cos(c), sc = Math.sin(c);

  return points.map(([x, y, z, w, q], index) => {
    let h0 = w;
    if (dimension === 5) {
      h0 = w * cosineDepth + q * sineDepth;
      const discard = q * cosineDepth - w * sineDepth;
      // Tilt the discarded coordinate off the depth plane before projection.
      // This preserves area in sections through the annular product cells.
      const longitudinal = DROP_AXIS[0] * x + DROP_AXIS[1] * y + DROP_AXIS[2] * z;
      const displacement = tiltCosineOffset * longitudinal + tiltSine * discard;
      x += DROP_AXIS[0] * displacement;
      y += DROP_AXIS[1] * displacement;
      z += DROP_AXIS[2] * displacement;
    }
    const firstDepth = x * sa + h0 * ca;
    const secondDepth = y * sb + firstDepth * cb;
    const h = z * sc + secondDepth * cc;
    return [
      0.90 * (x * ca - h0 * sa),
      0.90 * (y * cb - firstDepth * sb),
      0.90 * (z * cc - secondDepth * sc),
      h, shadow ? h : h0, index,
    ];
  });
}

function appendPoint(output, point) {
  output.push(point[0], point[1], point[2], point[4]);
}

function appendTriangle(output, a, b, c) {
  if (length(cross(subtract(b, a), subtract(c, a))) <= EPSILON) return;
  appendPoint(output, a);
  appendPoint(output, b);
  appendPoint(output, c);
}

function render(target, family, recipeIndex, phase, slice) {
  const points = rotatedPoints(target.points, family.dimension, phase, recipeIndex * 0.17, family.shadow);
  let minimum = Infinity;
  let maximum = -Infinity;
  for (const p of points) {
    minimum = Math.min(minimum, p[3]);
    maximum = Math.max(maximum, p[3]);
  }
  const level = (minimum + maximum) / 2 + 0.86 * slice * (maximum - minimum);
  const distances = points.map(p => p[3] - level);
  const intersections = new Map();
  const drawnEdges = new Set();
  const triangles = [];
  const lines = [];

  function intersection(i, j) {
    const lower = Math.min(i, j);
    const upper = Math.max(i, j);
    const key = points.length + lower * points.length + upper;
    let point = intersections.get(key);
    if (!point) {
      const a = points[lower];
      const b = points[upper];
      const fraction = distances[lower] / (distances[lower] - distances[upper]);
      point = [
        a[0] + fraction * (b[0] - a[0]),
        a[1] + fraction * (b[1] - a[1]),
        a[2] + fraction * (b[2] - a[2]),
        level, a[4] + fraction * (b[4] - a[4]), key,
      ];
      intersections.set(key, point);
    }
    return point;
  }

  function cut(simplex) {
    const onPlane = simplex.filter(i => Math.abs(distances[i]) <= EPSILON).map(i => points[i]);
    if (onPlane.length === simplex.length) return onPlane;
    const pairs = simplex.length === 4 ? TETRAHEDRON_PAIRS : TRIANGLE_PAIRS;
    for (const [a, b] of pairs) {
      const i = simplex[a];
      const j = simplex[b];
      const d = distances[i];
      const e = distances[j];
      if ((d < -EPSILON && e > EPSILON) || (d > EPSILON && e < -EPSILON)) onPlane.push(intersection(i, j));
    }
    return onPlane;
  }

  function segment(a, b) {
    if (length(subtract(a, b)) <= EPSILON) return;
    const key = a[5] < b[5] ? `${a[5]}:${b[5]}` : `${b[5]}:${a[5]}`;
    if (drawnEdges.has(key)) return;
    drawnEdges.add(key);
    appendPoint(lines, a);
    appendPoint(lines, b);
  }

  function outline(ring) {
    if (ring.length < 2) return;
    for (let i = 0; i < ring.length; i += 1) segment(ring[i], ring[(i + 1) % ring.length]);
  }

  for (const face of target.faces) {
    const [a, b, c] = face.map(i => points[i]);
    appendTriangle(triangles, a, b, c);
    outline(cut(face));
  }

  for (const cell of target.cells) {
    const ring = cut(cell);
    if (ring.length < 3) {
      outline(ring);
      continue;
    }
    const [a, b, c, d] = ring;
    if (ring.length === 4 && cell.every(i => Math.abs(distances[i]) <= EPSILON)) {
      for (const face of [[a, b, c], [a, b, d], [a, c, d], [b, c, d]]) {
        appendTriangle(triangles, ...face);
        outline(face);
      }
      continue;
    }
    if (ring.length === 4) {
      const vectors = [subtract(b, a), subtract(c, a), subtract(d, a)];
      const normals = TRIANGLE_PAIRS.map(([i, j]) => cross(vectors[i], vectors[j]));
      normals.sort((first, second) => length(second) - length(first));
      const normal = normals[0];
      if (length(normal) <= EPSILON) {
        outline(ring);
        continue;
      }
      const order = cyclicOrder([0, 1, 2, 3], i => ring[i], normal);
      const polygon = order.map(i => ring[i]);
      const [j, k, l, m] = polygon;
      appendTriangle(triangles, j, k, l);
      appendTriangle(triangles, j, l, m);
      outline(polygon);
    } else {
      appendTriangle(triangles, a, b, c);
      outline(ring);
    }
  }

  return { triangles: new Float32Array(triangles), lines: new Float32Array(lines) };
}

export const objects = FAMILIES.flatMap((family, recipeIndex) => SEEDS.map((seedShape, seedIndex) => {
  const { dimension, name, title, definition, make, shadow } = family;
  const seedDescription = `Take the convex hull of ${seedShape.definition}. Scale it to circumradius 0.94. Its seed has ${seedShape.points.length} vertices, ${seedShape.edges.length} edges and ${seedShape.faces.length} facets. `;
  const orientation = (recipeIndex * 0.17).toFixed(2);
  const projection = dimension === 5
    ? `Let τ=2πt and η=${orientation}. Rotate (w,q) to (h₀,k) by setting h₀=w cos(τ+η)+q sin(τ+η) and k=−w sin(τ+η)+q cos(τ+η). Tilt k into the spatial unit direction (1,2,3)/√14 by 0.45+0.20 sin(τ+η+0.6) and drop the perpendicular coordinate. `
    : `Let τ=2πt, η=${orientation} and h₀=w. `;
  const transform = 'Successively rotate each spatial axis with depth, leaving the previous spatial coordinates fixed. The angles for x,y,z are 0.57+0.41 sin(τ+η), 0.48 cos(τ+0.8η) and 0.30 sin(2τ+η−0.4). If m and M are the extrema of the resulting fourth coordinate h, cut at (m+M)/2+0.86·slice·(M−m). ';
  const operation = shadow
    ? 'Draw the orthographic 3D sheet with transformed fourth coordinate h as depth color. The bright lines are its exact intersection with the movable fourth-coordinate plane.'
    : 'Intersect the tetrahedra with a movable fourth-coordinate plane and triangulate the resulting polygons. Color the section by h₀, the retained depth before the 4D rotation.';
  let source;
  return {
    id: 301 + recipeIndex * SEEDS.length + seedIndex,
    title: `${seedShape.name} ${title}`,
    family: name,
    dimension,
    representation: shadow ? 'mesh' : 'complex',
    construction: `${seedDescription}${definition} ${projection}${transform}${operation}`,
    build(phase, slice, _quality) {
      source ??= make(seedShape);
      return render(source, family, recipeIndex, phase, slice);
    },
  };
}));
