const TAU = 2 * Math.PI;
const FAMILY = 'Flow & transport';
const box4 = grid([[-0.75, 0, 0.75], [-0.65, 0, 0.65], [-0.65, 0, 0.65], [-0.65, 0, 0.65]]);
const box5 = grid(Array.from({length: 5}, () => [-0.55, 0.55]));
const web5 = [...box5, ...grid([[-0.78, 0, 0.78], [-0.62, 0.62], [-0.58, 0.58], [-0.51, 0.51], [-0.46, 0.46]])];
const witness4 = [0.23, -0.41, 0.37, -0.18];
const witness5 = [...witness4, 0.29];

function grid(axes) {
  return axes.reduce((points, axis) => points.flatMap(point => axis.map(value => [...point, value])), [[]]);
}

function close(a, b, eps = 1e-8) {
  return Math.abs(a - b) <= eps * (1 + Math.abs(a) + Math.abs(b));
}

function closeVector(a, b, eps = 1e-8) {
  return a.length === b.length && a.every((value, i) => close(value, b[i], eps));
}

function norm(point) {
  return Math.hypot(...point);
}

function determinant(matrix) {
  const a = matrix.map(row => row.slice());
  let result = 1;
  for (let i = 0; i < a.length; i++) {
    let pivot = i;
    for (let j = i + 1; j < a.length; j++) if (Math.abs(a[j][i]) > Math.abs(a[pivot][i])) pivot = j;
    if (Math.abs(a[pivot][i]) < 1e-13) return 0;
    if (pivot !== i) {
      [a[i], a[pivot]] = [a[pivot], a[i]];
      result *= -1;
    }
    result *= a[i][i];
    for (let j = i + 1; j < a.length; j++) {
      const coefficient = a[j][i] / a[i][i];
      for (let k = i + 1; k < a.length; k++) a[j][k] -= coefficient * a[i][k];
    }
  }
  return result;
}

function derivative(transform, point, t, q) {
  const h = 1e-5;
  const increments = point.map((_, axis) => {
    const low = point.slice(), high = point.slice();
    low[axis] -= h;
    high[axis] += h;
    const a = transform(low, t, q), b = transform(high, t, q);
    return b.map((value, j) => (value - a[j]) / (2 * h));
  });
  return increments.map((_, i) => increments.map(row => row[i]));
}

function jacobian(transform, point, t, q) {
  return determinant(derivative(transform, point, t, q));
}

function symplectic(transform, t, q) {
  const j = derivative(transform, witness4, t, q);
  const form = (a, b) => a[0] * b[2] + a[1] * b[3] - a[2] * b[0] - a[3] * b[1];
  const basis = j.map((_, i) => j.map(row => row[i]));
  const reference = j.map((_, i) => j.map((_, k) => Number(i === k)));
  return j.every((_, i) => j.every((_, k) => close(form(basis[i], basis[k]), form(reference[i], reference[k]), 3e-6)));
}

function bank(points, transform, groups = (_, i) => i % 6) {
  return (t, q) => points.map((point, i) => ({id: `p${i}`, coords: transform(point, t, q), group: groups(point, i)}));
}

function ringDirections(dimension, count) {
  return Array.from({length: count}, (_, i) => {
    const direction = Array.from({length: dimension}, (_, k) =>
      Math.sin((i + 1) * Math.sqrt(3 + 4 * k)) + 0.57 * Math.cos((i + 2) * Math.sqrt(7 + 6 * k)));
    const length = norm(direction);
    return direction.map(x => x / length);
  });
}

function shellBank(dimension, count, radii) {
  return ringDirections(dimension, count).flatMap(direction => radii.map(r => direction.map(x => r * x)));
}

function measure(label, value) {
  return {label, value: Number(value.toPrecision(5))};
}

function heatStrength(q) {
  return 0.14 + 0.45 * q;
}

function diffusionRate(q) {
  return 0.32 + 1.65 * q;
}

const stretch = (point, t, q) => {
  const alpha = (0.32 + 0.85 * q) * t;
  return point.map((x, i) => x * Math.exp(alpha * [1, -1, 0.55, -0.55][i]));
};

function nilpotent(point, t, q) {
  const r = (0.18 + 0.92 * q) * t;
  return point.map((_, i) => {
    let sum = 0, coefficient = 1;
    for (let j = i; j < point.length; j++) {
      sum += coefficient * point[j];
      coefficient *= r / (j - i + 1);
    }
    return sum;
  });
}

function kick([x, y, p, r], t, q) {
  const beta = 0.27, gamma = 0.18 + 0.9 * q;
  return [x, y, p - t * (beta * x ** 3 + gamma * x * y ** 2),
    r - t * (beta * y ** 3 + gamma * y * x ** 2)];
}

function cotangent([x, y, p, r], t, q) {
  const a = (0.24 + 0.95 * q) * t;
  return [x, y + a * x ** 2, p - 2 * a * x * r, r];
}

const radialSeeds = shellBank(5, 32, [0.34, 0.78, 1.31]);
function radial(point, t, q) {
  const a = (0.4 + 1.6 * q) * t;
  const r = norm(point);
  const factor = Math.exp(a) / Math.sqrt(1 + Math.expm1(2 * a) * r * r);
  return point.map(x => x * factor);
}

const dct = Array.from({length: 5}, (_, k) => Array.from({length: 5}, (_, j) =>
  (k === 0 ? 1 / Math.sqrt(5) : Math.sqrt(2 / 5)) * Math.cos(Math.PI * k * (j + 0.5) / 5)));
const diffusionSeeds = [...web5, ...dct.flatMap(mode => [mode, mode.map(x => -x)])];

function diffusion(point, t, q) {
  const a = diffusionRate(q) * t;
  const weights = dct.map((mode, k) => mode.reduce((sum, value, i) => sum + value * point[i], 0)
    * Math.exp(-a * (2 - 2 * Math.cos(Math.PI * k / 5))));
  return point.map((_, i) => dct.reduce((sum, mode, k) => sum + mode[i] * weights[k], 0));
}

function breathing([x, y, z, w], t, q) {
  const a = (0.25 + 0.67 * q) * Math.sin(TAU * t);
  const s = 0.76 * Math.sin(TAU * t / 2) ** 2;
  return [x + s * y, y, z * Math.exp(a), w * Math.exp(-a)];
}

function clamp(x) {
  return Math.max(0, Math.min(1, x));
}

function ease(x) {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
}

function pump([x, y, z, a, b], t, q) {
  const horizontal = 0.92;
  const vertical = 0.25 + 0.82 * q;
  y -= vertical * ease(4 * t) * z;
  x -= horizontal * ease(4 * t - 1) * y;
  y += vertical * ease(4 * t - 2) * z;
  x += horizontal * ease(4 * t - 3) * y;
  return [x, y, z, a, b];
}

function sinkRate(q) {
  return 0.38 + 1.42 * q;
}

function sink([x, y, z, w], t, q) {
  const a = sinkRate(q);
  return [x, Math.exp(-a * t) * y, z + 0.58 * t * x * x,
    w + 0.72 * (-Math.expm1(-a * t)) * y / a];
}

const dyeSeeds = grid([[-0.79, -0.47, -0.16, 0.16, 0.47, 0.79], [-0.55, 0, 0.55], [-0.36, 0.36], [-0.39, 0, 0.39]]);
const dyeSpeed = q => 0.45 + 1.25 * q;

function dye([x, y, z, w], t, q) {
  return [x + dyeSpeed(q) * t * y, y, z, w + 0.48 * t * z];
}

function dyeGroup([x, , z]) {
  return Math.floor(6 * (((3 * x + 2 * z) / TAU % 1 + 1) % 1)) % 6;
}

const densitySeeds = grid([[0.08, 0.5, 0.92], [0.12, 0.5, 0.88], [0.12, 0.5, 0.88], [0.1, 0.5, 0.9]]);
const rates = [1.0, -1.22, 0.54, -0.76];
const densityTime = (t, q) => (0.55 + 1.65 * q) * t;

function logistic(u, a) {
  const k = Math.exp(a);
  return k * u / (1 + (k - 1) * u);
}

function density(point, t, q) {
  const a = densityTime(t, q);
  return point.map((u, i) => logistic(u, a * rates[i]));
}

function densityJacobian(point, t, q) {
  const a = densityTime(t, q);
  return point.reduce((volume, u, i) => {
    const k = Math.exp(a * rates[i]);
    return volume * k / (1 + (k - 1) * u) ** 2;
  }, 1);
}

function cutPrice(q) {
  return 0.28 + 0.44 * q;
}

const bakerSeeds = grid([[0, 1], [0.12, 0.38, 0.64, 0.88], [0.14, 0.5, 0.86], [-0.38, 0.38], [-0.28, 0.28]]);
function bakerPoint(branch, x, y, z, w, t, q) {
  const c = cutPrice(q), width = branch ? 1 - c : c;
  const stretchPart = ease(3 * t - 1);
  const spread = width ** (-stretchPart);
  const baseX = branch ? c * (1 - stretchPart) : 0;
  const baseY = branch ? 1.15 * ease(3 * t) + (c - 1.15) * ease(3 * t - 2) : 0;
  return [baseX + spread * x, baseY + y / spread, z, w];
}

function baker(source, t, q) {
  const [branch, u, y, z, w] = source;
  const c = cutPrice(q);
  return bakerPoint(branch, u * (branch ? 1 - c : c), y, z, w, t, q);
}

const foldSeeds = grid([[-0.88, -0.71, -0.54, -0.37, -0.20, 0, 0.20, 0.37, 0.54, 0.71, 0.88],
  [-0.52, 0, 0.52], [-0.37, 0.37]]);
const foldBlend = (t, q) => t * (0.53 + 0.47 * q);
function fold([s, y, z], t, q) {
  const a = foldBlend(t, q);
  return [(1 - a) * s + a * s * s, y, z, s];
}

const cuspSeeds = grid([[-1, -0.80, -0.60, -0.40, -0.20, 0, 0.20, 0.40, 0.60, 0.80, 1],
  [-0.56, -0.28, 0, 0.28, 0.56], [-0.44, 0.44]]);
function cuspControl(a, t, q) {
  return a + 0.58 - (0.72 + 0.52 * q) * t;
}

function cusp([s, control, z], t, q) {
  const a = cuspControl(control, t, q);
  return [s ** 3 + a * s, a, z, 0.44 * s * z, s];
}

const heatSeeds = Array.from({length: 114}, (_, i) => [i * TAU / 114]);
function heatEnergy(t, q) {
  const b = heatStrength(q) * t;
  return 0.5 * (Math.exp(-2 * b) + 0.42 ** 2 * Math.exp(-18 * b) + 0.20 ** 2 * Math.exp(-50 * b));
}

function heat([x], t, q) {
  const b = heatStrength(q) * t;
  const a1 = Math.exp(-b), a3 = 0.42 * Math.exp(-9 * b), a5 = 0.20 * Math.exp(-25 * b);
  return [Math.cos(x), Math.sin(x), a1 * Math.sin(x) + a3 * Math.cos(3 * x) + a5 * Math.sin(5 * x),
    a1 * Math.cos(x) - 3 * a3 * Math.sin(3 * x) + 5 * a5 * Math.cos(5 * x)];
}

const gaussianSeeds = shellBank(4, 32, [0.43, 0.90, 1.38]);
function covariance(t, q) {
  const d = 0.55 * q;
  return [1 + t * t + 2 * d * t ** 3 / 3, t + d * t * t, 1 + 2 * d * t];
}

function gaussian([x, y, z, w], t, q) {
  const [a, b, c] = covariance(t, q);
  const p = Math.sqrt(a), r = b / p, s = Math.sqrt(c - r * r);
  return [p * x, r * x + s * y, z, w];
}

const fitness = [-0.72, -0.33, 0.06, 0.45, 0.88];

function compositions(n, length) {
  if (length === 1) return [[n]];
  return Array.from({length: n + 1}, (_, i) => i).flatMap(i =>
    compositions(n - i, length - 1).map(head => [i, ...head]));
}

const simplexSeeds = compositions(4, 5).map(index => index.map(x => (x + 0.3) / 5.5));

function selectionTime(t, q) {
  return (0.38 + 2.13 * q) * t;
}

function selection(point, t, q) {
  const a = selectionTime(t, q);
  const weights = point.map((value, i) => value * Math.exp(fitness[i] * a));
  const total = weights.reduce((sum, x) => sum + x, 0);
  return weights.map(x => x / total);
}

function simplexMean(point) {
  return point.reduce((sum, x, i) => sum + x * fitness[i], 0);
}

function attach(data) {
  return {family: FAMILY, ...data};
}

export const studies = [
  attach({
    id: 'transport-reciprocal-stretch',
    title: 'Stretch two ways, keep the volume',
    dimension: 4,
    axes: ['First stretch', 'First compression', 'Second stretch', 'Second compression'],
    summary: 'A four-dimensional material box opens along its first and third axes while contracting along the other two. The same lattice marks stay inside it from start to finish. Its extent increases in two coordinate readings while the full volume stays fixed.',
    law: 'Φₜ(x)=diag(eᵃ,e⁻ᵃ,e⁰·⁵⁵ᵃ,e⁻⁰·⁵⁵ᵃ)x, with a=(0.32+0.85q)t.',
    proof: 'Each pair of scale factors has product one. Therefore the determinant of the full diagonal map is one, and the product of the four side lengths of the box stays fixed. The two coordinate planes containing compensated pairs have invariant area. The plane that retains both stretched axes instead multiplies a box face’s area by e¹·⁵⁵ᵃ. The full-volume law coexists with growth and shrinkage of particular lower-dimensional areas.',
    experiment: 'Keep two marks on opposite sides pinned. Scrub forward while comparing their first two coordinate readings and then emphasize the third and fourth. Use the determinant readout to account for the compression that offsets the two stretches.',
    caveat: 'The 81 marks sample the box. The determinant proves the exact volume claim. The stated area factors refer to the coordinate planes specified in the proof.',
    extension: "Measure a pair separated purely along the first axis and another initially separated by the same distance along the second. Their ratio grows as exp(2a). This happens even though their distance product stays fixed. For an arbitrary displacement, square its four original components and weight them by the squares of the four stretch factors. Their sum predicts its new squared length. You can use one pinned pair to recover the strain a from a pure first-axis separation, then predict the change in a separate diagonal pair. The resulting peer prediction independently checks the geometric law that a mere volume readout cannot identify.",
    secondary: 'Strain strength',
    sample: bank(box4, stretch, point => point[0] < 0 ? 0 : point[0] ? 2 : 1),
    measure: (t, q) => [measure('Full volume factor', 1), measure('Both stretched axes area factor', Math.exp(1.55 * (0.32 + 0.85 * q) * t))],
    verify: () => [0.1, 0.38, 0.92].every(q => close(jacobian(stretch, witness4, 0.74, q), 1, 2e-6))
      && closeVector(stretch(stretch(witness4, 0.41, 0.63), 0.36, 0.63), stretch(witness4, 0.77, 0.63)),
  }),
  attach({
    id: 'transport-nilpotent-chain',
    title: 'A five-axis shear chain',
    dimension: 5,
    axes: ['Chain x₁', 'Chain x₂', 'Chain x₃', 'Chain x₄', 'Chain x₅'],
    summary: 'The fifth coordinate drives the fourth, which drives the third, and the influence continues down the chain. Selected marks reveal delayed growth of coordinate differences. The fifth coordinate itself serves as a fixed label throughout the action.',
    law: 'N shifts one coordinate toward the first. Φₜ=I+aN+a²N²/2+a³N³/6+a⁴N⁴/24 with a=(0.18+0.92q)t.',
    proof: 'The shift has no wraparound. After five shifts every coordinate has disappeared, so N⁵=0 and the exponential series terminates exactly. The flow matrix is triangular with diagonal entries one, proving determinant one even when its off-diagonal entries become large. An isolated initial difference along x₅ produces a new difference a⁴/24 times as large along x₁. The lower powers record the intermediate stages of the same causal chain.',
    experiment: 'Compare two corresponding corners that differ only in x₅. Emphasize x₄, scrub forward a few frames, then emphasize x₁. Its pinned reading barely changes near the start even while x₄ responds immediately.',
    caveat: 'The quartic signal is an exact coordinate response. Its graphical size depends on the chosen display scale and coordinate emphasis.',
    extension: "Take a pair that differs only in x₅ and write down the first-coordinate difference at five equally spaced time samples. Four successive finite differences of those five measurements produce the same number for every starting sample index, as long as the spacing stays constant. The reason is that the fourth difference of t⁴ is 24 times the fourth power of the step. The analytic response is exactly a fourth-degree monomial, so shifting the starting frame leaves this test unchanged. Add a sixth reading to check that the fifth difference vanishes. Comparing the residual to readout rounding separates a genuine polynomial identity from a merely smooth-looking delay.",
    secondary: 'Cascade speed',
    sample: bank(web5, nilpotent, point => point[4] > 0 ? 2 : 0),
    measure: (t, q) => [measure('Full volume factor', 1), measure('Response x₅ → x₁', ((0.18 + 0.92 * q) * t) ** 4 / 24)],
    verify: () => closeVector(nilpotent(witness5, 0, 0.5), witness5)
      && close(jacobian(nilpotent, witness5, 0.66, 0.85), 1, 2e-6)
      && closeVector(nilpotent(nilpotent(witness5, 0.41, 0.65), 0.33, 0.65), nilpotent(witness5, 0.74, 0.65)),
  }),
  attach({
    id: 'transport-hamiltonian-kick',
    title: 'A potential imprints a momentum pattern',
    dimension: 4,
    axes: ['Position x', 'Position y', 'Momentum pₓ', 'Momentum pᵧ'],
    summary: 'A lattice of positions holds still while its two momentum coordinates pick up a curved pattern. The cross term couples the momenta through the positions. Two marks with the same location and different initial momentum receive exactly the same kick.',
    law: 'U=0.27(x⁴+y⁴)/4+γx²y²/2, γ=0.18+0.9q. The update is (x,y,pₓ,pᵧ)→(x,y,pₓ−t∂ₓU,pᵧ−t∂ᵧU).',
    proof: 'The map solves Hamilton’s equations for an energy depending only on position. The position velocities vanish and the two forces stay constant along each orbit. Its derivative has identity diagonal blocks and a lower off-diagonal block equal to minus t times the Hessian. Symmetry of the Hessian cancels the extra terms in dx∧dpₓ+dy∧dpᵧ. The full symplectic form and hence its associated volume are preserved.',
    experiment: 'Pin a point and emphasize each momentum in turn. Then compare two marks with the same x and different absolute y values. Look for the coupling in the x-directed kick through the reference differences.',
    caveat: 'Momentum coordinates are separate phase variables. A deformation of their scatter does not imply that the corresponding positions moved.',
    extension: "The energy U itself is unchanged because the base position stays fixed. You can test the cross term independently by choosing marks with a fixed nonzero x, equal initial pₓ, and y values zero and of opposite equal magnitude. The two outer marks must have equal final pₓ, and their difference from the middle mark is −tγxy². Dividing that difference by xy² recovers −tγ without knowing the contribution from the pure x potential. Compare this estimate at two distinct times. The ratio grows linearly in time while the geometric arrangement of the three position readings remains exactly the same.",
    secondary: 'Cross-potential coupling γ',
    sample: bank(box4, kick, point => point[0] * point[1] < 0 ? 3 : point[0] * point[1] > 0 ? 1 : 0),
    measure: (_t, q) => [measure('Cross coefficient γ', 0.18 + 0.9 * q), measure('Phase-space volume factor', 1)],
    verify: () => [0, 0.49, 1].every(q => symplectic(kick, 0.83, q))
      && closeVector(kick(kick(witness4, 0.35, 0.72), 0.56, 0.72), kick(witness4, 0.91, 0.72)),
  }),
  attach({
    id: 'transport-cotangent-lift',
    title: 'Move positions and transport their covectors',
    dimension: 4,
    axes: ['Base x', 'Base y', 'Covector pₓ', 'Covector pᵧ'],
    summary: 'The base grid bends upward following a parabola, while the x-component of each momentum compensates for the slope. The same displacement in position can have different momentum effects because the correction depends on the marked pᵧ.',
    law: 'x′=x, y′=y+a x², pₓ′=pₓ−2axpᵧ, pᵧ′=pᵧ, where a=(0.24+0.95q)t.',
    proof: 'A covector is transported to give the same pairing with a transported tangent vector. The position shear sends dx′=dx and dy′=dy+2ax dx. Substituting the new momenta into pₓ′dx′+pᵧ′dy′ cancels the two terms ±2axpᵧ dx. This preserves the canonical one-form. Its exterior derivative gives the symplectic form, so the volume preservation here follows from a stronger identity than the determinant alone.',
    experiment: 'Compare two locations with the same x and opposite pᵧ. Their y displacements agree throughout the sweep, while their pₓ corrections point in opposite directions. Put the pₓ and pᵧ rulers beside each other in Weave to compare the changes.',
    caveat: 'The compensation follows the derivative of the base motion. Euclidean vector lengths of momenta alone are free to change.',
    extension: "A tangent vector with components vₓ,vᵧ is transformed to vₓ,vᵧ+2axvₓ at a fixed base point. Choose any nonzero vₓ and compute the literal pairing pₓvₓ+pᵧvᵧ before and after transport from the pinned coordinates. The exact agreement is stronger than matching the determinant. A rigid Euclidean transport of the momentum arrows would generally fail this test. For a second check, change the rate only and compare frames with the same product a. The position bends and covector changes must coincide, including all signed corrections. This follows because the shear and its lifted momentum update each compose by adding a.",
    secondary: 'Parabolic bend amplitude',
    sample: bank(box4, cotangent, point => point[3] > 0 ? 2 : point[3] < 0 ? 0 : 4),
    measure: (t, q) => [measure('Base curve coefficient', (0.24 + 0.95 * q) * t), measure('Phase-space volume factor', 1)],
    verify: () => [0.18, 0.52, 0.86].every(q => symplectic(cotangent, 0.73, q))
      && closeVector(cotangent(cotangent(witness4, 0.33, 0.79), 0.53, 0.79), cotangent(witness4, 0.86, 0.79)),
  }),
  attach({
    id: 'transport-radial-attractor',
    title: 'From both sides of a four-sphere',
    dimension: 5,
    axes: ['Radial x₁', 'Radial x₂', 'Radial x₃', 'Radial x₄', 'Radial x₅'],
    summary: 'Three populations begin on distinct concentric shells in five-space. Each mark moves along its own ray. The inner specimens expand and the outer ones contract toward the same unit sphere, allowing a direct comparison from both sides.',
    law: 'ẋ=k(1−‖x‖²)x with k=0.4+1.6q. Hence r(t)²=r₀²e²ᵏᵗ/[1+r₀²(e²ᵏᵗ−1)].',
    proof: 'The velocity is parallel to x, so normalized direction stays fixed whenever x is nonzero. For u=‖x‖² the scalar equation is u̇=2ku(1−u), with the stated logistic solution. Positive initial u approaches one. Interior radii increase and outer radii decrease, so a marked ray can show both effects at once. The unit level is a four-dimensional sphere in the five-coordinate ambient space. The origin is a separate, repelling equilibrium.',
    experiment: 'Track a matched radial triplet by its original direction. Scrub to the end and compare its three radii. Vary the rate control to separate differences in convergence speed from differences in limiting geometry.',
    caveat: 'The sampled directions are a finite display of the shells. The radial formula proves convergence pointwise, with a limiting sphere reached only asymptotically for a nonstationary launch.',
    extension: "Let u denote the squared radius of a mark. When u differs from one and zero, the ratio u/(1−u) is multiplied by exp(2kt). Its sign is preserved on both sides of the sphere. Take the logarithm of its absolute value for one inner and one outer mark. Both readings should increase by the same amount, despite the inner radius growing and the outer radius shrinking. Near the unit radius, the radial error decays approximately at rate 2k. Use several times away from the rounded endpoint so that subtraction near one does not erase the denominator before you can compare the rates.",
    secondary: 'Radial relaxation rate',
    sample: bank(radialSeeds, radial, (_, i) => 2 * (i % 3)),
    measure: (t, q) => [measure('Inner radius', norm(radial(radialSeeds[0], t, q))), measure('Outer radius', norm(radial(radialSeeds[2], t, q)))],
    verify: () => [0, 0.4, 1].every(q => {
      const radii = radialSeeds.slice(0, 3).map(point => norm(radial(point, 0.8, q)));
      return radii[0] > 0.34 && radii[0] < radii[1] && radii[1] < 1 && radii[2] > 1 && radii[2] < 1.31
        && closeVector(radial(radial(witness5, 0.43, q), 0.28, q), radial(witness5, 0.71, q));
    }),
  }),
  attach({
    id: 'transport-five-channel-diffusion',
    title: 'Five temperatures remember their average',
    dimension: 5,
    axes: ['Site 1 temperature', 'Site 2 temperature', 'Site 3 temperature', 'Site 4 temperature', 'Site 5 temperature'],
    summary: 'Every point stores the temperatures of five adjacent nodes at the same instant. Distinct profiles move toward a common-temperature line. The marked cosine modes give examples of how a rough pattern and a slow gradient decay at different rates.',
    law: 'u̇=−κLu, where L is the five-site path Laplacian with insulated endpoints, κ=0.32+1.65q. The decay rates are κ[2−2cos(kπ/5)] for k=0,…,4.',
    proof: 'The constant mode is in the kernel because the row sums of L vanish. Symmetry of L then preserves the sum of the five temperatures. Each cosine vector with entries cos(kπ(j+1/2)/5), for site j from zero to four, is an eigenvector. The zero mode remains fixed while every other coefficient decays at its stated positive rate. Independently, differentiating the squared norm yields −2κ times the sum of squared nearest-neighbor differences.',
    experiment: 'Pause early and compare a highlighted broad mode with the alternating mode. Scrub with the same coordinate order. A pair of initial profiles with the same sum approaches the same point on the diagonal.',
    caveat: 'The five coordinates are site temperatures, with no spatial path drawn between them. Contraction occurs in the state space of whole profiles.',
    extension: "Pick two marked temperature profiles with identical sums. Their difference has zero average, which removes the stationary cosine component. Decomposing that difference into the remaining four orthogonal modes shows that its norm is at most its initial norm multiplied by exp(−κλ₁t), with λ₁ the slowest positive rate before the factor κ. If their difference lies in the most alternating mode, its norm instead decays at the fastest rate. Use Pin largest change early on as a candidate pair, then inspect both sums before applying the comparison. Faster-than-bound decay is expected if the initial difference has little weight in the slowest mode.",
    secondary: 'Diffusion coefficient κ',
    sample: bank(diffusionSeeds, diffusion, (_, i) => i < web5.length ? i % 2 : 2 + Math.floor((i - web5.length) / 2) % 4),
    measure: (t, q) => [measure('Slow mode remaining', Math.exp(-diffusionRate(q) * t * (2 - 2 * Math.cos(Math.PI / 5)))), measure('Fast mode remaining', Math.exp(-diffusionRate(q) * t * (2 - 2 * Math.cos(4 * Math.PI / 5))))],
    verify: () => dct.every((mode, k) => mode.every((v, j) => {
      const laplace = (j > 0 ? v - mode[j - 1] : 0) + (j < 4 ? v - mode[j + 1] : 0);
      return close(laplace, (2 - 2 * Math.cos(Math.PI * k / 5)) * v);
    }))
      && close(diffusion(witness5, 0.83, 0.82).reduce((a, b) => a + b), witness5.reduce((a, b) => a + b)),
  }),
  attach({
    id: 'transport-breathing-cycle',
    title: 'A material cycle with exact return',
    dimension: 4,
    axes: ['Sheared x', 'Shear label y', 'Breathing z', 'Breathing w'],
    summary: 'The box first opens along z, then transfers that stretch to w in the latter half. A planar shear leans its outline at the middle of the cycle. Every material mark returns to the same four-coordinate point at the end.',
    law: 'x′=x+0.76sin²(πt)y, y′=y, z′=eᵃz, w′=e⁻ᵃw with a=(0.25+0.67q)sin(2πt).',
    proof: 'The planar shear has determinant one and the two remaining factors are reciprocals. Their combined determinant is one at every time. At t=0 and t=1 the shear coefficient and a both vanish, making each individual trajectory close over the cycle. At t=1/2 the breathing factors are both one, yet the shear coefficient is at its maximum. Return of a coordinate pair therefore does not imply return of the full material point.',
    experiment: 'Use the exact-phase control to save a reference at 1/4 and compare at 3/4. The two readings x,y agree at these times. Emphasize one of the breathing coordinates and use the pinned differences to check why the four-dimensional records still differ.',
    caveat: 'The exact return comes from the prescribed cycle. It gives no general guarantee that arbitrary volume-preserving motions close.',
    extension: "Save a reference at the quarter-cycle and compare it with the three-quarter point. The two present z scale factors are eᵃ and e⁻ᵃ with equal magnitude in the logarithm. Their geometric mean is one. Their arithmetic mean is strictly bigger than one when the breathing amplitude is positive. Thus averaging the two observed lengths gives an apparent enlargement, even though each matched z,w area has stayed constant and every point returns at the end. Compare individual coordinate readings from the two times before averaging. The distinction matters whenever a fluctuating stretch is summarized by a single number computed from snapshots.",
    secondary: 'Breathing amplitude',
    sample: bank(box4, breathing, point => point[2] * point[3] < 0 ? 0 : 1),
    measure: (t, q) => [measure('Volume factor', 1), measure('z stretch', Math.exp((0.25 + 0.67 * q) * Math.sin(TAU * t)))],
    verify: () => closeVector(breathing(witness4, 1, 0.9), witness4)
      && close(jacobian(breathing, witness4, 0.36, 0.75), 1, 2e-6)
      && closeVector(breathing(witness4, 0.25, 0.62).slice(0, 2), breathing(witness4, 0.75, 0.62).slice(0, 2)),
  }),
  attach({
    id: 'transport-shear-commutator',
    title: 'Four canceled pulses leave a shear',
    dimension: 5,
    axes: ['Horizontal x', 'Intermediate y', 'Driving z', 'Layer a', 'Layer b'],
    summary: 'Four pulses slide the cloud along two different shear directions. Each individual instruction is later undone. Follow the two layers and watch an x displacement survive after the intermediate y coordinate has returned.',
    law: 'Let A=I+0.92E₁₂ and B=I+(0.25+0.82q)E₂₃. Apply B⁻¹, A⁻¹, B, A in that order, giving ABA⁻¹B⁻¹=I+0.92(0.25+0.82q)E₁₃.',
    proof: 'The first pulse changes y by minus b times z. The second then subtracts a times this modified y from x. The third restores y, and the fourth adds a times the restored value. The original y contributions cancel, while their temporary difference adds ab z to x. Every pulse is a triangular shear of determinant one. Noncommutation explains the surviving map even though the individual pulse amplitudes separately sum to zero.',
    experiment: 'Scrub through the quarter boundaries and pin two marks with opposite z values. Predict the sign of each final horizontal displacement before revealing x.',
    caveat: 'The program eases each individual pulse continuously. Its endpoint identity refers to the ordered action. The intermediate coordinate readouts record where the later pulses acquire their input.',
    extension: "The surviving linear shift only takes z into x and fixes y. Its matrix unit E₁₃ commutes with both pulse generators because the required adjacent indices never match in either order. It also squares to zero. If you applied the entire four-pulse cycle m times without resetting the source, the final effect would be x↦x+mabz. You can predict the second-cycle endpoint by adding the observed first-cycle displacement to the pinned reading. The film loop resets its initial state, so repeated playback illustrates the same sampled cycle. This is a separate continuous-time prediction about composing the endpoint map rather than replaying its presentation.",
    secondary: 'Strength of the z-to-y pulse',
    sample: bank(web5, pump, point => point[2] > 0 ? 2 : 0),
    measure: (t, q) => [measure('Volume factor', 1), measure('x gain from isolated z', pump([0, 0, 1, 0, 0], t, q)[0])],
    verify: () => [0, 0.41, 0.88].every(q => {
      const [x, y, z, a, b] = witness5;
      return closeVector(pump(witness5, 1, q), [x + 0.92 * (0.25 + 0.82 * q) * z, y, z, a, b])
        && [0.18, 0.39, 0.61, 0.9].every(t => close(jacobian(pump, witness5, t, q), 1, 2e-6));
    }),
  }),
  attach({
    id: 'transport-coupled-sink',
    title: 'A damped coordinate leaves a permanent offset',
    dimension: 4,
    axes: ['Label x', 'Damped y', 'Drift z', 'Integrated offset w'],
    summary: 'A family of layers collapse toward y=0 while their w coordinates drift. A second motion raises z by an amount tied to x. The example separates a vanishing velocity channel from the displacement that accumulated while it was active.',
    law: 'ẋ=0, ẏ=−κy, ż=0.58x², ẇ=0.72y, with κ=0.38+1.42q. Then w=w₀+0.72y₀(1−e⁻ᵏᵗ)/κ.',
    proof: 'The second equation gives y=y₀e⁻ᵏᵗ. Integrating it in the fourth equation yields the stated w shift. The derivative of the map is triangular up to coordinate order, with one diagonal entry e⁻ᵏᵗ and three entries one. The full volume factor is e⁻ᵏᵗ. For t tending to infinity the contribution to w approaches 0.72y₀/κ, even though the y motion itself approaches zero. The ongoing z drift is a separate effect.',
    experiment: 'Select corresponding marks above and below the midlayer. Their y gap decreases, while their induced w offsets pull in opposite directions. Put those rulers side by side before deciding whether the marks are converging.',
    caveat: 'The map is invertible at every finite time. Collapse in the damped coordinate is an asymptotic statement.',
    extension: "The two coordinates y and w hide a simple invariant. Differentiating w+0.72y/κ gives 0.72y−0.72y, so this combination stays equal to its initial value throughout the motion. Pair two marks whose initial y values are opposite and whose w values agree. As they approach the same y plane, their final w values remain separated. Pin them at the beginning, then evaluate the conserved combination at several times. This experiment shows why observing a damped component supplies insufficient information about the rest of the state. The fourth coordinate carries a record of the integrated influence that the second coordinate is steadily losing.",
    secondary: 'Damping rate κ',
    sample: bank(box4, sink, point => point[1] > 0 ? 2 : point[1] < 0 ? 0 : 4),
    measure: (t, q) => [measure('Full volume factor', Math.exp(-sinkRate(q) * t)), measure('w displacement per unit y₀', sink([0, 1, 0, 0], t, q)[3])],
    verify: () => [0, 0.41, 1].every(q => close(jacobian(sink, witness4, 0.81, q), Math.exp(-sinkRate(q) * 0.81), 2e-6)
      && closeVector(sink(sink(witness4, 0.22, q), 0.49, q), sink(witness4, 0.71, q))),
  }),
  attach({
    id: 'transport-material-dye',
    title: 'Stretch the dye bands without diffusing them',
    dimension: 4,
    axes: ['Advected x', 'Shear label y', 'Advected phase z', 'Secondary shear w'],
    summary: 'Colored marks start in bands defined by one continuous phase. Material motion tilts the bands while each original label stays attached to its mark. The shear can create closely spaced variation across one direction even though the exact rule preserves all original dye values.',
    law: 'Φₜ(x,y,z,w)=(x+at y,y,z,w+0.48t z), a=0.45+1.25q. An Eulerian dye is Cₜ=sin[3(x−at y)+2z].',
    proof: 'Undo the shear to recover the point’s original x coordinate. Substituting this into C₀=sin(3x+2z) gives the transported field. This proves Cₜ(Φₜ(X))=C₀(X) directly. The two shears preserve volume. The gradient of the dye phase in the y direction grows from zero to −3at, making variation finer along that direction. Advection alone can therefore amplify spatial gradients without changing the distribution of material dye values within the transported body.',
    experiment: 'Pin a colored mark and follow it during the sweep. Then switch to comparing different marks at nearly fixed x. They can carry different dye labels because their previous x coordinates differ.',
    caveat: 'Six colors discretize a continuous phase. Finite samples indicate the bands, and the pin readouts give individual coordinates. The model introduces no diffusion.',
    extension: "Assign a real concentration equal to the sine of each material phase. Integrating any fixed function of concentration over the transported box gives the same integral as before, because the update preserves volume and the concentration follows the mark. The mean square is one such diagnostic. At the same time, the phase gradient along y grows in proportion to time. This gives a way to compare a large gradient with a unchanged concentration distribution. To extend the experiment, reverse the two shear displacements at a chosen frame. The exact model returns the initial band arrangement. A diffusive update would generally lose fine structure that this simple inverse could recover.",
    secondary: 'Shear rate a',
    sample: bank(dyeSeeds, dye, dyeGroup),
    measure: (t, q) => [measure('Volume factor', 1), measure('Phase slope along y', -3 * dyeSpeed(q) * t)],
    verify: () => dyeSeeds.every(point => {
      const q = 0.74, t = 0.83;
      const mapped = dye(point, t, q);
      return close(3 * (mapped[0] - dyeSpeed(q) * t * mapped[1]) + 2 * mapped[2], 3 * point[0] + 2 * point[2]);
    }) && close(jacobian(dye, witness4, 0.85, 0.72), 1, 2e-6),
  }),
  attach({
    id: 'transport-density-fixed-cube',
    title: 'A fixed cube can develop a density gradient',
    dimension: 4,
    axes: ['Bounded u₁', 'Bounded u₂', 'Bounded u₃', 'Bounded u₄'],
    summary: 'Marks move toward opposite corners along four bounded coordinates. The prescribed flow maps the whole cube onto itself for each finite time. An unchanged boundary can conceal large changes in the density and spacing of its interior material.',
    law: 'Coordinate i follows u′=kᵢu/[1+(kᵢ−1)u], kᵢ=exp(a rᵢ), a=(0.55+1.65q)t and r=(1,−1.22,0.54,−0.76).',
    proof: 'Each one-dimensional map fixes zero and one and has positive derivative kᵢ/[1+(kᵢ−1)u]². It therefore maps the whole unit interval onto itself. The full derivative is diagonal, and its determinant varies by starting point. An initially uniform material density becomes the reciprocal of this determinant at the transported location. Its integral over the image is still one by change of variables. The total cube volume and total mass remain fixed, while the local volume factors vary.',
    experiment: 'Follow an interior mark near a corner and one nearer the center. Compare the Jacobian readout for the displayed witness with visual clustering. Increase the rate and ask which corner accumulates the chosen signs.',
    caveat: 'The mark counts are schematic. The density statement comes from transporting a continuous uniform initial measure.',
    extension: "The largest local volume factor of the map on the closed cube occurs at the corner that selects, in each coordinate, the larger of its two endpoint derivatives. For a rate rᵢ these endpoint factors are exp(arᵢ) and exp(−arᵢ). Multiplying the larger choices gives exp(a times the sum of absolute rates). The smallest factor is its reciprocal. Neither extremum describes the whole cube, whose volume remains one. Compare the first pinned corner-near witness with a point near the opposite corner. From the signs of the four rates, predict which derivative factors amplify volume and which should create greater transported mass density.",
    secondary: 'Rate multiplier a/t',
    sample: bank(densitySeeds, density, point => point[0] < 0.5 ? 0 : point[0] > 0.5 ? 2 : 4),
    measure: (t, q) => {
      const j = densityJacobian(densitySeeds[0], t, q);
      return [measure('Total cube volume', 1), measure('Corner witness local volume factor', j), measure('Corner witness density factor', 1 / j)];
    },
    verify: () => closeVector(density([0, 0, 1, 1], 0.78, 0.83), [0, 0, 1, 1])
      && densitySeeds.every(point => close(jacobian(density, point, 0.71, 0.81), densityJacobian(point, 0.71, 0.81), 3e-6))
      && closeVector(density(density(densitySeeds[5], 0.32, 0.81), 0.37, 0.81), density(densitySeeds[5], 0.69, 0.81)),
  }),
  attach({
    id: 'transport-baker-stack',
    title: 'Cut, stretch, and stack a four-dimensional box',
    dimension: 4,
    axes: ['Strip width coordinate', 'Stack height', 'Layer z', 'Layer w'],
    summary: 'The two colors occupy distinct strips. One lifts clear of the other, each stretches to the width of the box, and the moved strip settles into a stack. The extra layer coordinates stay attached to each parcel during all three operations.',
    law: 'Choose cut c=0.28+0.44q. The final low strip map is (x/c,cy), and the final high strip map is ((x−c)/(1−c),c+(1−c)y). z,w are carried along.',
    proof: 'On each branch the width factor is reciprocal to the height factor, so its absolute Jacobian is one. The two final images occupy disjoint interiors and tile the original box, giving volume preservation away from the cut on its boundary of measure zero. Intermediate translations lift the upper strip clear before either branch widens. During the stretch the same reciprocal factors keep all branch volumes fixed. The operation moves two separate pieces rather than imposing a smooth map across the cut.',
    experiment: 'Increase the cut location and compare the width that disappears from each original strip with its final stack height. Pause during the lift and inspect the two unchanged layer coordinates in the pin readout before comparing the final stack.',
    caveat: 'Across the cut, the limiting motions of the two branches can disagree. The endpoint model preserves measure piecewise, with a discontinuity at the branch interface.',
    extension: "At the equal cut c=1/2, write x and y in binary using an expansion that avoids ambiguous terminating boundary points. The first x digit tells you whether the parcel starts in the lower or upper strip. The endpoint removes that first digit from x and puts it at the front of y. As a result, the inverse reads the leading y digit to choose the branch. Try tracking several marked x values at the midpoint setting and predict their final stack from the first binary digit. Iterating the endpoint rule would transfer a succession of digits, giving a simple exact account of how repeated cutting moves material labels.",
    secondary: 'Cut location c',
    sample: bank(bakerSeeds, baker, point => point[0] ? 2 : 0),
    measure: (_t, q) => [measure('Lower strip fraction', cutPrice(q)), measure('Upper strip fraction', 1 - cutPrice(q))],
    verify: () => [0.15, 0.48, 0.83].every(q => {
      const c = cutPrice(q);
      const probe = [0.37, 0.61, 0.25, -0.18];
      return [0, 1].every(branch =>
        closeVector(baker([branch, ...probe], 1, q), [probe[0], (branch ? c : 0) + (branch ? 1 - c : c) * probe[1], probe[2], probe[3]])
        && [0.19, 0.52, 0.88].every(t =>
          close(jacobian(([x, y, z, w], s, a) => bakerPoint(branch, x, y, z, w, s, a), probe, t, q), 1, 2e-6)));
    }),
  }),
  attach({
    id: 'transport-fold-shadow',
    title: 'A fold can share one output across distinct labels',
    dimension: 4,
    axes: ['Fold image x', 'Carrier y', 'Carrier z', 'Original label s'],
    summary: 'Layers tagged by their original s coordinate move across the first axis. Two distinct layers can acquire the same x value. The full four-coordinate record keeps the original labels that separate them.',
    law: 'Place a fold at x=(1−a)s+a s² with a=t(0.53+0.47q), then record (x,y,z,s).',
    proof: 'With s retained, the last three coordinates reconstruct the domain point (y,z,s) and keep the embedding injective. Dropping s leaves a quadratic in s with derivative 1−a+2as. When the derivative vanishes inside the sampled interval, the projected x can have two preimages. At complete fold a=1, the two labels s and −s have the same x for every nonzero pair. The projection singularity is thus compatible with distinct full-space states.',
    experiment: 'Take the fold to its endpoint with the strongest setting. Compare two marks with opposite original labels and matching carrier coordinates. Emphasize the fourth coordinate and read the two different original labels next to their identical folded x values.',
    caveat: 'The coincidence describes the result of reading x,y,z alone from an embedded three-coordinate family. The glyphs and weave continue to encode the distinct original s labels.',
    extension: "For a positive bend coefficient a, two distinct labels with the same folded x must have sum −(1−a)/a. This follows by subtracting their two quadratic equations and dividing by the difference of the labels. Thus the fold symmetry centers on s*=−(1−a)/(2a) until the complete fold centers it at zero. Choose a partial bend and look for two sampled labels nearly symmetric around that center. Their folded coordinate gap should be much smaller than the original label gap, with equality exact only for symmetric labels. This prediction turns a near overlap in the display into an algebraic explanation that quantifies why it occurs.",
    secondary: 'Maximum fold depth',
    sample: bank(foldSeeds, fold, point => point[0] < 0 ? 0 : point[0] > 0 ? 2 : 4),
    measure: (t, q) => {
      const a = foldBlend(t, q);
      return [measure('Fold coefficient a', a), measure('x gap for s=±0.71', 1.42 * (1 - a))];
    },
    verify: () => {
      const left = fold([-0.71, 0, 0.37], 1, 1), right = fold([0.71, 0, 0.37], 1, 1);
      return closeVector(left.slice(0, 3), right.slice(0, 3))
        && left[3] !== right[3]
        && foldSeeds.every(point => fold(point, 0.67, 0.74)[3] === point[0]);
    },
  }),
  attach({
    id: 'transport-cusp-three-sheets',
    title: 'Two folds meet in a cusp',
    dimension: 5,
    axes: ['Cubic image x', 'Control a', 'Carrier z', 'Layer witness d', 'Original label s'],
    summary: 'The first coordinate goes from a monotone graph through a cubic region with three available preimages. The second coordinate keeps the family’s control section visible. Layer witness and original label make distinct branches distinguishable from additional viewpoints.',
    law: 'For source labels s, a₀, z, set a=a₀+0.58−(0.72+0.52q)t. Record (s³+as,a,z,0.44sz,s).',
    proof: 'At fixed a, the derivative of x with respect to s is 3s²+a. For a<0 it vanishes at two opposite labels. Eliminating a yields the critical values (a,x)=(−3s²,−2s³), whose two branches meet at the origin. For a<0 and 27x²+4a³<0, the cubic has three distinct real roots. Outside the cusp it has a single real root, apart from the boundary where roots meet. Keeping the recorded s coordinate separates all distinct roots.',
    experiment: 'Find a control layer with a<0. Focus near x=0, where the candidate labels are 0 and ±√(−a). Place the first and fifth rulers side by side in Weave. Compare how the possible preimages separate in their original labels while crowding near the same cubic image.',
    caveat: 'Finite marks sample the branches and may leave a gap at an exact root. Multiplicity is certified by the cubic equation and lies within the displayed label interval only for appropriate sections.',
    extension: "At a negative control value a the span of x with three real roots has width 4(−a/3) to the power 3/2. By comparison, the separation between the two outer roots at x=0 is 2√(−a). If the magnitude of a doubles, the interval width grows by 2 to the power 3/2 and the x=0 separation only by √2. Use the central control readout to compare those two scales while the crossing develops. Counting visible marks alone would mix these distinct quantities, especially near the cusp where the rapidly shrinking x interval can hide a still discernible separation along the original label.",
    secondary: 'Control-parameter sweep depth',
    sample: bank(cuspSeeds, cusp, point => point[0] < 0 ? 0 : point[0] > 0 ? 2 : 4),
    measure: (t, q) => {
      const a = cuspControl(0, t, q);
      return [measure('Central section a', a), measure('Critical x magnitude on central section', a < 0 ? 2 * (-a / 3) ** 1.5 : 0)];
    },
    verify: () => {
      const t = 0.96, q = 0.81, z = 0.44;
      const a = cuspControl(0, t, q), s = Math.sqrt(-a);
      const values = [-s, 0, s].map(label => cusp([label, 0, z], t, q));
      return a < 0 && s < 1 && values.every(point => close(point[0], 0) && close(point[1], a))
        && new Set(values.map(point => point[4])).size === 3;
    },
  }),
  attach({
    id: 'transport-heat-modes',
    title: 'Heat removes fine structure first',
    dimension: 4,
    axes: ['Circle cosine', 'Circle sine', 'Temperature u', 'Temperature gradient ∂ₓu'],
    summary: 'The first two coordinates keep each material site on a periodic circle. The changing temperature and its derivative provide two more views of the waveform’s evolution. Closely spaced variation fades before the broadest wave does.',
    law: 'uₜ=D uₓₓ on a circle with D=0.14+0.45q. The initial modes sin x, 0.42cos 3x, and 0.20sin 5x have multipliers e⁻ᴰᵗ, e⁻⁹ᴰᵗ and e⁻²⁵ᴰᵗ.',
    proof: 'The second derivative of a k-mode equals −k² times that mode. Solving the scalar coefficient equation gives decay e⁻ᴰᵏ²ᵗ independently at each wave number. Integration over a period cancels the nonconstant modes, so the mean temperature remains zero. Orthogonality gives the displayed mean square as the sum of half the squared amplitudes. Integrating the energy derivative by parts gives minus twice D times the average squared gradient. The gradient channel is therefore tied directly to the instantaneous rate of thermal smoothing.',
    experiment: 'At a fixed site, emphasize the temperature channel and then the gradient channel. Predict which variation disappears fastest. Increase D and compare frames with the same product Dt.',
    caveat: 'A site keeps its angle here. The motion comes from heat changing values over that periodic domain.',
    extension: "An individual site’s temperature generally combines all three frequencies, so recovering one amplitude calls for a comparison across the circle. To recover one amplitude, weight the sampled temperatures by the matching sine or cosine and average around the site circle. The chosen equally spaced sites resolve these low frequencies and their pairwise products, so discrete orthogonality separates the three coefficients exactly up to floating-point precision. Compare the logarithmic decay of recovered amplitudes at two times. The rates for modes one, three and five are in the ratio 1:9:25. Changing D rescales all three rates together and gives a check independent of the drawing.",
    secondary: 'Thermal diffusivity D',
    sample: bank(heatSeeds, heat, (_, i) => Math.floor(i / 19)),
    measure: (t, q) => [measure('Mean temperature', 0), measure('Mean squared temperature', heatEnergy(t, q))],
    verify: () => [0, 0.37, 0.82].every(t => {
      const q = 0.59;
      const values = heatSeeds.map(point => heat(point, t, q)[2]);
      return close(values.reduce((a, b) => a + b) / values.length, 0)
        && close(values.reduce((sum, u) => sum + u * u, 0) / values.length, heatEnergy(t, q));
    }) && heatEnergy(1, 0.6) < heatEnergy(0, 0.6),
  }),
  attach({
    id: 'transport-gaussian-shear-diffusion',
    title: 'A shear transports the diffusion it receives',
    dimension: 4,
    axes: ['Sheared coordinate x', 'Forced coordinate y', 'Passive z', 'Passive w'],
    summary: 'Three sampled probability contours tilt as one coordinate shears another. Noise injected into y also widens the x distribution through later transport. The z and w labels remain attached to each displayed quantile-level witness.',
    law: 'ẋ=y and y receives Brownian forcing of diffusivity D=0.55q. From identity covariance, the active covariance entries are 1+t²+2Dt³/3, t+Dt², and 1+2Dt.',
    proof: 'Linear transport alone sends covariance to FΣFᵀ with F=[[1,t],[0,1]]. A y impulse deposited an interval s earlier reaches the present as (s,1). Integrating twice the diffusivity times the outer product of this vector from zero to t contributes the cubic, quadratic, and linear terms. The determinant stays one at D=0. Its derivative is 2D times the positive x variance, so at positive D the covariance volume factor grows.',
    experiment: 'Compare contour shapes at zero and high noise using the same phase and coordinate order. Emphasize x and check its variance readout, even though the stochastic forcing enters on y.',
    caveat: 'The sampled ellipsoids are instantaneous covariance contours transformed by a Cholesky factor. Individual marked paths are deterministic contour correspondences, not simulated Brownian paths.',
    extension: "The exact active covariance determinant is 1+2Dt+(2/3)Dt³+(1/3)D²t⁴. In the first moments the noise expands the y direction directly, while the additional x variance coming from noise starts at cubic order in time. Compare the zero-noise reference with a positive-noise frame and subtract the deterministic x variance 1+t². Dividing the excess by t³ recovers 2D/3. Then compare the contour-volume factor, which involves both coordinates through the determinant. This separates the direct injection of variance, its delayed transfer through shear, and the single scalar summarizing the joint contour. One visual contour angle alone cannot identify all three.",
    secondary: 'Noise diffusivity D',
    sample: bank(gaussianSeeds, gaussian, (_, i) => 2 * (i % 3)),
    measure: (t, q) => {
      const [a, b, c] = covariance(t, q);
      return [measure('x variance', a), measure('Covariance contour volume factor', Math.sqrt(a * c - b * b))];
    },
    verify: () => [0.17, 0.46, 0.87].every(t => {
      const [a, b, c] = covariance(t, 0.72);
      const e = gaussian([1, 0, 0, 0], t, 0.72), f = gaussian([0, 1, 0, 0], t, 0.72);
      const [p, r, s] = covariance(t, 0);
      return close(a, e[0] ** 2 + f[0] ** 2) && close(b, e[0] * e[1] + f[0] * f[1])
        && close(c, e[1] ** 2 + f[1] ** 2) && close(p * s - r * r, 1) && a * c - b * b > 1;
    }),
  }),
  attach({
    id: 'transport-replicator-simplex',
    title: 'Five populations share one fixed total',
    dimension: 5,
    axes: ['Type 1 fraction', 'Type 2 fraction', 'Type 3 fraction', 'Type 4 fraction', 'Type 5 fraction'],
    summary: 'Each moving point represents five nonnegative population fractions of one fixed total. Different initial mixtures tilt toward the strongest type. The coordinates can move substantially even as every point remains in the same affine simplex.',
    law: 'pᵢ(t)=pᵢ(0)exp(fᵢa)/Σⱼpⱼ(0)exp(fⱼa), with a=(0.38+2.13q)t and fixed fitness f=(−0.72,−0.33,0.06,0.45,0.88).',
    proof: 'The denominator keeps the fractions summed to one. Ratios of two positive fractions satisfy pᵢ/pⱼ=(pᵢ₀/pⱼ₀)exp[(fᵢ−fⱼ)a], so the common denominator cancels exactly. Differentiating the fractions in a gives pᵢ(fᵢ−f̄), where f̄ is the current population mean fitness. Its derivative is the weighted variance of fitness, a nonnegative quantity. All displayed launches are positive, giving the strongest type the dominant asymptotic odds.',
    experiment: 'Track two launches with different initial mixtures. Compare the ratio of the same two types in both points. The ratios keep their initial multiplicative separation, even if each ratio itself changes quickly.',
    caveat: 'This is constant fitness deterministic selection with no mutation. The conserved quantity is total fraction, separate from Euclidean volume within the simplex.',
    extension: "For two launches under the same selection rule, divide the ratio p₅/p₄ from one launch by that ratio from the other. The common exponential fitness factor cancels, so this ratio of ratios is independent of time although each constituent grows. In logarithmic coordinates both runs have parallel lines of slope f₅−f₄ in selection time. Pin two launches with very different initial compositions and compare these changes numerically. Equal fitness values would give zero log-odds slope, preserving the ratio of those two types. This follows from the normalization structure and remains true even while their combined share changes as other types compete.",
    secondary: 'Strength of selection',
    sample: bank(simplexSeeds, selection, point => point.indexOf(Math.max(...point))),
    measure: (t, q) => [measure('Population fraction total', 1), measure('Mean fitness from the first launch', simplexMean(selection(simplexSeeds[0], t, q)))],
    verify: () => simplexSeeds.every(point => {
      const q = 0.66, t = 0.71, moved = selection(point, t, q);
      return moved.every(x => x > 0) && close(moved.reduce((a, b) => a + b, 0), 1)
        && close(Math.log(moved[4] / moved[0]) - Math.log(point[4] / point[0]), selectionTime(t, q) * (fitness[4] - fitness[0]))
        && simplexMean(moved) > simplexMean(point);
    }),
  }),
];

export const essay = `A material law assigns an evolving state to each initial mark. In these studies the state has four or five coordinates, and the mark retains its identity across the sweep. Glyph spokes and weave rulers let you compare which components changed. The fixed slot is an address for this comparison. To decide whether two states differ geometrically, read their source coordinates or their paired distances. A distance change rules out a rigid motion between the two labelled states. It leaves open whether the same update preserves another quantity.

The Jacobian determinant measures infinitesimal change of full-dimensional volume. A stretch in one coordinate can be compensated by a reciprocal change in another. The four-axis stretch provides separate examples of lower-dimensional areas increasing, decreasing and staying fixed while the full determinant remains one. In the shear chain the determinant follows from a triangular matrix with unit diagonal. A perturbation of the last coordinate reaches the first through four successive couplings, giving an exact fourth-power response. In the pulse study each separate shear returns its own instruction to zero. The horizontal residue comes from taking two different orders on the same intermediate state. This distinguishes volume conservation from commutation and from the requirement that individual marks return.

Hamiltonian phase space also carries a bilinear antisymmetric pairing. A symmetric Hessian is the reason a potential kick leaves that pairing invariant. A cotangent lift protects a related, more specific identity: the pairing of a covector with a tangent displacement remains meaningful when both move with the base transformation. Those stronger laws imply phase volume preservation. Other studies conserve a different quantity altogether. Temperatures at five sites retain their average while the nonconstant modes decay. Replicator fractions retain their total while ratios shift exponentially. The diagnostic that stays fixed must always be identified before an evolving shape can be interpreted.

Contraction and conservation can coexist or compete. A damped coordinate may tend to zero while its past influence leaves a lasting offset in another direction. Logistic transport keeps the same cube as its domain at every finite time. Its local determinant still varies across that cube, and a uniform initial density becomes concentrated according to the reciprocal determinant. Total mass follows from change of variables. In the dye study the color attached to each parcel stays fixed. A spatial gradient can still steepen, because shear moves previously distant values into close positions along a given coordinate direction. Heat removes fine-scale variation through a different mechanism. The Fourier coefficients decay with rates proportional to the square of their frequencies. In Gaussian shear diffusion, noise aimed at one coordinate also affects the variance in another when it is carried by the drift.

Reading a selection of coordinates as a mathematical projection can identify distinct points that the complete display keeps separate. The fold and cusp make that claim testable through explicit polynomial equations. Reading the image coordinate alone may give two or three compatible labels. Reading the original label resolves the ambiguity. The baker stack uses a literal division into branches, each with a compensating stretch and squeeze. Its measure-preserving endpoint has a cut, so its conservation follows from the branch changes of variables and the disjoint tiling of their images.

Choose a study and save an early reference. Pin two marks, inspect all their coordinates, and predict which observable should agree with the reference at the end. Then advance the frame and check both that invariant and one quantity that is allowed to change. A successful check of a finite sample is evidence about the implementation and the specific marks. The stated equations justify the claim for the mathematical family, including points the display never samples.`;
