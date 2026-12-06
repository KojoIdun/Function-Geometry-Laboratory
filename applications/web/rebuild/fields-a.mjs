const TAU = 2 * Math.PI;
const PHI = (1 + Math.sqrt(5)) / 2;
const SQRT3 = Math.sqrt(3);
const ICO_NORM = Math.hypot(1, PHI);

function polarHarmonic(x, y, order, offset) {
  const radiusSquared = x * x + y * y;
  return radiusSquared ** (order / 2) * Math.cos(order * Math.atan2(y, x) + offset);
}

const seeds = [
  {
    name: 'Octahedral Quartic', family: 'Polynomial reliefs',
    formula: 'P = 3(X⁴ + Y⁴ + Z⁴) − 2',
    profile: (x, y, z) => 3 * (x ** 4 + y ** 4 + z ** 4) - 2,
  },
  {
    name: 'Tetrahedral Product', family: 'Polynomial reliefs',
    formula: 'P = 3√3 XYZ',
    profile: (x, y, z) => 3 * SQRT3 * x * y * z,
  },
  {
    name: 'Golden Plane Fans', family: 'Reflection reliefs',
    formula: 'P = 8(maxᵢ |dᵢ·U| − 0.875), with unit icosahedral vertex directions dᵢ',
    profile: (x, y, z) => {
      const a = Math.abs(x);
      const b = Math.abs(y);
      const c = Math.abs(z);
      return 8 * (Math.max(b + PHI * c, a + PHI * b, c + PHI * a) / ICO_NORM - 0.875);
    },
  },
  {
    name: 'Bipolar Legendre', family: 'Polar reliefs',
    formula: 'P = (231Z⁶ − 315Z⁴ + 105Z² − 5)/16',
    profile: (x, y, z) => (231 * z ** 6 - 315 * z ** 4 + 105 * z * z - 5) / 16,
  },
  {
    name: 'Pentagonal Caustic', family: 'Polar reliefs',
    formula: 'P = Re((X + iY)⁵)',
    profile: (x, y) => x * (x ** 4 - 10 * x * x * y * y + 5 * y ** 4),
  },
  {
    name: 'Twisted Cubic', family: 'Polar reliefs',
    formula: 'P = Re((X + iY)³ exp(2πiZ))',
    profile: (x, y, z) => polarHarmonic(x, y, 3, TAU * z),
  },
  {
    name: 'Coordinate Range Folds', family: 'Reflection reliefs',
    formula: 'P = 1 − 2(max(X²,Y²,Z²) − min(X²,Y²,Z²))',
    profile: (x, y, z) => 1 - 2 * (Math.max(x * x, y * y, z * z) - Math.min(x * x, y * y, z * z)),
  },
  {
    name: 'Chebyshev Ribs', family: 'Polynomial reliefs',
    formula: 'P = (T₆(X) + T₆(Y) + T₆(Z))/3, with T₆(u) = 32u⁶ − 48u⁴ + 18u² − 1',
    profile: (x, y, z) => {
      const quartic = x ** 4 + y ** 4 + z ** 4;
      const sextic = x ** 6 + y ** 6 + z ** 6;
      return (32 * sextic - 48 * quartic + 15) / 3;
    },
  },
  {
    name: 'Diagonal Gaussian Cups', family: 'Reflection reliefs',
    formula: 'P = 1 − 2 exp(−12(1 − (|X| + |Y| + |Z|)/√3))',
    profile: (x, y, z) => 1 - 2 * Math.exp(-12 * (1 - (Math.abs(x) + Math.abs(y) + Math.abs(z)) / SQRT3)),
  },
  {
    name: 'Cyclic Sine Weave', family: 'Wave reliefs',
    formula: 'P = (sin(πX)cos(πY) + sin(πY)cos(πZ) + sin(πZ)cos(πX))/3',
    profile: (x, y, z) => (
      Math.sin(Math.PI * x) * Math.cos(Math.PI * y)
      + Math.sin(Math.PI * y) * Math.cos(Math.PI * z)
      + Math.sin(Math.PI * z) * Math.cos(Math.PI * x)
    ) / 3,
  },
  {
    name: 'Rational Polar Saddle', family: 'Rational reliefs',
    formula: 'P = ((X² − Y²)² − Z²)/(1 + Z²)',
    profile: (x, y, z) => ((x * x - y * y) ** 2 - z * z) / (1 + z * z),
  },
  {
    name: 'Latitudinal Harmonic Beat', family: 'Polar reliefs',
    amplitude: 0.105,
    formula: 'P = (1 − Z²)³ cos(7α + π cos(3Z)), α = arg(X + iY)',
    profile: (x, y, z) => (x * x + y * y) ** 3
      * Math.cos(7 * Math.atan2(y, x) + Math.PI * Math.cos(3 * z)),
  },
  {
    name: 'Forty-Eight Plane Crown', family: 'Reflection reliefs',
    formula: 'P = 6(maxᵢ dᵢ·U − 5/6), with dᵢ the signed permutations of (7,3,1)/√59',
    profile: (x, y, z) => {
      const a = Math.abs(x);
      const b = Math.abs(y);
      const c = Math.abs(z);
      const largest = Math.max(a, b, c);
      const smallest = Math.min(a, b, c);
      const middle = a + b + c - largest - smallest;
      return 6 * ((7 * largest + 3 * middle + smallest) / Math.sqrt(59) - 5 / 6);
    },
  },
  {
    name: 'Pairwise Product Rings', family: 'Wave reliefs',
    amplitude: 0.105,
    formula: 'P = cos(5π(X²Y² + Y²Z² + Z²X²))',
    profile: (x, y, z) => Math.cos(5 * Math.PI * ((x * y) ** 2 + (y * z) ** 2 + (z * x) ** 2)),
  },
  {
    name: 'Difference Fresnel', family: 'Wave reliefs',
    amplitude: 0.08,
    formula: 'P = cos(2π(X² − Y²)) cos(2π(Y² − Z²)) cos(2π(Z² − X²))',
    profile: (x, y, z) => Math.cos(TAU * (x * x - y * y))
      * Math.cos(TAU * (y * y - z * z)) * Math.cos(TAU * (z * z - x * x)),
  },
  {
    name: 'Median Exchange', family: 'Reflection reliefs',
    formula: 'P = 4 median(X²,Y²,Z²) − 1',
    profile: (x, y, z) => 4 * (1 - Math.max(x * x, y * y, z * z) - Math.min(x * x, y * y, z * z)) - 1,
  },
  {
    name: 'Triangular Diffraction', family: 'Wave reliefs',
    amplitude: 0.095,
    formula: 'P = (C(X)C(Y) + C(Y)C(Z) + C(Z)C(X))/3, C(u) = cos(4πu)',
    profile: (x, y, z) => {
      const a = Math.cos(4 * Math.PI * x);
      const b = Math.cos(4 * Math.PI * y);
      const c = Math.cos(4 * Math.PI * z);
      return (a * b + b * c + c * a) / 3;
    },
  },
  {
    name: 'Hyperbolic Triad', family: 'Analytic reliefs',
    formula: 'P = tanh(7((X + Y + Z)XYZ − 0.08))',
    profile: (x, y, z) => Math.tanh(7 * ((x + y + z) * x * y * z - 0.08)),
  },
  {
    name: 'Crossed Axial Ripples', family: 'Wave reliefs',
    amplitude: 0.115,
    formula: 'P = (cos(3π√(1 − X²)) + cos(3π√(1 − Y²)))/2',
    profile: (x, y, z) => (
      Math.cos(3 * Math.PI * Math.hypot(y, z)) + Math.cos(3 * Math.PI * Math.hypot(z, x))
    ) / 2,
  },
  {
    name: 'Trihedral Root Creases', family: 'Reflection reliefs',
    amplitude: 0.12,
    formula: 'P = 1 − 6√[6](X²Y²Z²)/√3',
    profile: (x, y, z) => 1 - 2 * SQRT3 * Math.cbrt(Math.abs(x * y * z)),
  },
];

function capsuleOnX(x, y, z, first, last, radius) {
  const closest = Math.max(first, Math.min(last, x));
  return Math.hypot(x - closest, y, z) - radius;
}

function growingBridge(x, y, z, gate) {
  const center = 0.65;
  const offset = center * (1 - gate);
  const pair = Math.hypot(Math.abs(x) - center, y, z) - 0.46;
  const bridge = capsuleOnX(Math.abs(x), y, z, offset, center, 0.18);
  return Math.min(pair, bridge);
}

function meetingBores(x, y, z, gate) {
  const ball = Math.hypot(x, y, z) - 1;
  const bore = Math.max(Math.hypot(x, y) - 0.31, 1.14 - 1.24 * gate - Math.abs(z));
  return Math.max(ball, -bore);
}

function cavityAndCore(x, y, z, gate) {
  const radius = Math.hypot(x, y, z);
  const shell = Math.max(radius - 1, 0.74 * gate - 0.06 - radius);
  const core = radius - (0.43 * gate - 0.13);
  return Math.min(shell, core);
}

function crossedCuts(x, y, z, gate) {
  const ball = Math.hypot(x, y, z) - 1;
  const cut = Math.min(Math.abs(x), Math.abs(y)) + 0.055 - 0.26 * gate;
  return Math.max(ball, -cut);
}

function severedLink(x, y, z, gate) {
  const first = Math.hypot(Math.hypot(x, y) - 0.51, z) - 0.147;
  const second = Math.hypot(Math.hypot(x - 0.51, z) - 0.47, y) - 0.137;
  const cut = Math.max(Math.abs(z) + 0.056 - 0.236 * gate, 0.51 - x);
  return Math.min(first, Math.max(second, -cut));
}

const operations = [
  {
    title: 'Meeting Bridge', field: growingBridge,
    description: 'Join two radius-0.46 balls centered at x = ±0.65 by inward-growing radius-0.18 capsules. One capsule segment runs from 0.65(1−g) to 0.65 on the x-axis and the other is its reflection.',
  },
  {
    title: 'Meeting Bores', field: meetingBores,
    description: 'From a unit ball, subtract x²+y² < 0.31² wherever |z| > 1.14−1.24g. The two bores enter opposite poles and meet to form a through-hole.',
  },
  {
    title: 'Floating Core', field: cavityAndCore,
    description: 'Excavate a sealed void of radius 0.74g−0.06 from a unit ball while a detached core of radius 0.43g−0.13 forms inside. A negative radius creates the empty set.',
  },
  {
    title: 'Crossed Split', field: crossedCuts,
    description: 'From a unit ball, remove the perpendicular slabs |x| < 0.26g−0.055 or |y| < 0.26g−0.055. The cuts separate the ball into four solids.',
  },
  {
    title: 'Severed Link', field: severedLink,
    description: 'Link an xy-plane torus of radii (0.51, 0.147) at the origin to an xz-plane torus of radii (0.47, 0.137) centered at (0.51,0,0). Open the second ring by removing |z| < 0.236g−0.056 on its x > 0.51 side.',
  },
];

function makeField(seed, operation, dimension) {
  let lastW;
  let lastV;
  let lastT;
  let yawSin;
  let yawCos;
  let pitchSin;
  let pitchCos;
  let gate;
  let relief;

  return (x, y, z, w, v, t) => {
    const sectionV = dimension === 5 ? v : 0;
    if (w !== lastW || sectionV !== lastV || t !== lastT) {
      lastW = w;
      lastV = sectionV;
      lastT = t;
      const phase = TAU * t;
      const yaw = 0.36 * Math.sin(phase) + 0.6 * w;
      const pitch = 0.55 * sectionV;
      const progress = (1 - Math.cos(phase)) / 2;
      const sectionBias = (Math.tanh(w) + Math.tanh(sectionV)) * 0.45;
      yawSin = Math.sin(yaw);
      yawCos = Math.cos(yaw);
      pitchSin = Math.sin(pitch);
      pitchCos = Math.cos(pitch);
      gate = progress + sectionBias * progress * (1 - progress);
      relief = (seed.amplitude ?? 0.145) + 0.018 * Math.sin(phase + 1.7 * w - 1.2 * sectionV);
    }
    const tiltedX = yawCos * x - yawSin * y;
    const py = yawSin * x + yawCos * y;
    const px = pitchCos * tiltedX + pitchSin * z;
    const pz = -pitchSin * tiltedX + pitchCos * z;
    const radius = Math.hypot(px, py, pz);
    const profile = radius === 0 ? 0 : seed.profile(px / radius, py / radius, pz / radius);
    const scale = 0.945 + relief * Math.max(-1, Math.min(1, profile));
    return operation.field(px / scale, py / scale, pz / scale, gate);
  };
}

// At fixed phase and hidden coordinates the positive radial scale and rigid
// rotation are a homeomorphism, preserving each reference shape's topology.
export const fieldsA = seeds.flatMap((seed, index) => operations.map((operation, operationIndex) => {
  const dimension = (index + operationIndex) % 2 === 0 ? 5 : 4;
  const section = dimension === 5 ? 'Use both hidden coordinates w and v.' : 'Use hidden coordinate w and set v=0.';
  const amplitude = seed.amplitude ?? 0.145;
  return {
    id: String(5 * index + operationIndex + 1).padStart(3, '0'),
    title: `${seed.name} · ${operation.title}`,
    family: seed.family,
    dimension,
    representation: 'field',
    construction: `${operation.description} Let p=(1−cos(2πt))/2 and g=p+0.45(tanh w+tanh v)p(1−p). Radially warp the reference set by 0.945+[${amplitude}+0.018 sin(2πt+1.7w−1.2v)] clamp(P,−1,1) using ${seed.formula} on each unit direction U=(X,Y,Z). Evaluate in coordinates turned about z by 0.36 sin(2πt)+0.6w and then about y by 0.55v. ${section}`,
    field: makeField(seed, operation, dimension),
  };
}));

export { fieldsA as objects };
