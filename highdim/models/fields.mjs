const TAU = 2 * Math.PI;
const polar = (angle) => [Math.cos(angle), Math.sin(angle)];
const squares = (values) => values.reduce((sum, value) => sum + value ** 2, 0);
const close = (a, b, tolerance = 1e-8) => Math.abs(a - b) <= tolerance
    * Math.max(1, Math.abs(a), Math.abs(b));
const point = (id, coords, group = 0) => ({id, coords, group});
const measure = (label, value) => ({label, value});
const range = (count) => Array.from({length: count}, (_, index) => index);
const sweep = (t) => 0.5 - 0.5 * Math.cos(TAU * t);

function lattice(side, dimension) {
    return Array.from({length: side ** dimension}, (_, index) => range(dimension).map(
        (axis) => Math.floor(index / side ** axis) % side,
    ));
}

function checkStudy(entry, invariant) {
    return function verify() {
        const frames = [[0, .5], [.17, .31], [.5, .74], [1, .5]];
        const first = entry.sample(...frames[0]);
        if (first.length > 128 || new Set(first.map(p => p.id)).size !== first.length) return false;
        return frames.every(([t, q]) => {
            const samples = entry.sample(t, q);
            return samples.length === first.length
                && samples.every((p, i) => p.id === first[i].id && p.coords.length === entry.dimension
                    && p.coords.every(Number.isFinite) && Number.isInteger(p.group) && p.group >= 0 && p.group <= 5)
                && invariant(t, q, samples);
        });
    };
}

function define(entry, invariant) {
    const study = {family: "Fields & interference", ...entry};
    study.verify = checkStudy(study, invariant);
    return study;
}

function fourierValue(x, y, t, q) {
    const modes = [[0, 0, .47, 0], [1, -1, 1, 0], [-2, 1, .63, .45],
        [2, 2, .51, 0], [0, -3, .42, Math.PI * q]];
    const scale = Math.sqrt(modes.reduce((sum, mode) => sum + mode[2] ** 2, 0));
    return modes.reduce(([real, imag], [a, b, weight, phase]) => {
        const angle = a * x + b * y - (a * a + b * b) * t / 2 + phase;
        return [real + weight * Math.cos(angle) / scale, imag + weight * Math.sin(angle) / scale];
    }, [0, 0]);
}

const fourierRevival = define({
    id: "two-torus-phase-return",
    title: "The Two-Torus Returns",
    dimension: 5,
    axes: ["Torus x", "Torus y", "Real amplitude", "Imaginary amplitude", "Density"],
    summary: "A complex field normalized to mean density one unfolds and recurs over two periodic coordinates in five coordinates. The extra three coordinates are real amplitude, imaginary amplitude, and their squared norm. The same discrete positions are read throughout the revival.",
    law: "ψ(x,y,τ)=Σ cₖ exp(i k·(x,y)−iτ‖k‖²/2), with integer frequencies and τ=4πt.",
    proof: "At τ=4π every frequency acquires phase one. At τ=2π the factor is (−1)^(kₓ²+kᵧ²), equal to (−1)^(kₓ+kᵧ), which translates both periodic coordinates by π. Orthogonality of the integer modes keeps the mean density one even when individual peaks move or disappear.",
    experiment: "Pause halfway and compare a marked point with the starting point displaced by π along both source axes. Compare the end sample to the matching original point. A density-only reading can miss a changed phase between those times.",
    caveat: "These 100 samples cover a periodic domain using a chosen rectangular chart. The graph adds derived field values and keeps two independent spatial variables. Changing q changes one initial relative phase.",
    secondary: "Relative phase of the (0,−3) mode",
    sample(t, q) {
        return lattice(10, 2).map(([i, j], index) => {
            const x = (i / 10 - .5) * TAU, y = (j / 10 - .5) * TAU;
            const amplitudes = fourierValue(x, y, 2 * TAU * t, q);
            const density = squares(amplitudes);
            return point("mode-site-" + index, [x, y, ...amplitudes, density], density > 1 ? 1 : 2);
        });
    },
    measure(t) {return [measure("Time τ", 2 * TAU * t), measure("Mean density", 1)];},
}, (t, q, points) => close(points.reduce((sum, p) => sum + p.coords[4], 0) / points.length, 1)
    && points.every(({coords: [x, y]}) => {
        const half = fourierValue(x, y, TAU, q), moved = fourierValue(x + Math.PI, y + Math.PI, 0, q);
        return half.every((v, i) => close(v, moved[i]));
    }));

const SQUEEZE_W = [1, 1.27, 1.46, 1.73];
const widths = (q) => [.54 + .44 * q, 1.19, .71, 1.02];
function squeezeMoments(t, q) {
    return widths(q).map((initial, i) => {
        const w = SQUEEZE_W[i], [c, s] = polar(w * 5.7 * t);
        const x = initial ** 2 / 2, p = 1 / (2 * initial ** 2);
        return [c * c * x + s * s * p / w ** 2,
            w * w * s * s * x + c * c * p, c * s * (p / w - w * x)];
    });
}
function hoop(i, j, angle) {
    const u = [0, 0, 0, 0];
    [u[i], u[j]] = polar(angle);
    return u;
}

const squeeze = define({
    id: "four-axis-squeezed-vacuum",
    title: "One Vacuum, Four Breathing Axes",
    dimension: 4,
    axes: ["Position x₁", "Position x₂", "Position x₃", "Position x₄"],
    summary: "An exact product Gaussian in a four-axis harmonic trap changes its covariance without moving its center. Six coordinate-plane hoops sample one constant Mahalanobis-radius ellipsoid. Incommensurate trap rates make the visible widths trade places.",
    law: "For axis frequency ω, x(τ)=x₀ cos(ωτ)+p₀ sin(ωτ)/ω and p(τ)=p₀ cos(ωτ)−ωx₀ sin(ωτ).",
    proof: "The Heisenberg equations of the quadratic Hamiltonian give those exact linear maps. The ground-packet pair of initial variances is s²/2 and 1/(2s²), with zero covariance. The covariance matrix evolves by conjugation with the determinant-one transport, so its determinant remains 1/4 while the positional variance oscillates.",
    experiment: "Pin a hoop sample with a nonzero fourth coordinate. At two exact times, compare that coordinate with a pin on an x₁ hoop and read the variance diagnostic. A narrow positional width can coexist with wide momentum spread. The determinant diagnostic accounts for their joint behavior.",
    caveat: "The hoops are exact sections of one covariance ellipsoid, selected from the full distribution. The full Gaussian has nonzero tails.",
    secondary: "Initial position width on axis x₁",
    sample(t, q) {
        const moments = squeezeMoments(t, q);
        return [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].flatMap(([a, b], kind) =>
            range(16).map(j => point("squeeze-" + kind + "-" + j,
                hoop(a, b, TAU * j / 16).map((x, i) => x * Math.sqrt(2 * moments[i][0])), kind)));
    },
    measure(t, q) {
        const [x, p, covariance] = squeezeMoments(t, q)[0];
        return [measure("Axis 1 position variance", x), measure("Axis 1 covariance determinant", x * p - covariance ** 2)];
    },
}, (t, q, points) => {
    const moments = squeezeMoments(t, q);
    return moments.every(([x, p, covariance]) => close(x * p - covariance ** 2, .25))
        && points.every(({coords}) => close(coords.reduce((sum, x, i) => sum + x * x / moments[i][0], 0), 2));
});

const dipoleMix = (q) => .38 + .41 * q;
function dipoleDensity(w, t, q) {
    const b = dipoleMix(q), a = Math.sqrt(1 - b * b);
    return a * a + 2 * b * b * w * w + 2 * Math.SQRT2 * a * b * w * Math.cos(TAU * t);
}

const oscillatorDipole = define({
    id: "oscillator-dipole-beat",
    title: "Which Side of the Trap Glows?",
    dimension: 5,
    axes: ["x₁", "x₂", "x₃", "w", "Density / ground density"],
    summary: "A ground state and a first odd oscillator mode interfere in a four-coordinate trap. The fifth coordinate is density relative to the ground envelope. Mirrored samples can become unequal at a shared time even though either mode alone gives an even density.",
    law: "ψ=G exp(−2iτ)[a+b√2 w exp(−iτ)], with a²+b²=1 and τ=2πt.",
    proof: "The two factors are normalized oscillator eigenstates of energies 2 and 3, since the odd linear polynomial adds one quantum. Only their cross term changes sign under w reflection. It is proportional to w cos(τ), so opposite sides exchange after half a beat and share density again when cos(τ)=0.",
    experiment: "Track w=.45 and its negative at matching values of the other three position axes. At quarter time their intensity agrees. At half time the initially enhanced point becomes suppressed, although its geometric coordinates have not moved.",
    caveat: "Intensity is divided by the decaying ground density, so large values far from the center are compatible with a small absolute probability. The reference ground state occupies all of ℝ⁴.",
    secondary: "Amplitude of the first excited mode",
    sample(t, q) {
        return lattice(3, 3).flatMap(([i, j, k], index) => [-1.35, -.45, .45, 1.35].map((w, local) => {
            const ratio = dipoleDensity(w, t, q);
            return point("dipole-" + index + "-" + local,
                [.8 * (i - 1), .8 * (j - 1), .8 * (k - 1), w, ratio], w > 0 ? 1 : 3);
        }));
    },
    measure(t, q) {return [measure("Matched-side contrast at w=.45", dipoleDensity(.45, t, q) - dipoleDensity(-.45, t, q))];},
}, (t, q, points) => points.every(({coords: [, , , w, h]}) =>
    h >= -1e-14 && close(h, dipoleDensity(-w, t + .5, q)))
    && close(dipoleDensity(.45, .25, q), dipoleDensity(-.45, .25, q)));

const pairRatio = (t, q) => Math.exp((2.6 + 2 * q) * (sweep(t) - .5));
const branchSeparation = (ratio) => Math.sqrt(2 - 2 * Math.abs(1 - ratio) / (1 + ratio));

const pairedNodes = define({
    id: "quadratic-linked-zero-locus",
    title: "Linked Zeros with Variable Separation",
    dimension: 4,
    axes: ["Re z₁", "Im z₁", "Re z₂", "Im z₂"],
    summary: "On the unit sphere in two complex variables, a quadratic field has two circles of exact zeros. As its coefficient changes, the two circles change their separation while staying disjoint and linked. None of the four coordinates represents display time.",
    law: "F=z₁²+λ z₂², λ>0. Its zero circles are z₂=e^(iθ)/√(1+λ) and z₁=±i√λ z₂.",
    proof: "Factoring F over the complex numbers gives two distinct complex lines. Each intersects the unit sphere in a circle, and their intersection is excluded because both coordinates would vanish. Their Hermitian line overlap has magnitude abs(1−λ)/(1+λ). The smallest chord distance is therefore √(2−2 abs(1−λ)/(1+λ)).",
    experiment: "Set the coefficient to one at quarter time and read the gap. Pin a matched phase sample from each branch and inspect the two complex coordinate pairs in the weave. Both have the same z₂ while their z₁ values are opposite. At unequal coefficient the reported gap falls.",
    caveat: "Each λ gives a different scalar field on the same sphere. The source parameter does not claim to be a time evolution satisfying a wave equation.",
    secondary: "Excursion of the field coefficient λ",
    sample(t, q) {
        const ratio = pairRatio(t, q), smaller = 1 / Math.sqrt(1 + ratio);
        return [-1, 1].flatMap((sign, k) => range(56).map(i => {
            const [x, y] = polar(TAU * i / 56).map(v => v * smaller);
            return point("zero-" + k + "-" + i, [-sign * Math.sqrt(ratio) * y, sign * Math.sqrt(ratio) * x, x, y], k + 1);
        }));
    },
    measure(t, q) {
        const ratio = pairRatio(t, q);
        return [measure("Coefficient λ", ratio), measure("Smallest inter-circle chord", branchSeparation(ratio))];
    },
}, (t, q, points) => {
    const ratio = pairRatio(t, q);
    return points.every(({coords: [a, b, c, d]}) =>
        close(squares([a, b, c, d]), 1) && close(a * a - b * b + ratio * (c * c - d * d), 0)
        && close(2 * (a * b + ratio * c * d), 0))
        && close(branchSeparation(ratio), Math.sqrt(Math.min(4 * ratio, 4) / (1 + ratio)));
});

const STANDING_K = [1, 1.43, 1.79, 2.14];
function standingValue(x, time, q) {
    const weights = [.62 + .45 * q, .82, .7, .54];
    return x.reduce((sum, pos, i) => sum + weights[i] * Math.cos(STANDING_K[i] * pos)
        * Math.cos(STANDING_K[i] * time), 0);
}
const difference2 = (fn, x, h = 1e-3) => (fn(x + h) - 2 * fn(x) + fn(x - h)) / (h * h);

const standingWave = define({
    id: "four-axis-standing-wave",
    title: "A Standing Wave Across Four Axes",
    dimension: 5,
    axes: ["x₁", "x₂", "x₃", "x₄", "Displacement"],
    summary: "Four standing components superpose in four spatial directions. This five-coordinate graph retains four source positions and one real displacement, with the same marked sample sites in every frame. Nodes of an individual component need not be nodes of the sum.",
    law: "u(r,τ)=Σ aⱼ cos(kⱼrⱼ)cos(kⱼτ), τ=4.4t, satisfies uττ=Δ₄u.",
    proof: "Taking two time derivatives multiplies each separated term by −kⱼ². The spatial Laplacian delivers the same multiplier since that term varies along one coordinate only. Linearity preserves the equality when the four frequencies are superposed. The displacement at opposite source positions always agrees because each spatial cosine is even.",
    experiment: "Pin opposite lattice samples with nonzero fourth position. Check that all four positional signs reverse while the fifth coordinate agrees. Keep both pins as time changes. Also follow the sample at the origin, whose displacement adds all four time factors.",
    caveat: "This is a standing field on all of space presented on a small lattice. It is not square-integrable over ℝ⁴ and is not a localized packet.",
    secondary: "Amplitude carried by the first standing component",
    sample(t, q) {
        return lattice(3, 4).map((index, id) => {
            const x = index.map(i => (i - 1) * 1.13), u = standingValue(x, 4.4 * t, q);
            return point("standing-" + id, [...x, u], u >= 0 ? 1 : 2);
        });
    },
    measure(t, q) {return [measure("Displacement at the origin", standingValue([0, 0, 0, 0], 4.4 * t, q))];},
}, (t, q, points) => points.every(({coords: [a, b, c, d, u]}) =>
    close(u, standingValue([-a, -b, -c, -d], 4.4 * t, q))) && (() => {
    const x = [.29, -.68, .21, .4], time = 4.4 * t;
    const temporal = difference2(s => standingValue(x, s, q), time);
    const spatial = x.reduce((sum, _, j) =>
        sum + difference2(v => standingValue(x.map((w, k) => k === j ? v : w), time, q), x[j]), 0);
    return close(temporal, spatial, 4e-6);
})());

const crossingRates = (q) => [1.4, 1.2 + .6 * q];
const crossingTime = (t) => 1.16 * (t - .5);
const crossingValue = ([x, y], t, q) => {
    const [a, b] = crossingRates(q);
    return 2 * Math.cos(a * x - Math.hypot(a, b) * crossingTime(t)) * Math.cos(b * y);
};
const crossingNodes = define({
    id: "crossing-interference-planes",
    title: "Two Waves, Two Families of Zeros",
    dimension: 4,
    axes: ["Travel x", "Transverse y", "Extension z", "Extension w"],
    summary: "Two equal-amplitude plane waves travel with wavevectors (a,b,0,0) and (a,−b,0,0). The sampled destructive-interference loci form two transverse families of actual hyperplanes in four spatial coordinates. One family advances while the other holds its position.",
    law: "Sum-to-product gives u=2 cos(ax−ωτ)cos(by), ω=√(a²+b²).",
    proof: "Every constituent plane wave obeys the unit-speed wave equation because its frequency is its wavevector norm. Vanishing of either cosine gives a complete family of nodal hyperplanes. The line of intersection in the x–y section extends to a two-plane along the omitted z and w axes.",
    experiment: "Pin two nodes in the moving family with matching x and y and unequal w. Their common x changes in step through the movie. Then read the fixed family's first two axes in the weave and change q to test the reported transverse fringe spacing.",
    caveat: "The displayed set samples two members from each infinite nodal family and finite patches of those members. Every point of the mathematical intersection stays nodal throughout the model.",
    secondary: "Transverse wavenumber b of the intersecting waves",
    sample(t, q) {
        const [a, b] = crossingRates(q), angular = Math.hypot(a, b) * crossingTime(t);
        return [-1, 0].flatMap(order => lattice(3, 2).flatMap(([i, j], k) => [-.6, .6].flatMap((w, z) => [
            point("moving-" + order + "-" + k + "-" + z,
                [((order + .5) * Math.PI + angular) / a, .90 * (i - 1), .78 * (j - 1), w], 1),
            point("fixed-" + order + "-" + k + "-" + z,
                [.90 * (i - 1), (order + .5) * Math.PI / b, .78 * (j - 1), w], 3),
        ])));
    },
    measure(t, q) {return [measure("Stationary node spacing", Math.PI / crossingRates(q)[1])];},
}, (t, q, points) => points.every(({coords}) => close(crossingValue(coords, t, q), 0)));

const diffusivities = q => [.18 + .32 * q, .21, .39, .62, .89];
const heatTime = t => .36 + 1.55 * t;
const HEAT_PLANES = lattice(5, 2).filter(([i, j]) => i < j);
function heatKernel(x, time, rates) {
    return Math.exp(-x.reduce((sum, v, i) => sum + v * v / (4 * rates[i] * time), 0)) /
        Math.sqrt(rates.reduce((prod, rate) => prod * (4 * Math.PI * rate * time), 1));
}

const heat = define({
    id: "five-axis-heat-kernel",
    title: "Heat Spreads into a Fifth Axis",
    dimension: 5,
    axes: ["x₁", "x₂", "x₃", "x₄", "x₅"],
    summary: "A five-coordinate heat kernel begins from a concentrated unit mass and spreads at different rates along its axes. The displayed hoops are cuts of one constant relative density surface. They expand without reorienting the source coordinates.",
    law: "K(x,τ)=∏ⱼ [(4πDⱼτ)^−1/2 exp(−xⱼ²/(4Dⱼτ))], with t mapped to τ>0.",
    proof: "Each one-dimensional factor integrates to one and solves its own heat equation. Differentiating their product yields ∂τK=ΣDⱼ∂²ⱼK. The normalized variance along coordinate j is 2Dⱼτ, independently of the other four axes. At the displayed shell K/K(0)=e⁻¹, the sum of the scaled squared coordinates is one.",
    experiment: "Compare frame growth on the first and fifth axes with q fixed. Doubling physical time multiplies each shell width by √2. Then change q to alter just the first diffusivity.",
    caveat: "The hoops are selected slices through one smooth density level. The complete heat distribution still has mass in its tails.",
    secondary: "Diffusivity along the first axis",
    sample(t, q) {
        const time = heatTime(t), rates = diffusivities(q);
        return HEAT_PLANES.flatMap(([a, b], index) => range(11).map(i => {
            const [x, y] = polar(TAU * i / 11), coords = [0, 0, 0, 0, 0];
            coords[a] = 2 * Math.sqrt(time * rates[a]) * x;
            coords[b] = 2 * Math.sqrt(time * rates[b]) * y;
            return point("heat-" + index + "-" + i, coords, index % 5);
        }));
    },
    measure(t, q) {
        const time = heatTime(t), rates = diffusivities(q);
        return [measure("Fifth-axis variance", 2 * rates[4] * time), measure("Peak density", heatKernel([0, 0, 0, 0, 0], time, rates))];
    },
}, (t, q, points) => {
    const time = heatTime(t), rates = diffusivities(q), origin = heatKernel([0, 0, 0, 0, 0], time, rates);
    const x = [.33, -.48, .19, -.26, .72], h = 2e-4;
    const dt = (heatKernel(x, time + h, rates) - heatKernel(x, time - h, rates)) / (2 * h);
    const spatial = rates.reduce((sum, rate, j) => sum + rate * difference2(
        v => heatKernel(x.map((w, i) => i === j ? v : w), time, rates), x[j], h), 0);
    return close(dt, spatial, 3e-6)
        && points.every(({coords}) => close(heatKernel(coords, time, rates) / origin, Math.exp(-1)));
});

const pulseScale = q => .76 + .47 * q;
const pulseTime = t => 2.5 * (t - .5);
function peregrine(x, time, q) {
    const scale = pulseScale(q), z = scale * x, tau = scale * scale * time;
    const denominator = 1 + 4 * z * z + 4 * tau * tau;
    const real = 1 - 4 / denominator, imag = -8 * tau / denominator, [c, s] = polar(tau);
    return [scale * (real * c - imag * s), scale * (real * s + imag * c)];
}

const focusingPeak = define({
    id: "peregrine-rational-peak",
    title: "The Rational Peak and Its Background",
    dimension: 4,
    axes: ["Position x", "Real amplitude", "Imaginary amplitude", "Intensity"],
    summary: "A rational solution of the focusing nonlinear Schrödinger equation concentrates smoothly to three times its background amplitude and disperses into the same background. A fourth graph coordinate carries intensity so the central event can be tracked independently of the complex phase.",
    law: "ψ=λ exp(iτ)[1−4(1+2iτ)/(1+4(λx)²+4τ²)], τ=λ²T, T=2.5(t−1/2).",
    proof: "The rational quotient solves iψT+ψxx/2+abs(ψ)²ψ=0 on a nonzero background. The scaling λ multiplies amplitude, scales position, and scales time quadratically so all three equation terms acquire the same factor λ³. At peak time the real central value is −3λ, giving intensity nine times the asymptotic background.",
    experiment: "Scrub through the middle frame while selecting x=0. Compare the real amplitude, phase and intensity views. Adjust q and verify that the peak ratio nine is unchanged even while the raw amplitude changes.",
    caveat: "The constant background has infinite integral over the real line. The movie samples a finite window and claims a local concentration ratio.",
    secondary: "Background amplitude λ and the exact nonlinear scaling",
    sample(t, q) {
        return range(113).map(i => {
            const x = (i / 112 - .5) * 8.8, u = peregrine(x, pulseTime(t), q);
            return point("peak-" + i, [x, ...u, squares(u)], squares(u) > pulseScale(q) ** 2 ? 1 : 0);
        });
    },
    measure(t, q) {return [measure("Central intensity / background", squares(peregrine(0, pulseTime(t), q)) / pulseScale(q) ** 2)];},
}, (t, q) => {
    const x = .37, time = pulseTime(t), h = 2e-4;
    const wave = peregrine(x, time, q), plus = peregrine(x, time + h, q), minus = peregrine(x, time - h, q);
    const amplitude = squares(wave);
    const residual = [-1, 1].map((sign, i) => sign * (plus[1 - i] - minus[1 - i]) / (2 * h)
        + .5 * difference2(v => peregrine(v, time, q)[i], x, h) + amplitude * wave[i]);
    return residual.every(value => close(value, 0, 6e-5))
        && close(squares(peregrine(0, 0, q)), 9 * pulseScale(q) ** 2);
});

const sgFrequency = q => .48 + .33 * q;
function sineGordon(x, time, q) {
    const w = sgFrequency(q), k = Math.sqrt(1 - w * w);
    const profile = Math.cosh(k * x), v = k * Math.sin(w * time) / (w * profile);
    return [4 * Math.atan(v), 4 * k * Math.cos(w * time) / (profile * (1 + v * v)),
        -4 * k * Math.tanh(k * x) * v / (1 + v * v)];
}
const breather = define({
    id: "sine-gordon-localized-breather",
    title: "A Localized Sine–Gordon Breath",
    dimension: 4,
    axes: ["Position x", "Displacement u", "Velocity ∂τu", "Slope ∂xu"],
    summary: "A localized periodic real field traces out a four-coordinate graph with a velocity and a spatial slope. Its whole displacement can pass through zero while the stored energy remains positive. The center stays fixed as the field changes.",
    law: "u=4 atan(η sin(ωτ)/(ω cosh(ηx))), η²+ω²=1, τ=2πt/ω.",
    proof: "Differentiate this arctangent twice and use η²+ω²=1 to obtain uττ−uxx+sin(u)=0. At τ=0, u and ux are zero while uτ=4η sech(ηx). The energy integral there is 16η from the integral of sech². The PDE conserves this integral because the energy flux vanishes at infinity.",
    experiment: "At the start, keep the velocity coordinate to see the pulse. Put displacement in the view at quarter time, when velocity vanishes and the shape energy is stored in its gradient and potential.",
    caveat: "Position, field value and derivatives have different interpretive roles. Plotting velocity beside position does not introduce an additional physical spatial axis.",
    secondary: "Breather frequency ω",
    sample(t, q) {
        return range(111).map(i => {
            const x = (i / 110 - .5) * 13, values = sineGordon(x, TAU * t / sgFrequency(q), q);
            return point("breather-" + i, [x, ...values], values[0] < 0 ? 2 : 1);
        });
    },
    measure(t, q) {return [measure("Conserved energy", 16 * Math.sqrt(1 - sgFrequency(q) ** 2))];},
}, (t, q) => {
    const x = .46, tau = TAU * t / sgFrequency(q);
    const residual = difference2(time => sineGordon(x, time, q)[0], tau, 2e-4)
        - difference2(position => sineGordon(position, tau, q)[0], x, 2e-4)
        + Math.sin(sineGordon(x, tau, q)[0]);
    return close(residual, 0, 2e-6);
});

function kdv(x, t, q) {
    const a = .83 + .24 * q, b = .54, A = ((a - b) / (a + b)) ** 2;
    const s = [0, 2 * a, 2 * b, 2 * (a + b)];
    const temporal = [0, -8 * a ** 3, -8 * b ** 3, -8 * (a ** 3 + b ** 3)];
    const first = s[1] * (x + 1.75) + temporal[1] * t;
    const second = s[2] * (x - 1.7) + temporal[2] * t;
    const logs = [0, first, second, first + second + Math.log(A)];
    const max = Math.max(...logs), w = logs.map(v => Math.exp(v - max));
    const total = w.reduce((sum, v) => sum + v, 0);
    const mean = (values) => values.reduce((sum, v, j) => sum + v * w[j] / total, 0);
    const alpha = mean(s), beta = mean(temporal);
    const centered = s.map(v => v - alpha);
    const mu = [2, 3, 4, 5].map(n => mean(centered.map(v => v ** n)));
    const [v, skew, fourth, fifth] = mu;
    return [2 * v, 2 * skew, 2 * (fourth - 3 * v * v),
        2 * (fifth - 10 * skew * v), 2 * mean(centered.map((z, i) => z * z * (temporal[i] - beta)))];
}

const solitonCollision = define({
    id: "kdv-collision-jet",
    title: "A Soliton Pair Meets and Parts",
    dimension: 5,
    axes: ["Position x", "Height u", "Slope uₓ", "Curvature uₓₓ", "Flux"],
    summary: "The Korteweg–de Vries two-soliton solution follows a faster pulse overtaking a slower one. A five-coordinate graph records the height and its local derivatives as the pulses meet. The entire jet is evaluated from one positive tau function.",
    law: "u=2∂²ₓ log(1+e^η₁+e^η₂+A e^(η₁+η₂)), A=((k₁−k₂)/(k₁+k₂))².",
    proof: "For ηⱼ=2kⱼ(x−4kⱼ²τ−xⱼ⁰), derivatives of log τ are cumulants of the four constant spatial slopes. This gives u, its next three derivatives and its mixed time derivative without numerical differentiation. They satisfy uτ+6u uₓ+uₓₓₓ=0, with conservative flux 3u²+uₓₓ.",
    experiment: "Track the point where a crest flattens in the height view and examine its curvature or flux. Before and after overlap, changing q changes the interaction by changing the fast soliton's speed.",
    caveat: "The flux is an annotation derived from the same field as the height. Tracking a crest through collision follows a feature of the wave profile. A particle trajectory would require a separate dynamical model.",
    secondary: "Wavenumber of the fast soliton",
    sample(t, q) {
        return range(115).map(i => {
            const x = (i / 114 - .5) * 15, [u, slope, curve] = kdv(x, 2.2 * t, q);
            return point("soliton-" + i, [x, u, slope, curve, 3 * u * u + curve], slope >= 0 ? 1 : 3);
        });
    },
    measure(t, q) {
        const [u, slope, , third, time] = kdv(.67, 2.2 * t, q);
        return [measure("PDE residual at x=.67", time + 6 * u * slope + third)];
    },
}, (t, q, points) => points.every(({coords: [x]}) => {
    const [u, slope, , third, time] = kdv(x, 2.2 * t, q);
    return close(time + 6 * u * slope + third, 0, 3e-10);
}));

const torusRadius = q => .47 + .28 * q;
function torusModes(a, b, time, r, s) {
    return Math.cos(2 * a) * Math.cos(3 * b) * Math.cos(time * Math.hypot(2 / r, 3 / s))
        + .63 * Math.sin(a) * Math.sin(2 * b) * Math.cos(time * Math.hypot(1 / r, 2 / s));
}

const torusStanding = define({
    id: "clifford-torus-standing-modes",
    title: "Resonances on Two Interlocked Angles",
    dimension: 5,
    axes: ["First circle X", "First circle Y", "Second circle X", "Second circle Y", "Displacement"],
    summary: "A product of two circles gives a flat torus embedded in four coordinates. Two real standing modes on its intrinsic angular coordinates are graphed in a fifth axis. Their changing superposition reveals oscillation on a geometry that remains stationary during playback.",
    law: "For cos(mα)cos(nβ), the Laplace eigenvalue is −[(m/r)²+(n/s)²].",
    proof: "The torus metric is r²dα²+s²dβ². Its Laplacian divides the two angular second derivatives by r² and s² respectively. Each mode therefore solves the intrinsic wave equation when its temporal frequency is the positive square root of the eigenvalue magnitude. The two modes used here have different nodal patterns and different rates.",
    experiment: "Pin two sites with matching α and different β. Their first two coordinates agree, and the other coordinate pair separates the sites. Follow their field-height readings through several model times. Changing q alters the intrinsic frequency by altering a circle radius.",
    caveat: "The two rings are factor coordinates of a product torus, with an extra coordinate for the field. The source torus itself has just two independent angular parameters.",
    secondary: "Radius of one circle, with r²+s²=1",
    sample(t, q) {
        const r = torusRadius(q), s = Math.sqrt(1 - r * r);
        return range(10).flatMap(i => range(12).map(j => {
            const a = TAU * i / 10, b = TAU * j / 12, u = torusModes(a, b, t * 2.2, r, s);
            return point("torus-mode-" + i + "-" + j,
                [...polar(a).map(v => r * v), ...polar(b).map(v => s * v), u], u >= 0 ? 1 : 2);
        }));
    },
    measure(t, q) {
        const r = torusRadius(q), s = Math.sqrt(1-r*r);
        return [measure("First wave frequency", Math.hypot(2 / r, 3 / s)),
            measure("Second wave frequency", Math.hypot(1 / r, 2 / s))];
    },
}, (t, q, points) => {
    const r = torusRadius(q), s = Math.sqrt(1-r*r), a = .37, b = .42, time = 2.2 * t;
    return points.every(({coords}) => close(squares(coords.slice(0, 4)), 1))
        && close(difference2(tau => torusModes(a, b, tau, r, s), time, 2e-4),
            difference2(alpha => torusModes(alpha, b, time, r, s), a, 2e-4) / (r * r)
            + difference2(beta => torusModes(a, beta, time, r, s), b, 2e-4) / (s * s), 3e-6);
});

function walkProbability(site, time) {
    if (site === 0) return Math.cos(time) ** 4;
    if (site === 2) return Math.sin(time) ** 4;
    return (Math.sin(2 * time) / 2) ** 2;
}
const walkRate = q => .6 + .8 * q;
const walk = define({
    id: "product-cycle-quantum-walk",
    title: "All Paths Can Arrive at One Vertex",
    dimension: 5,
    axes: ["Cycle A cosine", "Cycle A sine", "Cycle B cosine", "Cycle B sine", "Probability"],
    summary: "A continuous-time quantum walk travels across the product of two square cycles. The sixteen graph vertices occupy four coordinates, with probability as the fifth. At the default coupling a state starting at one corner transfers perfectly to the opposite corner.",
    law: "H=A⊗I+λ I⊗A, A the adjacency of C₄. The two commuting summands give product evolution.",
    proof: "The square cycle has eigenvalues 2,0,−2,0. Its amplitude at the initial vertex is cos²(τ), at the opposite vertex is −sin²(τ), and at either neighbor is −i sin(2τ)/2. With λ=1, the two factors both reach their opposite vertex at τ=π/2, and their probabilities multiply.",
    experiment: "Scrub to halfway at q=.5 and check the probability at the two-coordinate opposite vertex. Then move q away from .5 to lose the common arrival time while keeping the total probability one.",
    caveat: "Probability is on a finite graph. The circular embedding displays adjacency factors and does not imply a particle moving through the space between vertices.",
    secondary: "Coupling multiplier on the second graph factor",
    sample(t, q) {
        const a = Math.PI * t, b = walkRate(q) * a;
        return lattice(4, 2).map(([i, j], index) => {
            const chance = walkProbability(i, a) * walkProbability(j, b);
            return point("walk-" + index, [...polar(i * Math.PI / 2), ...polar(j * Math.PI / 2), chance],
                chance > .25 ? 1 : i === j ? 3 : 0);
        });
    },
    measure(t, q) {return [measure("Probability at opposite vertex", walkProbability(2, Math.PI*t)
        * walkProbability(2, Math.PI*t*walkRate(q)))];},
}, (t, q, points) => close(points.reduce((sum, p) => sum + p.coords[4], 0), 1)
    && close(walkProbability(2, Math.PI / 2), 1));

const rabiStrength = q => .64 + 1.22 * q;
function rabiValue(detune, time, g) {
    const resonance = Math.hypot(detune, g);
    const [c, s] = polar(resonance * time / 2);
    const amplitude = g * s / resonance;
    return [detune * s * amplitude / resonance, -c * amplitude, amplitude * amplitude];
}

const rabi = define({
    id: "rabi-coherence-landscape",
    title: "A Resonance Can Flip the State",
    dimension: 5,
    axes: ["Detuning", "Delay about focus", "Real coherence", "Imaginary coherence", "Upper probability"],
    summary: "A family of exact two-level transitions is sampled across detuning and delay. Population and the two components of off-diagonal coherence form a five-coordinate response graph. The source labels stay fixed as the pulse time advances.",
    law: "H=(Δσ_z+gσ_x)/2. From the first basis state, transfer probability is g² sin²(T√(g²+Δ²)/2)/(g²+Δ²).",
    proof: "The square of twice H is (g²+Δ²)I because the two Pauli matrices anticommute. Separating its power series into even and odd parts yields the sine and cosine evolution factors. The normalized pure state gives abs(C)²=p(1−p). Only exact resonance can achieve unit transfer because the prefactor otherwise stays below one.",
    experiment: "At zero delay choose the resonant sample and move to the end of the pulse. Compare a detuned neighbor to see why phase matching matters even though both evolve by a unitary matrix.",
    caveat: "Delay and detuning are model inputs, while the two coherence components and population are derived response coordinates.",
    secondary: "Strength g of the coherent coupling",
    sample(t, q) {
        const g = rabiStrength(q);
        return range(13).flatMap(i => range(9).map(j => {
            const detune = (i - 6) / 2, delay = .18 * (j - 4);
            const [real, imag, probability] = rabiValue(detune, Math.PI * t / g + delay, g);
            return point("rabi-" + i + "-" + j, [detune, delay, real, imag, probability], probability > .65 ? 1 : 3);
        }));
    },
    measure(t, q) {return [measure("Resonant transfer at zero delay", rabiValue(0, Math.PI*t/rabiStrength(q), rabiStrength(q))[2])];},
}, (t, q, points) => points.every(({coords: [, , real, imag, p]}) =>
    p >= 0 && p <= 1 + 1e-12 && close(real * real + imag * imag, p * (1 - p)))
    && close(rabiValue(0, Math.PI / rabiStrength(q), rabiStrength(q))[2], 1));

function direction4(index, count) {
    const a = TAU * index / count, b = TAU * index * (Math.sqrt(5) - 1) / 2;
    const cosine = Math.sqrt((index + .5) / count), sine = Math.sqrt(1 - cosine * cosine);
    return [...polar(a).map(v => cosine * v), ...polar(b).map(v => sine * v)];
}
const machSpeed = q => 1.14 + 1.58 * q;
const machAge = t => .58 + 1.3 * sweep(t);

const mach = define({
    id: "five-dimensional-mach-envelope",
    title: "Where Expanding Fronts Become an Envelope",
    dimension: 5,
    axes: ["Source travel x", "Transverse y₁", "Transverse y₂", "Transverse y₃", "Transverse y₄"],
    summary: "A supersonic source leaves a family of spherical fronts in five-dimensional space. The envelope makes a cone trailing the current source. Sampled source age expands the visible portion of the cone without rotating its axis.",
    law: "Front of age s: (x+Ms)²+‖y‖²=s². Its envelope is ‖y‖=−x/√(M²−1) for x≤0.",
    proof: "Differentiate the sphere equation with respect to age at a common envelope point. The resulting relation is M(x+Ms)=s. Substitution gives x=−s(M−1/M) and transverse radius s√(1−1/M²). That relation certifies tangency directly.",
    experiment: "Pin a cone marker and read its travel coordinate x along with all four transverse coordinates. Compute their transverse norm and compare its ratio to abs(x) as M increases. Pins on one cone ring have a common transverse norm even when they allocate it differently among the four directions.",
    caveat: "This constructs an envelope of kinematic spherical waves and does not solve a nonlinear shock problem. Only representative fronts and envelope points are sampled.",
    secondary: "Source speed M in units of front speed",
    sample(t, q) {
        const speed = machSpeed(q), age = machAge(t);
        const fence = range(4).flatMap(j => range(16).map(i => {
            const s = age * (.22 + j * .26), radius = s * Math.sqrt(1 - 1 / speed ** 2);
            return point("cone-" + j + "-" + i,
                [-s * (speed - 1 / speed), ...direction4(i, 16).map(v => v * radius)], 1);
        }));
        const fronts = range(3).flatMap(j => range(16).map(i => {
            const s = age * (.31 + .3 * j), a = (i % 4 - 1.5) * .51, radius = s * Math.sqrt(1 - a * a);
            return point("front-" + j + "-" + i, [s * (a - speed), ...direction4(i, 16).map(v => v * radius)], 3 + j);
        }));
        return [...fence, ...fronts, point("source", [0, 0, 0, 0, 0], 2)];
    },
    measure(t, q) {return [measure("Cone half-angle in degrees", Math.asin(1 / machSpeed(q)) * 180 / Math.PI)];},
}, (t, q, points) => {
    const M = machSpeed(q);
    return points.slice(0, 64).every(({coords: [x, ...radial]}) => {
        const radius = squares(radial), s = -x / (M - 1 / M);
        return close(radius, x * x / (M * M - 1)) && close((x + M * s) ** 2 + radius, s * s);
    }) && points.slice(64, -1).every(({coords: [x, ...radial]}, i) => {
        const age = machAge(t) * (.31 + .3 * Math.floor(i / 16));
        return close((x + M * age) ** 2 + squares(radial), age * age);
    });
});

const refractiveSpeed = q => .45 + .38 * q;
function refractedRay(time, beta, ratio) {
    const one = Math.sqrt(1 - beta * beta), two = Math.sqrt(1 - ratio * ratio * beta * beta);
    const hit = 1 / one;
    if (time <= hit) return [-1 + time * one, time * beta];
    return [(time - hit) * ratio * two, hit * beta + (time - hit) * ratio * ratio * beta];
}
const sphereDirection = (index, count) => {
    const z = 1 - 2 * (index + .5) / count, rho = Math.sqrt(1 - z * z);
    return [...polar(TAU * index * (Math.sqrt(5) - 1) / 2).map(v => rho * v), z];
};
const refraction = define({
    id: "four-spatial-axis-refraction",
    title: "A Refracted Front in Four Spatial Directions",
    dimension: 4,
    axes: ["Interface normal x", "Tangential y₁", "Tangential y₂", "Tangential y₃"],
    summary: "A wavefront advances from a point source toward a plane interface with three tangential directions. Each ray changes speed and bends on crossing. The front is synthesized from matched ray travel times, with multiple incidence angles kept identifiable.",
    law: "Tangential slowness is conserved: sin(α₁)/v₁=sin(α₂)/v₂, with v₁=1 and v₂<1.",
    proof: "Vary the crossing position within the interface in the sum of travel times. The derivative of distance with respect to the crossing coordinate is the tangential unit-direction component, divided by speed when converted to time. Equating the incident and transmitted derivatives yields the stated rule and a transmitted ray closer to the interface normal.",
    experiment: "Pin one skew ray and advance through x=0. Compare the change in its tangential and normal readings before and after entering. Reduce q to increase the amount it bends. Then pin another ray at the same incidence angle to compare how its displacement is distributed among all three tangential coordinates.",
    caveat: "This is a geometric-optics ray model. Amplitude and partial reflection have not been included, and sampling angles is not sampling energy flux.",
    secondary: "Wave speed on the far side of the interface",
    sample(t, q) {
        const ratio = refractiveSpeed(q), time = .1 + 2.6 * t;
        return range(6).flatMap(j => range(17).map(i => {
            const [x, radial] = refractedRay(time, .13 + .12 * j, ratio);
            return point("refract-" + j + "-" + i, [x, ...sphereDirection(i, 17).map(v => v * radial)], x < 0 ? 0 : 1);
        }));
    },
    measure(t, q) {
        return [measure("Transmitted angle of the outer ray", Math.asin(.73 * refractiveSpeed(q)) * 180 / Math.PI)];
    },
}, (t, q, points) => {
    const ratio = refractiveSpeed(q), delta = 1e-5;
    return range(6).every(j => {
        const s = .13 + .12 * j, hit = 1 / Math.sqrt(1 - s * s);
        const before = refractedRay(hit - delta, s, ratio), after = refractedRay(hit + delta, s, ratio);
        const center = refractedRay(hit, s, ratio);
        return close(center[0], 0) && close(Math.sqrt(squares(after.map((v, k) => v - center[k]))) / delta, ratio)
            && close((after[1] - center[1]) / (delta * ratio * ratio), (center[1] - before[1]) / delta)
            && points.every(({coords}) => coords.every(Number.isFinite));
    });
});

const tangential = q => .55 + .9 * q;
function halfSpaceWave(x, y, time, k) {
    const decay = Math.sqrt(Math.max(0, k * k - 1)), normal = Math.sqrt(Math.max(0, 1 - k * k));
    return Math.exp(-decay * x) * Math.cos(k * y + normal * x - time);
}
const evanescent = define({
    id: "evanescent-crossing",
    title: "When a Direction Stops Propagating",
    dimension: 5,
    axes: ["Normal x ≥ 0", "Tangential y", "Tangential z", "Tangential w", "Real field"],
    summary: "A monochromatic scalar wave in a four-dimensional half-space keeps the same basic tangential form while its normal behavior changes. A fifth coordinate records real field value. Below threshold the wave oscillates in the normal direction. Above threshold it decays there.",
    law: "u=exp(−αx) cos(ky+βx−τ), with β²=max(0,1−k²) and α²=max(0,k²−1).",
    proof: "At frequency one the Helmholtz relation gives normal wavenumber squared 1−k². When this is positive, β is real and phase advances in x. When it is negative, the bounded outgoing branch on x≥0 takes the positive decay α. In either case the mode satisfies ∂²τu=Δu.",
    experiment: "Compare q just below and above .5. At threshold the normal variation disappears. Watch equal tangential positions at several x values to distinguish oscillation in phase from exponential loss of envelope.",
    caveat: "The model isolates a scalar outgoing branch supported by boundary data. It does not claim a total electromagnetic flux or account for a source on the other side of the wall.",
    secondary: "Tangential wavenumber, with propagation cutoff at q=.5",
    sample(t, q) {
        const k = tangential(q);
        return lattice(3, 4).map((index, i) => {
            const [x, y, z, w] = [1.08 * index[0], 1.28 * (index[1] - 1),
                .63 * (index[2] - 1), .81 * (index[3] - 1)];
            const value = halfSpaceWave(x, y, TAU * t, k);
            return point("wall-" + i, [x, y, z, w, value], value >= 0 ? 1 : 2);
        });
    },
    measure(t, q) {return [measure("Normal phase rate", Math.sqrt(Math.max(0, 1 - tangential(q) ** 2))),
        measure("Normal decay rate", Math.sqrt(Math.max(0, tangential(q) ** 2 - 1)))];},
}, (t, q) => {
    const k = tangential(q), x = .67, y = .39, time = TAU * t;
    const space = difference2(v => halfSpaceWave(v, y, time, k), x)
        + difference2(v => halfSpaceWave(x, v, time, k), y);
    const temporal = difference2(v => halfSpaceWave(x, y, v, k), time);
    return close(space, temporal, 2e-6);
});

export const studies = [
    fourierRevival, squeeze, oscillatorDipole, pairedNodes, standingWave, crossingNodes,
    heat, focusingPeak, breather, solitonCollision, torusStanding, walk, rabi, mach, refraction, evanescent,
];

export const essay = `A wave is a rule assigning a value to a place and time. In this collection a mathematical object can have four or five source coordinates without giving its wave four or five independent spatial variables. The distinction is part of the science. The five-axis heat kernel and Mach envelope use five spatial directions. The Fourier torus graph has two independent spatial variables and three annotations derived from a complex field. A winding curve, a phase state, or a probability-weighted graph can likewise occupy a higher-dimensional ambient space while obeying its own smaller set of defining equations.

Linear wave equations let us change viewpoint before solving. In Fourier coordinates the spatial derivatives become multiplication by frequency, so time evolution is an independent phase for each mode. On a periodic domain the discreteness of the frequencies can force simultaneous recurrence. Norm conservation comes from the unit lengths of the phases and orthogonality of the whole basis. It does not fix a local density. When another component is added coherently, the density also contains its interference with the original component. The odd oscillator mode makes this cross term switch sign at reflected sites, while the adjacent positive terms stay even. That is a way to predict an observed bright side from an exact equation.

Standing-wave nodes illustrate two different causes of low values. A structural zero can follow from factorization at an exact algebraic set. The crossing-plane construction factors into two cosines and every zero of either factor is a true node. The quadratic complex example factors into two complex lines, whose restrictions to the unit sphere are linked circles. A darker rendered region can also reflect the choice of a single amplitude component or sparse sampling. Determine which cause is present by pinning the site, inspecting every raw coordinate, and checking the corresponding algebra. Preserve the two identities when comparing sites that share some coordinates.

Conservation laws say something precise about what may change. A covariance ellipse deforms under oscillator evolution while the position–momentum determinant stays fixed. An anisotropic heat kernel expands each variance and decreases its peak while conserving total mass. The two mechanisms both change shape, and their conserved quantities come from different equations. In the finite quantum walk a tensor-product Hamiltonian factors into two independent matrix evolutions. The probability sum stays one and, at synchronized coupling, all probability reaches a single opposing vertex. Detuning a resonance changes the transfer maximum for an equally clear reason: the effective two-state generator has a longitudinal part that prevents a complete flip.

The nonlinear solutions make more demands on verification. The sine–Gordon oscillator uses an exact arctangent formula with a spatially localized energy integral. The rational focusing pulse has a nonzero background, so a local peak ratio is appropriate while a unit total mass is not. During a soliton interaction, slopes, curvature and flux can change quickly. Deriving those annotations by differentiating one underlying field keeps all views consistent. Independent equation residuals provide a check on the signs, scales and temporal convention of the explicit model.

For wavefronts the kinematic question is different. An envelope is a family member with a tangency condition, and the cone law follows by differentiating the family with respect to emission age. Refraction follows by matching travel-time slowness along an interface. The evanescent transition follows from selecting a bounded normal exponential when its squared wavenumber crosses zero. Neither a rotated frame nor a plausible silhouette establishes those properties. A scientific comparison begins with a prediction about a raw coordinate, a conservation law, or a boundary case. The all-coordinate weave and fixed glyphs then make the prediction inspectable without moving the screen representation of any sample.`;

const extensions = {
    "two-torus-phase-return": "At quarter time the multiplier for any single integer coordinate is one on even k and −i on odd k. Write it as (1−i)/2 plus (1+i)/2 times (−1)^k. The second term represents a half-period shift. Multiplying those decompositions for both coordinates gives four translated copies with complex weights. Their interference can create a pattern unlike any one copy. Use all four shifts at equal sample positions to check the quarter frame.",
    "four-axis-squeezed-vacuum": "For a single axis, after a quarter of its oscillator period the position variance becomes the initial momentum variance divided by ω². After another quarter it returns to its original value. The momentum variance and position variance therefore interchange roles up to scale. At that special pair of cuts the covariance is zero again. Compare the same effect for axes one and two, whose quarter periods occur at different model times.",
    "oscillator-dipole-beat": "The exact first moment in w is √2 ab cos(τ), obtained by integrating w against the density and using the ground-state variance 1/2. The interference moves this average without moving any source sample. At τ=0 and τ=π a cancellation can make an entire plane dark at w=−a/(b√2) or its opposite. At intermediate times with nonzero imaginary relative phase there is no real w solving the cancellation equation.",
    "quadratic-linked-zero-locus": "Replacing λ by its reciprocal exchanges the geometric preference of the two complex coordinates. Swapping z₁ and z₂ gives the reciprocal field up to a nonzero constant, so the two values of λ have the same minimum chord distance. Compare the two extreme playback states by pinning one source sample and adding the squares of each coordinate pair. Their radius changes are opposite while the reported distance between the full circles stays identical.",
    "four-axis-standing-wave": "The four individual spatial periods define a rectangular cell, one full wavelength per axis. Average the standard wave energy density over that cell. All mixed time-derivative terms integrate to zero because each cosine has zero average. The average contribution of mode j is aⱼ²kⱼ²/4, shared dynamically between kinetic and gradient energy. An exact spatial average thus stays fixed even though the displayed origin can pass through zero amplitude.",
    "crossing-interference-planes": "At a crossing the field and its two visible first spatial derivatives vanish simultaneously. Each cosine has a nonzero slope at its root, so the leading expansion is a nonzero constant times the product of the two distances from the intersecting planes. Evaluate four source points just off a crossing and predict their alternating signs. Reversing only one distance changes the sign, while reversing both restores it. The doubled zero explains why a crossing can look especially flat.",
    "five-axis-heat-kernel": "For two positive times τ₁ and τ₂, the ratio of peak heights is (τ₁/τ₂)^(5/2). The exponent comes from multiplying the five one-axis Gaussian normalizations. On a log–log plot the peak against elapsed physical time gives slope −5/2 even when the axes spread at different rates. Meanwhile the determinant of the spatial covariance grows as τ⁵. Comparing both quantities distinguishes this conservative diffusion from simply reducing contrast in the display.",
    "peregrine-rational-peak": "At the peak time the real bracket vanishes when 1+4(λx)²=4, giving two exact zeros at x=±√3/(2λ). At every nonzero time its imaginary rational term has nonzero value for finite x. Multiplication by the complex carrier cannot introduce a new zero. Select the peak time and bracket both roots using nearby samples. At a neighboring time, read the imaginary component as well as the real one before concluding that a sample lies on a zero of the complex field.",
    "sine-gordon-localized-breather": "A half period flips the signs of displacement, its spatial slope and its time derivative. Every term of the energy density is unchanged because it consists of the two squared derivatives and the even potential 1−cos u. Compare corresponding position samples at half-period offsets and predict how the graph is reflected in those three annotated coordinates. Their shared local energy does not require a time integral or a spatially averaged comparison.",
    "kdv-collision-jet": "Integrate u across the whole real line using its form as twice the second derivative of log τ. The first log derivative tends to zero on the left and to 2(k₁+k₂) on the right. The total area under u is therefore 4(k₁+k₂) throughout the collision. A finite plotting interval can miss some of that area when a crest approaches its edge, so use the analytic boundary slopes to separate cropping from actual loss.",
    "clifford-torus-standing-modes": "Integrating the product of the two spatial modes over both angular periods gives zero. For each factor, the different integer frequencies or sine–cosine parity give a vanishing cross integral. The full energy consequently decomposes into isolated contributions even at instants when the pointwise heights interfere strongly. Vary the radius and watch the temporal frequencies change. The angular orthogonality stays fixed because the Riemannian area scale is constant over each torus.",
    "product-cycle-quantum-walk": "Complete transfer on the first cycle requires time to be an odd multiple of π/2. For the second cycle to reach its opposite vertex at that same instant, its coupling multiplier must be a ratio of two positive odd integers. The default multiplier one gives the earliest shared event. At λ=7/5, a shared event would occur at 5π/2, beyond the plotted time. Failure of transfer within the current frames cannot rule out a later exact recurrence.",
    "rabi-coherence-landscape": "When the pulse duration may vary, the largest possible population at fixed detuning is g²/(g²+Δ²). That envelope falls to one half at abs(Δ)=g, giving a full half-maximum width of 2g under the optimized-time convention. At a single chosen pulse duration the oscillatory sine factor can suppress additional frequencies. Compare a cross-section at fixed delay with the envelope computed by maximizing over delay, and keep the two definitions of width separate.",
    "five-dimensional-mach-envelope": "As M approaches one from above the half-angle approaches ninety degrees, but a finite-age portion of the cone shrinks in both x and transverse radius. This follows from keeping s fixed while M−1/M and √(1−1/M²) tend to zero. A widening angle is therefore compatible with a smaller absolute picture. Compare the reported angle to a tracked point coordinate at fixed age to distinguish those effects.",
    "four-spatial-axis-refraction": "Reverse the setup as a proposed extension, launching rays from the slower side toward the faster side. Tangential slowness would then require the transmitted sine to be larger than the incident sine. Once the latter exceeds the slow-to-fast speed ratio, no real transmitted direction exists. That threshold motivates an evanescent continuation of a boundary wave. It is a limitation of the transmitted ray geometry, separate from any law assigning amplitude to reflected rays.",
    "evanescent-crossing": "For the real scalar wave, the time-averaged unit-speed energy flux normal to the boundary is the mean of −uτuₓ. In the propagating branch for this normalization that average is β/2. In the evanescent branch the product instead contains sine times cosine at a shared phase, with zero average over a period. The field can have a nonzero local displacement near the boundary while carrying no mean normal energy flux in this isolated branch.",
};

studies.forEach(study => { study.extension = extensions[study.id]; });
