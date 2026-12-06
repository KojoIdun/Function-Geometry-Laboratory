"""Three four-coordinate views of deterministic dynamical systems."""

from dataclasses import dataclass
from functools import lru_cache
from math import acos, cos, pi, sin, sqrt
from typing import Callable

import numpy as np
from scipy.integrate import solve_ivp

from .scene import Study, Trace


@dataclass(frozen=True)
class Orbit:
    """Fixed samples for context and a continuous evaluator for the marker."""

    times: np.ndarray
    points: np.ndarray
    evaluate: Callable[[float], np.ndarray]

    def trail(self, time, duration, head):
        first, last = np.searchsorted(self.times, [time - duration, time])
        return np.vstack((self.points[first:last], head))


def _orbit(samples, evaluate):
    points = evaluate(samples)
    if points.shape != (len(samples), 4) or not np.isfinite(points).all():
        raise ValueError("Expected a finite set of four-coordinate trajectory samples.")
    samples.setflags(write=False)
    points.setflags(write=False)
    return Orbit(samples, points, evaluate)


def _integrate(field, start, end, *, rtol=2e-10, atol=2e-12):
    result = solve_ivp(
        field,
        (0, end),
        start,
        method="DOP853",
        rtol=rtol,
        atol=atol,
        dense_output=True,
    )
    if not result.success or result.sol is None:
        raise RuntimeError(f"Trajectory integration failed: {result.message}")
    return result.sol


def _follow(orbit, time, duration, ink, *, background=0.34):
    head = orbit.evaluate(time)
    trail = orbit.trail(time, duration, head)
    traces = [Trace(points=orbit.points, ink=ink, opacity=background, weight=0.8)]
    if len(trail) > 1:
        traces.append(Trace(points=trail, ink=ink, opacity=0.96, weight=1.8))
    traces.append(Trace(points=head[None, :], ink=ink, mode="points", weight=3.9))
    return traces


LORENZ_SIGMA = 10.0
LORENZ_RHO = 28.0
LORENZ_BETA = 8.0 / 3.0
LORENZ_TRANSIENT = 9.0
LORENZ_DURATION = 34.0


def _lorenz_field(_time, state):
    x, y, z = state
    return (
        LORENZ_SIGMA * (y - x),
        x * (LORENZ_RHO - z) - y,
        x * y - LORENZ_BETA * z,
    )


@lru_cache(maxsize=1)
def _lorenz_orbit():
    solve = _integrate(_lorenz_field, [1.0, 1.0, 1.0], LORENZ_TRANSIENT + LORENZ_DURATION)

    def evaluate(time):
        clock = np.asarray(time, dtype=float)
        state = np.moveaxis(solve(clock + LORENZ_TRANSIENT), 0, -1)
        return np.concatenate((state, clock[..., None]), axis=-1)

    result = _orbit(np.linspace(0.0, LORENZ_DURATION, 1851), evaluate)
    x = result.points[:, 0]
    if np.min(x) >= -4 or np.max(x) <= 4:
        raise RuntimeError("The Lorenz observation window should visit both lobes.")
    return result


def _make_lorenz(phase):
    time = phase * LORENZ_DURATION
    orbit = _lorenz_orbit()
    traces = _follow(orbit, time, 5.0, 0, background=0.43)
    center = sqrt(LORENZ_BETA * (LORENZ_RHO - 1.0))
    lobe_centers = np.array(
        [
            [center, center, LORENZ_RHO - 1.0, time],
            [-center, -center, LORENZ_RHO - 1.0, time],
        ]
    )
    traces.append(Trace(points=lobe_centers, ink=3, mode="points", opacity=0.66, weight=1.9))
    return tuple(traces)


PENDULUM_DURATION = 34.0


def _pendulum_field(_time, state):
    theta1, theta2, omega1, omega2 = state
    difference = theta1 - theta2
    c, s = cos(difference), sin(difference)
    first = -2.0 * sin(theta1) - s * omega2**2
    second = -sin(theta2) + s * omega1**2
    determinant = 2.0 - c**2
    return (
        omega1,
        omega2,
        (first - c * second) / determinant,
        (2.0 * second - c * first) / determinant,
    )


def _pendulum_energy(points):
    theta1, theta2, omega1, omega2 = points.T
    return (
        omega1**2
        + 0.5 * omega2**2
        + np.cos(theta1 - theta2) * omega1 * omega2
        - 2.0 * np.cos(theta1)
        - np.cos(theta2)
    )


@lru_cache(maxsize=1)
def _pendulum_orbits():
    theta1, theta2 = 1.52, 0.20
    neighbor_theta2 = 0.22
    neighbor_theta1 = acos(cos(theta1) + (cos(theta2) - cos(neighbor_theta2)) / 2.0)
    starts = ([theta1, theta2, 0.0, 0.0], [neighbor_theta1, neighbor_theta2, 0.0, 0.0])
    energy = _pendulum_energy(np.array(starts))
    if np.ptp(energy) > 1e-13:
        raise RuntimeError("The paired pendulum launches must lie on the same energy level.")
    times = np.linspace(0.0, PENDULUM_DURATION, 1061)
    orbits = []
    for start in starts:
        solve = _integrate(_pendulum_field, start, PENDULUM_DURATION)

        def evaluate(time, solve=solve):
            return solve(time).T

        orbit = _orbit(times, evaluate)
        if np.max(np.abs(_pendulum_energy(orbit.points) - energy[0])) > 1e-7:
            raise RuntimeError("Double-pendulum energy drift exceeds the display tolerance.")
        orbits.append(orbit)
    return tuple(orbits)


def _make_pendulum(phase):
    time = phase * PENDULUM_DURATION
    first, second = _pendulum_orbits()
    bridge = np.stack((first.evaluate(time), second.evaluate(time)))
    return (
        *_follow(first, time, 4.25, 0, background=0.27),
        *_follow(second, time, 4.25, 2, background=0.25),
        Trace(points=bridge, ink=3, opacity=0.61, weight=0.95),
    )


TORUS_RADIUS = 1.0 / sqrt(2.0)
TORUS_OFFSET = 0.37
TORUS_DURATION = 14.0 * pi


def _torus_coordinates(theta, phi):
    theta, phi = np.broadcast_arrays(theta, phi)
    return TORUS_RADIUS * np.stack((np.cos(theta), np.sin(theta), np.cos(phi), np.sin(phi)), axis=-1)


@lru_cache(maxsize=1)
def _torus_orbit():
    def evaluate(time):
        time = np.asarray(time)
        return _torus_coordinates(time, sqrt(2.0) * time + TORUS_OFFSET)

    orbit = _orbit(np.linspace(0.0, TORUS_DURATION, 1451), evaluate)
    squared = orbit.points**2
    if not (
        np.allclose(squared[:, :2].sum(axis=1), 0.5)
        and np.allclose(squared[:, 2:].sum(axis=1), 0.5)
    ):
        raise RuntimeError("The torus trajectory has departed from a defining radius.")
    return orbit


@lru_cache(maxsize=1)
def _torus_grid():
    parameter = np.linspace(0.0, 2.0 * pi, 65)
    phases = np.arange(6) * pi / 3.0
    return tuple(
        [Trace(points=_torus_coordinates(parameter, phi), ink=1, opacity=0.23, weight=0.7) for phi in phases]
        + [Trace(points=_torus_coordinates(theta, parameter), ink=2, opacity=0.20, weight=0.7) for theta in phases]
    )


def _make_torus(phase):
    time = phase * TORUS_DURATION
    theta, phi = time, sqrt(2.0) * time + TORUS_OFFSET
    parameter = np.linspace(0.0, 2.0 * pi, 97)
    first_angles = np.unique(np.append(parameter, theta % (2.0 * pi)))
    second_angles = np.unique(np.append(parameter, phi % (2.0 * pi)))
    first_circle = Trace(points=_torus_coordinates(first_angles, phi), ink=1, opacity=0.82, weight=1.3)
    second_circle = Trace(points=_torus_coordinates(theta, second_angles), ink=2, opacity=0.76, weight=1.3)
    return (
        *_torus_grid(),
        first_circle,
        second_circle,
        *_follow(_torus_orbit(), time, 5.0, 0, background=0.37),
    )


STUDIES = (
    Study(
        id="lorenz-flow",
        title="Lorenz flow",
        subtitle="One orbit with the observation clock as a fourth coordinate",
        category="Dynamics",
        axes=("State x", "State y", "State z", "Elapsed clock t"),
        description=(
            "Follow one numerical orbit from (1, 1, 1) after a nine-unit transient. "
            "The bright moving head and its recent trail sit on the full trajectory. "
            "Two smaller points locate the nonzero equilibria at the current clock value. "
            "The Lorenz dynamics has three state variables. Add elapsed time to separate visits "
            "that overlap spatially. Display axes are independently scaled."
        ),
        formula="ẋ=10(y−x), ẏ=x(28−z)−y, ż=xy−(8/3)z, ṫ=1",
        invariant=(
            "The exact flow has constant divergence −41/3, so infinitesimal volumes "
            "in state space contract by exp(−41t/3). The displayed finite orbit is numerical "
            "and cannot by itself establish chaos."
        ),
        make=_make_lorenz,
        scales=(20.0, 25.0, 23.0, 16.0),
        camera=(0.37, 0.39),
    ),
    Study(
        id="double-pendulum",
        title="Double pendulum",
        subtitle="Two nearby launches on one energy level of a four-state system",
        category="Dynamics",
        axes=("Angle θ₁ (rad)", "Angle θ₂ (rad)", "Rate ω₁", "Rate ω₂"),
        description=(
            "Two identical point masses hang from two massless rods of equal length. "
            "Each curve displays the two link angles measured from the downward vertical "
            "and both angular rates. Time advances the two highlighted states together "
            "and is a parameter outside the four axes. The thin connection pairs simultaneous "
            "states. It is a comparison segment and does not represent a traversed path. "
            "The rate axes use the nondimensional clock τ=t√(g/ℓ). Angles and rates have independent display scales."
        ),
        formula=(
            "θ˙=ω, Δ=θ₁−θ₂, "
            "[[2, cos Δ], [cos Δ, 1]] ω˙ "
            "= (−2 sin θ₁−ω₂² sin Δ, −sin θ₂+ω₁² sin Δ)"
        ),
        invariant=(
            "In units mgℓ, E=ω₁²+ω₂²/2+cos(θ₁−θ₂)ω₁ω₂−2 cos θ₁−cos θ₂ is constant. "
            "The launches adjust θ₁ to offset a 0.02-radian change in θ₂, giving equal "
            "starting energies below −1. The second link pointing upward has potential at least −1, "
            "and the first pointing upward has potential at least 1. Nonnegative kinetic energy "
            "therefore keeps both angles within their initial angular chart. The sampled curves "
            "are tested for energy drift."
        ),
        make=_make_pendulum,
        scales=(1.75, 2.65, 1.8, 2.7),
        camera=(0.52, 0.33),
    ),
    Study(
        id="clifford-torus-flow",
        title="Clifford torus flow",
        subtitle="Two independent phases move on the intersection of two cylinders in four dimensions",
        category="Dynamics",
        axes=("First cosine x", "First sine y", "Second cosine z", "Second sine w"),
        description=(
            "The wire grid holds one phase fixed on each circle. Two highlighted circles "
            "carry the current phase values and intersect at the moving point. A dim trajectory "
            "shows the finite observation interval. When a projection collapses one circle family, "
            "change the retained coordinates to recover the hidden phase."
        ),
        formula="(x,y,z,w)=2^(−1/2)(cos t, sin t, cos(√2t+0.37), sin(√2t+0.37))",
        invariant=(
            "Both circle radii remain 1/√2, so x²+y²=z²+w²=1/2. A positive return time "
            "would require t and √2t to be integer multiples of 2π simultaneously, "
            "which is impossible. Irrational winding is dense on the torus in the "
            "infinite-time limit. The finite traced segment illustrates that flow."
        ),
        make=_make_torus,
        scales=(1.0, 1.0, 1.0, 1.0),
        camera=(0.57, 0.46),
    ),
)
