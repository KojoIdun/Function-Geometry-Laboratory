"""An exact four-spatial-coordinate Schrödinger field with an interference node."""

from dataclasses import dataclass
from functools import lru_cache
from itertools import combinations

import numpy as np
from scipy.integrate import cumulative_trapezoid
from scipy.special import ndtri
from scipy.stats import qmc

from .scene import Study, Trace


SIGMA = 0.72
SEPARATION_HALF = 1.10
END_TIME = 0.95
OVERLAP = np.exp(-(SEPARATION_HALF / SIGMA)**2)
NORMALIZATION = np.sqrt(2 * (1 - OVERLAP))
W_AXIS = np.array([0., 0., 0., 1.])
SPATIAL_PLANES = tuple(combinations(range(3), 2))
POINTS_PER_HALF = 512
ANGLE = np.linspace(0, 2 * np.pi, 53)
SOBOL = qmc.Sobol(d=4, scramble=True, seed=74391).random_base2(9)
GAUSSIAN_QUANTILES = ndtri(SOBOL[:, :3]) / np.sqrt(2)
W_QUANTILES = SOBOL[:, 3]


def _gaussian(points, time, sign):
    offset = np.asarray(points, dtype=float) - sign * SEPARATION_HALF * W_AXIS
    square = np.sum(offset * offset, axis=-1)
    variance = SIGMA**2 + 1j * time
    packet = (SIGMA**2 / variance)**2 * np.exp(-square / (2 * variance)) / (np.pi * SIGMA**2)
    return packet, offset


def amplitude(points, time):
    """Exact normalized odd superposition at real spatial coordinates."""
    positive, _ = _gaussian(points, time, 1)
    negative, _ = _gaussian(points, time, -1)
    return (positive - negative) / NORMALIZATION


def companion_density(points, time):
    """Probability density of the reference incoherent mixture."""
    positive, _ = _gaussian(points, time, 1)
    negative, _ = _gaussian(points, time, -1)
    return (np.abs(positive)**2 + np.abs(negative)**2) / 2


def probability_current(points, time):
    """Return density and probability current in four spatial dimensions."""
    positive, plus_offset = _gaussian(points, time, 1)
    negative, minus_offset = _gaussian(points, time, -1)
    field = (positive - negative) / NORMALIZATION
    variance = SIGMA**2 + 1j * time
    grad = (-plus_offset * positive[..., None] + minus_offset * negative[..., None]) / (variance * NORMALIZATION)
    return np.abs(field)**2, np.imag(np.conjugate(field)[..., None] * grad)


def _w_density(w, time):
    """Marginal density after integrating out the three common Gaussian factors."""
    variance = SIGMA**2 + 1j * time
    factor = (SIGMA**2 / variance)**.5 / (np.pi * SIGMA**2)**.25
    positive = np.exp(-(w - SEPARATION_HALF)**2 / (2 * variance))
    negative = np.exp(-(w + SEPARATION_HALF)**2 / (2 * variance))
    return np.abs(factor * (positive - negative) / NORMALIZATION)**2


@dataclass(frozen=True)
class Profile:
    spread: float
    grid: np.ndarray
    cumulative: np.ndarray
    peak_w: float
    peak_density: float
    positive_mass: float


@lru_cache(maxsize=96)
def _profile(time):
    spread = abs(SIGMA**2 + 1j * time) / SIGMA
    grid = np.linspace(0, SEPARATION_HALF + 7 * spread, 3073)
    marginal = _w_density(grid, time)
    cumulative = cumulative_trapezoid(marginal, grid, initial=0.)
    mass = float(cumulative[-1])
    peak_index = int(np.argmax(marginal))
    left, top, right = marginal[peak_index - 1:peak_index + 2]
    step = grid[1] - grid[0]
    # Smooth the position of the sampled maximum with the three-point parabola.
    peak_w = grid[peak_index] + step * (left - right) / (2 * (left - 2 * top + right))
    peak_density = _w_density(peak_w, time) / (np.pi * spread**2)**1.5
    return Profile(spread, grid, cumulative / mass, float(peak_w), float(peak_density), mass)


def _probability_cloud(time, state):
    xyz = state.spread * GAUSSIAN_QUANTILES
    w = np.interp(W_QUANTILES, state.cumulative, state.grid)
    positive = np.column_stack((xyz, w))
    density = np.abs(amplitude(positive, time))**2 / state.peak_density
    bands = np.digitize(density, (.095, .26, .52))
    style = ((.85, .23), (1.0, .43), (1.25, .64), (1.49, .84))
    groups = []
    for sign, ink in ((1, 1), (-1, 3)):
        for i, (weight, opacity) in enumerate(style):
            part = positive[bands == i]
            if len(part):
                points = part * np.array([1., 1., 1., sign])
                groups.append(Trace(points, ink=ink, mode="points", weight=weight, opacity=opacity))
    return groups


def _xyz_rings(radius, w):
    for i, j in SPATIAL_PLANES:
        points = np.zeros((len(ANGLE), 4))
        points[:, i] = radius * np.cos(ANGLE)
        points[:, j] = radius * np.sin(ANGLE)
        points[:, 3] = w
        yield points


def _level_hoops(time, state):
    traces = []
    for fraction, level, opacity in ((1., .56, .77), (.72, .31, .51)):
        w = fraction * state.peak_w
        relative_axis_density = _w_density(w, time) / _w_density(state.peak_w, time)
        radius = state.spread * np.sqrt(np.log(relative_axis_density / level))
        for sign, ink in ((1, 1), (-1, 3)):
            traces.extend(Trace(points, ink=ink, weight=0.93, opacity=opacity)
                          for points in _xyz_rings(radius, sign * w))
    return traces


def _node_guides(state):
    side = 1.37 * state.spread
    frame = []
    for i, j in SPATIAL_PLANES:
        for fixed in np.linspace(-side, side, 5):
            for u, v in ((i, j), (j, i)):
                points = np.zeros((2, 4))
                points[:, u] = (-side, side)
                points[:, v] = fixed
                frame.append(Trace(points, ink=0, weight=.68, opacity=.32))
    # These rings are the mixed density's half-maximum contour on W=0.
    radius = state.spread * np.sqrt(np.log(2))
    frame.extend(Trace(points, ink=4, weight=1.25, opacity=.71)
                 for points in _xyz_rings(radius, 0.))
    return frame


def _flow_glyphs(time, state):
    directions = np.array([
        [1., 0., 0.], [0., 1., 0.], [0., 0., 1.],
        [-1., 0., 0.], [0., -1., 0.], [0., 0., -1.],
    ])
    w_values = np.r_[.67 * state.peak_w, 1.19 * state.peak_w]
    anchors = np.concatenate([
        np.column_stack((state.spread * directions * r, np.full(6, sign * w)))
        for r, w in zip((.72, .93), w_values, strict=True)
        for sign in (1, -1)
    ])
    density, current = probability_current(anchors, time)
    velocity = current / density[:, None]
    result = []
    for anchor, v in zip(anchors, velocity, strict=True):
        speed = float(np.linalg.norm(v))
        delta = v * min(.22, .31 / max(speed, 1e-14))
        direction = v / max(speed, 1e-14)
        arm = np.eye(4)[int(np.argmin(np.abs(direction)))].copy()
        arm -= np.dot(arm, direction) * direction
        arm *= .23 * np.linalg.norm(delta) / np.linalg.norm(arm)
        tip = anchor + delta
        collar = tip - .32 * delta
        points = np.array([anchor, tip, collar + arm, tip, collar - arm])
        # Drawing the displaced tip must never suggest passage through W=0.
        if np.any(points[:, 3] * anchor[3] <= 0):
            raise ValueError("A current glyph crossed the nodal hyperplane")
        result.append(Trace(points, ink=2, weight=1.38, opacity=.92))
    return result


def make_wave_field(phase):
    time = END_TIME * float(phase)
    state = _profile(time)
    traces = [
        *_node_guides(state),
        *_level_hoops(time, state),
        *_probability_cloud(time, state),
        *_flow_glyphs(time, state),
    ]
    # Use the actual axial peaks as linked keypoints, in source coordinates.
    for sign, ink in ((1, 1), (-1, 3)):
        point = np.array([[0., 0., 0., sign * state.peak_w]])
        traces.append(Trace(point, ink=ink, mode="points", weight=2.6, opacity=.99))
    return tuple(traces)


STUDIES = (
    Study(
        id="four-dimensional-wave-field",
        title="The Vanishing Sheet",
        subtitle="Two dispersing amplitudes shape an entire four-dimensional probability field",
        category="Fields and clouds",
        axes=("Spatial x", "Spatial y", "Spatial z", "Spatial w"),
        description=(
            "The teal and violet halves sample the probability density at positive and negative w. "
            "Their thin hoops are actual fixed-w sections of instantaneous density levels. "
            "Time runs from 0 to .95 with σ=.72 and centers at w=±1.10. It drives the field rather "
            "than serving as a spatial coordinate. The blue grid marks the exact empty coherent "
            "node at w=0. Pale-yellow rings show a half-maximum density contour within the same "
            "plane for a separate incoherent mixture, which remains positive there. Amber arrows "
            "show scaled local probability velocity j/ρ away from the node. Point positions sample "
            "the distribution by quantile and do not imply individual classical particle paths."
        ),
        formula="i∂ₜψ=−½Δ₄ψ   ·   ψ=(g₊−g₋)/√(2(1−e^(−a²/σ²)))   ·   |ψ|² shapes the field",
        invariant="The exact odd wave has unit total probability, a node at w=0, and zero current through that plane.",
        layer_labels=("Nodal plane w=0", "Coherent field, w>0", "Current velocity j/ρ",
                      "Coherent field, w<0", "Incoherent control at w=0"),
        film_fit_to_lines=True,
        make=make_wave_field,
        camera=(2.60, .48),
    ),
)


def check_wave_field():
    """Numerically check the closed form, symmetry, control, and rendered family."""
    from .scene import validate_study

    xyz = np.array([[0., 0., 0.], [.30, -.40, .52], [-.35, -.27, .19]])
    node = np.column_stack((xyz, np.zeros(3)))
    off_plane = np.column_stack((xyz, [.40, .91, 1.25]))
    reflect = np.array([1., 1., 1., -1.])
    h = 1e-5
    for time in np.linspace(0, END_TIME, 9):
        state = _profile(float(time))
        assert abs(state.positive_mass - .5) < 1e-11
        assert np.array_equal(amplitude(node, time), np.zeros(3, dtype=complex))
        assert np.all(companion_density(node, time) > 0)
        density, flux = probability_current(node, time)
        assert not np.any(density) and not np.any(flux)
        assert np.allclose(amplitude(off_plane * reflect, time), -amplitude(off_plane, time))
        assert np.all(np.abs(amplitude(off_plane, time)) > 0)
        time_derivative = (amplitude(off_plane, time+h) - amplitude(off_plane, time-h)) / (2*h)
        laplacian = sum((amplitude(off_plane+h*axis, time) - 2*amplitude(off_plane, time)
                         + amplitude(off_plane-h*axis, time)) / h**2 for axis in np.eye(4))
        assert np.allclose(1j*time_derivative, -.5*laplacian, rtol=4e-6, atol=4e-7)
        density_derivative = (probability_current(off_plane,time+h)[0]
                              - probability_current(off_plane,time-h)[0]) / (2*h)
        divergence = sum((probability_current(off_plane+h*axis,time)[1][:,j]
                          - probability_current(off_plane-h*axis,time)[1][:,j]) / (2*h)
                         for j,axis in enumerate(np.eye(4)))
        assert np.allclose(density_derivative + divergence, 0, atol=2e-8)
        halo = next(_xyz_rings(state.spread * np.sqrt(np.log(2)), 0.))
        peak = companion_density(np.zeros((1, 4)), time)[0]
        assert np.allclose(companion_density(halo, time) / peak, .5)
    validate_study(STUDIES[0])


if __name__ == "__main__":
    check_wave_field()
    print("Four-dimensional Schrödinger evolution, probability, node, flux, and mixed control verified.")
