const signs = [-1, 1];
const permutations = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];
const tau = 2 * Math.PI;

function signedPermutationOrbit(seed) {
  const length = Math.hypot(...seed);
  const points = [];
  for (const [i, j, k] of permutations) {
    for (const sx of signs) {
      for (const sy of signs) {
        for (const sz of signs) {
          points.push([sx * seed[i] / length, sy * seed[j] / length, sz * seed[k] / length]);
        }
      }
    }
  }
  return points;
}

function ringPoint(angle) {
  return [Math.cos(angle), Math.sin(angle)];
}

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function dot5(a, b) {
  return dot3(a, b) + a[3] * b[3] + a[4] * b[4];
}

function randomDirection(direction, random) {
  for (let i = 0; i < direction.length; i += 2) {
    const radius = Math.sqrt(-2 * Math.log(Math.max(Number.MIN_VALUE, 1 - random())));
    const angle = tau * random();
    direction[i] = radius * Math.cos(angle);
    if (i + 1 < direction.length) {
      direction[i + 1] = radius * Math.sin(angle);
    }
  }
  const norm = Math.hypot(...direction);
  if (norm === 0) {
    direction[0] = 1;
    return;
  }
  for (let i = 0; i < direction.length; i += 1) {
    direction[i] /= norm;
  }
}

function writeScaled(output, offset, vector, scale) {
  for (let i = 0; i < 5; i += 1) {
    output[offset + i] = scale * vector[i];
  }
}

const firstOrbit = signedPermutationOrbit([7, 3, 1]);
const secondOrbit = signedPermutationOrbit([6, 5, 2]);
const cardinalRing = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const diagonals = signs.flatMap((s) => signs.map((t) => [s * Math.SQRT1_2, t * Math.SQRT1_2]));

function bestTwo(points, score) {
  let bestScore = -Infinity;
  let nextScore = -Infinity;
  let bestPoint;
  let nextPoint;
  for (const point of points) {
    const value = score(point);
    if (value > bestScore) {
      nextScore = bestScore;
      nextPoint = bestPoint;
      bestScore = value;
      bestPoint = point;
    } else if (value > nextScore) {
      nextScore = value;
      nextPoint = point;
    }
  }
  return { bestScore, nextScore, bestPoint, nextPoint };
}

function topProductVertices(orbit, ring, direction) {
  const spatial = bestTwo(orbit, (point) => dot3(point, direction));
  const depth = bestTwo(ring, (point) => point[0] * direction[3] + point[1] * direction[4]);
  const replaceSpatial = spatial.bestScore - spatial.nextScore < depth.bestScore - depth.nextScore;
  const runnerUp = replaceSpatial
    ? [...spatial.nextPoint, ...depth.bestPoint]
    : [...spatial.bestPoint, ...depth.nextPoint];
  return {
    score: spatial.bestScore + depth.bestScore,
    nextScore: replaceSpatial ? spatial.nextScore + depth.bestScore : spatial.bestScore + depth.nextScore,
    best: [...spatial.bestPoint, ...depth.bestPoint],
    runnerUp,
  };
}

function sampleOrbitHull(variant, output, random) {
  const a = 1.05 + 0.025 * variant;
  const secondRing = diagonals.map(([s, t]) => [a * s, a * t]);
  const direction = new Float64Array(5);
  for (let offset = 0; offset < output.length; offset += 5) {
    let best;
    let next;
    // The two leading vertices along a generic objective are adjacent.
    // Their segment therefore provides boundary samples of the orbit hull.
    if (offset % 20 !== 15) {
      randomDirection(direction, random);
      const first = topProductVertices(firstOrbit, cardinalRing, direction);
      const second = topProductVertices(secondOrbit, secondRing, direction);
      const leader = first.score > second.score ? first : second;
      const follower = leader === first ? second : first;
      best = leader.best;
      next = follower.score > leader.nextScore ? follower.best : leader.runnerUp;
    } else {
      best = [
        ...firstOrbit[Math.floor(random() * firstOrbit.length)],
        ...cardinalRing[Math.floor(random() * cardinalRing.length)],
      ];
      next = [
        ...secondOrbit[Math.floor(random() * secondOrbit.length)],
        ...secondRing[Math.floor(random() * secondRing.length)],
      ];
    }
    const blend = random();
    for (let i = 0; i < 5; i += 1) {
      output[offset + i] = best[i] + blend * (next[i] - best[i]);
    }
  }
  return a;
}

function makeIcosahedron() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const length = Math.hypot(1, phi);
  const vertices = [];
  for (const a of signs) {
    for (const b of signs) {
      const u = a / length;
      const v = b * phi / length;
      vertices.push([0, u, v], [u, v, 0], [v, 0, u]);
    }
  }
  const normals = [];
  const isAdjacent = (a, b) => Math.abs(dot3(a, b) - 1 / Math.sqrt(5)) < 1e-10;
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      for (let k = j + 1; k < vertices.length; k += 1) {
        const [a, b, c] = [vertices[i], vertices[j], vertices[k]];
        if (isAdjacent(a, b) && isAdjacent(b, c) && isAdjacent(a, c)) {
          const normal = a.map((value, axis) => value + b[axis] + c[axis]);
          const length = Math.hypot(...normal);
          normals.push(normal.map((value) => value / length));
        }
      }
    }
  }
  return { vertices, normals };
}

const icosahedron = makeIcosahedron();

function zoneGenerators(spatialDirections, phase, scale) {
  const generators = [];
  // The planar half-ring picks one representative from each antipodal pair.
  for (let k = 0; k < 5; k += 1) {
    const depth = ringPoint((k + phase) * Math.PI / 5);
    for (const u of spatialDirections) {
      generators.push([...u, ...depth].map((entry) => scale * entry));
    }
  }
  return generators;
}

const firstGenerators = zoneGenerators(icosahedron.vertices, 0, 1);
const secondGenerators = zoneGenerators(icosahedron.normals, 0.5, 1);

function sampleZonotope(variant, output, random) {
  const a = 1.10 + 0.04 * variant;
  const generators = firstGenerators.concat(secondGenerators.map((g) => g.map((entry) => a * entry)));
  const direction = new Float64Array(5);
  const point = new Float64Array(5);
  let depthRadius = 0;

  // Expose every vertex of the depth-plane zonotope. Normal angle breakpoints
  // are separated by π/10, so each of these directions is inside one chamber.
  for (let k = 0; k < 20; k += 1) {
    const [s, t] = ringPoint((k + 0.5) * Math.PI / 10);
    let depthS = 0;
    let depthT = 0;
    for (const g of generators) {
      const sign = s * g[3] + t * g[4] > 0 ? 1 : -1;
      depthS += sign * g[3];
      depthT += sign * g[4];
    }
    depthRadius = Math.max(depthRadius, Math.hypot(depthS, depthT));
  }

  for (let offset = 0; offset < output.length; offset += 5) {
    randomDirection(direction, random);
    const edgeIndex = Math.floor(random() * generators.length);
    const edge = generators[edgeIndex];
    const component = dot5(direction, edge) / dot5(edge, edge);
    const edgePosition = 2 * random() - 1;
    for (let axis = 0; axis < direction.length; axis += 1) {
      direction[axis] -= component * edge[axis];
    }
    point.fill(0);
    for (let j = 0; j < generators.length; j += 1) {
      const g = generators[j];
      const endpoint = dot5(g, direction) > 0 ? 1 : -1;
      const position = j === edgeIndex ? edgePosition : endpoint;
      for (let axis = 0; axis < point.length; axis += 1) {
        point[axis] += position * g[axis];
      }
    }
    const scale = offset % 15 === 10 ? random() ** (1 / 5) : 1;
    writeScaled(output, offset, point, scale);
  }
  return depthRadius;
}

function sampleQuadraticCaps(variant, output, random) {
  const a = 0.28 + 0.025 * variant;
  const direction = new Float64Array(5);
  for (let offset = 0; offset < output.length; offset += 5) {
    randomDirection(direction, random);
    const [x, y, z, s, t] = direction;
    const ball = 1 / Math.hypot(x, y, z, s / 2, t / 2);
    const cap = (2 / 3) / Math.hypot(
      Math.max(Math.abs(x), Math.abs(y), Math.abs(z)),
      Math.sqrt(a) * Math.max(Math.abs(s), Math.abs(t)),
    );
    const scale = offset % 15 === 10 ? random() ** (1 / 5) : 1;
    writeScaled(output, offset, direction, Math.min(ball, cap) * scale);
  }
  return Math.min(2, (2 / 3) * Math.sqrt(2 / a));
}

function makeLobes() {
  const lobes = [];
  for (const x of signs) {
    for (const y of signs) {
      for (const z of signs) {
        const axis = [x, y, z].map((value) => value / Math.sqrt(3));
        const phase = x * y * z > 0 ? 0 : Math.PI / 6;
        for (let k = 0; k < 6; k += 1) {
          const center = ringPoint(k * Math.PI / 3 + phase).map((value) => 0.50 * value);
          lobes.push({ axis, center });
        }
      }
    }
  }
  return lobes;
}

const tetrahedralLobes = makeLobes();

function sampleTetrahedralLobes(variant, output, random) {
  const a = 0.14 + 0.006 * variant;
  const direction = new Float64Array(5);
  const lobeShift = Math.floor(random() * tetrahedralLobes.length);
  let lobeIndex = lobeShift;
  for (let offset = 0; offset < output.length; offset += 5) {
    randomDirection(direction, random);
    const size = offset % 15 === 10 ? random() ** (1 / 5) : 1;
    if (offset % 25 === 20) {
      for (let axis = 0; axis < 5; axis += 1) {
        output[offset + axis] = size * direction[axis] * (axis < 3 ? 0.42 : 1.10);
      }
    } else {
      const { axis, center } = tetrahedralLobes[lobeIndex];
      lobeIndex = (lobeIndex + 1) % tetrahedralLobes.length;
      const longitudinal = 0.82 + size * (0.56 - a) * dot3(axis, direction);
      for (let i = 0; i < 3; i += 1) {
        output[offset + i] = longitudinal * axis[i] + size * a * direction[i];
      }
      output[offset + 3] = center[0] + size * 0.55 * direction[3];
      output[offset + 4] = center[1] + size * 0.55 * direction[4];
    }
  }
  return 1.10;
}

function sampleRadialMoments(variant, output, random) {
  const m = Math.floor(variant / 5) + 1;
  const n = variant % 5 + 1;
  const direction = new Float64Array(5);
  for (let offset = 0; offset < output.length; offset += 5) {
    randomDirection(direction, random);
    let fourthMoment = 0;
    let sixthMoment = 0;
    for (const value of direction) {
      fourthMoment += value ** 4;
      sixthMoment += value ** 6;
    }
    const normalizedFourth = (fourthMoment - 1 / 5) / (1 - 1 / 5);
    const normalizedSixth = (sixthMoment - 1 / 25) / (1 - 1 / 25);
    const radius = 1 + 0.12 * Math.cos(tau * m * normalizedFourth)
      + 0.07 * Math.sin(tau * n * normalizedSixth);
    const scale = offset % 15 === 10 ? random() ** (1 / 5) : 1;
    writeScaled(output, offset, direction, radius * scale);
  }
  // The directional moment sum has no simple depth-radius expression.
  return undefined;
}

export function sampleFamilies01To05(family, variant, output, random) {
  switch (family) {
    case 1:
      return sampleOrbitHull(variant, output, random);
    case 2:
      return sampleZonotope(variant, output, random);
    case 3:
      return sampleQuadraticCaps(variant, output, random);
    case 4:
      return sampleTetrahedralLobes(variant, output, random);
    case 5:
      return sampleRadialMoments(variant, output, random);
    default:
      throw new RangeError(`Unsupported geometry family ${family}`);
  }
}
