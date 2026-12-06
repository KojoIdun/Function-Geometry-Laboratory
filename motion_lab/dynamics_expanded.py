"""Six motion studies with discrete, conservative and dissipative dynamics."""

from functools import lru_cache
from math import pi, sin, sqrt

import numpy as np
from scipy.integrate import solve_ivp

from .scene import Study, Trace


TAU = 2.0 * pi


def _sample_orbit(field, launch, stop, *, rtol=2e-10, atol=2e-12):
    result = solve_ivp(field, (0.0, stop), launch, rtol=rtol, atol=atol, method="DOP853", dense_output=True)
    if not result.success or result.sol is None:
        raise RuntimeError(f"Could not integrate the motion study: {result.message}")
    return result.sol


def _time_trail(times, points, now, head, duration, ink, *, weight=1.8):
    first, last = np.searchsorted(times, [now - duration, now])
    if first == last:
        return ()
    tail = np.vstack((points[first:last], head))
    return (Trace(points=tail, ink=ink, weight=weight, opacity=0.96),)


def _head(points, ink, *, weight=3.7):
    return Trace(points=np.asarray(points).reshape(-1, 4), ink=ink, mode="points", weight=weight)


def _torus_pair(theta, momentum):
    q, p = np.broadcast_arrays(theta, momentum)
    return np.stack((np.cos(q), np.sin(q), np.cos(p), np.sin(p)), axis=-1)


STANDARD_K = 1.20
STANDARD_STEPS = 850


def _standard_step(theta, momentum):
    p = (momentum + STANDARD_K * sin(theta)) % TAU
    q = (theta + p) % TAU
    return q, p


@lru_cache(maxsize=1)
def _standard_data():
    launches = ((pi + 0.24, 0.09), (0.043, 0.019))
    results = []
    for launch in launches:
        q, p = launch
        orbit = [launch]
        for _ in range(STANDARD_STEPS):
            q, p = _standard_step(q, p)
            orbit.append((q, p))
        nodes = np.asarray(orbit)
        q, p = nodes[1:].T
        old_q = (q - p) % TAU
        old_p = (p - STANDARD_K * np.sin(old_q)) % TAU
        error = np.exp(1j * np.c_[old_q, old_p]) - np.exp(1j * nodes[:-1])
        if np.max(np.abs(error)) > 2e-12:
            raise RuntimeError("A standard-map branch failed its inverse-step check.")
        results.append(_torus_pair(nodes[:, 0], nodes[:, 1]))
    angle = np.linspace(0, TAU, 57)
    grid = tuple(
        [Trace(points=_torus_pair(angle, base), ink=3, opacity=0.17, weight=0.62) for base in (0, pi)]
        + [Trace(points=_torus_pair(base, angle), ink=3, opacity=0.17, weight=0.62) for base in (0, pi)]
    )
    anchors = _torus_pair([pi, 0.0], [0.0, 0.0])
    return tuple(results), grid, anchors


def _make_standard(phase):
    orbits, grid, anchors = _standard_data()
    n = int(phase * STANDARD_STEPS)
    traces = [*grid]
    for points, ink in zip(orbits, (0, 2), strict=True):
        traces.append(Trace(points=points, ink=ink, mode="points", weight=0.9, opacity=0.30))
        if n:
            traces.append(Trace(points=points[max(0, n - 16):n + 1], ink=ink, weight=1.15, opacity=0.72))
        traces.append(_head(points[n], ink))
    traces.append(Trace(points=anchors, ink=4, mode="points", weight=2.0, opacity=0.75))
    return tuple(traces)


HENON_A = 1.4
HENON_B = 0.3
HENON_SAMPLES = 2350


@lru_cache(maxsize=1)
def _henon_data():
    history = [0.0, 0.12]
    burn = 160
    for _ in range(burn + HENON_SAMPLES + 3):
        history.append(1.0 - HENON_A * history[-1] ** 2 + HENON_B * history[-2])
    nodes = np.lib.stride_tricks.sliding_window_view(np.array(history), 4)[burn:burn + HENON_SAMPLES, ::-1].copy()
    forecast = 1.0 - HENON_A * nodes[:-1, 0] ** 2 + HENON_B * nodes[:-1, 1]
    if not np.allclose(forecast, nodes[1:, 0], rtol=0, atol=5e-15):
        raise RuntimeError("A Hénon delay row does not agree with the next map state.")
    # The two newest samples determine all four through inverse iteration.
    old = (nodes[:, 0] - 1.0 + HENON_A * nodes[:, 1] ** 2) / HENON_B
    older = (nodes[:, 1] - 1.0 + HENON_A * nodes[:, 2] ** 2) / HENON_B
    if not (np.allclose(old, nodes[:, 2]) and np.allclose(older, nodes[:, 3])):
        raise RuntimeError("The recorded Hénon delay is inconsistent with its inverse.")
    return nodes


def _make_henon(phase):
    points = _henon_data()
    n = int(phase * (len(points) - 1))
    traces = [Trace(points=points, ink=1, mode="points", weight=0.92, opacity=0.32)]
    if n:
        traces.append(Trace(points=points[max(0, n - 18):n + 1], ink=0, weight=1.25, opacity=0.77))
    traces.append(_head(points[n], 4))
    return tuple(traces)


CHOREO_PERIOD = 6.32591398


def _three_body_field(_time, state):
    positions, speeds = state[:6].reshape(3, 2), state[6:].reshape(3, 2)
    displacement = positions[None, :, :] - positions[:, None, :]
    squared = np.sum(displacement**2, axis=-1)
    np.fill_diagonal(squared, np.inf)
    accelerations = np.sum(displacement * squared[..., None] ** -1.5, axis=1)
    return np.r_[speeds.ravel(), accelerations.ravel()]


def _jacobi_configuration(state):
    positions = np.asarray(state)[..., :6].reshape(*np.shape(state)[:-1], 3, 2)
    body1, body2, body3 = np.moveaxis(positions, -2, 0)
    u = (body2 - body1) / sqrt(2.0)
    v = sqrt(2.0 / 3.0) * (body3 - (body1 + body2) / 2.0)
    return np.concatenate((u, v), axis=-1)


@lru_cache(maxsize=1)
def _three_body():
    positions = np.array([[-0.97000436, 0.24308753], [0.97000436, -0.24308753], [0.0, 0.0]])
    velocities = np.array([[0.466203685, 0.43236573], [0.466203685, 0.43236573], [-0.93240737, -0.86473146]])
    launch = np.r_[positions.ravel(), velocities.ravel()]
    solve = _sample_orbit(_three_body_field, launch, CHOREO_PERIOD, rtol=8e-12, atol=5e-13)
    times = np.linspace(0.0, CHOREO_PERIOD, 1537)
    states = solve(times).T
    position = states[:, :6].reshape(-1, 3, 2)
    velocity = states[:, 6:].reshape(-1, 3, 2)
    i, j = np.triu_indices(3, 1)
    separations = np.linalg.norm(position[:, i] - position[:, j], axis=-1)
    energy = 0.5 * np.sum(velocity**2, axis=(1, 2)) - np.sum(1.0 / separations, axis=1)
    angular_momentum = np.sum(position[..., 0] * velocity[..., 1] - position[..., 1] * velocity[..., 0], axis=1)
    if np.min(separations) < 0.35:
        raise RuntimeError("The figure-eight preview is too close to a binary collision.")
    if np.ptp(energy) > 2e-8 or np.ptp(angular_momentum) > 5e-9:
        raise RuntimeError("The three-body trajectory exceeds the allowed diagnostic drift.")
    if max(np.max(np.abs(position.sum(axis=1))), np.max(np.abs(velocity.sum(axis=1)))) > 2e-10:
        raise RuntimeError("The trajectory unexpectedly leaves the zero center-of-mass frame.")
    if np.linalg.norm(states[-1] - launch) > 2e-5:
        raise RuntimeError("The approximate figure-eight return exceeds the preview tolerance.")
    probes = times[::16]
    body_shift = solve((probes + CHOREO_PERIOD / 3.0) % CHOREO_PERIOD).T[:, :6].reshape(-1, 3, 2)
    body_base = position[::16]
    errors = [np.max(np.abs(body_shift - np.roll(body_base, direction, axis=1))) for direction in (-1, 1)]
    if min(errors) > 2e-5:
        raise RuntimeError("The one-third period shift does not match a cyclic relabeling.")
    relative = _jacobi_configuration(states)
    if not np.allclose(np.sum(relative**2, axis=1), np.sum(position**2, axis=(1, 2))):
        raise RuntimeError("The relative coordinates should preserve the centered mass moment.")
    return times, relative, solve


def _make_choreography(phase):
    times, points, solve = _three_body()
    t = CHOREO_PERIOD * phase
    primary = _jacobi_configuration(solve(t))
    shifted_t = (t + CHOREO_PERIOD * np.array([1.0, 2.0]) / 3.0) % CHOREO_PERIOD
    shifted = _jacobi_configuration(solve(shifted_t).T)
    cuts = [0, 512, 1024, 1536]
    traces = [
        Trace(points=points[a:b + 1], ink=ink, weight=0.92, opacity=0.43)
        for a, b, ink in zip(cuts[:-1], cuts[1:], [0, 1, 2], strict=True)
    ]
    traces.extend(_time_trail(times, points, t, primary, 0.72, 0))
    traces.extend((_head(primary, 0), _head(shifted[0], 1, weight=2.7), _head(shifted[1], 2, weight=2.7)))
    return tuple(traces)


SYNC_COUPLING = 0.82
SYNC_FREQUENCY = 2.1
SYNC_DURATION = 12.5


def _coupled_cycles(coupling):
    def field(_time, state):
        oscillators = state.reshape(2, 2)
        norms = np.sum(oscillators**2, axis=1)
        rotated = np.column_stack((-oscillators[:, 1], oscillators[:, 0]))
        return (
            (1.0 - norms[:, None]) * oscillators
            + SYNC_FREQUENCY * rotated
            + coupling * (oscillators[::-1] - oscillators)
        ).ravel()

    return field


@lru_cache(maxsize=1)
def _synchronization():
    start = [1.40, 0.22, -0.14, 0.65]
    times = np.linspace(0.0, SYNC_DURATION, 1025)
    coupled = _sample_orbit(_coupled_cycles(SYNC_COUPLING), start, SYNC_DURATION)
    control = _sample_orbit(_coupled_cycles(0.0), start, SYNC_DURATION)
    joined = coupled(times).T
    separate = control(times).T
    difference = np.linalg.norm(joined[:, :2] - joined[:, 2:], axis=1)
    bound = difference[0] * np.exp(-(2 * SYNC_COUPLING - 1) * times)
    if np.any(difference > bound + 1e-8):
        raise RuntimeError("The calculated dynamics violate the synchronization bound.")
    first = separate[:, 0] + 1j * separate[:, 1]
    second = separate[:, 2] + 1j * separate[:, 3]
    rel = first * np.conj(second) / (np.abs(first) * np.abs(second))
    if not np.allclose(rel, rel[0], atol=1e-8):
        raise RuntimeError("The reference oscillators should retain their relative phase.")
    angle = np.linspace(0, TAU, 145)
    diagonal = np.column_stack((np.cos(angle), np.sin(angle), np.cos(angle), np.sin(angle)))
    return times, joined, separate, coupled, control, diagonal


def _make_synchronization(phase):
    times, joined, separate, coupled, control, diagonal = _synchronization()
    time = SYNC_DURATION * phase
    connected_head, independent_head = coupled(time), control(time)
    return (
        Trace(points=diagonal, ink=1, opacity=0.49, weight=0.92),
        Trace(points=joined, ink=0, opacity=0.41, weight=0.88),
        Trace(points=separate, ink=2, opacity=0.31, weight=0.8),
        *_time_trail(times, joined, time, connected_head, 1.35, 0),
        *_time_trail(times, separate, time, independent_head, 1.35, 2),
        _head(connected_head, 0),
        _head(independent_head, 2),
    )


DUFFING_HALF_WINDOW = 7.0
DUFFING_PHASE_RATE = 1.44


def _separatrix(time, polarity):
    t = np.asarray(time)
    x = polarity * sqrt(2.0) / np.cosh(t)
    momentum = -x * np.tanh(t)
    return np.stack((x, momentum, np.cos(DUFFING_PHASE_RATE * t), np.sin(DUFFING_PHASE_RATE * t)), axis=-1)


@lru_cache(maxsize=1)
def _duffing_data():
    times = np.linspace(-DUFFING_HALF_WINDOW, DUFFING_HALF_WINDOW, 751)
    branches = (_separatrix(times, 1.0), _separatrix(times, -1.0))
    for points in branches:
        x, p, u, v = points.T
        energy = p**2 / 2.0 - x**2 / 2.0 + x**4 / 4.0
        if np.max(np.abs(energy)) > 2e-15 or not np.allclose(u**2 + v**2, 1.0):
            raise RuntimeError("The exact Duffing branch failed an invariant check.")
    angles = np.linspace(0, TAU, 129)
    periodic = np.column_stack((np.zeros((len(angles), 2)), np.cos(angles), np.sin(angles)))
    return times, branches, periodic


def _make_duffing(phase):
    times, branches, periodic = _duffing_data()
    t = (2.0 * phase - 1.0) * DUFFING_HALF_WINDOW
    traces = [Trace(points=periodic, ink=1, opacity=0.58, weight=0.92)]
    for polarity, ink, points in zip((1.0, -1.0), (0, 3), branches, strict=True):
        current = _separatrix(t, polarity)
        traces.append(Trace(points=points, ink=ink, opacity=0.39, weight=0.87))
        traces.extend(_time_trail(times, points, t, current, 1.45, ink))
        traces.append(_head(current, ink))
    companion = [0.0, 0.0, np.cos(DUFFING_PHASE_RATE * t), np.sin(DUFFING_PHASE_RATE * t)]
    traces.append(_head(companion, 1, weight=2.9))
    return tuple(traces)


LOGISTIC_START = 2.70
LOGISTIC_END = 4.00
LOGISTIC_BURN = 340
LOGISTIC_SAMPLE = 28
LOGISTIC_PERIOD_TWO_END = 1.0 + sqrt(6.0)


def _logistic_records(parameter, iterations):
    r = np.asarray(parameter)
    history = [np.full_like(r, 0.37, dtype=float)]
    for _ in range(iterations):
        x = history[-1]
        history.append(r * x * (1.0 - x))
    series = np.stack(history)
    delays = np.stack((series[2:], series[1:-1], series[:-2]), axis=-1)
    return np.concatenate((delays, np.broadcast_to(r, delays.shape[:-1])[..., None]), axis=-1)


def _logistic_two_cycle(r):
    displacement = np.sqrt((r - 3.0) * (r + 1.0))
    return (r + 1.0 + displacement) / (2.0 * r), (r + 1.0 - displacement) / (2.0 * r)


@lru_cache(maxsize=1)
def _bifurcation_survey():
    r = np.linspace(LOGISTIC_START, LOGISTIC_END, 91)
    survey = _logistic_records(r, LOGISTIC_BURN + LOGISTIC_SAMPLE)[-LOGISTIC_SAMPLE:].reshape(-1, 4)
    if np.min(survey[:, :3]) < 0.0 or np.max(survey[:, :3]) > 1.0:
        raise RuntimeError("The logistic orbit escaped the invariant population interval.")
    branch_r = np.linspace(LOGISTIC_START, LOGISTIC_END, 111)
    fixed = 1.0 - 1.0 / branch_r
    fixed_line = np.column_stack((fixed, fixed, fixed, branch_r))
    branch_two = []
    interval_specs = ((3.0, LOGISTIC_PERIOD_TWO_END, 0.73), (LOGISTIC_PERIOD_TWO_END, LOGISTIC_END, 0.33))
    for lower, upper, opacity in interval_specs:
        r = np.linspace(lower, upper, 68)
        hi, lo = _logistic_two_cycle(r)
        if not (np.allclose(r * hi * (1.0 - hi), lo) and np.allclose(r * lo * (1.0 - lo), hi)):
            raise RuntimeError("The algebraic period-two branch failed a cycle check.")
        branch_two.extend(
            [
                Trace(points=np.column_stack((hi, lo, hi, r)), ink=2, opacity=opacity, weight=0.85),
                Trace(points=np.column_stack((lo, hi, lo, r)), ink=2, opacity=opacity, weight=0.85),
            ]
        )
    return (
        Trace(points=survey, ink=3, mode="points", opacity=0.31, weight=0.9),
        Trace(points=fixed_line, ink=1, opacity=0.70, weight=0.93),
        *branch_two,
    )


def _make_bifurcation(phase):
    r = LOGISTIC_START + phase * (LOGISTIC_END - LOGISTIC_START)
    selected = _logistic_records(r, LOGISTIC_BURN + 54)[-54:]
    n = int(phase * (len(selected) - 1))
    r_fixed = 1.0 - 1.0 / r
    return (
        *_bifurcation_survey(),
        Trace(points=selected, ink=0, mode="points", opacity=0.83, weight=1.45),
        _head(selected[n], 0),
        _head([r_fixed, r_fixed, r_fixed, r], 1, weight=2.25),
    )


STUDIES = (
    Study(
        id="standard-map",
        title="Kicks and islands",
        subtitle="The area-preserving standard map on an embedded phase torus",
        category="Dynamics",
        axes=("cos θ", "sin θ", "cos p", "sin p"),
        description=(
            "Follow two launches in the same periodically wrapped map. Blue starts near the "
            "elliptic fixed point at (π,0). Orange starts near the hyperbolic fixed point at (0,0). "
            "The two pinned marks locate those exact fixed points. Recent connecting chords join "
            "consecutive iterates and serve as visual guides between discrete states."
        ),
        formula="pₙ₊₁=pₙ+1.20 sin θₙ, θₙ₊₁=θₙ+pₙ₊₁, with both values reduced modulo 2π",
        invariant=(
            "A kick followed by a drift has Jacobian determinant one, so the map preserves the "
            "angle–momentum area on the torus. The fixed-point derivative has trace 2−1.20 at θ=π "
            "and trace 2+1.20 at θ=0, giving elliptic and hyperbolic linearizations. Finite dots "
            "suggest transport patterns without certifying the boundary of an invariant island."
        ),
        make=_make_standard,
        camera=(0.67, 0.29),
    ),
    Study(
        id="henon-delay",
        title="Memory of the Hénon map",
        subtitle="A dissipative orbit viewed through four actual time delays",
        category="Dynamics",
        axes=("xₙ", "xₙ₋₁", "xₙ₋₂", "xₙ₋₃"),
        description=(
            "Each dot records four successive positions, newest first, after discarding the first "
            "160 recorded delay rows. The bright mark advances one recurrence index at a time. "
            "Two newest samples already determine the state and the earlier values can be "
            "reconstructed because the memory coefficient is nonzero."
        ),
        formula="xₙ₊₁=1−1.4xₙ²+0.3xₙ₋₁",
        invariant=(
            "The two-state map (x,y)↦(1−1.4x²+0.3y,x) reverses orientation and scales signed area by "
            "−0.3 each step. Solving this recurrence for y reconstructs previous delays. Four recorded "
            "coordinates therefore do not create four independent state variables. The point cloud is "
            "a numerical observation and does not establish a fractal dimension."
        ),
        make=_make_henon,
        camera=(0.41, 0.41),
    ),
    Study(
        id="three-body-choreography",
        title="Three bodies, one figure eight",
        subtitle="The classical equal-mass choreography in relative configuration space",
        category="Dynamics",
        axes=("Jacobi uₓ", "Jacobi uᵧ", "Jacobi vₓ", "Jacobi vᵧ"),
        description=(
            "One mark represents all three planar positions at once after removing the center of mass. "
            "The following marks read the same integrated trajectory one third and two thirds of an "
            "approximate period later. In ordinary position space each body follows nearly the same "
            "figure eight with a phase offset. Here the orbit lives in four mass-weighted Jacobi "
            "configuration coordinates. Its velocities are integrated and remain outside the drawing."
        ),
        formula=(
            "G=m=1, r̈ᵢ=Σⱼ≠ᵢ(rⱼ−rᵢ)/‖rⱼ−rᵢ‖³, "
            "u=(r₂−r₁)/√2, v=√(2/3)(r₃−(r₁+r₂)/2)"
        ),
        invariant=(
            "Newton's pair forces conserve total energy, linear momentum and angular momentum. "
            "The numerical trajectory is tested for conservation drift, near collisions and return "
            "error. A separate check compares a one-third-period shift with a cyclic relabeling. "
            "This playback uses rounded published initial conditions "
            "for the known choreography and takes its period to be approximately 6.325914."
        ),
        make=_make_choreography,
        camera=(0.61, 0.32),
    ),
    Study(
        id="coupled-limit-cycles",
        title="When two cycles agree",
        subtitle="Coupled complex oscillators approach a diagonal limit cycle",
        category="Dynamics",
        axes=("Re z₁", "Im z₁", "Re z₂", "Im z₂"),
        description=(
            "The two paths begin at the same pair of complex states. The blue experiment couples "
            "the oscillators and the orange control leaves them independent. Each dot contains both "
            "oscillator states simultaneously. The turquoise circle has z₁=z₂ and common modulus one."
        ),
        formula="żᵢ=(1+2.1i−|zᵢ|²)zᵢ+κ(zⱼ−zᵢ), κ=0.82 for the experiment and 0 for the control",
        invariant=(
            "The radial cubic z↦|z|²z is the gradient of a convex function. It cannot increase the "
            "difference norm when it enters with a minus sign. Therefore the coupled difference norm "
            "is bounded by its initial value times exp(−0.64t). Each uncoupled oscillator retains "
            "its relative phase with the other while approaching modulus one."
        ),
        make=_make_synchronization,
        camera=(0.52, 0.31),
    ),
    Study(
        id="duffing-separatrix",
        title="A return without a finite period",
        subtitle="A Duffing separatrix spirals onto an invariant periodic orbit",
        category="Dynamics",
        axes=("Duffing position x", "Momentum p", "Harmonic cosine u", "Harmonic sine v"),
        description=(
            "The purple and blue branches reach opposite displacement extrema and return toward the "
            "same saddle in the Duffing phase plane. Their last two coordinates record a separate "
            "harmonic phase with fixed rate. The saddle therefore lifts to the turquoise periodic "
            "orbit. The curves approach it in both time directions, while continuing to wind."
        ),
        formula="x=±√2 sech t, p=−x tanh t, (u,v)=(cos(1.44t), sin(1.44t))",
        invariant=(
            "The exact trajectories satisfy ẋ=p, ṗ=x−x³ and H=p²/2−x²/2+x⁴/4=0. "
            "Independently u²+v²=1. Distance to the saddle in the x–p plane decays "
            "toward zero only as |t| tends to infinity, so the finite frame shows proximity "
            "to the lifted periodic orbit rather than a meeting in finite time."
        ),
        make=_make_duffing,
        camera=(0.45, 0.42),
    ),
    Study(
        id="logistic-bifurcation",
        title="The population splits its rhythm",
        subtitle="A parameter scan of the logistic map with exact invariant branches",
        category="Dynamics",
        axes=("Current xₙ", "Previous xₙ₋₁", "Two steps earlier xₙ₋₂", "Map parameter r"),
        description=(
            "The violet background compares fixed-parameter runs after a common discarded transient. "
            "The moving blue marks show the selected constant-r slice. Their three state readings "
            "are successive delays of one scalar. The green fixed-point branch and amber period-two "
            "branches are algebraic and remain visible when no longer attracting. The fourth coordinate "
            "chooses a map. It is not a population state."
        ),
        formula=(
            "xₙ₊₁=r xₙ(1−xₙ), x*=1−1/r, "
            "x±=(r+1±√((r−3)(r+1)))/(2r) for r≥3"
        ),
        invariant=(
            "The interval [0,1] is forward invariant for 0≤r≤4. The nonzero fixed-point multiplier "
            "is 2−r, passing through −1 at r=3. The product of derivatives on the two-cycle is "
            "4+2r−r², so its next stability threshold is 1+√6. The sampled survey does not classify "
            "every higher period or prove chaos at a selected value."
        ),
        make=_make_bifurcation,
        camera=(0.55, 0.32),
    ),
)
