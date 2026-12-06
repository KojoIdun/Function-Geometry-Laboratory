const DIMENSIONS = 5;
const WELL_COUPLINGS = [1 / 8, 1 / 4, 1 / 2, 1, 2];
const WELL_LEVELS = [.45, .72, .94, 1.08, 1.35];
const COLLISION_WIDTHS = [.008, .015, .027, .044, .070];
const COLLISION_COUNTS = [1, 2, 3, 4, 6];
const MOMENT_WEIGHTS = [0, 1 / 8, 1 / 4, 1 / 2, 1];
const MOMENT_LEVELS = [[5, .30], [5, .70], [4, .50], [3, .50], [2, .50]];
const CAGE_RADII = [.28, .36, .44, .52, .60];
const CAGE_THICKNESSES = [.018, .026, .034, .042, .050];
const SAIL_RADII = [.56, .61, .66, .71, .76];
const SAIL_TIPS = [.08, .13, .18, .23, .28];
const SAIL_THICKNESS = .018;

const COLLISION_PAIRS = [];
for (let first = 0; first < DIMENSIONS; first++) {
  for (let second = first + 1; second < DIMENSIONS; second++) {
    COLLISION_PAIRS.push([first, second]);
  }
}

function unitDirection(destination, random) {
  let squaredLength = 0;
  for (let axis = 0; axis < DIMENSIONS; axis += 2) {
    const radius = Math.sqrt(-2 * Math.log(Math.max(random(), Number.MIN_VALUE)));
    const angle = 2 * Math.PI * random();
    const first = radius * Math.cos(angle);
    destination[axis] = first;
    squaredLength += first * first;
    if (axis + 1 < DIMENSIONS) {
      const second = radius * Math.sin(angle);
      destination[axis + 1] = second;
      squaredLength += second * second;
    }
  }
  const length = Math.sqrt(squaredLength);
  for (let axis = 0; axis < DIMENSIONS; axis++) destination[axis] /= length;
}

function simplexPoint(point, random) {
  let total = 0;
  for (let axis = 0; axis < DIMENSIONS; axis++) {
    point[axis] = -Math.log(Math.max(random(), Number.MIN_VALUE));
    total += point[axis];
  }
  for (let axis = 0; axis < DIMENSIONS; axis++) point[axis] /= total;
}

function writeSignedRoots(output, offset, squared, scale, random) {
  for (let axis = 0; axis < DIMENSIONS; axis++) {
    const sign = random() < .5 ? -1 : 1;
    output[offset + axis] = sign * scale * Math.sqrt(Math.max(0, squared[axis]));
  }
}

function sampleWells(row, column, output, random) {
  const coupling = WELL_COUPLINGS[row];
  const level = WELL_LEVELS[column] * (1 + 5 * coupling) / (1 + coupling);
  const transverseScale = 1 / Math.sqrt(1 + 5 * coupling);
  const levelRadius = Math.sqrt(level);
  const squared = new Float64Array(DIMENSIONS);

  for (let offset = 0; offset < output.length; offset += DIMENSIONS) {
    unitDirection(squared, random);
    const mean = (squared[0] + squared[1] + squared[2] + squared[3] + squared[4]) / DIMENSIONS;
    let maximumRadius = 1;
    for (let axis = 0; axis < DIMENSIONS; axis++) {
      squared[axis] = levelRadius * (mean + transverseScale * (squared[axis] - mean));
      if (squared[axis] < -1) maximumRadius = Math.min(maximumRadius, -1 / squared[axis]);
    }
    // Keep boundary points inside the ellipsoid after conversion to Float32.
    const radius = maximumRadius * (random() < .45 ? 1 - 1e-6 : random() ** (1 / DIMENSIONS) * (1 - 1e-6));
    for (let axis = 0; axis < DIMENSIONS; axis++) squared[axis] = 1 + radius * squared[axis];
    writeSignedRoots(output, offset, squared, 1, random);
  }

  return Math.sqrt(2 + Math.sqrt(level * (2 + 4 * coupling) / (1 + 5 * coupling)));
}

function sampleCollisionShells(row, column, output, random) {
  // Leave room for the final Float32 conversion at arrangement boundaries.
  const width = COLLISION_WIDTHS[row] * (1 - 1e-5);
  const collisionCount = COLLISION_COUNTS[column];
  const squared = new Float64Array(DIMENSIONS);
  const gaps = new Float64Array(DIMENSIONS - 1);
  const ranked = COLLISION_PAIRS.map(([first, second]) => ({ first, second, rank: 0 }));

  for (let offset = 0; offset < output.length; offset += DIMENSIONS) {
    simplexPoint(squared, random);
    squared.sort();
    for (let axis = 0; axis + 1 < DIMENSIONS; axis++) gaps[axis] = squared[axis + 1] - squared[axis];

    // Shrinking an interval of sorted coordinate gaps preserves every previous coincidence.
    const rankJitter = random() < .25 ? .18 : .005;
    for (const pair of ranked) pair.rank = squared[pair.second] - squared[pair.first] + rankJitter * random();
    ranked.sort((first, second) => first.rank - second.rank);
    for (let pairIndex = 0; pairIndex < collisionCount; pairIndex++) {
      const { first, second } = ranked[pairIndex];
      let difference = 0;
      for (let axis = first; axis < second; axis++) difference += gaps[axis];
      if (difference <= width) continue;
      const contraction = width * (.58 + .42 * random()) / difference;
      for (let axis = first; axis < second; axis++) gaps[axis] *= contraction;
    }

    let remainder = 1;
    for (let axis = 0; axis + 1 < DIMENSIONS; axis++) remainder -= (DIMENSIONS - 1 - axis) * gaps[axis];
    squared[0] = remainder / DIMENSIONS;
    for (let axis = 1; axis < DIMENSIONS; axis++) squared[axis] = squared[axis - 1] + gaps[axis - 1];
    for (let axis = DIMENSIONS - 1; axis > 0; axis--) {
      const swapAxis = Math.floor((axis + 1) * random());
      const saved = squared[axis];
      squared[axis] = squared[swapAxis];
      squared[swapAxis] = saved;
    }
    const layer = random();
    const radius = layer < .23 ? .72 : layer > .70 ? 1 : .72 + .28 * random();
    writeSignedRoots(output, offset, squared, radius, random);
  }

  return 1;
}

function momentContribution(squared, weight) {
  return squared * squared * (1 + weight * squared);
}

function momentAt(point, weight) {
  let sum = 0;
  for (const squared of point) sum += momentContribution(squared, weight);
  return sum;
}

function sampleMoments(row, column, output, random) {
  const weight = MOMENT_WEIGHTS[row];
  const [activeCount, position] = MOMENT_LEVELS[column];
  const criticalValue = count => 1 / count + weight / (count * count);
  const level = (1 - position) * criticalValue(activeCount) + position * criticalValue(activeCount - 1);
  const boundary = new Float64Array(DIMENSIONS);
  const squared = new Float64Array(DIMENSIONS);

  for (let offset = 0; offset < output.length; offset += DIMENSIONS) {
    simplexPoint(boundary, random);
    const missing = Math.floor(DIMENSIONS * random());
    const remaining = 1 - boundary[missing];
    for (let axis = 0; axis < DIMENSIONS; axis++) boundary[axis] /= remaining;
    boundary[missing] = 0;

    if (momentAt(boundary, weight) < level) {
      // Move toward a facet vertex. The moment grows monotonically from the
      // largest coordinate along this segment, which gives a fixed-cost bracket.
      let leading = 0;
      for (let axis = 1; axis < DIMENSIONS; axis++) {
        if (boundary[axis] > boundary[leading]) leading = axis;
      }
      let lower = 0;
      let upper = 1;
      for (let step = 0; step < 23; step++) {
        const blend = (lower + upper) / 2;
        for (let axis = 0; axis < DIMENSIONS; axis++) squared[axis] = (1 - blend) * boundary[axis];
        squared[leading] += blend;
        if (momentAt(squared, weight) < level) lower = blend;
        else upper = blend;
      }
      const blend = upper + (1 - upper) * random();
      for (let axis = 0; axis < DIMENSIONS; axis++) boundary[axis] *= 1 - blend;
      boundary[leading] += blend;
    }

    let lower = 0;
    let upper = 1;
    for (let step = 0; step < 33; step++) {
      const blend = (lower + upper) / 2;
      for (let axis = 0; axis < DIMENSIONS; axis++) squared[axis] = .2 + blend * (boundary[axis] - .2);
      if (momentAt(squared, weight) < level) lower = blend;
      else upper = blend;
    }
    writeSignedRoots(output, offset, squared, 1, random);
  }

  if (level >= criticalValue(2)) return 1;
  let lower = .4;
  let upper = 1;
  for (let step = 0; step < 50; step++) {
    const depthMass = (lower + upper) / 2;
    const minimum = 2 * momentContribution(depthMass / 2, weight)
      + 3 * momentContribution((1 - depthMass) / 3, weight);
    if (minimum < level) lower = depthMass;
    else upper = depthMass;
  }
  return Math.sqrt((lower + upper) / 2);
}

function segment(first, second) {
  const tangent = second.map((value, axis) => value - first[axis]);
  const length = Math.hypot(...tangent);
  return { first, second, tangent: tangent.map(value => value / length) };
}

function cageEdges(radius) {
  const local = [];
  const exchanges = [];
  for (let primary = 0; primary < DIMENSIONS; primary++) {
    for (const [left, right] of COLLISION_PAIRS) {
      if (primary === left || primary === right) continue;
      for (const sign of [-1, 1]) {
        for (const leftSign of [-1, 1]) {
          for (const rightSign of [-1, 1]) {
            const first = new Float64Array(DIMENSIONS);
            const second = new Float64Array(DIMENSIONS);
            first[primary] = second[primary] = sign;
            first[left] = leftSign * radius;
            second[right] = rightSign * radius;
            local.push(segment(first, second));
          }
        }
      }
    }
  }
  for (const [firstAxis, secondAxis] of COLLISION_PAIRS) {
    for (const firstSign of [-1, 1]) {
      for (const secondSign of [-1, 1]) {
        const first = new Float64Array(DIMENSIONS);
        const second = new Float64Array(DIMENSIONS);
        first[firstAxis] = firstSign;
        first[secondAxis] = secondSign * radius;
        second[firstAxis] = firstSign * radius;
        second[secondAxis] = secondSign;
        exchanges.push(segment(first, second));
      }
    }
  }
  return { local, exchanges };
}

function removeProjection(point, unit) {
  let projection = 0;
  for (let axis = 0; axis < DIMENSIONS; axis++) projection += point[axis] * unit[axis];
  for (let axis = 0; axis < DIMENSIONS; axis++) point[axis] -= projection * unit[axis];
}

function offsetScale(point, radius, dimension, random) {
  const length = Math.hypot(...point);
  if (length < 1e-8) return 0;
  const relative = random() < .48 ? 1 : random() ** (1 / dimension);
  return radius * relative / length;
}

function sampleCages(row, column, output, random) {
  const radius = CAGE_RADII[row];
  const thickness = CAGE_THICKNESSES[column];
  const { local, exchanges } = cageEdges(radius);
  const localLength = local.length * radius;
  const localProbability = localLength / (localLength + exchanges.length * (1 - radius));
  const displacement = new Float64Array(DIMENSIONS);

  for (let offset = 0; offset < output.length; offset += DIMENSIONS) {
    const choices = random() < localProbability ? local : exchanges;
    const { first, second, tangent } = choices[Math.floor(choices.length * random())];
    const location = random();
    const blend = location < .04 ? 0 : location > .96 ? 1 : random();
    const perpendicular = blend > 0 && blend < 1 && random() < .72;
    unitDirection(displacement, random);
    if (perpendicular) removeProjection(displacement, tangent);
    const scale = offsetScale(displacement, thickness, perpendicular ? 4 : 5, random);
    for (let axis = 0; axis < DIMENSIONS; axis++) {
      output[offset + axis] = (1 - blend) * first[axis] + blend * second[axis] + scale * displacement[axis];
    }
  }

  return Math.hypot(1, radius) + thickness;
}

function sailTriangles(radius, tip) {
  const patterns = [
    [[1, radius, tip], [tip, 1, radius], [radius, tip, 1]],
    [[1, tip, radius], [radius, 1, tip], [tip, radius, 1]],
  ];
  const triangles = [];
  for (const [firstAxis, secondAxis] of COLLISION_PAIRS) {
    for (let thirdAxis = secondAxis + 1; thirdAxis < DIMENSIONS; thirdAxis++) {
      const axes = [firstAxis, secondAxis, thirdAxis];
      for (let mask = 0; mask < 8; mask++) {
        for (const pattern of patterns) {
          const vertices = pattern.map(point => {
            const embedded = new Float64Array(DIMENSIONS);
            for (let index = 0; index < axes.length; index++) {
              embedded[axes[index]] = (mask & (1 << index) ? -1 : 1) * point[index];
            }
            return embedded;
          });
          const [first, second, third] = vertices;
          const along = segment(first, second).tangent;
          const across = third.map((value, axis) => value - first[axis]);
          removeProjection(across, along);
          const length = Math.hypot(...across);
          for (let axis = 0; axis < DIMENSIONS; axis++) across[axis] /= length;
          triangles.push({ vertices, along, across });
        }
      }
    }
  }
  return triangles;
}

function sampleSails(row, column, output, random) {
  const radius = SAIL_RADII[row];
  const triangles = sailTriangles(radius, SAIL_TIPS[column]);
  const displacement = new Float64Array(DIMENSIONS);

  for (let offset = 0; offset < output.length; offset += DIMENSIONS) {
    const { vertices, along, across } = triangles[Math.floor(triangles.length * random())];
    const edge = random() < .22;
    const radial = edge ? 1 : Math.sqrt(random());
    const tangential = random();
    const perpendicular = !edge && random() < .72;
    unitDirection(displacement, random);
    if (perpendicular) {
      removeProjection(displacement, along);
      removeProjection(displacement, across);
    }
    const scale = offsetScale(displacement, SAIL_THICKNESS, perpendicular ? 3 : 5, random);
    const edgeStart = edge ? Math.floor(3 * random()) : 0;
    const corner = vertices[edgeStart];
    const edgeFirst = vertices[(edgeStart + 1) % 3];
    const edgeSecond = vertices[(edgeStart + 2) % 3];
    for (let axis = 0; axis < DIMENSIONS; axis++) {
      const base = (1 - radial) * corner[axis]
        + radial * ((1 - tangential) * edgeFirst[axis] + tangential * edgeSecond[axis]);
      output[offset + axis] = base + scale * displacement[axis];
    }
  }

  return Math.hypot(1, radius) + SAIL_THICKNESS;
}

/** Fill flat x1,x2,x3,s,t coordinates and return the source's maximum depth radius. */
export function sampleFamilies06To10(family, variant, output, random) {
  const row = Math.floor(variant / 5);
  const column = variant % 5;
  switch (family) {
    case 6: return sampleWells(row, column, output, random);
    case 7: return sampleCollisionShells(row, column, output, random);
    case 8: return sampleMoments(row, column, output, random);
    case 9: return sampleCages(row, column, output, random);
    case 10: return sampleSails(row, column, output, random);
    default: throw new RangeError(`Unsupported projection family ${family}`);
  }
}
