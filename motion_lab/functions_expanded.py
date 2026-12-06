"""Six graph studies of coverings, dynamics, singularities, and wave revival."""

from collections.abc import Callable

import numpy as np
from numpy.typing import NDArray

from .scene import Study, Trace

TAU = 2 * np.pi
_COMPLEX_AXES = ("Re z", "Im z", "Re f(z)", "Im f(z)")


def _complex_graph(z: NDArray, w: NDArray) -> NDArray:
    return np.column_stack((z.real, z.imag, w.real, w.imag))


def _rectangular_wires(
    width: tuple[float, float],
    height: tuple[float, float],
    rows: int,
    columns: int,
    samples: tuple[int, int],
) -> tuple[tuple[NDArray, ...], tuple[NDArray, ...]]:
    u = np.linspace(*width, samples[0])
    v = np.linspace(*height, samples[1])
    horizontal = tuple(u + 1j * y for y in np.linspace(*height, rows))
    vertical = tuple(x + 1j * v for x in np.linspace(*width, columns))
    return horizontal, vertical


def _annular_wires(
    bounds: tuple[float, float],
    rings: int,
    spokes: int,
    samples: tuple[int, int],
) -> tuple[tuple[NDArray, ...], tuple[NDArray, ...]]:
    angular = np.exp(1j * np.linspace(0, TAU, samples[0]))
    radial = np.linspace(*bounds, samples[1])
    circles = tuple(r * angular for r in np.linspace(*bounds, rings))
    rays = tuple(radial * np.exp(1j * angle) for angle in np.linspace(0, TAU, spokes, endpoint=False))
    return circles, rays


def _complex_mesh(
    wires: tuple[tuple[NDArray, ...], tuple[NDArray, ...]],
    function: Callable[[NDArray], NDArray],
) -> tuple[Trace, ...]:
    return tuple(
        Trace(points=_complex_graph(z, function(z)), ink=ink, opacity=0.37)
        for ink, group in enumerate(wires)
        for z in group
    )


# The logarithmic lifts of one circle are straight, parallel input segments.
_EXP_RADIUS = 1.26
_EXP_LIFT_INKS = (2, 3, 4)
_EXP_SHEETS = np.array([-1, 0, 1])
_EXP_MESH = _complex_mesh(
    _rectangular_wires((-.72, .72), (-3 * np.pi, 3 * np.pi), 21, 13, (43, 193)),
    np.exp,
)


def _exponential_lifts(theta: NDArray) -> tuple[NDArray, NDArray]:
    return (
        np.log(_EXP_RADIUS) + 1j * (theta + TAU * _EXP_SHEETS[:, None]),
        _EXP_RADIUS * np.exp(1j * theta),
    )


_EXP_LINES, _EXP_TARGETS = _exponential_lifts(np.linspace(-np.pi, np.pi, 151))
_EXP_PATHS = tuple(
    Trace(points=_complex_graph(z, _EXP_TARGETS), ink=ink, weight=1.85)
    for z, ink in zip(_EXP_LINES, _EXP_LIFT_INKS, strict=True)
)


def _exponential_frame(phase: float) -> tuple[Trace, ...]:
    z, w = _exponential_lifts(np.array([(2 * phase - 1) * np.pi]))
    markers = tuple(
        Trace(points=_complex_graph(sample, w), ink=ink, mode="points", weight=2.5)
        for sample, ink in zip(z, _EXP_LIFT_INKS, strict=True)
    )
    return (*_EXP_MESH, *_EXP_PATHS, *markers)


def _reciprocal(z: NDArray) -> NDArray:
    return 1 / z**2


_JULIA_MESH = _complex_mesh(_annular_wires((.74, 1.43), 10, 23, (143, 49)), _reciprocal)
_JULIA_ANGLES = np.exp(1j * np.linspace(0, TAU, 201))
_JULIA_CIRCLE = Trace(
    points=_complex_graph(_JULIA_ANGLES, _reciprocal(_JULIA_ANGLES)),
    ink=2,
    weight=2.2,
)


def _julia_frame(phase: float) -> tuple[Trace, ...]:
    theta = TAU * phase
    radius = np.exp(0.12 * np.sin(theta))
    z = np.array([radius * np.exp(1j * theta)])
    first = _reciprocal(z)
    second = _reciprocal(first)
    ring = radius * _JULIA_ANGLES
    current_ring = Trace(points=_complex_graph(ring, _reciprocal(ring)), ink=4, weight=1.3, opacity=0.8)
    first_step = Trace(points=_complex_graph(z, first), ink=3, mode="points", weight=2.55)
    second_step = Trace(points=_complex_graph(first, second), ink=4, mode="points", weight=2.25)
    return (*_JULIA_MESH, _JULIA_CIRCLE, current_ring, first_step, second_step)


def _lemniscate_polynomial(z: NDArray) -> NDArray:
    return z**2 - 1


_LEMNISCATE_MESH = _complex_mesh(
    _rectangular_wires((-1.61, 1.61), (-1.12, 1.12), 15, 17, (63, 49)),
    _lemniscate_polynomial,
)


def _lemniscate_lifts(radius: float, theta: NDArray) -> tuple[NDArray, NDArray]:
    if abs(radius - 1) < 1e-14:
        radius = 1.0
    w = radius * np.exp(1j * theta)
    argument = 1 + w
    argument = np.where(np.abs(argument) < 1e-14, 0, argument)
    root = np.sqrt(argument)
    if radius > 1:
        root = np.where(theta > np.pi, -root, root)
    return root, _lemniscate_polynomial(root)


_LEMNISCATE_REFERENCE_ANGLE = np.linspace(0, TAU, 137)
_LEMNISCATE_LIVE_ANGLE = np.linspace(0, TAU, 211)


def _lemniscate_paths(
    radius: float,
    theta: NDArray,
    inks: tuple[int, int],
    weight: float,
    opacity: float,
) -> tuple[Trace, Trace]:
    z, w = _lemniscate_lifts(radius, theta)
    return (
        Trace(points=_complex_graph(z, w), ink=inks[0], weight=weight, opacity=opacity),
        Trace(points=_complex_graph(-z, w), ink=inks[1], weight=weight, opacity=opacity),
    )


_LEMNISCATE_GUIDES = (
    *_lemniscate_paths(.65, _LEMNISCATE_REFERENCE_ANGLE, (0, 0), 1.15, .59),
    *_lemniscate_paths(1.35, _LEMNISCATE_REFERENCE_ANGLE, (1, 1), 1.15, .59),
)
_LEMNISCATE_NECK = Trace(
    points=_complex_graph(np.array([0j]), np.array([-1 + 0j])),
    ink=4,
    mode="points",
    weight=1.75,
)


def _lemniscate_frame(phase: float) -> tuple[Trace, ...]:
    theta = TAU * phase
    rho = 1 + .42 * np.sin(theta)
    live = _lemniscate_paths(rho, _LEMNISCATE_LIVE_ANGLE, (2, 3), 2.0, .95)
    z, w = _lemniscate_lifts(rho, np.array([theta]))
    markers = tuple(
        Trace(points=_complex_graph(sign * z, w), ink=ink, mode="points", weight=2.2)
        for sign, ink in ((1, 2), (-1, 3))
    )
    return (*_LEMNISCATE_MESH, *_LEMNISCATE_GUIDES, *live, _LEMNISCATE_NECK, *markers)


def _cusp_graph(x: NDArray, a: NDArray) -> NDArray:
    return np.column_stack((x, a, x**3 + a * x, 3 * x**2 + a))


_CUSP_X = np.linspace(-2.13, 2.13, 83)
_CUSP_A = np.linspace(-4.1, 1.25, 59)
_CUSP_MESH = (
    *(Trace(points=_cusp_graph(_CUSP_X, np.full_like(_CUSP_X, a)), ink=0, opacity=.37)
      for a in np.linspace(-4.1, 1.25, 17)),
    *(Trace(points=_cusp_graph(np.full_like(_CUSP_A, x), _CUSP_A), ink=1, opacity=.4)
      for x in np.linspace(-2.13, 2.13, 19)),
)
_CUSP_SLICE = Trace(
    points=_cusp_graph(_CUSP_X, np.full_like(_CUSP_X, -3)),
    ink=4,
    weight=1.65,
    opacity=.91,
)
_CUSP_FOLD_X = np.linspace(-np.sqrt(4.1 / 3), np.sqrt(4.1 / 3), 211)
_CUSP_FOLD = Trace(
    points=_cusp_graph(_CUSP_FOLD_X, -3 * _CUSP_FOLD_X**2),
    ink=3,
    weight=2.0,
)
_CUSP_WALK = np.array([0, 2, 2.62, 2, 0, -2, -2.62, -2, 0], dtype=float)


def _fixed_cubic_roots(b: float) -> NDArray:
    """Distinct real roots of x³−3x=b, with exact endpoint handling."""
    if b > 2 or b < -2:
        return np.array([np.sign(b) * 2 * np.cosh(np.arccosh(abs(b) / 2) / 3)])
    if b == 2:
        return np.array([-1, 2])
    if b == -2:
        return np.array([-2, 1])
    angles = (np.arccos(b / 2) + TAU * np.arange(3)) / 3
    return 2 * np.cos(angles)


def _cusp_frame(phase: float) -> tuple[Trace, ...]:
    b = float(np.interp(phase, np.linspace(0, 1, len(_CUSP_WALK)), _CUSP_WALK))
    roots = _fixed_cubic_roots(b)
    markers = Trace(points=_cusp_graph(roots, np.full_like(roots, -3)), ink=2, mode="points", weight=2.5)
    cusp = Trace(points=np.zeros((1, 4)), ink=4, mode="points", weight=1.6)
    return (*_CUSP_MESH, _CUSP_SLICE, _CUSP_FOLD, cusp, markers)


_TALBOT_MODES = np.arange(-5, 6)
_TALBOT_COEFFS = (
    np.exp(-0.215 * _TALBOT_MODES**2)
    * np.exp(-1j * 1.28 * _TALBOT_MODES)
)
_TALBOT_COEFFS /= np.sqrt(TAU * np.sum(np.abs(_TALBOT_COEFFS)**2))


def _talbot_graph(x: float | NDArray, t: float | NDArray) -> NDArray:
    position, time = np.broadcast_arrays(np.atleast_1d(x), np.atleast_1d(t))
    position, time = position.ravel(), time.ravel()
    phase = 1j * (position[:, None] * _TALBOT_MODES - time[:, None] * _TALBOT_MODES**2)
    values = np.sum(np.exp(phase) * _TALBOT_COEFFS, axis=1)
    return np.column_stack((position, time, values.real, values.imag))


_TALBOT_SPACE = np.linspace(0, TAU, 101)
_TALBOT_TIME = np.linspace(0, TAU, 173)
_TALBOT_MESH = (
    *(Trace(points=_talbot_graph(_TALBOT_SPACE, t), ink=0, opacity=.42)
      for t in np.linspace(0, TAU, 15)),
    *(Trace(points=_talbot_graph(x, _TALBOT_TIME), ink=1, opacity=.26)
      for x in np.linspace(0, TAU, 9, endpoint=False)),
)
_TALBOT_LANDMARKS = tuple(
    Trace(points=_talbot_graph(_TALBOT_SPACE, t), ink=ink, weight=1.55, opacity=.77)
    for t, ink in ((0, 2), (np.pi / 2, 3), (np.pi, 2), (TAU, 3))
)


def _talbot_frame(phase: float) -> tuple[Trace, ...]:
    t = TAU * phase
    wave = Trace(points=_talbot_graph(_TALBOT_SPACE, t), ink=4, weight=2.15)
    probe = Trace(points=_talbot_graph(np.array([1.28]), t), ink=4, mode="points", weight=2.4)
    return (*_TALBOT_MESH, *_TALBOT_LANDMARKS, wave, probe)


_HARMONIC_WIRES = _annular_wires((.08, 1.27), 10, 21, (137, 55))
_HARMONIC_ANGLES = np.linspace(0, TAU, 217)
_CAUSTIC_CUSPS = np.exp(1j * TAU * np.arange(3) / 3)


def _harmonic_frame(phase: float) -> tuple[Trace, ...]:
    angle = TAU * phase
    lam = 0.95 + 0.43 * np.sin(angle)

    def function(z):
        return z**2 + lam * z.conj()

    base = _complex_mesh(_HARMONIC_WIRES, function)
    circle = 0.5 * lam * np.exp(1j * _HARMONIC_ANGLES)
    cusps = 0.5 * lam * _CAUSTIC_CUSPS
    marker = 0.5 * lam * np.exp(1j * np.array([angle]))
    return (
        *base,
        Trace(points=_complex_graph(circle, function(circle)), ink=2, weight=2.2),
        Trace(points=_complex_graph(cusps, function(cusps)), ink=4, mode="points", weight=2.1),
        Trace(points=_complex_graph(marker, function(marker)), ink=3, mode="points", weight=2.65),
    )


STUDIES = (
    Study(
        id="exponential-deck",
        title="Deck shift of the exponential",
        subtitle="One output winding advances every lifted logarithm by one sheet",
        category="Functions",
        axes=_COMPLEX_AXES,
        description=(
            "The three colored curves lift the same circle through eᶻ. Along a single "
            "output circuit, each moving marker gains 2π in its input imaginary coordinate. "
            "The output returns to its initial location, and each input lands on the next "
            "sheet. Exponential has no critical point. The missing value zero accounts "
            "for the inability to choose one continuous logarithm on the entire punctured plane."
        ),
        formula="zₖ(θ) = log(1.26) + i(θ + 2πk)   ·   e^(zₖ) = 1.26 e^(iθ)",
        invariant="From θ = −π to π, each zₖ gains 2πi while its output closes.",
        make=_exponential_frame,
        scales=(.72, 3 * np.pi, 2.1, 2.1),
        camera=(.93, .43),
    ),
    Study(
        id="reciprocal-julia",
        title="Reciprocal-square Julia boundary",
        subtitle="The unit circle separates outward and inward even iterates",
        category="Functions",
        axes=_COMPLEX_AXES,
        description=(
            "The graph pairs z with 1/z² away from the pole. For the two colored moving "
            "points, the output of the first is the input of the second. Every two steps, "
            "the radius is raised to the fourth power. Inside the unit circle the even "
            "iterates approach zero, and outside they escape to infinity. On the boundary "
            "the radius stays one and each step reverses and doubles the argument. Every neighborhood "
            "of that circle contains points with both limiting behaviors, so the even iterates "
            "cannot have a locally uniform subsequential limit there."
        ),
        formula="R(re^(iθ)) = r⁻²e^(−2iθ)   ·   R(R(z)) = z⁴",
        invariant="The unit circle is invariant, and the two-step radius is exactly r⁴.",
        make=_julia_frame,
        scales=(1.43, 1.43, 1.85, 1.85),
        camera=(.75, .41),
    ),
    Study(
        id="lemniscate-neck",
        title="The lemniscate neck",
        subtitle="A critical modulus joins two contours at one point",
        category="Functions",
        axes=_COMPLEX_AXES,
        description=(
            "The colored curves lift the output circle |w| = ρ to the graph w = z² − 1. "
            "For ρ below one, the circle 1 + w avoids winding around zero, and each square "
            "root closes individually. Beyond one it winds once, the two root paths join, "
            "and there is one loop. At exactly one the two lobes meet at z = 0, which maps "
            "to the critical value w = −1."
        ),
        formula="z = ±√(1 + ρe^(iθ))   ·   |z² − 1| = ρ",
        invariant="The two lifts share one output circle and meet only at ρ = 1, w = −1.",
        make=_lemniscate_frame,
        scales=(1.61, 1.61, 2.85, 2.85),
        camera=(.75, .32),
    ),
    Study(
        id="cusp-discriminant",
        title="Cubic discriminant cusp",
        subtitle="Watch real solutions collide at the fold before they vanish",
        category="Functions",
        axes=("Input x", "Control a", "Output b", "Derivative ∂b/∂x"),
        description=(
            "The surface records the cubic output and its x derivative as separate coordinates. "
            "Its fold has zero derivative and projects to a cusp in the (a,b) control plane. "
            "The moving points are all distinct real solutions at a = −3. There are three "
            "solutions between b = −2 and 2, two at either boundary with one repeated root, "
            "and one beyond either boundary."
        ),
        formula="b = x³ + ax   ·   bₓ = 3x² + a   ·   fold: 4a³ + 27b² = 0",
        invariant="At fold points a = −3x², b = −2x³, and the fourth coordinate is zero.",
        make=_cusp_frame,
        scales=(2.13, 4.1, 7.3, 11.0),
        camera=(.88, .51),
    ),
    Study(
        id="talbot-revival",
        title="Fourier packet revival",
        subtitle="Quadratic phase winds a periodic packet through a split and a return",
        category="Functions",
        axes=("Position x", "Time t", "Re ψ(x,t)", "Im ψ(x,t)"),
        description=(
            "This finite Fourier packet evolves by phase exp(−in²t) on each mode. "
            "At π the packet is translated by half a circle because n² and n have "
            "the same parity. At π/2 the even and odd modes have phases 1 and −i, giving "
            "the original packet with coefficient (1−i)/2 and its half-circle translate with "
            "coefficient (1+i)/2. At 2π "
            "all modal phases return exactly."
        ),
        formula="ψ(x,t) = Σ cₙ exp(i n x − i n²t),  n = −5,…,5",
        invariant="The integral of |ψ|² over one circle stays one by Fourier orthogonality.",
        make=_talbot_frame,
        scales=(TAU, TAU, .73, .73),
        camera=(.75, .4),
    ),
    Study(
        id="harmonic-caustic",
        title="Harmonic deltoid caustic",
        subtitle="One critical input circle maps to a three-cusped output curve",
        category="Functions",
        axes=_COMPLEX_AXES,
        description=(
            "The conjugate term lets this harmonic map reverse orientation inside its "
            "critical circle and preserve orientation outside. The gold points mark the "
            "three output cusps of that circle. As λ changes, the input circle scales "
            "linearly and the caustic scales quadratically. The critical set is a rank loss "
            "of the output projection, and the full input-output graph remains smooth."
        ),
        formula="f(z) = z² + λz̄   ·   det Df = 4|z|² − λ²",
        invariant="At |z| = λ/2, f(z) = (λ²/4)(e^(2iθ) + 2e^(−iθ)).",
        make=_harmonic_frame,
        scales=(1.27, 1.27, 3.28, 3.28),
        camera=(.7, .36),
    ),
)
