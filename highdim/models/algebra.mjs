/** Exact parameterizations of algebraic graphs, critical loci, and fiber changes. */

const tau = 2 * Math.PI;
const family = "Algebra & singularities";
const sampleSteps = [0, 0.13, 0.37, 0.5, 0.69, 0.87, 1];
const sequence = (size, from = 0, to = 1) =>
  Array.from({length: size}, (_, i) => from + (to - from) * i / (size - 1));
const angles = size => Array.from({length: size}, (_, i) => tau * i / size);
const point = (id, coords, group = 0) => ({id, coords, group});
const closer = (a, b) => Math.abs(a - b) <= 3e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const shoelace = ([a, b, c, d]) => a * d - b * c;
const modulus2 = (x, y) => x * x + y * y;
const readouts = values => Object.entries(values).map(([label, value]) => ({label, value}));
const grid = (xs, ys, visit) => xs.flatMap((x, i) => ys.flatMap((y, j) => visit(x, y, `${i}-${j}`)));

function study(metadata, sample, invariant, measure) {
  const defaultSample = (t, q = .5) => sample(t, q);
  return {
    ...metadata, family,
    sample: defaultSample,
    measure: (t, q = .5) => readouts(measure(t, q)),
    verify() {
      return sampleSteps.every(t => sampleSteps.every(q => {
        const points = defaultSample(t, q);
        return points.length > 0 && points.length <= 128
          && new Set(points.map(p => p.id)).size === points.length
          && points.every(p => p.coords.length === metadata.dimension
            && p.coords.every(Number.isFinite)
            && Number.isInteger(p.group) && p.group >= 0 && p.group <= 5
            && invariant(p, t, q));
      }));
    },
  };
}

function umbrella(t, q) {
  const lambda = 2 * t - 1;
  return grid(sequence(9, -1, 1), sequence(13, -.6 - .6 * q, .6 + .6 * q), (u, v, id) =>
    point(id, [u, v * v, u * v, lambda * v], v < 0 ? 1 : 2));
}

function swallowtail(t, q) {
  const a = 2.8 * (2 * t - 1);
  const at = (r, k, id, group) => point(id, [r, k, -4 * r ** 3 - 2 * k * r, 3 * r ** 4 + k * r * r, 12 * r * r + 2 * k], group);
  const roots = a <= 0 ? [-Math.sqrt(-a / 6), Math.sqrt(-a / 6)] : [];
  return [
    ...grid(sequence(7, a - .22 - .58 * q, a + .22 + .58 * q), sequence(17, -1.05, 1.05),
      (k, r, id) => at(r, k, id, Math.abs(k - a) < 1e-10 ? 2 : 0)),
    ...roots.map((r, i) => at(r, a, `triple-${i}`, 4)),
  ];
}

function productParameter(t, q) {
  const length = 1.06 * (2 * t - 1);
  const angle = tau * (q - .5);
  return [length * Math.cos(angle), length * Math.sin(angle)];
}

function complexNode(t, q) {
  const [a, b] = productParameter(t, q);
  const minimum = Math.sqrt(Math.hypot(a, b));
  return grid(sequence(6, minimum, 1.53), angles(10), (r, phi, id) => {
    const c = Math.cos(phi), s = Math.sin(phi);
    const z = [r * c, r * s];
    const w = r ? [(a * c + b * s) / r, (b * c - a * s) / r] : [0, 0];
    return [point(`z-${id}`, [...z, ...w], 0), point(`w-${id}`, [...w, ...z], 3)];
  });
}

const tacnodeParameter = t => .93 * (2 * t - 1);
const tacnodeGap = q => .67 * Math.abs(2 * q - 1);
function tacnode(t, q) {
  const a = tacnodeParameter(t), gap = tacnodeGap(q);
  const pair = (x, id) => [-1, 1].map((sign, side) => {
    const y = sign * Math.hypot(x * x - a, gap);
    return point(`${id}-${side}`, [x, y, a, -4 * x * (x * x - a)], side);
  });
  const exact = a >= 0 ? [-Math.sqrt(a), Math.sqrt(a)] : [];
  return [
    ...sequence(57, -1.43, 1.43).flatMap((x, i) => pair(x, i)),
    ...exact.flatMap((x, i) => pair(x, `neck-${i}`)),
  ];
}

const cuspParameter = t => .8 * (2 * t - 1);
function normalizedCusp(t, q) {
  const lambda = cuspParameter(t);
  const at = (s, v, id, group) => {
    const z = s * s - v * v - lambda, y = 2 * s * v;
    return point(id, [z, y, s * z - v * y, s * y + v * z], group);
  };
  const bound = .72 + .42 * q;
  const re = Math.sqrt(Math.max(0, lambda)), im = Math.sqrt(Math.max(0, -lambda));
  return [
    ...grid(sequence(9, -bound, bound), sequence(11, -bound, bound),
      (s, v, id) => at(s, v, id, s < 0 ? 1 : 2)),
    at(re, im, "singular-source-plus", 4), at(-re, -im, "singular-source-minus", 5),
  ];
}

function vieta(t, q) {
  const gap = 1.1 * (2 * t - 1), mean = 1.1 * (2 * q - 1);
  return grid(sequence(7, -.92, .92), sequence(8, -.71, .71), (u, v, id) => {
    const a = mean + v + gap, b = mean + v - gap, c = u - .55 * mean;
    const e2 = a * b + a * c + b * c, e3 = a * b * c;
    return [point(`${id}-ab`, [a, b, c, e2, e3], 0), point(`${id}-ba`, [b, a, c, e2, e3], 3)];
  });
}

function exceptional(t, q) {
  const s0 = 1.06 * (2 * t - 1), h0 = .88 * (2 * q - 1);
  return grid(sequence(11, s0 - .61, s0 + .61), sequence(5, h0 - .38, h0 + .38), (s, h, id) =>
    [-1, 1].map((sign, i) => point(`${id}-${i}`, [
      s, h, h + sign * Math.sqrt(Math.max(0, s)), sign * Math.sqrt(Math.max(0, -s)), h * h - s,
    ], s < 0 ? i + 3 : i)));
}

function determinantFamily(t, q) {
  const sigma = .87 + .74 * q, k = .72 * (2 * t - 1);
  return grid(angles(10), angles(12), (a, b, id) => {
    const c = Math.cos(a), s = Math.sin(a), d = Math.cos(b), e = Math.sin(b);
    return point(id, [sigma * c * d + k * s * e, sigma * c * e - k * s * d,
      sigma * s * d - k * c * e, sigma * s * e + k * c * d], c * d >= 0 ? 0 : 3);
  });
}

function plucker(t, q) {
  const s = 1.38 * (2 * t - 1), r = 1.45 * (2 * q - 1);
  return grid(sequence(11, -1.15, 1.15), sequence(11, -1.15, 1.15),
    (u, v, id) => point(id, [s, r, -u, -v, u * r - v * s], u * r - v * s < 0 ? 1 : 2));
}

const momentSpread = (mean, t) => t * (1 + mean / 2);
const momentCorrelation = q => 2 * q - 1;
function moments(t, q) {
  return grid(sequence(11, -1, 1), sequence(11, -1, 1), (a, b, id) => {
    const sx = momentSpread(a, t), sy = momentSpread(b, t);
    return point(id, [a, b, a * a + sx * sx, a * b + momentCorrelation(q) * sx * sy,
      b * b + sy * sy], a * b >= 0 ? 0 : 2);
  });
}

function resultant(t, q) {
  const shift = 1.25 * (2 * t - 1), base = .81 * (2 * q - 1);
  return grid(sequence(8, -.92, .92), sequence(7, -.61, .61), (u, v, id) => {
    const a = u + base, b = v - base;
    const at = (root, other, suffix, group) => point(`${id}-${suffix}`, [
      root, -a - b, a * b, -(root + other + shift), root * (other + shift),
    ], group);
    return [at(a, b, "a", 0), at(b, a, "b", 3)];
  });
}

const splitLevel = t => 1.48 * (2 * t - 1);
const splitScale = q => .65 + 1.35 * q;
function splitQuadric(t, q) {
  const value = splitLevel(t), scale = splitScale(q);
  const start = Math.sqrt(Math.max(0, -value));
  return sequence(4, start, start + 1.29).flatMap((radius, k) =>
    grid(angles(6), angles(5), (theta, phi, id) => {
      const outer = Math.sqrt(Math.max(0, value + radius ** 2));
      return point(`${k}-${id}`, [outer * Math.cos(theta), outer * Math.sin(theta),
        radius * Math.cos(phi), radius * Math.sin(phi) / Math.sqrt(scale)], k);
    }));
}

function sphereProduct(t, q) {
  const first = Math.sqrt(t), second = Math.sqrt(1 - t), eta = .53 + 1.52 * q;
  return sequence(4, -1, 1).flatMap((height, k) =>
    grid(angles(6), angles(5), (a, b, id) => {
      const lateral = second * Math.sqrt(Math.max(0, 1 - height * height));
      return point(`${k}-${id}`, [first * Math.cos(a), first * Math.sin(a),
        lateral * Math.cos(b), lateral * Math.sin(b), second * height / Math.sqrt(eta)], k);
    }));
}

const apolloniusGamma = t => .23 * (2 * t - 1);
const ratioSquared = t => (1 - 2 * apolloniusGamma(t)) / (1 + 2 * apolloniusGamma(t));
function apollonius(t, q) {
  const gamma = apolloniusGamma(t);
  return sequence(4, 0, .65 + .6 * q).flatMap((radius, k) =>
    grid(sequence(4, -1, 1), angles(7), (v, angle, id) => {
      const B = 1 + radius * radius;
      const x = 2 * gamma * B / (1 + Math.sqrt(1 - 4 * gamma * gamma * B));
      const lateral = radius * Math.sqrt(Math.max(0, 1 - v * v));
      return point(`${k}-${id}`, [x, lateral * Math.cos(angle), lateral * Math.sin(angle), radius * v], k);
    }));
}

const joukowskiLambda = q => .45 + 1.1 * q;
const joukowskiRadius = (t, q) => Math.sqrt(joukowskiLambda(q)) * (.68 + .64 * t);
function joukowski(t, q) {
  const lambda = joukowskiLambda(q), R = joukowskiRadius(t, q);
  const radii = [.82 * R, R, 1.18 * R, Math.sqrt(lambda), lambda / R];
  return radii.flatMap((radius, k) => angles(24).map((theta, i) => {
    if (k === 4) theta = -theta;
    const x = radius * Math.cos(theta), y = radius * Math.sin(theta);
    return point(`${k}-${i}`, [x, y, (radius + lambda / radius) * Math.cos(theta),
      (radius - lambda / radius) * Math.sin(theta)], k);
  }));
}

const simplexWeights = q => [0, 1, 2 + q, 4, 5.2];
const simplexMean = t => .1 + 4.95 * t;
const simplexEdges = Array.from({length: 5}, (_, i) =>
  Array.from({length: 4 - i}, (_, k) => [i, i + k + 1])).flat();
const simplexEdgeId = ([i, j]) => `${i}-${j}`;
const midpointId = (a, b) => `mid-${a}-${b}`;
const simplexConditionalIds = [
  ...simplexEdges.filter(([i, j]) => i !== 0 || j !== 4).map(simplexEdgeId),
  ...simplexEdges.flatMap((a, i) => simplexEdges.slice(i + 1)
    .filter(b => Math.max(a[0], b[0]) <= Math.min(a[1], b[1]))
    .map(b => midpointId(simplexEdgeId(a), simplexEdgeId(b)))),
];
function simplexVertices(t, q) {
  const weights = simplexWeights(q), mean = simplexMean(t);
  return simplexEdges.flatMap(([i, j]) => {
    if (mean < weights[i] || mean > weights[j]) return [];
    const p = [0, 0, 0, 0, 0];
    p[j] = (mean - weights[i]) / (weights[j] - weights[i]);
    p[i] = 1 - p[j];
    return [point(simplexEdgeId([i, j]), p, i)];
  });
}
function simplexSlice(t, q) {
  const vertices = simplexVertices(t, q);
  const midpoints = vertices.flatMap((a, i) => vertices.slice(i + 1).map(b =>
    point(midpointId(a.id, b.id), a.coords.map((mass, k) => (mass + b.coords[k]) / 2), 5)));
  return [...vertices, ...midpoints];
}

function avoided(t, q) {
  const d0 = 1.19 * (2 * t - 1), b0 = .81 * (2 * q - 1);
  return grid(sequence(11, d0 - .56, d0 + .56), sequence(5, b0 - .43, b0 + .43), (d, b, id) =>
    [-1, 1].map((sign, k) => point(`${id}-${k}`, [d, b, sign * Math.hypot(d, b), -d * d - b * b], k ? 2 : 3)));
}

export const studies = [
  study({
    id: "umbrella-observable",
    title: "An observable separates the pinch",
    dimension: 4,
    axes: ["u", "v²", "uv", "λv"],
    secondary: "Span of the v samples",
    summary: "Two parameter points with opposite v agree on u and v². They also agree on uv when u is zero. The fourth observable then determines whether their records remain distinguishable. The sweep makes this an experimental question about information at a pinch.",
    law: "F(u,v) = (u,v²,uv,λv), with λ = 2t−1.",
    proof: "When λ is nonzero, the first and fourth coordinates recover u and v uniquely. At λ = 0 and u = 0, nonzero v and −v have identical images. Away from u = 0 the third coordinate again recovers v by division. At the origin with λ = 0 the two derivatives are (1,0,0,0) and the zero vector, so the map loses rank there.",
    experiment: "Track one opposing pair over the midpoint at fixed q. Its fourth-coordinate separation is 2|λv|. Compare the pinned fourth values in both Glyphs and Weave. At their fixed addresses, the two samples retain their separate labels even at the exact coincidence.",
    caveat: "The coincident points stay separately labeled. A projected overlap alone does not establish coincidence in source coordinates.",
    extension: "To quantify what a projection can hide, compare u fixed and two opposite values v and −v. Their source difference has only third and fourth components, so its Euclidean length is 2|v|√(u²+λ²). This vanishes precisely when v=0 or when both u and λ vanish. The formula predicts a shrinking separation even before the pinch is reached. Near λ=0 the inverse that reads v from the fourth coordinate alone has sensitivity 1/|λ|. The retained third coordinate can compensate away from u=0. Compare the two recovery routes as you move the pins toward the common axis.",
  }, umbrella, ({coords: [u, p, c, w]}, t) =>
    closer(c * c, u * u * p) && closer(w * w, (2 * t - 1) ** 2 * p) && closer(c * (2 * t - 1), w * u),
  (t, q) => ({"λ": 2 * t - 1, "Largest paired gap at u=0": 2 * Math.abs(2 * t - 1) * (.6 + .6 * q)})),

  study({
    id: "quartic-swallowtail",
    title: "Quartic roots leave a swallowtail",
    dimension: 5,
    conditionalIds: ["triple-0", "triple-1"],
    axes: ["Root r", "a", "b", "c", "P″(r)"],
    secondary: "Width of the displayed a window",
    summary: "The graph follows real repeated roots of monic quartics without a cubic term. Each point records the chosen root, the three coefficients, and its curvature. Two highlighted triple-root points approach one another in the central coefficient slice.",
    law: "P(x)=x⁴+ax²+bx+c. Repeated r implies b=−4r³−2ar and c=3r⁴+ar².",
    proof: "Solve P′(r)=0 for b and then substitute into P(r)=0 for c. The reference curvature is 12r²+2a. Its zero condition gives the triple-root locus a=−6r², b=8r³, c=−3r⁴. The triple-root points meet at r=0, where P‴(r)=24r also vanishes and the polynomial is x⁴. The curvature coordinate identifies this stratum separately from an ordinary repeated root.",
    experiment: "Set the sweep below its midpoint and pin both highlighted roots in the central a slice. They approach like √(−a/6) as the midpoint is approached. Continue beyond it to see their real solutions disappear.",
    caveat: "This chart plots quartics with a repeated real root. Quartics whose repeated roots are exclusively nonreal require a different chart.",
    extension: "One self-intersection of the projected coefficient surface has an exact factorization. Suppose the quartic has two distinct double roots r and s. Its form is (x−r)²(x−s)², and the missing cubic coefficient forces s=−r. The shared coefficients are then a=−2r², b=0, c=r⁴. Both root coordinates remain visible although the same coefficient point is reached twice. This self-intersection differs from the triple-root curve, where the curvature vanishes on one repeated branch. At the two-double-root records the curvature is 8r² at each root. These diagnostics agree only where the two roots merge into the quadruple root.",
  }, swallowtail, ({coords: [r, a, b, c, d], group}) =>
    closer(r ** 4 + a * r * r + b * r + c, 0) && closer(4 * r ** 3 + 2 * a * r + b, 0)
    && closer(d, 12 * r * r + 2 * a) && (group !== 4 || closer(d, 0)),
  t => ({"Central a": 2.8 * (2 * t - 1), "Triple-root radius": Math.sqrt(Math.max(0, -2.8 * (2 * t - 1) / 6))})),

  study({
    id: "complex-node-neck",
    title: "A complex node grows a neck",
    dimension: 4,
    axes: ["Re z", "Im z", "Re w", "Im w"],
    secondary: "Argument of the complex product",
    summary: "The two sampled charts meet at a common circular seam as a complex product changes. At product zero they describe two coordinate planes meeting at one point. For nonzero product the two charts describe one connected surface.",
    law: "zw = λ, with |λ| = 1.06|2t−1|.",
    proof: "For λ≠0, z determines w=λ/z. The full surface is the graph over the punctured complex plane. The reciprocal chart gives the other half of the sampled strip. The two halves meet when |z|=|w|=√|λ|. At λ=0, a product of two complex numbers is zero exactly when at least one factor vanishes, giving two planes. Their only intersection is the origin. The seam shrinks to that intersection.",
    experiment: "Fix the secondary phase and move toward the midpoint from both directions. Track points where the moduli of the two factors agree. Then move q off the midpoint to change how angles on the two coordinates are coupled.",
    caveat: "Only a bounded part of either chart is sampled. The classification of the full fibers follows from the reciprocal formula.",
    extension: "Intersect the level with an ordinary sphere of squared radius S in the four real coordinates. On a nonzero fiber, put u=|z|², so the sphere equation becomes u+|λ|²/u=S. Its minimum over u>0 is 2|λ|, achieved when u=|λ|. Thus above that threshold the intersection is two circular latitude curves, at it a single balanced circle, and below it empty. The two positive roots, when they exist, are exchanged by swapping z and w. Use the coordinate readout to calculate squared distance to the origin for several pinned points. Their smallest possible value occurs at the balanced seam, even if the samples there occupy several distinct glyph addresses.",
  }, complexNode, ({coords: [x, y, u, v]}, t, q) => {
    const [a, b] = productParameter(t, q);
    return closer(x * u - y * v, a) && closer(x * v + y * u, b);
  }, (t, q) => ({"Product modulus": Math.hypot(...productParameter(t, q)), "Balanced seam radius": Math.sqrt(Math.hypot(...productParameter(t, q)))})),

  study({
    id: "tacnode-splitting",
    title: "A tangency splits into two crossings",
    dimension: 4,
    conditionalIds: ["neck-0-0", "neck-0-1", "neck-1-0", "neck-1-1"],
    axes: ["x", "y", "a", "Partial F/partial x"],
    secondary: "Gap size, zero at its midpoint",
    summary: "The two sampled branches have the same x and opposite y coordinates. At zero gap, sweeping a changes their meeting from a single tangency to two transverse crossings. The retained derivative supplies an additional diagnostic of the vanishing condition.",
    law: "F(x,y)=y²−(x²−a)²−ε²=0, with ε=.67|2q−1|.",
    proof: "At ε=0 the equation factors into y=x²−a and y=−x²+a. Their intersections require x²=a. Negative a gives none. At a=0 two parabolas share the tangent y=0 at the origin. For positive a the intersections are at ±√a, where the two slopes are opposite and nonzero. Increasing ε separates the roots in y by at least 2ε for every x.",
    experiment: "Set q to its midpoint, then sweep a through zero. Track the two marked neck positions as they meet at the origin and separate in x. Hold positive a and move q to create a vertical gap at both intersections.",
    caveat: "The colors track the signs of y. At a crossing the analytic parabolas continue across a change of sign.",
    extension: "The gap rounds the branches at different length scales depending on where it is opened. At a positive crossing x₀=√a, write x=x₀+h. The squared term becomes (2x₀h+h²)², so the gap ε begins to dominate near |h| of order ε/(2√a). At a=0 the same expression is h⁴, and the rounded region has width of order √ε. This predicts a noticeably broader rounding near the shared tangent than near an isolated transverse crossing of fixed positive a. Pin two small-gap frames and use the known x coordinates to see which scaling better explains the flattened part of the branch.",
  }, tacnode, ({coords: [x, y, a, dx]}, t, q) =>
    closer(y * y - (x * x - a) ** 2, tacnodeGap(q) ** 2) && closer(dx, -4 * x * (x * x - a)),
  (t, q) => ({"a": tacnodeParameter(t), "Smallest vertical gap": 2 * Math.hypot(Math.max(0, -tacnodeParameter(t)), tacnodeGap(q))})),

  study({
    id: "cusp-normalization",
    title: "Two points in a normalization meet",
    dimension: 4,
    axes: ["Re z", "Im z", "Re w", "Im w"],
    secondary: "Width of the normalization domain",
    summary: "A two-real-dimensional parameter grid maps into a complex plane curve. Two distinguished parameter samples land at its singular origin. Their source separation collapses at one value of the deformation, although their images coincide throughout.",
    law: "z=s²−λ and w=sz, so w²=z²(z+λ).",
    proof: "For z≠0, the curve recovers s=w/z and then z=s²−λ. Over z=w=0, the parameters are the square roots of λ. For λ≠0 they give two smooth local branches with slopes w/z tending to ±√λ. At λ=0 there is one parameter, and the powers (s²,s³) give a cusp. The tangent directions of the branches have merged.",
    experiment: "Pause near the central frame and compare the two separately labeled singular samples. Their displayed coordinates agree because they represent the same image. The source separation readout is 2√|λ|. Also inspect neighboring grid points, where the different limiting slopes become visible.",
    caveat: "A pin records the image coordinates of the curve. Recovering a particular parameter over the singular point needs its branch label.",
    extension: "The parameterization itself gives a second useful diagnostic. Its two complex derivatives with respect to s are 2s and 3s²−λ. They vanish simultaneously only at s=λ=0. Thus for nonzero λ each preimage of the node lies on a locally regular parameter chart. The coincidence belongs to the map as a whole, while at zero its derivative also loses rank. In the cusp case the source image distance from the origin is |s|²√(1+|s|²), so approaching uniformly in s clusters the samples quadratically near the cusp. A visible pileup can therefore be traced to the exact map rather than to rendering order.",
  }, normalizedCusp, ({coords: [x, y, u, v]}, t) => {
    const realSquare = x * x - y * y, imagSquare = 2 * x * y, shifted = x + cuspParameter(t);
    return closer(u * u - v * v, realSquare * shifted - imagSquare * y)
      && closer(2 * u * v, imagSquare * shifted + realSquare * y);
  }, t => ({"λ": cuspParameter(t), "Distance between marked normalization parameters": 2 * Math.sqrt(Math.abs(cuspParameter(t)))})),

  study({
    id: "vieta-collision",
    title: "Root labels vanish in coefficient space",
    dimension: 5,
    axes: ["Root 1", "Root 2", "Root 3", "e₂", "e₃"],
    secondary: "Common translation of the tracked pair",
    summary: "Each sampled root triple has a partner with the first two roots exchanged. The first three coordinates retain the ordering, while the final two record symmetric combinations shared by both samples. The sweep sends the two labeled roots through a collision.",
    law: "P(x)=x³−e₁x²+e₂x−e₃, with eⱼ the elementary symmetric functions.",
    proof: "Expanding the product of the three linear factors gives these coefficients. Interchanging any roots changes neither the product nor its coefficient list. The real discriminant is the product of the three squared pairwise differences. It vanishes precisely at a repeated root. At our middle frame, the first two roots coincide and their squared separation vanishes quadratically with displacement from that frame.",
    experiment: "Pin a matched pair before collision and inspect its coefficient coordinates. They already agree while the roots are separated. Scrub through the midpoint, watching the two labeled points merge and then recover separation on opposite sides.",
    caveat: "Only e₂ and e₃ are plotted as coefficient coordinates. The complete polynomial also needs e₁, which is the sum of the retained roots.",
    extension: "Differentiate the complete coefficient map (e₁,e₂,e₃) with respect to the three labeled roots. Its Jacobian determinant changes sign when a pair of root labels is exchanged, because that exchange swaps the corresponding columns. Its absolute value is the product of the three absolute root differences, as follows by expanding the derivative matrix. Hence away from collisions a local inverse exists after an ordering is chosen, while sensitivity increases near a repeated root. The squared determinant equals the discriminant. This relates two interpretations of the same feature: equality of roots and loss of independent first-order coefficient motion.",
  }, vieta, ({coords: [r, s, u, e2, e3]}) => {
    const e1 = r + s + u;
    return closer(e2, (e1 * e1 - (r * r + s * s + u * u)) / 2)
      && [r, s, u].every(x => closer(x ** 3 - e1 * x * x + e2 * x - e3, 0));
  }, t => ({"Squared gap of exchanged roots": (2.2 * (2 * t - 1)) ** 2})),

  study({
    id: "exceptional-point",
    title: "Real eigenvalues continue into conjugates",
    dimension: 5,
    axes: ["s", "Trace half h", "Re λ", "Im λ", "Determinant"],
    secondary: "Center of the trace window",
    summary: "Both eigenvalue branches are present in one point cloud. The sweep carries a parameter window from complex conjugates through a double eigenvalue into real eigenvalues, with the imaginary displacement recorded explicitly. Labels survive the collision.",
    law: "A = [[h,1],[s,h]], with (λ−h)²=s and det A=h²−s.",
    proof: "The characteristic polynomial of A follows by expanding its two-by-two determinant. For positive s the roots are h±√s. Negative s makes them h±i√(−s). At zero the matrix A−hI has rank one and square zero, so the repeated eigenvalue has a one-dimensional eigenspace. Its two eigenvectors can be chosen proportional to (1,λ−h), and they meet at this exceptional point.",
    experiment: "Scrub the central pair through s=0 and keep the imaginary coordinate visible on the negative side. Compare the square-root size of its gap with a nearby frame on the positive side.",
    caveat: "The two colors track roots of one matrix family. A repeated eigenvalue can have a different eigenspace structure in another family.",
    extension: "On either side of the collision, choose a nonzero square root r of s and let N=A−hI. Since N²=r²I, the projectors onto the two eigendirections are (I+N/r)/2 and (I−N/r)/2. Their sum stays equal to I, but each has an off-diagonal entry of magnitude 1/(2|r|). Thus each individual projector can become large as the eigenvectors approach one direction. Compare this behavior with the symmetric avoided crossing, where the eigenspace projectors are orthogonal and have operator norm one. The comparison separates the meeting of eigenvalues from the stability of the corresponding eigendirections.",
  }, exceptional, ({coords: [s, h, x, y, d]}) =>
    closer((x - h) ** 2 - y * y, s) && closer(2 * (x - h) * y, 0) && closer(d, h * h - s),
  (t, q) => ({"Central trace": 1.76 * (2 * q - 1), "Central eigenvalue separation": 2 * Math.sqrt(Math.abs(1.06 * (2 * t - 1)))})),

  study({
    id: "determinant-rank",
    title: "A determinant layer meets rank one",
    dimension: 4,
    axes: ["a₁₁", "a₁₂", "a₂₁", "a₂₂"],
    secondary: "First singular value",
    summary: "Each sample is an entire real two-by-two matrix. The cloud changes determinant sign as a signed singular value passes through zero, while the first singular value stays positive. At the transition the image of every sampled matrix becomes a line.",
    law: "A = σ uvᵀ + k u⊥v⊥ᵀ, with det A = σk.",
    proof: "The two real orthonormal frames (u,u⊥) and (v,v⊥) are chosen with the same positive orientation. In these frames the matrix has diagonal entries σ and k. Its determinant is their product, its squared Frobenius norm is σ²+k², and its rank drops exactly at k=0. At that value each sample is the outer product σ uvᵀ, which sends vectors parallel to v into the line spanned by u.",
    experiment: "Hold the singular-value control and scrub through k=0. Compare samples taken at opposite k. Their squared norms agree but their determinant signs differ, indicating opposite orientation action on area.",
    caveat: "This family fixes both singular values at each frame. It samples a structured subset of the full determinant level.",
    extension: "Apply one sample matrix to the ordinary unit disk in its input plane. In the orthonormal output frame the image has semiaxes σ and |k|, so its area is πσ|k|. At k=0 the entire disk maps to a segment, even though the matrix keeps a nonzero Frobenius norm. For nonzero k the inverse has operator norm 1/|k| because σ is always larger than |k| here. This supplies two distinct numerical diagnostics of the same rank threshold. The image area approaches zero linearly in |k|, while the largest inverse amplification diverges at the reciprocal rate.",
  }, determinantFamily, ({coords}, t, q) => {
    const sigma = .87 + .74 * q, k = .72 * (2 * t - 1);
    return closer(shoelace(coords), sigma * k)
      && closer(k * k + sigma * sigma, coords.reduce((sum, x) => sum + x * x, 0));
  }, (t, q) => ({"Determinant": (.87 + .74 * q) * .72 * (2 * t - 1), "Matrix rank": t === .5 ? 1 : 2})),

  study({
    id: "plucker-chart",
    title: "A plane becomes five minors",
    dimension: 5,
    axes: ["p₁₃", "p₁₄", "p₂₃", "p₂₄", "p₃₄"],
    secondary: "Second component of the swept basis vector",
    summary: "Each five-coordinate point represents a two-plane in real four-space on one affine chart. The coordinates are signed area minors from two basis vectors, with the sixth minor fixed to one. Moving the controls varies the plane and changes which plotted minors dominate.",
    law: "For p₁₂=1, p₃₄=p₁₃p₂₄−p₁₄p₂₃.",
    proof: "Take the spanning vectors (1,0,u,v) and (0,1,s,r). Their minors are p₁₃=s, p₁₄=r, p₂₃=−u, p₂₄=−v, and p₃₄=ur−vs. Substitution gives the quadratic relation, a consequence of decomposability of their exterior product. Conversely, in this chart the first four plotted minors recover u, v, s, r, and the relation forces the remaining minor. These samples are therefore an exact coordinate chart of a plane space.",
    experiment: "Bring both controls to their midpoints and the fifth minor vanishes. Move one control while holding the other centered and compare the new bilinear heights. Recover the two spanning vectors from a pinned sample.",
    caveat: "The chart excludes planes whose first minor is zero. Their omission is a coordinate choice and leaves the underlying plane space intact.",
    extension: "A different basis of the same plane changes all six minors by a common factor. To see this, replace the two spanning vectors by their combinations under a two-by-two invertible matrix B. Bilinearity and alternation of their exterior product leave only the determinant of B as the multiplier. Dividing every minor by p₁₂ then removes that factor on the displayed chart. If the plane moves to p₁₂=0, switching to another nonzero minor gives a new chart without changing the plane. This explains why a coordinate may grow very large in one chart even while the underlying plane changes smoothly.",
  }, plucker, ({coords: [a, b, c, d, e]}) => closer(e, a * d - b * c),
  (t, q) => ({"p₁₂": 1, "p₁₃": 1.38 * (2 * t - 1), "p₁₄": 1.45 * (2 * q - 1)})),

  study({
    id: "moment-rank",
    title: "A moment surface opens a covariance",
    dimension: 5,
    axes: ["Mean X", "Mean Y", "E[X²]", "E[XY]", "E[Y²]"],
    secondary: "Correlation parameter when spread is positive",
    summary: "The five coordinates describe two means and three raw second moments. At zero time each record represents a point mass. Increasing the first control opens a covariance whose widths depend on the two means, so the moment surface deforms in its source coordinates. The secondary control changes the correlation.",
    law: "σ_X=t(1+mean X/2), σ_Y=t(1+mean Y/2), Cov(X,Y)=(2q−1)σ_Xσ_Y.",
    proof: "After subtracting the mean outer product, the covariance has diagonal entries σ_X² and σ_Y² and determinant σ_X²σ_Y²(1−ρ²), where ρ=2q−1. It is positive semidefinite, with rank two at positive t and interior q, rank one at either correlation endpoint, and rank zero at t=0. A probability model realizes these moments by placing a symmetric pair along each covariance eigenvector at distances √(2λⱼ) from the mean, with weight one quarter per point.",
    experiment: "Pin means (0,0) and (1,0), using labels 5-5 and 10-5. At centered q their squared distance is 1+(1+1.25t²)² in the five source coordinates. Scrub t and compare the squared separation against the value readout.",
    caveat: "Five moments constrain the covariance and means. They leave the higher moments and probability law undetermined.",
    extension: "At positive t, center and standardize the two variables using the widths of the pinned sample. The sum and difference of the resulting variables have variances 2(1+ρ) and 2(1−ρ). At ρ=1 the difference has zero variance, so the standardized variables coincide almost surely for every probability law with these moments. In raw coordinates this restricts the distribution to a line whose slope is σ_Y/σ_X, which varies with the two means across the surface. At ρ=−1 the standardized sum vanishes instead. Compare the two endpoints while keeping the mean fixed to isolate the change of support direction.",
  }, moments, ({coords: [x, y, a, b, c]}, t, q) => {
    const [A, B, C] = [a - x * x, b - x * y, c - y * y];
    const sx = t * (1 + x / 2), sy = t * (1 + y / 2), rho = 2 * q - 1;
    return closer(A, sx * sx) && closer(C, sy * sy) && closer(B, rho * sx * sy)
      && closer(A * C - B * B, sx * sx * sy * sy * (1 - rho * rho));
  }, (t, q) => ({
    "Central covariance trace": 2 * t * t,
    "Central covariance determinant": t ** 4 * (1 - momentCorrelation(q) ** 2),
    "Squared separation of 5-5 and 10-5": 1 + (1 + 1.25 * t * t) ** 2
      + (.5 * momentCorrelation(q) * t * t) ** 2,
  })),

  study({
    id: "resultant-witness",
    title: "Two polynomials share a marked root",
    dimension: 5,
    axes: ["Shared root r", "P linear", "P constant", "Q linear", "Q constant"],
    secondary: "Offset of the two candidate roots",
    summary: "Each position stores two monic quadratic polynomials and a real witness root. P supplies two possible choices of witness, and for each choice Q is built to preserve that witness while moving its other root. At the midpoint the coefficient records of the two variants agree.",
    law: "P=(x−a)(x−b). On the r=a sheet, Q=(x−a)(x−b−δ), with δ=1.25(2t−1).",
    proof: "Substituting the marked root into either polynomial gives zero. For a monic quadratic P the resultant with Q is Q(a)Q(b), counted with root multiplicity, so this product vanishes. At δ=0, Q equals P and both a and b give witnesses over identical coefficients. Except when the two roots themselves agree, keeping the witness coordinate distinguishes these two certificates.",
    experiment: "Move toward δ=0 and compare the two variants over one P. Pin their first coordinates as the remaining data coalesce. Recover the other root of P from its linear coefficient and the displayed witness.",
    caveat: "Coincident witness coordinates can occur at repeated roots. The construction displays a zero resultant and preserves the chosen root label.",
    extension: "Perturb only the constant coefficient of Q by η while retaining the displayed P. If r is the currently shared root and s is the other root of P, the new resultant is η(Q(s)+η). When Q(s) is nonzero it grows linearly with the perturbation to first order. At δ=0 both roots are shared and the same perturbation gives η². This change in order distinguishes an ordinary shared-root record from a coincident pair of certificates. It also gives an independent way to judge a small reported resultant: its size depends on how many factors simultaneously approach zero and on the magnitude of the other factors.",
  }, resultant, ({coords: [r, p, c, q, e]}, t) => {
    const other = -p - r;
    return closer(r * r + p * r + c, 0) && closer(r * r + q * r + e, 0)
      && closer((r * r + q * r + e) * (other * other + q * other + e), 0)
      && closer(p - q, 1.25 * (2 * t - 1));
  }, t => ({"Q second-factor root offset": 1.25 * (2 * t - 1)})),

  study({
    id: "split-quadratic-level",
    title: "Two circular factors trade their collapse",
    dimension: 4,
    axes: ["x", "y", "z", "w"],
    secondary: "Weight of the w coordinate in the form",
    summary: "The sampled level set of an indefinite quadratic form is built from two circular factors. One factor can shrink to a point, and which factor can shrink depends on the sign of the level. The zero level brings both to the same cone apex.",
    law: "x²+y²−z²−κw²=c, with c=1.48(2t−1) and κ=.65+1.35q.",
    proof: "For c positive, every (z,w) determines a positive radius for (x,y), so the full level is a plane times a circle. For c negative the roles of the two coordinate pairs reverse. At c=0 their weighted radii agree. A fixed positive radius gives two independent angles, hence a torus, and scaling toward radius zero gives its cone. The gradient of the form vanishes only at the origin.",
    experiment: "Pause close to zero and find the collapsed ring at the minimum radial layer. Compare the cases c positive and negative, then change κ to deform one factor while keeping the exact weighted equation.",
    caveat: "The drawn layers are finite and bounded. The topological descriptions refer to the full algebraic levels.",
    extension: "Use rescaled coordinates in which the two circular factors have squared radii r₊²=x²+y² and r₋²=z²+κw². Restrict further to a fixed weighted squared norm R². Solving the sum and difference equations gives r₊²=(R²+c)/2 and r₋²=(R²−c)/2. When R² exceeds |c| the resulting bounded cross-section is a torus. On the threshold with c nonzero one factor collapses and only the other circle remains. For R² below |c| the cut is empty. This separates the topology of the full unbounded level from the topology of its intersection with a fixed distance shell.",
  }, splitQuadric, ({coords: [x, y, z, w]}, t, q) =>
    closer(x * x + y * y - z * z - splitScale(q) * w * w, splitLevel(t)),
  (t, q) => ({"Level c": splitLevel(t), "Weight κ": splitScale(q)})),

  study({
    id: "sphere-product-section",
    title: "A quadratic slice exchanges sphere factors",
    dimension: 5,
    axes: ["x", "y", "z", "w", "v"],
    secondary: "Weight of the fifth coordinate",
    summary: "Two quadratic constraints give a five-coordinate section. Interior frames have a circle factor and a two-sphere factor. At the first endpoint the circle collapses, while at the final endpoint the two-sphere collapses. The remaining factor is visible as a distinct boundary shape.",
    law: "x²+y²=t and z²+w²+ηv²=1−t, with η=.53+1.52q.",
    proof: "The two coordinate groups separate. For 0<t<1, the first group lies on a circle of radius √t. Rescaling the last coordinate by √η turns the second group into a sphere of radius √(1−t). There is no constraint coupling their directions, so the interior level is a product S¹×S². At the endpoints one factor has zero radius and dimension zero.",
    experiment: "Pin a sample near t=0 and move forward slowly. Check that the emerging circle has the square-root radius in the readout. Then travel toward t=1 and follow the other factor as its radius vanishes.",
    caveat: "The point samples keep latitude and angle labels when factors collapse. Coincident samples at a pole represent the same geometric point.",
    extension: "After scaling the fifth axis by √η, the natural product metric splits into the metrics of a circle of radius √t and a sphere of radius √(1−t). The three-dimensional surface measure of an interior section is then (2π√t)(4π(1−t)) = 8π²√t(1−t). It vanishes at both endpoints and is greatest at t=1/3, found by differentiating √t(1−t). Equal scaled radii occur at t=1/2, so the visually balanced slice does not maximize this measure. The calculation concerns the scaled product metric. A change in the fifth-axis weight alters lengths measured in the raw display coordinates.",
  }, sphereProduct, ({coords: [x, y, z, w, v]}, t, q) =>
    closer(x * x + y * y, t) && closer(z * z + w * w + (.53 + 1.52 * q) * v * v, 1 - t),
  (t, q) => ({"Circle radius": Math.sqrt(t), "Weighted sphere radius": Math.sqrt(1 - t), "Fifth-axis weight": .53 + 1.52 * q})),

  study({
    id: "apollonius-limit",
    title: "A distance-ratio sphere flattens",
    dimension: 4,
    axes: ["Focal axis x", "y", "z", "w"],
    secondary: "Extent in the three transverse coordinates",
    summary: "Each sample is equidistant in a prescribed ratio from two foci on the first axis. As that ratio tends to one, the visible portion of the sphere flattens into the perpendicular bisector. A bounded chart lets the scene cross the limiting ratio without a diverging center.",
    law: "‖p−e₁‖² = k²‖p+e₁‖², with k²=(1−2γ)/(1+2γ) and γ=.23(2t−1).",
    proof: "Expanding the two squared distances yields x=γ(x²+‖p⊥‖²+1). For nonzero γ, completing the square gives a sphere centered at x=1/(2γ). Its radius tends to infinity as γ approaches zero, while its near side has finite x. Rationalizing the bounded quadratic root gives a continuous formula through γ=0, where equality of the distances requires x=0.",
    experiment: "Raise the transverse extent and inspect progressively flatter profiles on both sides of the midpoint. Use the two distances of a pinned point to check their squared ratio against the frame value.",
    caveat: "The distant root is excluded from this chart. The exact global level is a sphere off the midpoint and a hyperplane at it.",
    extension: "For fixed transverse radius ρ, the bounded axial root has the expansion x=γ(1+ρ²)+O(γ³) near the bisector. This follows by rationalizing the quadratic formula and expanding its square root about one. The leading transverse variation is quadratic and its curvature reverses with the sign of γ. The other axial solution has sum 1/γ with the bounded one and therefore escapes as γ tends to zero. Examine two equal transverse radii on opposite sides of the midpoint. Their axial locations reverse sign, while the amount of bending relative to the axis carries the same magnitude.",
  }, apollonius, ({coords: [x, ...transverse]}, t) => {
    const radius2 = transverse.reduce((sum, v) => sum + v * v, 0);
    return closer((x - 1) ** 2 + radius2, ratioSquared(t) * ((x + 1) ** 2 + radius2));
  }, t => ({"Distance ratio k": Math.sqrt(ratioSquared(t)), "Bounded chart x at the axis": 2 * apolloniusGamma(t) / (1 + Math.sqrt(1 - 4 * apolloniusGamma(t) ** 2))})),

  study({
    id: "joukowski-slit",
    title: "An elliptic image closes to a slit",
    dimension: 4,
    axes: ["Re z", "Im z", "Re f(z)", "Im f(z)"],
    secondary: "Strength of the reciprocal term λ",
    summary: "The complex graph records samples from circles of several input radii. One actively swept radius yields an output ellipse whose short signed axis crosses zero. A second source circle contains the reciprocal inputs with the same output points.",
    law: "For z=Re^(iθ), f=z+λ/z=(R+λ/R)cosθ+i(R−λ/R)sinθ.",
    proof: "The two terms give the signed ellipse axes by separating their real and imaginary parts. At R²=λ the imaginary output vanishes and the image is a slit. Also f(λ/z)=f(z), so away from the critical inputs each quadratic equation z²−fz+λ=0 generically supplies two roots with equal output. At z=±√λ, the derivative 1−λ/z² vanishes and the roots meet at the endpoints of the slit.",
    experiment: "Pause at radii on both sides of the midpoint and compare the sign of the fourth coordinate for a tracked input angle. At exact phase ½, read the fourth spoke across the active ring. Its value is zero throughout while the third coordinate still spans the slit.",
    caveat: "The transformation is defined away from zero. All rings in the study have strictly positive input radius.",
    extension: "The ellipse area is π(R+λ/R)|R−λ/R|, which simplifies to π|R²−λ²/R²|. Close to the slit radius, this area tends to zero even though the long semiaxis approaches the positive value 2√λ. The signed imaginary semiaxis also determines the orientation of the ellipse parameterization. It reverses as the input radius crosses √λ. The reciprocal source ring explains that reversal. Under z↦λ/z the radius becomes λ/R and the angle changes sign, preserving every output point on the ellipse with a reversed input traversal. Compare the extent of the collapsed output with the uncollapsed input ring.",
  }, joukowski, ({coords: [x, y, u, v]}, t, q) =>
    closer(u * x - v * y, x * x - y * y + joukowskiLambda(q)) && closer(u * y + v * x, 2 * x * y),
  (t, q) => {
    const r = joukowskiRadius(t, q), lambda = joukowskiLambda(q);
    return {"Input radius": r, "Real semiaxis": r + lambda / r, "Signed imaginary semiaxis": r - lambda / r};
  }),

  study({
    id: "simplex-section",
    title: "A mean slices a probability simplex",
    dimension: 5,
    conditionalIds: simplexConditionalIds,
    axes: ["p₁", "p₂", "p₃", "p₄", "p₅"],
    secondary: "Position of the middle observation",
    summary: "The five coordinates are the probabilities of five fixed observations. Holding their weighted mean fixed cuts the probability simplex with a plane. The moving mean slides this section across the vertex weights and changes which two-point distributions can serve as its corners.",
    law: "pᵢ≥0, Σpᵢ=1, and Σaᵢpᵢ=μ(t), with a₃=2+q.",
    proof: "A feasible distribution with at least three positive entries admits a nonzero perturbation on those entries preserving both linear equalities. Small opposite perturbations keep all masses nonnegative. Thus every extreme point has at most two positive entries, and a two-point extreme solution has weights determined by linear interpolation of the target mean. Such solutions exist precisely on edges joining observations below and above the mean, with coincident edge records at a vertex weight. Such an edge intersection is extreme because any convex decomposition stays on its support, where the two equations uniquely determine the weights.",
    experiment: "Sweep the mean across the ordered observations and compare the number of intersected edges on each interval. Adjust q to move the central transition and pin an extreme distribution to check the mean directly.",
    caveat: "Interior midpoints help delineate the section. Several corner labels can coincide when the slicing plane passes through a simplex vertex.",
    extension: "Suppose the mean lies strictly between weights and exactly k weights are below it. Every corner then uses one observation from below and one from above, giving k(5−k) corners. A stronger description groups probabilities on each side into their conditional distributions. Those distributions can be chosen independently. Once they are chosen, their conditional means determine a unique total mass on each side from the prescribed mean. This identifies the open-interval section with a product of the two side simplices, of dimensions k−1 and 4−k. It explains why a threshold changes geometry without introducing a negative probability.",
  }, simplexSlice, ({coords}, t, q) =>
    coords.every(p => p >= -1e-12) && closer(coords.reduce((sum, p) => sum + p, 0), 1)
    && closer(coords.reduce((sum, p, i) => sum + p * simplexWeights(q)[i], 0), simplexMean(t)),
  (t, q) => ({"Prescribed mean": simplexMean(t), "Geometric corners": new Set(simplexVertices(t, q).map(p => p.coords.map(x => x.toFixed(9)).join(","))).size})),

  study({
    id: "avoided-crossing",
    title: "A symmetric coupling holds two bands apart",
    dimension: 4,
    axes: ["Detuning d", "Coupling b", "Energy λ", "Determinant"],
    secondary: "Center coupling, zero at midpoint",
    summary: "Two real branches belong to a symmetric matrix with detuning and coupling. The highlighted control moves the detuning window through zero. For nonzero central coupling the two central branches retain a gap, even as the uncoupled levels would meet.",
    law: "A=[[d,b],[b,−d]], so λ=±√(d²+b²) and det A=−d²−b².",
    proof: "The two-by-two determinant gives λ²−d²−b² as the characteristic polynomial. Along a slice with b fixed, the gap has minimum 2|b| at d=0. At b=d=0 the matrix itself vanishes, so the repeated level then has a two-dimensional eigenspace. Every real vector is then an eigenvector. At fixed nonzero b the separation changes smoothly through d=0, and at zero coupling the gap equals 2|d|, with a corner at the meeting.",
    experiment: "Scrub through d=0 at centered q, then move q away from center and repeat. Compare the gap of the tracked central pair and locate which coordinates of the full cloud separate its branches.",
    caveat: "Each frame also contains neighboring couplings and detunings. The minimum-gap statement concerns a fixed coupling slice.",
    extension: "For r=√(d²+b²)>0, the upper-energy projector is (I+A/r)/2. Its first diagonal entry is (1+d/r)/2, the weight of the first basis state in the upper eigenvector. With nonzero b this weight varies smoothly through d=0 and equals one half there. As coupling tends to zero, the weight approaches a step in detuning. This quantifies how the eigenvectors exchange state character even when the two eigenvalues stay separated. The projector remains orthogonal with norm one, and different approach directions to the origin give different limiting projectors because d/r and b/r retain direction information.",
  }, avoided, ({coords: [d, b, value, det]}) =>
    closer(value * value + det, 0) && closer(det, -d * d - b * b),
  (t, q) => ({"Central d": 1.19 * (2 * t - 1), "Central b": .81 * (2 * q - 1),
    "Central gap": 2 * Math.hypot(1.19 * (2 * t - 1), .81 * (2 * q - 1))})),
];

export const essay = `An algebraic study defines its points by equations. The coordinates in a frame may be outputs of a polynomial, the coefficients of that polynomial, its roots, or derivatives measured along a chosen fiber. Those roles matter. A four-coordinate graph of a complex function records two input coordinates and two output coordinates, although its intrinsic dimension is two. A five-coordinate point of a determinant or moment construction may be constrained by one or more equations. The number of coordinates establishes the ambient space. The independent local freedoms determine the dimension of the object in that space.

A projection forgets some of those coordinates. Two source points can have one image under a projection while remaining distinct as points of the graph. For a complex polynomial the full graph is smooth because it retains the input. Its projection onto the output plane can have a critical point, where the complex derivative vanishes. Following inverse roots around such a value can exchange them. A root label is therefore a way to track a choice along a path. It is valuable precisely when an unlabelled coefficient or output record cannot distinguish the choices.

The singularities of an implicit equation are a separate question. If a defining real equation has nonzero gradient, the implicit function theorem gives one local coordinate as a smooth function of the others. At a zero of the gradient, that test fails. The equation must then be examined more closely. Two branches of the set can cross, touch with a shared tangent, or produce a cusp. The explicit complex normalization of w²=z²(z+λ) illustrates these distinctions. The parameter s satisfies z=s²−λ and w=sz. For nonzero λ, two distinct parameters lie above the singular origin. At zero they meet, leaving the familiar powers s² and s³.

Discriminants and resultants record different kinds of coincidence. A discriminant vanishes when a polynomial has a repeated root. For a cubic with real labeled roots its discriminant is the product of the three squared differences. Coefficient data remain symmetric when labels exchange, so the collision can be easier to detect in ordered root coordinates. A resultant vanishes when two polynomials share a root. Retaining one chosen shared root makes the reason for the vanishing immediately testable. For a monic quadratic P with roots a,b, the resultant against Q is Q(a)Q(b). A shared displayed root gives one explicit zero factor.

The level-set studies use constraints with inspectable geometry. For fixed positive level the split quadratic surface permits an arbitrary point in one plane and a circle of positive radius in the other. At negative level the two roles reverse. At zero, equal radii give a cone over a product of two circles. Another example separates a quadratic section into a circle times a two-sphere, with a different factor collapsing at either endpoint. The display samples those parametrizations and preserves labels even when several parameter choices have exactly the same image.

The first control changes a defining coefficient, level, rank, or measured observable. The secondary control changes a separate scale, angle, or parameter selection within the same study. Glyphs and Weave encode every source coordinate. Switching between them changes the display while preserving the sample and its mathematical role. To test a claim, pause and pin a point, evaluate the equation from its original coordinates, and compare the resulting readout as the controls change. Choose exact phase one half when a singularity depends on the midpoint. The checks in these studies use independent forms of the defining identities at sampled states. The algebraic arguments establish the claimed results beyond that finite sampling; the picture lets you see where each assumption matters.`;
