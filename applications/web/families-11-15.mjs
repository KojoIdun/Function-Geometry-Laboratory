const TAU = 2 * Math.PI;
const WEB_RADIUS = 0.016;
const CHAMBER_RADIUS = 0.18;
const CORRIDOR_RADII = [0.04, 0.065, 0.09, 0.115, 0.14];
const BOW_HEIGHTS = [0.18, 0.28, 0.38, 0.48, 0.58];
const latticeCache = new Map();

function makeLattice(shell) {
  const chambers = [];
  const corridors = [];
  for (let index = 0; index < 5 ** 5; index++) {
    let code = index;
    const point = [];
    for (let axis = 0; axis < 5; axis++) {
      point.push(code % 5 - 2);
      code = Math.floor(code / 5);
    }
    const norm = point.reduce((sum, coordinate) => sum + Math.abs(coordinate), 0);
    if (norm !== shell && norm !== shell + 1) continue;

    chambers.push(point);
    for (let axis = 0; axis < 5; axis++) {
      const value = point[axis];
      const adjacentNorm = norm - Math.abs(value) + Math.abs(value + 1);
      if (value < 2 && (adjacentNorm === shell || adjacentNorm === shell + 1)) {
        corridors.push({ start: point, axis });
      }
    }
  }
  return { chambers, corridors };
}

function signedUnit(random) {
  return 2 * random() - 1;
}

function fillBoxOffsets(offsets, random) {
  const face = random() < 0.72 ? Math.floor(random() * offsets.length) : -1;
  for (let axis = 0; axis < offsets.length; axis++) {
    offsets[axis] = axis === face ? (random() < 0.5 ? -1 : 1) : signedUnit(random);
  }
}

function writeLatticeShell(output, random, i, j) {
  const shell = 3 + i;
  if (!latticeCache.has(shell)) latticeCache.set(shell, makeLattice(shell));
  const { chambers, corridors } = latticeCache.get(shell);
  const corridorRadius = CORRIDOR_RADII[j];
  const offsets = new Float64Array(5);
  for (let point = 0; point < output.length; point += 5) {
    const inCorridor = random() < 0.52;
    const features = inCorridor ? corridors : chambers;
    const feature = features[Math.floor(random() * features.length)];
    const base = inCorridor ? feature.start : feature;
    const corridorAxis = inCorridor ? feature.axis : -1;
    const radius = inCorridor ? corridorRadius : CHAMBER_RADIUS;
    fillBoxOffsets(offsets, random);
    for (let axis = 0; axis < 5; axis++) {
      const halfLength = axis === corridorAxis ? 0.5 : 0;
      output[point + axis] = base[axis] + halfLength + (halfLength + radius) * offsets[axis];
    }
  }
  return Math.SQRT2 * (2 + CHAMBER_RADIUS);
}

function makeWebRoutes() {
  const routes = [];
  for (let first = 0; first < 5; first++) {
    for (let second = first + 1; second < 5; second++) {
      for (let bow = 0; bow < 5; bow++) {
        if (bow === first || bow === second) continue;
        const spare = [0, 1, 2, 3, 4].find(axis => axis !== first && axis !== second && axis !== bow);
        routes.push({ first, second, bow, spare });
      }
    }
  }
  return routes;
}

const WEB_ROUTES = makeWebRoutes();

function fillNormal(vector, random) {
  for (let axis = 0; axis < 5; axis += 2) {
    const radius = Math.sqrt(-2 * Math.log(Math.max(Number.MIN_VALUE, random())));
    const angle = TAU * random();
    vector[axis] = radius * Math.cos(angle);
    if (axis < 4) vector[axis + 1] = radius * Math.sin(angle);
  }
}

function writeBowedWeb(output, random, i, j) {
  const amplitude = BOW_HEIGHTS[i];
  const power = 1 + j;
  const normal = new Float64Array(5);
  for (let point = 0; point < output.length; point += 5) {
    const { first, second, bow, spare } = WEB_ROUTES[Math.floor(random() * WEB_ROUTES.length)];
    const firstSign = random() < 0.5 ? -1 : 1;
    const secondSign = random() < 0.5 ? -1 : 1;
    const bowSign = random() < 0.5 ? -1 : 1;
    const angle = Math.PI * random() / 2;
    const wave = Math.sin(2 * angle);
    const firstCoord = firstSign * Math.cos(angle);
    const secondCoord = secondSign * Math.sin(angle);
    const bowCoord = bowSign * amplitude * wave ** power;
    fillNormal(normal, random);

    const surface = random() < 0.7;
    if (surface) {
      const firstSlope = -firstSign * Math.sin(angle);
      const secondSlope = secondSign * Math.cos(angle);
      const bowSlope = 2 * bowSign * amplitude * power * wave ** (power - 1) * Math.cos(2 * angle);
      const factor = (
        normal[first] * firstSlope + normal[second] * secondSlope + normal[bow] * bowSlope
      ) / (1 + bowSlope ** 2);
      normal[first] -= factor * firstSlope;
      normal[second] -= factor * secondSlope;
      normal[bow] -= factor * bowSlope;
    }
    const normalLength = Math.hypot(...normal);
    const radius = surface ? WEB_RADIUS : WEB_RADIUS * random() ** 0.2;
    for (let axis = 0; axis < 5; axis++) {
      output[point + axis] = normalLength > 0 ? radius * normal[axis] / normalLength : 0;
    }
    if (normalLength === 0) output[point + spare] = radius;
    output[point + first] += firstCoord;
    output[point + second] += secondCoord;
    output[point + bow] += bowCoord;
  }

  // Depth reaches 1 when the two endpoint axes are the two depth axes. A
  // depth view through one endpoint and the bow can exceed 1 only at p=1.
  const excess = power === 1 ? Math.max(0, 4 * amplitude ** 2 - 1) : 0;
  return Math.sqrt(1 + excess ** 2 / (16 * amplitude ** 2)) + WEB_RADIUS;
}

function writeDihedralTorus(output, random, i, j) {
  const order = 5 + i;
  const amplitude = 0.10 + 0.05 * j;
  const offsets = new Float64Array(3);
  for (let point = 0; point < output.length; point += 5) {
    const alpha = TAU * random();
    const beta = TAU * random();
    const alphaWave = Math.cos(order * alpha);
    const betaWave = Math.cos(order * beta);
    fillBoxOffsets(offsets, random);
    const r = 1 + amplitude * betaWave + 0.035 * offsets[0];
    const rho = 1 + amplitude * alphaWave + 0.035 * offsets[1];
    output[point] = r * Math.cos(alpha);
    output[point + 1] = r * Math.sin(alpha);
    output[point + 2] = 0.45 * alphaWave * betaWave + 0.05 * offsets[2];
    output[point + 3] = rho * Math.cos(beta);
    output[point + 4] = rho * Math.sin(beta);
  }
  return 1 + amplitude + 0.035;
}

function writeSignedProductShell(output, random, i, j) {
  const amplitude = 0.10 + 0.05 * i;
  const productWeight = 2 + 2 * j;
  const offsets = new Float64Array(2);
  for (let point = 0; point < output.length; point += 5) {
    const split = random();
    const firstRadius = Math.sqrt(split);
    const secondRadius = Math.sqrt(1 - split);
    const alpha = TAU * random();
    const beta = TAU * random();
    const q1 = firstRadius * Math.cos(alpha);
    const q2 = firstRadius * Math.sin(alpha);
    const q3 = secondRadius * Math.cos(beta);
    const q4 = secondRadius * Math.sin(beta);
    const product = q1 * q2 * q3 * q4;
    const sumFourth = q1 ** 4 + q2 ** 4 + q3 ** 4 + q4 ** 4;
    fillBoxOffsets(offsets, random);
    const r = 1 + amplitude * sumFourth + productWeight * product ** 2 + 0.035 * offsets[0];
    output[point] = r * q1;
    output[point + 1] = r * q2;
    output[point + 2] = r * q3;
    output[point + 3] = r * q4;
    output[point + 4] = 3.2 * product + 0.045 * offsets[1];
  }
  // For u = q4², the squared product is at most u(1-u)³/27. Over
  // the parameter grid the depth increase from that product is smaller
  // than the radial depth lost by multiplying the axis radius by √u.
  return Math.hypot(1.035 + amplitude, 0.045);
}

function writeOctahedralCorolla(output, random, i, j) {
  const order = 3 + i;
  const amplitude = 0.10 + 0.05 * j;
  const offsets = new Float64Array(2);
  for (let point = 0; point < output.length; point += 5) {
    const q3 = signedUnit(random);
    const beta = TAU * random();
    const transverseRadius = Math.sqrt(1 - q3 ** 2);
    const q1 = transverseRadius * Math.cos(beta);
    const q2 = transverseRadius * Math.sin(beta);
    const theta = TAU * random();
    const sumFourth = q1 ** 4 + q2 ** 4 + q3 ** 4;
    fillBoxOffsets(offsets, random);
    const r = 1 + amplitude * Math.cos(order * theta) + 0.04 * offsets[0];
    const rho = 0.9 + 0.54 * (sumFourth - 1 / 3) + 4.86 * (q1 * q2 * q3) ** 2 + 0.04 * offsets[1];
    output[point] = r * q1;
    output[point + 1] = r * q2;
    output[point + 2] = r * q3;
    output[point + 3] = rho * Math.cos(theta);
    output[point + 4] = rho * Math.sin(theta);
  }
  // For x+y+z=1, 9xyz ≤ xy+xz+yz, so the largest ρ is on an axis.
  return 1.30;
}

export function sampleFamilies11To15(family, variant, output, random) {
  const i = Math.floor(variant / 5);
  const j = variant % 5;
  switch (family) {
    case 11: return writeLatticeShell(output, random, i, j);
    case 12: return writeBowedWeb(output, random, i, j);
    case 13: return writeDihedralTorus(output, random, i, j);
    case 14: return writeSignedProductShell(output, random, i, j);
    case 15: return writeOctahedralCorolla(output, random, i, j);
    default: throw new RangeError(`Unsupported geometry family ${family}`);
  }
}
