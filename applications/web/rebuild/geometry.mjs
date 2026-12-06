const TAU = 2 * Math.PI;
const CORNERS = [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
const TETS = [[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
const VOID = new Float32Array(0);

export function sliceDepth(level) {
  return (level - 0.5) * 1.06;
}

function intersect(a, b) {
  const f = a[4] / (a[4] - b[4]);
  return [
    a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1]),
    a[2] + f * (b[2] - a[2]), a[3] + f * (b[3] - a[3]),
    a[5] + f * (b[5] - a[5]), a[6] + f * (b[6] - a[6]), a[7] + f * (b[7] - a[7]),
  ];
}

function triangle(a, b, c, output, normals) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  const outward = (uy * vz - uz * vy) * a[4] + (uz * vx - ux * vz) * a[5] + (ux * vy - uy * vx) * a[6];
  const vertices = outward < 0 ? [a, c, b] : [a, b, c];
  for (const p of vertices) {
    output.push(p[0], p[1], p[2], p[3]);
    normals.push(p[4], p[5], p[6]);
  }
}

function fieldMesh(item, phase, level, quality, band, strength) {
  // Coordinates are the three free coordinates of an affine section in R4/R5.
  // Carry the eliminated coordinates into the vertex color attribute.
  const axis = TAU * phase;
  const cosine = Math.cos(axis), sine = Math.sin(axis);
  const center = sliceDepth(level);
  const tilt = strength * (.11 + .28 * band);
  const low = -1.42;
  const n = quality + 1;
  const plane = n * n;
  const step = -2 * low / quality;
  const values = new Float32Array(n * plane);
  const depths = new Float32Array(values.length);
  for (let k = 0, index = 0; k < n; k++) {
    const z = low + k * step;
    for (let j = 0; j < n; j++) {
      const y = low + j * step;
      for (let i = 0; i < n; i++, index++) {
        const x = low + i * step;
        const w = center + tilt * (cosine * x + sine * y);
        const v = item.dimension === 5 ? .17 * Math.sin(axis + .7) + .19 * (z * cosine - x * sine) : 0;
        values[index] = item.field(x, y, z, w, v, phase);
        depths[index] = w + .63 * v;
      }
    }
  }

  const triangles = [], normals = [];
  const offsets = CORNERS.map(([i,j,k]) => i + n*j + plane*k);
  const corners = CORNERS.map(() => new Float64Array(8));
  for (let k = 0; k < quality; k++) {
    for (let j = 0; j < quality; j++) {
      for (let i = 0; i < quality; i++) {
        const index = i + j * n + k * plane;
        let count = 0;
        for (const offset of offsets) count += values[index + offset] < 0;
        if (count === 0 || count === 8) continue;
        for (let c = 0; c < 8; c++) {
          const [di,dj,dk] = CORNERS[c];
          const at = index + offsets[c];
          const target = corners[c];
          target[0] = low + (i + di) * step;
          target[1] = low + (j + dj) * step;
          target[2] = low + (k + dk) * step;
          target[3] = depths[at];
          target[4] = values[at];
          target[5] = values[at + (i + di < quality ? 1 : 0)] - values[at - (i + di > 0 ? 1 : 0)];
          target[6] = values[at + (j + dj < quality ? n : 0)] - values[at - (j + dj > 0 ? n : 0)];
          target[7] = values[at + (k + dk < quality ? plane : 0)] - values[at - (k + dk > 0 ? plane : 0)];
        }
        for (const tet of TETS) {
          const inner = [], outer = [];
          for (const c of tet) (corners[c][4] < 0 ? inner : outer).push(corners[c]);
          if (!inner.length || !outer.length) continue;
          if (inner.length === 1 || outer.length === 1) {
            const [a, ring] = inner.length === 1 ? [inner[0], outer] : [outer[0], inner];
            triangle(intersect(a,ring[0]), intersect(a,ring[1]), intersect(a,ring[2]), triangles, normals);
          } else {
            const a = intersect(inner[0],outer[0]), b = intersect(inner[0],outer[1]);
            const c = intersect(inner[1],outer[0]), d = intersect(inner[1],outer[1]);
            triangle(a,b,c,triangles,normals);
            triangle(b,d,c,triangles,normals);
          }
        }
      }
    }
  }
  return {triangles: new Float32Array(triangles), normals: new Float32Array(normals), lines: VOID};
}

export function buildGeometry(item, state, quality) {
  const {level, band, strength} = state;
  const phase = ((state.phase % 1) + 1) % 1;
  if (item.field) {
    const geometry = fieldMesh(item, phase, level, quality, band, strength);
    return geometry.triangles.length || quality >= 26 ? geometry : fieldMesh(item, phase, level, 26, band, strength);
  }
  const mesh = item.build(phase, sliceDepth(level), quality);
  return {triangles: mesh.triangles ?? VOID, lines: mesh.lines ?? VOID, normals: mesh.normals ?? VOID};
}

export function geometryStats(geometry) {
  if (!geometry) return {minimum:0, maximum:0, count:0, histogram: []};
  const array = geometry.triangles.length ? geometry.triangles : geometry.lines;
  const stride = geometry.triangles.length ? 12 : 8;
  let minimum = Infinity, maximum = -Infinity;
  for (let i = 3; i < array.length; i += stride) {
    minimum = Math.min(minimum, array[i]);
    maximum = Math.max(maximum, array[i]);
  }
  if (!array.length) return {minimum:0, maximum:0, count:0, histogram: []};
  const histogram = new Uint32Array(32);
  const span = Math.max(1e-6, maximum - minimum);
  for (let i = 3; i < array.length; i += stride) {
    histogram[Math.min(31, Math.floor(32 * (array[i] - minimum) / span))]++;
  }
  return {minimum, maximum, histogram, count: array.length / stride};
}
