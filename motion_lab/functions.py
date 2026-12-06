"""Four-coordinate function graphs and a conserved residual flow."""

from collections.abc import Callable

import numpy as np
from numpy.typing import NDArray

from .scene import Study, Trace

TAU = 2 * np.pi


def _graph_points(z: NDArray, w: NDArray) -> NDArray:
    """Keep the input and output as independent coordinate pairs."""
    return np.column_stack((z.real, z.imag, w.real, w.imag))


def _function_mesh(
    function: Callable[[NDArray], NDArray],
    bounds: tuple[float, float],
    height: float,
    rows: int,
    columns: int,
) -> tuple[Trace, ...]:
    xmin, xmax = bounds
    horizontal = np.linspace(xmin, xmax, 73)
    vertical = np.linspace(-height, height, 49)
    u_lines = (horizontal + 1j * y for y in np.linspace(-height, height, rows))
    v_lines = (x + 1j * vertical for x in np.linspace(xmin, xmax, columns))
    return tuple(
        Trace(points=_graph_points(z, function(z)), ink=ink, opacity=0.42)
        for ink, lines in enumerate((u_lines, v_lines))
        for z in lines
    )


def _cubic(z: NDArray) -> NDArray:
    return z**3 - 3 * z


_CUBIC_RADIUS = 0.43
_CUBIC_MESH = _function_mesh(_cubic, (-2.05, 2.05), 0.94, rows=17, columns=21)


def _cubic_lifts(angle: NDArray) -> tuple[NDArray, NDArray]:
    """Evaluate three continuous inverse branches on the chosen lifted loop.

    For w = −2 + delta the discriminant is delta(delta−4). The half-angle
    factor selects a continuous square root, including after one circuit.
    The resulting value of −b³ lies in the right half-plane at this radius.
    """
    delta = _CUBIC_RADIUS * np.exp(1j * angle)
    w = -2 + delta
    discriminant_root = (
        1j * np.sqrt(_CUBIC_RADIUS) * np.exp(0.5j * angle) * np.sqrt(4 - delta)
    )
    b_cubed = (w + discriminant_root) / 2
    b = np.exp(1j * np.pi / 3 + np.log(-b_cubed) / 3)
    branches = np.exp(1j * TAU * np.arange(3) / 3)[:, None] * b
    return branches + 1 / branches, w


_CUBIC_LIFTS, _CUBIC_VALUES = _cubic_lifts(np.linspace(0, TAU, 161))
_CUBIC_PATHS = tuple(
    Trace(points=_graph_points(z, _CUBIC_VALUES), ink=ink, weight=1.8)
    for ink, z in enumerate(_CUBIC_LIFTS, start=2)
)
_CRITICAL_Z = np.array([-1, 1], dtype=complex)
_CUBIC_CRITICAL = Trace(
    points=_graph_points(_CRITICAL_Z, _cubic(_CRITICAL_Z)),
    ink=0,
    mode="points",
    weight=1.55,
)


def _cubic_frame(phase: float) -> tuple[Trace, ...]:
    lifts, target = _cubic_lifts(np.array([2 * TAU * phase]))
    markers = tuple(
        Trace(points=_graph_points(z, target), ink=ink, mode="points", weight=2.4)
        for ink, z in enumerate(lifts, start=2)
    )
    return (*_CUBIC_MESH, *_CUBIC_PATHS, _CUBIC_CRITICAL, *markers)


_SINE_MESH = _function_mesh(np.sin, (-np.pi, np.pi), 1.35, rows=17, columns=25)
_SINE_U = np.linspace(-np.pi, np.pi, 161)
_SINE_MERIDIAN = np.pi / 4 + 1j * np.linspace(-1.35, 1.35, 93)
_SINE_HYPERBOLA = Trace(
    points=_graph_points(_SINE_MERIDIAN, np.sin(_SINE_MERIDIAN)),
    ink=4,
    weight=1.8,
    opacity=0.76,
)


def _sine_frame(phase: float) -> tuple[Trace, ...]:
    angle = TAU * phase
    v = 1.28 * np.sin(angle)
    u = angle - np.pi
    traces = []
    for ink, height in ((2, v), (3, -v)):
        z = _SINE_U + 1j * height
        point = np.array([u + 1j * height])
        traces.extend((
            Trace(points=_graph_points(z, np.sin(z)), ink=ink, weight=1.8, opacity=0.88),
            Trace(points=_graph_points(point, np.sin(point)), ink=ink, mode="points", weight=2.4),
        ))
    return (*_SINE_MESH, _SINE_HYPERBOLA, *traces)


_RESIDUAL_RADIUS = 2.0
_RESIDUAL_START = np.array([0.84, -0.48, 0.57, 0.30])
_RESIDUAL_START *= _RESIDUAL_RADIUS / np.linalg.norm(_RESIDUAL_START)


def _hopf_residual(allocation: float | NDArray, u: float | NDArray, v: float | NDArray) -> NDArray:
    values = np.broadcast_arrays(
        np.cos(allocation) * np.cos(u),
        np.cos(allocation) * np.sin(u),
        np.sin(allocation) * np.cos(v),
        np.sin(allocation) * np.sin(v),
    )
    return _RESIDUAL_RADIUS * np.stack(values, axis=-1)


def _residual_mesh() -> tuple[Trace, ...]:
    circle = np.linspace(0, TAU, 47)
    meridian = np.linspace(0, np.pi / 2, 39)
    curves = []
    for allocation in np.linspace(np.pi / 12, 5 * np.pi / 12, 5):
        for anchor in np.linspace(0, TAU, 5, endpoint=False):
            curves.extend((
                Trace(points=_hopf_residual(allocation, circle, anchor), ink=0, opacity=0.45),
                Trace(points=_hopf_residual(allocation, anchor, circle), ink=1, opacity=0.45),
            ))
    for anchor in np.linspace(0, TAU, 8, endpoint=False):
        curves.append(Trace(
            points=_hopf_residual(meridian, anchor, -2 * anchor),
            ink=1,
            opacity=0.34,
        ))
    return tuple(curves)


def _residual_orbit(angle: NDArray) -> NDArray:
    a, b, c, d = _RESIDUAL_START
    c1, s1 = np.cos(angle), np.sin(angle)
    c2, s2 = np.cos(2 * angle), np.sin(2 * angle)
    return np.column_stack((c1 * a - s1 * c, c2 * b - s2 * d,
                            s1 * a + c1 * c, s2 * b + c2 * d))


_RESIDUAL_MESH = _residual_mesh()
_RESIDUAL_PATH = Trace(
    points=_residual_orbit(np.linspace(0, TAU, 219)),
    ink=2,
    weight=2.15,
)
_RESIDUAL_ORIGIN = Trace(
    points=_RESIDUAL_START[None, :],
    ink=4,
    mode="points",
    weight=1.5,
)


def _residual_frame(phase: float) -> tuple[Trace, ...]:
    point = _residual_orbit(np.array([TAU * phase]))
    marker = Trace(points=point, ink=2, mode="points", weight=2.65)
    return (*_RESIDUAL_MESH, _RESIDUAL_PATH, _RESIDUAL_ORIGIN, marker)


STUDIES = (
    Study(
        id="cubic-branching",
        title="Cubic branch exchange",
        subtitle="Two inverse branches trade places around one critical value",
        category="Functions",
        axes=("Re z", "Im z", "Re f(z)", "Im f(z)"),
        description=(
            "Trace all three preimages of a target circling −2. Two lifts trade places "
            "after one circuit and return after the second. At z = ±1 the projection onto "
            "the output plane branches. The four-coordinate function graph stays smooth "
            "because its first two coordinates retain the input."
        ),
        formula="f(z) = z³ − 3z   ·   f′(z) = 3(z² − 1)",
        invariant="All three moving markers solve f(z) = −2 + 0.43 exp(4πi · phase).",
        make=_cubic_frame,
        scales=(2.05, 2.05, 6.0, 6.0),
        camera=(0.68, 0.33),
    ),
    Study(
        id="sine-ellipses",
        title="Ellipses of complex sine",
        subtitle="Conjugate input slices trace one ellipse in opposite directions",
        category="Functions",
        axes=("Re z", "Im z", "Re sin z", "Im sin z"),
        description=(
            "Follow the paired horizontal inputs u + iv and u − iv. Their sine images "
            "are conjugates and trace the same ellipse in opposite directions. At v = 0 "
            "the ellipse flattens to [−1,1]. The fixed u = π/4 meridian traces a hyperbolic arc "
            "in the output plane, so the two families expose different sections of one graph."
        ),
        formula="sin(u + iv) = sin u cosh v + i cos u sinh v",
        invariant="For fixed nonzero v, (Re f / cosh v)² + (Im f / sinh v)² = 1.",
        make=_sine_frame,
        scales=(np.pi, np.pi, float(np.cosh(1.35)), float(np.cosh(1.35))),
        camera=(0.86, 0.39),
    ),
    Study(
        id="equal-error-orbits",
        title="Equal-error residual orbits",
        subtitle="Move four residuals while conserving their total squared error",
        category="Geometry",
        axes=("Residual r₁", "Residual r₂", "Residual r₃", "Residual r₄"),
        description=(
            "Interpret each coordinate as one residual over four fixed observations. The "
            "wire mesh samples the ambient equal-SSR sphere. A particular model may reach "
            "only a subset of that sphere. The highlighted orbit rotates in the r₁–r₃ and "
            "r₂–r₄ planes at different rates. Each plane preserves its squared radius as "
            "the four individual residuals change."
        ),
        formula="r(t) = R₁₃(t) R₂₄(2t) r(0)   ·   t = 2π · phase",
        invariant="SSR = r₁² + r₂² + r₃² + r₄² = 4 for every displayed point.",
        make=_residual_frame,
        scales=(2.0, 2.0, 2.0, 2.0),
        camera=(0.64, 0.41),
    ),
)
