import { sampleFamilies01To05 } from './families-01-05.mjs';
import { sampleFamilies06To10 } from './families-06-10.mjs';
import { sampleFamilies11To15 } from './families-11-15.mjs';
import { sampleFamilies16To20 } from './families-16-20.mjs';
import { projector } from './projection.mjs';

const samplers = [
  sampleFamilies01To05,
  sampleFamilies06To10,
  sampleFamilies11To15,
  sampleFamilies16To20,
];
const signs = [-1, 1];
const permutations = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];
const supportSampleCount = 512;
const thumbnailModels = new Map();
const detailModels = new Map();
const supportCache = new Map();
const groupCache = new Map();

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function unit(vector) {
  const length = Math.hypot(...vector);
  return vector.map((value) => value / length);
}

function cross([x, y, z], [u, v, w]) {
  return [y * w - z * v, z * u - x * w, x * v - y * u];
}

function vertexFrame(vertex, neighbor) {
  const projection = dot(vertex, neighbor);
  const tangent = unit(neighbor.map((value, i) => value - projection * vertex[i]));
  return [vertex, tangent, cross(vertex, tangent)];
}

function frameRows([u, v, w]) {
  return u.map((entry, i) => [entry, v[i], w[i]]);
}

function makeIcosahedralGroup() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const vertices = [];
  for (const a of signs) {
    for (const b of signs) {
      vertices.push(unit([0, a, b * phi]), unit([a, b * phi, 0]), unit([b * phi, 0, a]));
    }
  }
  const edgeDot = 1 / Math.sqrt(5);
  const areAdjacent = (a, b) => Math.abs(dot(a, b) - edgeDot) < 1e-10;
  const base = vertices[0];
  const baseFrame = frameRows(vertexFrame(base, vertices.find((vertex) => areAdjacent(base, vertex))));
  const matrices = [];
  for (const vertex of vertices) {
    for (const neighbor of vertices) {
      if (areAdjacent(vertex, neighbor)) {
        const frame = frameRows(vertexFrame(vertex, neighbor));
        const rotation = frame.flatMap((row) => baseFrame.map((baseRow) => dot(row, baseRow)));
        matrices.push(rotation, rotation.map((entry) => -entry));
      }
    }
  }
  return { vertices, matrices };
}

function signedPermutationMatrices(evenSignFlips) {
  const matrices = [];
  for (const permutation of permutations) {
    for (const x of signs) {
      for (const y of signs) {
        for (const z of signs) {
          if (!evenSignFlips || x * y * z === 1) {
            const matrix = new Float64Array(9);
            matrix[permutation[0]] = x;
            matrix[3 + permutation[1]] = y;
            matrix[6 + permutation[2]] = z;
            matrices.push(matrix);
          }
        }
      }
    }
  }
  return matrices;
}

function axialMatrices(order, reflectPlane, flipHeight) {
  const matrices = [];
  const planeSigns = reflectPlane ? [1, -1] : [1];
  const heightSigns = flipHeight ? [1, -1] : [1];
  for (let k = 0; k < order; k += 1) {
    const angle = 2 * Math.PI * k / order;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    for (const planeSign of planeSigns) {
      for (const heightSign of heightSigns) {
        matrices.push([c, -s * planeSign, 0, s, c * planeSign, 0, 0, 0, heightSign]);
      }
    }
  }
  return matrices;
}

const icosahedral = makeIcosahedralGroup();
const octahedral = signedPermutationMatrices(false);
const tetrahedral = signedPermutationMatrices(true);

function spatialGroup(family, variant) {
  switch (family) {
    case 2:
    case 20:
      return icosahedral.matrices;
    case 4:
    case 14:
    case 17:
      return tetrahedral;
    case 13:
    case 16:
    case 18: {
      const index = Math.floor(variant / 5);
      const key = family * 5 + index;
      if (!groupCache.has(key)) {
        const matrices = family === 13
          ? axialMatrices(5 + index, true, false)
          : family === 16
            ? axialMatrices(6 + index, false, true)
            : axialMatrices(6 + 2 * index, true, true);
        groupCache.set(key, matrices);
      }
      return groupCache.get(key);
    }
    default:
      return octahedral;
  }
}

function seededRandom(key) {
  let state = 2166136261;
  for (const character of String(key)) {
    state = Math.imul(state ^ character.codePointAt(0), 16777619);
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleSummary(positions) {
  let radiusSquared = 0;
  let spatialSquared = 0;
  let depthSquared = 0;
  for (let i = 0; i < positions.length; i += 5) {
    const spatial = positions[i] ** 2 + positions[i + 1] ** 2 + positions[i + 2] ** 2;
    const depth = positions[i + 3] ** 2 + positions[i + 4] ** 2;
    radiusSquared = Math.max(radiusSquared, spatial + depth);
    spatialSquared = Math.max(spatialSquared, spatial);
    depthSquared = Math.max(depthSquared, depth);
  }
  return { radiusSquared, spatialSquared, depthSquared };
}

function getSupport(item, family, sampler) {
  if (!supportCache.has(item.id)) {
    const support = new Float32Array(5 * supportSampleCount);
    const exact = sampler(family, item.variant, support, seededRandom(`${item.id}/support`));
    supportCache.set(item.id, { ...sampleSummary(support), exact });
  }
  return supportCache.get(item.id);
}

function angularMoment(family, x, y, z, s, t) {
  const depthFourth = (s * s + t * t) ** 4;
  const spatialMoment = x ** 8 + y ** 8 + z ** 8;
  switch (family) {
    case 2:
    case 20: {
      let directionalMoment = 0;
      for (const [vx, vy, vz] of icosahedral.vertices) {
        directionalMoment += (vx * x + vy * y + vz * z) ** 8;
      }
      return depthFourth + directionalMoment / icosahedral.vertices.length;
    }
    case 4:
    case 15:
      return depthFourth + spatialMoment;
    case 13:
    case 16:
      return (x * x + y * y) ** 4 + z ** 8 + depthFourth;
    case 18:
      return (x * x + y * y) ** 4 + z ** 8 + s ** 8 + t ** 8;
    default:
      return spatialMoment + s ** 8 + t ** 8;
  }
}

export function getModel(item, sampleCount) {
  const smallModel = sampleCount <= 4096;
  const modelCache = smallModel ? thumbnailModels : detailModels;
  const modelLimit = smallModel ? 48 : 8;
  const key = `${item.id}/${sampleCount}`;
  if (modelCache.has(key)) {
    const model = modelCache.get(key);
    modelCache.delete(key);
    modelCache.set(key, model);
    return model;
  }

  const family = item.familyNumber + 1;
  const matrices = spatialGroup(family, item.variant);
  const orbitSize = matrices.length;
  const base = new Float32Array(5 * Math.floor(sampleCount / orbitSize));
  const sampler = samplers[Math.floor((family - 1) / 5)];
  const exactDepth = sampler(family, item.variant, base, seededRandom(`${item.id}/points`));
  const support = getSupport(item, family, sampler);
  const radiusSquared = support.radiusSquared;
  const radiusEighth = radiusSquared ** 4;
  const spatialRadius = Math.sqrt(support.spatialSquared);
  const exact = exactDepth ?? support.exact;
  const depthRadius = exact ?? Math.sqrt(support.depthSquared);
  const count = base.length / 5 * orbitSize;
  const positions = new Float32Array(count * 5);
  const weights = new Float32Array(count * 2);
  let positionIndex = 0;
  let weightIndex = 0;

  // Keep points from the same orbit consecutive. They have identical
  // deformation weights and identical projected depth.
  for (let offset = 0; offset < base.length; offset += 5) {
    const x = base[offset];
    const y = base[offset + 1];
    const z = base[offset + 2];
    const s = base[offset + 3];
    const t = base[offset + 4];
    const rSquared = x * x + y * y + z * z + s * s + t * t;
    const a = angularMoment(family, x, y, z, s, t) / (radiusEighth + rSquared ** 4);
    const b = rSquared / (radiusSquared + rSquared);
    for (const matrix of matrices) {
      positions[positionIndex++] = matrix[0] * x + matrix[1] * y + matrix[2] * z;
      positions[positionIndex++] = matrix[3] * x + matrix[4] * y + matrix[5] * z;
      positions[positionIndex++] = matrix[6] * x + matrix[7] * y + matrix[8] * z;
      positions[positionIndex++] = s;
      positions[positionIndex++] = t;
      weights[weightIndex++] = a;
      weights[weightIndex++] = b;
    }
  }

  const model = {
    positions,
    weights,
    count,
    orbitSize,
    depthRadius,
    depthRadiusExact: exact !== undefined,
    spatialRadius,
  };
  modelCache.set(key, model);
  if (modelCache.size > modelLimit) {
    modelCache.delete(modelCache.keys().next().value);
  }
  return model;
}

export function deformationCoefficients(_item, phase, strength) {
  return [
    0.78 * strength * Math.sin(Math.PI * phase) ** 2,
    0.25 * strength * Math.sin(2 * Math.PI * phase) ** 2,
  ];
}

export function measure(model, item, phase, strength, sliceFraction, bandFraction) {
  const histogram = new Uint32Array(32);
  if (model.count === 0) {
    return { minimum: 0, maximum: 0, center: 0, width: 0.005, count: 0, samples: 0, histogram };
  }

  const project = projector(item, phase);
  const [a, b] = deformationCoefficients(item, phase, strength);
  const output = new Float64Array(4);
  const depths = new Float64Array(model.count / model.orbitSize);
  const { positions, weights, orbitSize } = model;
  let minimum = Infinity;
  let maximum = -Infinity;
  for (let index = 0; index < depths.length; index += 1) {
    const position = index * orbitSize * 5;
    const weight = index * orbitSize * 2;
    const scale = 1 + a * weights[weight] + b * weights[weight + 1];
    project(
      scale * positions[position],
      scale * positions[position + 1],
      scale * positions[position + 2],
      scale * positions[position + 3],
      scale * positions[position + 4],
      model.depthRadius,
      output,
    );
    const depth = output[3];
    depths[index] = depth;
    minimum = Math.min(minimum, depth);
    maximum = Math.max(maximum, depth);
  }

  const span = maximum - minimum;
  const center = minimum + sliceFraction * span;
  const width = Math.max(0.005, bandFraction * span / 2);
  let count = 0;
  for (const depth of depths) {
    const fraction = span === 0 ? 0.5 : (depth - minimum) / span;
    const bin = Math.min(histogram.length - 1, Math.floor(fraction * histogram.length));
    histogram[bin] += orbitSize;
    if (Math.abs(depth - center) <= width) {
      count += orbitSize;
    }
  }
  return { minimum, maximum, center, width, count, samples: model.count, histogram };
}
