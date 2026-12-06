const TAU = 2 * Math.PI;
const INSET = 1 - 1e-5;
const INV_SQRT_3 = 1 / Math.sqrt(3);
const GOLDEN_RATIO = (1 + Math.sqrt(5)) / 2;

function indexBelow(random, limit) {
  return Math.floor(random() * limit);
}

function sign(random) {
  return random() < 0.5 ? -1 : 1;
}

function intervalSample(random, midpoint, halfWidth) {
  const unit = INSET * Math.max(-1, Math.min(1, (2 * random() - 1) / 0.8));
  return midpoint + halfWidth * unit;
}

function radialSample(random, dimension) {
  return Math.min(INSET, (random() / 0.8) ** (1 / dimension));
}

function orientedAxis(vector) {
  const [x, y, z] = vector;
  const length = Math.hypot(y, z);
  const transverse = [0, z / length, -y / length];
  const binormal = [
    y * transverse[2] - z * transverse[1],
    z * transverse[0] - x * transverse[2],
    x * transverse[1] - y * transverse[0],
  ];
  return { vector, transverse, binormal };
}

function axisPoint(axis, axial, radial, angle) {
  const transverse = radial * Math.cos(angle);
  const binormal = radial * Math.sin(angle);
  return axis.vector.map((value, i) => (
    axial * value + transverse * axis.transverse[i] + binormal * axis.binormal[i]
  ));
}

function dot(left, right) {
  return left[0] * right[0] + left[1] * right[1] + left[2] * right[2];
}

function helicalBands(major, minor) {
  const bandCount = 6 + major;
  const winding = 2 + minor;

  return (output, offset, random) => {
    const band = indexBelow(random, bandCount);
    const u = TAU * random();
    const phase = intervalSample(random, TAU * band / bandCount, Math.PI / (5 * bandCount));
    const v = winding * u + phase;
    const radiusU = intervalSample(random, 1, 0.03);
    const radiusV = intervalSample(random, 0.72, 0.03);
    const height = sign(random) * (0.42 + 0.14 * Math.cos(bandCount * u));

    output[offset] = radiusU * Math.cos(u);
    output[offset + 1] = radiusU * Math.sin(u);
    output[offset + 2] = intervalSample(random, height, 0.025);
    output[offset + 3] = radiusV * Math.cos(v);
    output[offset + 4] = radiusV * Math.sin(v);
  };
}

const TETRAHEDRAL_AXES = [
  [1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1],
].map((direction) => orientedAxis(direction.map((value) => value * INV_SQRT_3)));

function lanternPoint(random, boreRadius) {
  const angle = TAU * random();
  const axialFraction = random();

  if (random() < 0.25) {
    const axis = TETRAHEDRAL_AXES[indexBelow(random, TETRAHEDRAL_AXES.length)];
    const radius = boreRadius / INSET;
    if (random() < 0.15) {
      return axisPoint(axis, 0.24 - radius * axialFraction,
        radius * Math.sqrt(1 - axialFraction ** 2), angle);
    }
    const end = INSET * Math.sqrt(1 - radius ** 2);
    return axisPoint(axis, 0.24 + (end - 0.24) * axialFraction, radius, angle);
  }

  const polarCosine = 2 * axialFraction - 1;
  const radius = radialSample(random, 3);
  const waist = radius * Math.sqrt(1 - polarCosine ** 2);
  return [waist * Math.cos(angle), waist * Math.sin(angle), radius * polarCosine];
}

function lanterns(major, minor) {
  const lobe = [0.12, 0.22, 0.32, 0.42, 0.52][major];
  const boreRadius = [0.08, 0.105, 0.13, 0.155, 0.18][minor];

  return (output, offset, random) => {
    let position = [0, 0, 0];
    for (let attempt = 0; attempt < 32; attempt += 1) {
      const candidate = lanternPoint(random, boreRadius);
      const normSquared = dot(candidate, candidate);
      const outsideBores = TETRAHEDRAL_AXES.every(({ vector }) => {
        const coordinate = dot(vector, candidate);
        const gap = Math.max(0, 0.24 - coordinate);
        return normSquared - coordinate ** 2 + gap ** 2 >= boreRadius ** 2;
      });
      if (outsideBores) {
        position = candidate;
        break;
      }
    }

    const [x, y, z] = position;
    const angle = TAU * random();
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const quartic = 0.35 * (cos ** 4 + sin ** 4);
    const quadratic = 1 / (1 + lobe * 3 * Math.sqrt(3) * x * y * z);
    const budget = 1 - dot(position, position) - 2e-7;
    const radiusSquared = (2 * budget) / (quadratic + Math.sqrt(quadratic ** 2 + 4 * quartic * budget));
    const radius = Math.sqrt(radiusSquared) * radialSample(random, 2);

    output[offset] = x;
    output[offset + 1] = y;
    output[offset + 2] = z;
    output[offset + 3] = radius * cos;
    output[offset + 4] = radius * sin;
  };
}

function saddleChannels(major, minor) {
  const folds = 6 + 2 * major;
  const wave = [0.04, 0.07, 0.10, 0.13, 0.16][minor];

  return (output, offset, random) => {
    const angle = TAU * random();
    const harmonic = Math.cos(folds * angle);
    const radius = intervalSample(random, 0.92, 0.30);
    const height = intervalSample(random, 0, 0.29 + wave * harmonic);
    const ellipseAngle = TAU * random();
    const ellipseRadius = radialSample(random, 2);

    output[offset] = radius * Math.cos(angle);
    output[offset + 1] = radius * Math.sin(angle);
    output[offset + 2] = height;
    output[offset + 3] = ellipseRadius * (0.49 + 0.11 * harmonic) * Math.cos(ellipseAngle) - 0.44 * (radius - 0.92);
    output[offset + 4] = ellipseRadius * (0.31 + 0.15 * Math.abs(height)) * Math.sin(ellipseAngle);
  };
}

function hulls(variant) {
  const ordered = [10 + variant, 4, 3, 2, 1];
  const prefix = [ordered[0], ordered[0] + 4, ordered[0] + 7, ordered[0] + 9, ordered[0] + 10];

  return (output, offset, random) => {
    if (random() < 0.25) {
      const permutation = [0, 1, 2, 3, 4];
      for (let i = 4; i > 0; i -= 1) {
        const j = indexBelow(random, i + 1);
        [permutation[i], permutation[j]] = [permutation[j], permutation[i]];
      }
      const adjacency = indexBelow(random, 5);
      const neighboring = [...ordered];
      if (adjacency === 4) {
        neighboring[4] *= -1;
      } else {
        [neighboring[adjacency], neighboring[adjacency + 1]] =
          [neighboring[adjacency + 1], neighboring[adjacency]];
      }
      const blend = indexBelow(random, 2) * random();
      for (let i = 0; i < 5; i += 1) {
        output[offset + permutation[i]] = sign(random) * INSET * ((1 - blend) * ordered[i] + blend * neighboring[i]);
      }
      return;
    }

    const direction = Array.from({ length: 5 }, () => 2 * random() - 1);
    const magnitudes = direction.map(Math.abs).sort((a, b) => b - a);
    let magnitudeSum = 0;
    let gauge = 0;
    for (let i = 0; i < 5; i += 1) {
      magnitudeSum += magnitudes[i];
      gauge = Math.max(gauge, magnitudeSum / prefix[i]);
    }
    const scale = gauge > 0 ? radialSample(random, 5) / gauge : 0;
    for (let i = 0; i < 5; i += 1) output[offset + i] = direction[i] * scale;
  };
}

const ICOSAHEDRAL_AXES = [];
for (const left of [-1, 1]) {
  for (const right of [-1, 1]) {
    const components = [0, left, right * GOLDEN_RATIO];
    const norm = Math.hypot(1, GOLDEN_RATIO);
    for (let shift = 0; shift < 3; shift += 1) {
      const vector = components.map((_, i) => components[(i + shift) % 3] / norm);
      ICOSAHEDRAL_AXES.push(orientedAxis(vector));
    }
  }
}

function circleBundles(major, minor) {
  const planeOffset = [0.22, 0.31, 0.40, 0.49, 0.58][major];
  const slope = [0.22, 0.34, 0.46, 0.58, 0.70][minor];

  return (output, offset, random) => {
    const axis = ICOSAHEDRAL_AXES[indexBelow(random, ICOSAHEDRAL_AXES.length)];
    const axial = intervalSample(random, planeOffset, 0.037);
    const radial = intervalSample(random, 1, 0.032);
    const position = axisPoint(axis, axial, radial, TAU * random());
    const largestDot = Math.max(...ICOSAHEDRAL_AXES.map(({ vector }) => Math.abs(dot(vector, position))));
    const alignment = largestDot / Math.hypot(axial, radial);

    output[offset] = position[0];
    output[offset + 1] = position[1];
    output[offset + 2] = position[2];
    output[offset + 3] = intervalSample(random, 0.80 * (alignment - 0.85), 0.10);
    output[offset + 4] = intervalSample(random, slope * axial, 0.12);
  };
}

function circleBundleDepth(major, minor) {
  const axial = [0.22, 0.31, 0.40, 0.49, 0.58][major] + 0.037;
  const slope = [0.22, 0.34, 0.46, 0.58, 0.70][minor];
  const radial = Math.max(0.968, Math.min(1.032, 2 * axial));
  // Align the transverse component with a neighboring icosahedral vertex.
  const alignment = (axial + 2 * radial) / Math.sqrt(5 * (axial ** 2 + radial ** 2));
  return Math.hypot(0.10 + 0.80 * (alignment - 0.85), 0.12 + slope * axial);
}

export function sampleFamilies16To20(family, variant, output, random) {
  const major = Math.floor(variant / 5);
  const minor = variant % 5;
  const sampler = [helicalBands, lanterns, saddleChannels, () => hulls(variant), circleBundles][family - 16](major, minor);
  for (let offset = 0; offset < output.length; offset += 5) sampler(output, offset, random);

  return [0.75, Math.sqrt(2 / (1 + Math.sqrt(1.7))), 0.732,
    Math.hypot(10 + variant, 4), circleBundleDepth(major, minor)][family - 16];
}
