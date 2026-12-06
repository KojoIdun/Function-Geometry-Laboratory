const TAU = 2 * Math.PI;
const SQRT2 = Math.sqrt(2);
const SQRT3 = Math.sqrt(3);
const AXIAL = 0;
const FACE_DIAGONAL = 1;
const BODY_DIAGONAL = 2;

const directions = ['coordinate axes', 'face diagonals', 'body diagonals'];
const planes = ['coordinate planes', 'equal-magnitude mirror planes', 'body-diagonal normal planes'];
const cavityNames = ['sphere', 'cube', 'octahedron'];

function norm(x, y, z) {
  return Math.sqrt(x * x + y * y + z * z);
}

function radialSupport(x, y, z, motif) {
  const a = Math.abs(x);
  const b = Math.abs(y);
  const c = Math.abs(z);
  if (motif === AXIAL) return Math.max(a, b, c);
  if (motif === FACE_DIAGONAL) return (a + b + c - Math.min(a, b, c)) / SQRT2;
  return (a + b + c) / SQRT3;
}

function lineDistance(x, y, z, motif) {
  const support = radialSupport(x, y, z, motif);
  return Math.sqrt(Math.max(0, x * x + y * y + z * z - support * support));
}

function planeDistance(x, y, z, motif) {
  const a = Math.abs(x);
  const b = Math.abs(y);
  const c = Math.abs(z);
  if (motif === AXIAL) return Math.min(a, b, c);
  if (motif === FACE_DIAGONAL) return Math.min(Math.abs(a - b), Math.abs(a - c), Math.abs(b - c)) / SQRT2;
  return Math.min(Math.abs(a + b - c), Math.abs(a - b + c), Math.abs(-a + b + c)) / SQRT3;
}

function cavityDistance(x, y, z, motif) {
  if (motif === AXIAL) return norm(x, y, z);
  if (motif === FACE_DIAGONAL) return Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) * SQRT3;
  return Math.abs(x) + Math.abs(y) + Math.abs(z);
}

function circularTube(a, b, height, radius) {
  const rimDistance = Math.sqrt(a * a + b * b) - radius;
  return Math.sqrt(rimDistance * rimDistance + height * height);
}

function sortedMagnitudes(x, y, z) {
  const a = Math.abs(x);
  const b = Math.abs(y);
  const c = Math.abs(z);
  const low = Math.min(a, b, c);
  const high = Math.max(a, b, c);
  return [low, a + b + c - low - high, high];
}

function harmonicRadius(x, y, z) {
  const radius = norm(x, y, z);
  const fourth = (x ** 4 + y ** 4 + z ** 4) / Math.max(1e-12, radius ** 4);
  const cubic = Math.abs(x * y * z) / Math.max(1e-12, radius ** 3);
  return radius - (.61 + .31 * (fourth - .55) + .045 * Math.cos(35 * cubic));
}

const primitives = [
  {
    name: 'Octahedral Kite',
    definition: 'The octahedral level body |x|+|y|+|z| + 1.4|xyz| ≤ 0.83, with recessed triangular faces',
    docks: BODY_DIAGONAL, bores: AXIAL, cuts: FACE_DIAGONAL, cavity: AXIAL,
    source: (x, y, z) => Math.abs(x) + Math.abs(y) + Math.abs(z) + 1.4 * Math.abs(x * y * z) - .83,
  },
  {
    name: 'Sextic Cushion',
    definition: 'The sextic superellipsoid x⁶+y⁶+z⁶ ≤ 0.57⁶',
    docks: FACE_DIAGONAL, bores: BODY_DIAGONAL, cuts: AXIAL, cavity: BODY_DIAGONAL,
    source: (x, y, z) => (x ** 6 + y ** 6 + z ** 6) ** (1 / 6) - .57,
  },
  {
    name: 'Cuboctahedral Collar',
    definition: 'A cube maximum-absolute-coordinate ≤ 0.57 clipped by |x|+|y|+|z| ≤ 1.14',
    docks: AXIAL, bores: FACE_DIAGONAL, cuts: BODY_DIAGONAL, cavity: FACE_DIAGONAL,
    source: (x, y, z) => Math.max(Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) - .57, Math.abs(x) + Math.abs(y) + Math.abs(z) - 1.14),
  },
  {
    name: 'Rhombic Keystone',
    definition: 'The rhombic dodecahedron given by |x|+|y|, |y|+|z| and |z|+|x| each ≤ 0.87',
    docks: BODY_DIAGONAL, bores: FACE_DIAGONAL, cuts: FACE_DIAGONAL, cavity: AXIAL,
    source: (x, y, z) => {
      const a = Math.abs(x);
      const b = Math.abs(y);
      const c = Math.abs(z);
      return Math.max(a + b, b + c, c + a) - .87;
    },
  },
  {
    name: 'Triple Orbit Ring',
    definition: 'Three radius-0.53 center circles in mutually perpendicular coordinate planes, thickened by 0.13',
    docks: FACE_DIAGONAL, bores: AXIAL, cuts: BODY_DIAGONAL, cavity: BODY_DIAGONAL,
    source: (x, y, z) => Math.min(circularTube(x, y, z, .53), circularTube(y, z, x, .53), circularTube(z, x, y, .53)) - .13,
  },
  {
    name: 'Cube Edge Tracery',
    definition: 'A radius-0.106 neighborhood of the twelve edges of the cube [−0.45,0.45]³',
    docks: BODY_DIAGONAL, bores: FACE_DIAGONAL, cuts: AXIAL, cavity: FACE_DIAGONAL,
    source: (x, y, z) => {
      const [low, middle, high] = sortedMagnitudes(x, y, z);
      return norm(Math.max(0, low - .45), middle - .45, high - .45) - .106;
    },
  },
  {
    name: 'Octahedral Edge Harness',
    definition: 'The radius-0.11 neighborhood of the edges joining different coordinate-axis vertices of an octahedron of radius 0.64',
    docks: AXIAL, bores: FACE_DIAGONAL, cuts: FACE_DIAGONAL, cavity: AXIAL,
    source: (x, y, z) => {
      const [low, middle, high] = sortedMagnitudes(x, y, z);
      const position = Math.max(0, Math.min(.64, (.64 - high + middle) / 2));
      return norm(low, middle - position, high - (.64 - position)) - .11;
    },
  },
  {
    name: 'Product Sheet Trefoil',
    definition: 'The union of bands ||xy|−0.15|≤0.043, ||yz|−0.15|≤0.043 and ||zx|−0.15|≤0.043 inside a radius-0.77 ball',
    docks: FACE_DIAGONAL, bores: BODY_DIAGONAL, cuts: AXIAL, cavity: FACE_DIAGONAL, seam: .019,
    source: (x, y, z) => Math.max(
      Math.min(Math.abs(Math.abs(x * y) - .15), Math.abs(Math.abs(y * z) - .15), Math.abs(Math.abs(z * x) - .15)) - .043,
      norm(x, y, z) - .77,
    ),
  },
  {
    name: 'Corner Bead Cluster',
    definition: 'Eight radius-0.207 balls centered at all independent sign choices of (0.365,0.365,0.365)',
    docks: BODY_DIAGONAL, bores: BODY_DIAGONAL, cuts: FACE_DIAGONAL, cavity: BODY_DIAGONAL, boreRadius: .118, gap: .059,
    source: (x, y, z) => norm(Math.abs(x) - .365, Math.abs(y) - .365, Math.abs(z) - .365) - .207,
  },
  {
    name: 'Crossed Capsule Booms',
    definition: 'The union of radius-0.16 capsules about the three axis intervals [−0.58,0.58]',
    docks: AXIAL, bores: AXIAL, cuts: BODY_DIAGONAL, cavity: FACE_DIAGONAL, boreRadius: .096,
    source: (x, y, z) => {
      const [low, middle, high] = sortedMagnitudes(x, y, z);
      return norm(low, middle, Math.max(0, high - .58)) - .16;
    },
  },
  {
    name: 'Cosine Nodal Mesh',
    definition: 'The band |cos(6.2x)+cos(6.2y)+cos(6.2z)−0.17|≤0.47 clipped to a radius-0.80 ball',
    docks: FACE_DIAGONAL, bores: AXIAL, cuts: FACE_DIAGONAL, cavity: AXIAL,
    source: (x, y, z) => Math.max(
      Math.abs(Math.cos(6.2 * x) + Math.cos(6.2 * y) + Math.cos(6.2 * z) - .17) - .47,
      norm(x, y, z) - .8,
    ),
  },
  {
    name: 'Product Wave Chambers',
    definition: 'The negative cells of cos(7.1x)cos(7.1y)cos(7.1z)+0.04 within a radius-0.82 ball',
    docks: BODY_DIAGONAL, bores: FACE_DIAGONAL, cuts: AXIAL, cavity: BODY_DIAGONAL,
    source: (x, y, z) => Math.max(Math.cos(7.1 * x) * Math.cos(7.1 * y) * Math.cos(7.1 * z) + .04, norm(x, y, z) - .82),
  },
  {
    name: 'Harmonic Urchin',
    definition: 'The radial solid with boundary radius 0.61+0.31(Σuᵢ⁴−0.55)+0.045 cos(35|u₁u₂u₃|) in unit direction u',
    docks: AXIAL, bores: BODY_DIAGONAL, cuts: BODY_DIAGONAL, cavity: FACE_DIAGONAL,
    source: harmonicRadius,
  },
  {
    name: 'Concave Cusp Core',
    definition: 'The concave power body |x|⁰·⁷²+|y|⁰·⁷²+|z|⁰·⁷² ≤ 0.86',
    docks: FACE_DIAGONAL, bores: AXIAL, cuts: FACE_DIAGONAL, cavity: AXIAL, gap: .074,
    source: (x, y, z) => Math.abs(x) ** .72 + Math.abs(y) ** .72 + Math.abs(z) ** .72 - .86,
  },
  {
    name: 'Face Ring Lantern',
    definition: 'Six radius-0.31 circles in the planes x=±0.46, y=±0.46 and z=±0.46, thickened by 0.09',
    docks: AXIAL, bores: FACE_DIAGONAL, cuts: FACE_DIAGONAL, cavity: FACE_DIAGONAL,
    source: (x, y, z) => Math.min(
      circularTube(x, y, Math.abs(z) - .46, .31),
      circularTube(y, z, Math.abs(x) - .46, .31),
      circularTube(z, x, Math.abs(y) - .46, .31),
    ) - .09,
  },
  {
    name: 'Corner Triangle Crown',
    definition: 'Eight triangular plates with 0.11≤|xᵢ|≤0.52 and ||x|+|y|+|z|−0.89|≤0.075',
    docks: BODY_DIAGONAL, bores: BODY_DIAGONAL, cuts: FACE_DIAGONAL, cavity: BODY_DIAGONAL, gap: .065,
    source: (x, y, z) => {
      const a = Math.abs(x);
      const b = Math.abs(y);
      const c = Math.abs(z);
      return Math.max(.11 - Math.min(a, b, c), Math.max(a, b, c) - .52, Math.abs(a + b + c - .89) - .075);
    },
  },
  {
    name: 'Intersecting Cross Vault',
    definition: 'Three mutually perpendicular solid cylinders of radius 0.57 intersected into one finite vaulted body',
    docks: FACE_DIAGONAL, bores: BODY_DIAGONAL, cuts: AXIAL, cavity: AXIAL,
    source: (x, y, z) => Math.sqrt(Math.max(x * x + y * y, y * y + z * z, z * z + x * x)) - .57,
  },
  {
    name: 'Triple Cosine Seam',
    definition: 'The nodal band |3(c₁+c₂+c₃)+4c₁c₂c₃|≤0.90 for cᵢ=cos(6.9xᵢ), clipped to a radius-0.80 ball',
    docks: AXIAL, bores: FACE_DIAGONAL, cuts: BODY_DIAGONAL, cavity: BODY_DIAGONAL,
    source: (x, y, z) => {
      const a = Math.cos(6.9 * x);
      const b = Math.cos(6.9 * y);
      const c = Math.cos(6.9 * z);
      return Math.max(Math.abs(3 * (a + b + c) + 4 * a * b * c) - .9, norm(x, y, z) - .8);
    },
  },
  {
    name: 'Quartic Chamber Cage',
    definition: 'The quartic band |x²y²+y²z²+z²x²−0.065|≤0.022 inside a radius-0.81 ball',
    docks: BODY_DIAGONAL, bores: FACE_DIAGONAL, cuts: AXIAL, cavity: AXIAL, seam: .012,
    source: (x, y, z) => Math.max(Math.abs(x * x * y * y + y * y * z * z + z * z * x * x - .065) - .022, norm(x, y, z) - .81),
  },
  {
    name: 'Axial Double Cones',
    definition: 'Three double cones around the coordinate axes, with squared transverse radius ≤ 0.32 times squared axial radius plus 0.008, clipped by a radius-0.80 sphere',
    docks: AXIAL, bores: AXIAL, cuts: BODY_DIAGONAL, cavity: FACE_DIAGONAL,
    source: (x, y, z) => Math.max(x * x + y * y + z * z - 1.32 * Math.max(x * x, y * y, z * z) - .008, norm(x, y, z) - .8),
  },
];

const assemblies = [
  {
    name: 'Satellite Dock',
    family: 'Orbit unions',
    describe: shape => `Take the union with balls centered along the ${directions[shape.docks]}. The centers approach the origin as the balls grow, joining initially separated components.`,
    evaluate(shape, x, y, z, pulse) {
      const center = 1.045 - .735 * pulse;
      const radius = .115 + .19 * pulse;
      const support = radialSupport(x, y, z, shape.docks);
      const distance = Math.sqrt(Math.max(0, x * x + y * y + z * z + center * center - 2 * center * support));
      return Math.min(shape.source(x, y, z), distance - radius);
    },
  },
  {
    name: 'Open Bore',
    family: 'Bored bodies',
    describe: shape => `Subtract cylindrical channels about the ${directions[shape.bores]}. Their signed radius passes through zero as the openings close and reopen.`,
    evaluate(shape, x, y, z, pulse) {
      const radius = -.035 + ((shape.boreRadius ?? .21) + .035) * pulse;
      return Math.max(shape.source(x, y, z), radius - lineDistance(x, y, z, shape.bores));
    },
  },
  {
    name: 'Mirror Split',
    family: 'Reflection chambers',
    describe: shape => `Adjoin a small central ball and remove growing neighborhoods of the ${planes[shape.cuts]}. Connected parts split into reflection chambers while the slabs are open.`,
    evaluate(shape, x, y, z, pulse) {
      const core = norm(x, y, z) - .27;
      const gap = -.023 + ((shape.gap ?? .132) + .023) * pulse;
      return Math.max(Math.min(shape.source(x, y, z), core), gap - planeDistance(x, y, z, shape.cuts));
    },
  },
  {
    name: 'Breathing Vault',
    family: 'Nested cavities',
    describe: shape => `Adjoin a central ball, excavate a centered ${cavityNames[shape.cavity]}, and open delayed ports along the ${directions[shape.bores]} to connect the inner cavity to the exterior.`,
    evaluate(shape, x, y, z, pulse, delayed) {
      const core = norm(x, y, z) - .48;
      const cavity = .08 + .28 * pulse - cavityDistance(x, y, z, shape.cavity);
      const ports = -.045 + .165 * delayed - lineDistance(x, y, z, shape.bores);
      return Math.max(Math.min(shape.source(x, y, z), core), cavity, ports);
    },
  },
  {
    name: 'Counterrotating Weld',
    family: 'Counterrotating solid pairs',
    describe: () => 'Take two copies counterrotated about the vertical axis. Cut away their shared interior to make interleaved lobes, then restore the common material during the welding phase.',
    evaluate(shape, x, y, z, pulse, delayed) {
      const angle = .02 + .48 * pulse;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const positive = shape.source(cosine * x - sine * y, sine * x + cosine * y, z);
      const negative = shape.source(cosine * x + sine * y, -sine * x + cosine * y, z);
      const attachment = shape.source(1.85 * x, 1.85 * y, 1.85 * z);
      const overlap = Math.max(positive, negative);
      const shell = Math.max(Math.min(positive, negative), -overlap - (shape.seam ?? .038));
      const weld = Math.max(overlap, norm(x, y, z) + .045 - .91 * delayed);
      return Math.min(attachment, shell, weld);
    },
  },
];

function buildObject(shape, shapeIndex, assembly, assemblyIndex) {
  const dimension = (shapeIndex + assemblyIndex) % 3 === 0 ? 4 : 5;
  const phaseNumerator = (shapeIndex * 17 + assemblyIndex * 13) % 43;
  const phase = phaseNumerator / 43;
  const hidden = dimension === 4 ? 'w' : 'w and v';
  const rhythm = dimension === 4 ? '2π(t+φ)+2.6w' : '2π(t+φ)+2.6w−2.1v';
  const symmetry = assemblyIndex === 4 ? 'square symmetries of the horizontal plane and vertical reflection' : 'all signed permutations of the visible axes';
  return {
    id: 101 + shapeIndex * assemblies.length + assemblyIndex,
    title: `${shape.name} ${assembly.name}`,
    family: assembly.family,
    dimension,
    representation: 'field',
    symmetry,
    construction: `${shape.definition}. ${assembly.describe(shape)} Hidden coordinates ${hidden} drive its periodic topology controls through the phase ${rhythm} with φ=${phaseNumerator}/43. Coordinate-aligned sections retain ${symmetry}.`,
    field(x, y, z, w = 0, v = 0, t = 0) {
      const depth = dimension === 4 ? Math.abs(w) / .94 : Math.sqrt(w * w + v * v) / 1.1;
      const angle = TAU * (t + phase) + 2.6 * w - (dimension === 5 ? 2.1 * v : 0);
      const pulse = .5 + .5 * Math.sin(angle);
      const delayed = .5 + .5 * Math.sin(angle - Math.PI / 3);
      const scale = .95 + .044 * Math.cos(angle) + .012 * w;
      return Math.max(depth - 1, assembly.evaluate(shape, x / scale, y / scale, z / scale, pulse, delayed));
    },
  };
}

export const objects = primitives.flatMap((shape, shapeIndex) =>
  assemblies.map((assembly, assemblyIndex) => buildObject(shape, shapeIndex, assembly, assemblyIndex)));
