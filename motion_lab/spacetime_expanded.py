"""Analytic horizons, nonlinear wave histories, and three-dimensional flow in four coordinates."""

from itertools import product

import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import brentq

from .scene import Study, Trace


TAU = 2 * np.pi


def _with_time(spatial, time):
    return np.column_stack((spatial, np.broadcast_to(time, (len(spatial),))))


def _sphere_directions(count):
    index = np.arange(count)
    cosine = 1 - 2 * (index + .5) / count
    bearing = TAU * index / ((1 + np.sqrt(5)) / 2)
    sine = np.sqrt(1 - cosine**2)
    return np.column_stack((sine * np.cos(bearing), sine * np.sin(bearing), cosine))


def _latitude(polar, count):
    theta = np.linspace(0, TAU, count)
    return np.column_stack(
        (np.sin(polar) * np.cos(theta), np.sin(polar) * np.sin(theta),
         np.full(count, np.cos(polar))),
    )


def _progress(phase):
    return .5 - .5 * np.cos(TAU * phase)


_HUBBLE = .68
_FLRW_TIMES = np.linspace(0, 2.9, 75)
_RADIAL_DIRECTIONS = _sphere_directions(12)
_HORIZON_HOOPS = tuple(_latitude(polar, 71) for polar in np.pi * np.arange(.2, 1., .16))


def _conformal_time(time):
    return -np.exp(-_HUBBLE * time) / _HUBBLE


def _flrw_horizon(phase):
    eta_start = _conformal_time(0)
    eta = _conformal_time(_FLRW_TIMES)
    active = .16 + 2.66 * _progress(phase)
    future_radius = -_conformal_time(active)
    outgoing_radius = _conformal_time(active) - eta_start
    traces = [
        Trace(points=_with_time(np.zeros((len(_FLRW_TIMES), 3)), _FLRW_TIMES),
              ink=4, weight=1.0, opacity=.75),
    ]
    for direction in _RADIAL_DIRECTIONS:
        traces.append(Trace(points=_with_time(-eta[:, None] * direction, _FLRW_TIMES),
                            ink=0, weight=.79, opacity=.35))
        traces.append(Trace(points=_with_time((eta - eta_start)[:, None] * direction, _FLRW_TIMES),
                            ink=2, weight=.75, opacity=.26))
    for hoop in _HORIZON_HOOPS:
        traces.append(Trace(points=_with_time(future_radius * hoop, active),
                            ink=1, weight=1.42, opacity=.88))
        traces.append(Trace(points=_with_time(outgoing_radius * hoop, active),
                            ink=2, weight=1.50, opacity=.91))
    exact_crossing = np.log(2) / _HUBBLE
    crossing_radius = 1 / (2 * _HUBBLE)
    traces.append(Trace(points=_with_time(crossing_radius * _latitude(np.pi / 2, 101), exact_crossing),
                        ink=4, weight=.83, opacity=.53))
    traces.append(Trace(points=_with_time(future_radius * _RADIAL_DIRECTIONS, active),
                        ink=1, mode="points", weight=1.28, opacity=.92))
    traces.append(Trace(points=_with_time(outgoing_radius * _RADIAL_DIRECTIONS, active),
                        ink=2, mode="points", weight=1.35, opacity=.92))
    return tuple(traces)


_RINDLER_RADII = (.52, .84, 1.17, 1.52)
_RINDLER_TRANSVERSE = ((0., 0.), (-.53, -.53), (-.53, .53), (.53, -.53), (.53, .53))
_RINDLER_ETA = np.linspace(-1.25, 1.25, 75)


def _rindler_events(radius, eta, y=0., z=0.):
    radius, eta, y, z = np.broadcast_arrays(np.atleast_1d(radius), np.atleast_1d(eta), y, z)
    return np.column_stack((radius * np.cosh(eta), y, z, radius * np.sinh(eta)))


def _accelerated_observers(phase):
    active_eta = -1.09 + 2.18 * _progress(phase)
    ribbon_radius = np.linspace(0, 1.65, 37)
    null_parameter = np.linspace(0, 2.65, 77)
    traces = []
    for y, z in _RINDLER_TRANSVERSE:
        central = y == z == 0
        for i, radius in enumerate(_RINDLER_RADII):
            traces.append(Trace(points=_rindler_events(radius, _RINDLER_ETA, y, z),
                                ink=i % 3, weight=1.10 if central else .76,
                                opacity=.83 if central else .33))
        for polarity in (-1, 1):
            guide = np.column_stack((null_parameter, np.full(len(null_parameter), y),
                                     np.full(len(null_parameter), z), polarity * null_parameter))
            traces.append(Trace(points=guide, ink=2, weight=.90 if central else .65,
                                opacity=.55 if central else .19))
        traces.append(Trace(points=_rindler_events(ribbon_radius, active_eta, y, z),
                            ink=1, weight=1.43, opacity=.82))
        traces.append(Trace(points=_rindler_events(_RINDLER_RADII, active_eta, y, z),
                            ink=4, mode="points", weight=1.22 if central else .94))
    for radius in (_RINDLER_RADII[0], _RINDLER_RADII[-1]):
        outline = _rindler_events(radius, active_eta, y=[-.53, .53, .53, -.53, -.53],
                                  z=[-.53, -.53, .53, .53, -.53])
        traces.append(Trace(points=outline, ink=1, weight=1.35, opacity=.86))
    return tuple(traces)


def _breather_graph(position, time):
    x, t = np.broadcast_arrays(np.atleast_1d(position), np.atleast_1d(time))
    numerator = 4 * np.exp(.5j * t) * (np.cosh(3 * x) + 3 * np.exp(4j * t) * np.cosh(x))
    denominator = np.cosh(4 * x) + 4 * np.cosh(2 * x) + 3 * np.cos(4 * t)
    wave = numerator / denominator
    return np.column_stack((x, wave.real, wave.imag, t))


def _nonlinear_breather(phase):
    x = np.linspace(-4.25, 4.25, 133)
    t = np.linspace(0, np.pi / 2, 73)
    active = np.pi / 2 * _progress(phase)
    traces = []
    for index, when in enumerate(np.linspace(0, np.pi / 2, 13)):
        is_landmark = index in (0, 6, 12)
        traces.append(Trace(points=_breather_graph(x, when), ink=1 if is_landmark else 0,
                            weight=.96 if is_landmark else .65, opacity=.53 if is_landmark else .29))
    for offset in (-1.78, -1.2, -.82, -.53, -.24, 0., .24, .53, .82, 1.2, 1.78):
        traces.append(Trace(points=_breather_graph(offset, t), ink=2 if offset else 3,
                            weight=.74 if offset else 1.15, opacity=.31 if offset else .73))
    traces.append(Trace(points=_breather_graph(np.linspace(-4.25, 4.25, 229), active),
                        ink=1, weight=1.85, opacity=.97))
    traces.append(Trace(points=_breather_graph(np.array([-1.2, -.6, -.24, 0., .24, .6, 1.2]), active),
                        ink=4, mode="points", weight=1.38))
    return tuple(traces)


_KNOT_B = brentq(lambda value: value**3 + value**2 - 1., .5, 1.)
_KNOT_A = np.sqrt(_KNOT_B**3)


def _complex_pair(z1, z2):
    return np.column_stack((np.real(z1), np.imag(z1), np.real(z2), np.imag(z2)))


def _milnor_field(points):
    z1 = points[:, 0] + 1j * points[:, 1]
    z2 = points[:, 2] + 1j * points[:, 3]
    return z1**2 + z2**3


def _trefoil(t):
    theta = np.atleast_1d(t)
    return _complex_pair(_KNOT_A * np.exp(3j * theta), _KNOT_B * np.exp(2j * theta + 1j * np.pi / 3))


def _meridian(theta, angle):
    first = np.exp(3j * theta)
    second = np.exp(2j * theta + 1j * np.pi / 3)
    radial = _complex_pair(_KNOT_B * first, -_KNOT_A * second)[0]
    normal_scale = np.hypot(2 * _KNOT_B, 3 * _KNOT_A)
    angular = _complex_pair(-2j * _KNOT_B * first, 3j * _KNOT_A * second)[0] / normal_scale
    epsilon = .115
    return (_trefoil(theta)[0] * np.cos(epsilon)
            + np.sin(epsilon) * (np.cos(angle)[:, None] * radial + np.sin(angle)[:, None] * angular))


def _phase_vortex(phase):
    turn = TAU * phase
    along = np.linspace(0, TAU, 241)
    angle = np.linspace(0, TAU, 89)
    traces = []
    for offset in np.linspace(0, TAU, 8, endpoint=False):
        torus = _complex_pair(_KNOT_A * np.exp(1j * angle),
                             np.full_like(angle, _KNOT_B * np.exp(1j * offset), dtype=complex))
        traces.append(Trace(points=torus, ink=0, weight=.71, opacity=.22))
        torus = _complex_pair(np.full_like(angle, _KNOT_A * np.exp(1j * offset), dtype=complex),
                             _KNOT_B * np.exp(1j * angle))
        traces.append(Trace(points=torus, ink=3, weight=.71, opacity=.19))
    for theta in np.linspace(0, TAU, 8, endpoint=False):
        traces.append(Trace(points=_meridian(theta, angle), ink=2, weight=.70, opacity=.31))
    traces.append(Trace(points=_trefoil(along), ink=1, weight=1.6, opacity=.89))
    streak = np.linspace(turn - .68, turn, 71)
    traces.append(Trace(points=_trefoil(streak), ink=4, weight=1.92, opacity=.98))
    active = _meridian(turn, np.linspace(0, TAU, 151))
    traces.append(Trace(points=active, ink=0, weight=1.03, opacity=.75))
    phases = np.angle(_milnor_field(active))
    bins = np.digitize(phases, np.linspace(-np.pi, np.pi, 6)[1:-1])
    for ink in range(5):
        traces.append(Trace(points=active[bins == ink], ink=ink, mode="points", weight=1.38, opacity=.94))
    traces.append(Trace(points=_trefoil(turn), ink=4, mode="points", weight=1.8))
    return tuple(traces)


_ELECTRIC = 1.24
_MAGNETIC = .54
_CRITICAL_BOOST = _MAGNETIC / _ELECTRIC


def _observer_fields(beta):
    gamma = 1 / np.sqrt(1 - beta**2)
    return gamma * (_ELECTRIC - beta * _MAGNETIC), gamma * (_MAGNETIC - beta * _ELECTRIC)


_ELECTRIC_ANCHORS = np.array([[0., y, z] for y, z in product(np.linspace(-.66, .66, 5), (-.54, 0., .54))])
_MAGNETIC_ANCHORS = np.array([[x, 0., z] for x, z in product(np.linspace(-.75, .75, 5), (-.47, .07, .61))])


def _crossed_fields(phase):
    beta = 2 * _CRITICAL_BOOST * _progress(phase)
    electric, magnetic = _observer_fields(beta)
    traces = []
    normalized_segment = np.linspace(-.64, .64, 9)
    for time in (-.85, -.42, 0., .42, .85):
        front = time == 0.
        for axis, anchors, strength, ink in (
            (0, _ELECTRIC_ANCHORS, electric, 1), (1, _MAGNETIC_ANCHORS, magnetic, 2),
        ):
            opacity = (.86 if front else .30) * min(1., .16 + 1.3 * abs(strength))
            if abs(strength) < 1e-12:
                continue
            displacement = np.outer(normalized_segment * strength, np.eye(3)[axis])
            tips = []
            for anchor in anchors:
                arrow = _with_time(anchor + displacement, time)
                traces.append(Trace(points=arrow, ink=ink, weight=1.31 if front else .72, opacity=opacity))
                tips.append(arrow[-1])
            traces.append(Trace(points=np.array(tips), ink=ink, mode="points",
                                weight=1.42 if front else .86, opacity=opacity))
    polar = np.linspace(0., TAU, 93)
    comparison = np.column_stack((np.full(len(polar), 0.), .83 * np.cos(polar), .83 * np.sin(polar)))
    traces.append(Trace(points=_with_time(comparison, 0.), ink=4, weight=.73, opacity=.39))
    for location in ([-.95, -.86, -.73], [.95, .86, .73]):
        traces.append(Trace(points=_with_time(np.tile(location, (2, 1)), [-.85, .85]),
                            ink=0, weight=.65, opacity=.26))
    return tuple(traces)


_ABC_COUPLINGS = (1., .84, .72)
_ABC_DURATION = 5.7
_ABC_SEEDS = np.array([
    [-1.63, -1.16, -.60], [-1.16, .40, .50], [-.99, 1.20, -.91],
    [-.18, -.62, 1.37], [.18, .30, .14], [.42, 1.41, 1.12],
    [1.42, -.43, -.97], [1.71, .91, .52], [.90, -1.46, 1.24],
])


def _abc_vector(points):
    x, y, z = points.T
    a, b, c = _ABC_COUPLINGS
    return np.column_stack((a * np.sin(z) + c * np.cos(y),
                            b * np.sin(x) + a * np.cos(z),
                            c * np.sin(y) + b * np.cos(x)))


def _abc_jacobian(point):
    x, y, z = point
    a, b, c = _ABC_COUPLINGS
    return np.array([
        [0., -c * np.sin(y), a * np.cos(z)],
        [b * np.cos(x), 0., -a * np.sin(z)],
        [-b * np.sin(x), c * np.cos(y), 0.],
    ])


_ABC_SOLUTION = solve_ivp(
    lambda _, state: _abc_vector(state.reshape(-1, 3)).ravel(),
    (0., _ABC_DURATION), _ABC_SEEDS.ravel(), method="DOP853",
    rtol=5e-12, atol=5e-13, dense_output=True,
)
if not _ABC_SOLUTION.success:
    raise RuntimeError(_ABC_SOLUTION.message)


_ABC_ARROW_SITES = np.array(tuple(product((-1.5, 0., 1.5), repeat=3)))
_ABC_ARROW_TIPS = _ABC_ARROW_SITES + .21 * _abc_vector(_ABC_ARROW_SITES)


def _beltrami_paths(phase):
    active = _ABC_DURATION * _progress(phase)
    full_time = np.linspace(0., _ABC_DURATION, 203)
    trail_time = np.linspace(max(0., active - .62), active, 55)
    full = _ABC_SOLUTION.sol(full_time).reshape(len(_ABC_SEEDS), 3, len(full_time))
    trail = _ABC_SOLUTION.sol(trail_time).reshape(len(_ABC_SEEDS), 3, len(trail_time))
    traces = []
    for index, (stream, wake) in enumerate(zip(full, trail, strict=True)):
        ink = index % 4
        traces.append(Trace(points=_with_time(stream.T, full_time), ink=ink, weight=.79, opacity=.46))
        traces.append(Trace(points=_with_time(wake.T, trail_time), ink=ink, weight=1.55, opacity=.94))
    for start, tip in zip(_ABC_ARROW_SITES, _ABC_ARROW_TIPS, strict=True):
        traces.append(Trace(points=_with_time(np.vstack((start, tip)), active),
                            ink=0, weight=.67, opacity=.30))
    traces.append(Trace(points=_with_time(_ABC_ARROW_TIPS, active), ink=0,
                        mode="points", weight=.86, opacity=.52))
    traces.append(Trace(points=_with_time(trail[:, :, -1], active), ink=4,
                        mode="points", weight=1.58))
    return tuple(traces)


STUDIES = (
    Study(
        id="flrw-comoving-horizon",
        title="The Reach of the Last Light",
        subtitle="A comoving event horizon in flat exponential expansion",
        category="Waves and spacetime",
        axes=("Comoving x", "Comoving y", "Comoving z", "Cosmic time t"),
        description=(
            "Two families of radial light rays live in a spatially flat FLRW model with a(t)=exp(Ht). "
            "The amber pulse goes out from the origin at t=0. The cyan observer horizon shrinks in comoving "
            "coordinates because the inward light rays on its boundary reach the origin only in the infinite-time "
            "limit. The shells intersect at t = log(2)/H. With proper radius a(t)r, the horizon stays at 1/H."
        ),
        formula="η(t)=−exp(−Ht)/H    ·    r_pulse=η(t)−η(0)    ·    r_horizon=−η(t)",
        invariant="Radial light satisfies a(t) abs(dr/dt)=1, with c=1",
        make=_flrw_horizon,
        scales=(1.12, 1.12, 1.12, 1.65),
        camera=(.66, .42),
    ),
    Study(
        id="rindler-acceleration",
        title="The Geometry of Acceleration",
        subtitle="Rindler observers share the same null boundaries",
        category="Waves and spacetime",
        axes=("Longitudinal x", "Transverse y", "Transverse z", "Minkowski t"),
        description=(
            "The hyperbolae are uniformly accelerated observers with different proper accelerations 1/ρ. "
            "A highlighted sheet collects events of equal Rindler time η across several transverse positions. "
            "Its longitudinal slope is t/x=tanh η. The straight null guides bound the right Rindler wedge. "
            "Their relation to the observers comes from the Minkowski coordinates."
        ),
        formula="x=ρ cosh η    ·    t=ρ sinh η    ·    proper time τ=ρη",
        invariant="x²−t²=ρ² on each observer, and x=±t on the null boundaries",
        make=_accelerated_observers,
        scales=(1.8, .72, .72, 1.8),
        camera=(.74, .31),
    ),
    Study(
        id="nonlinear-wave-breather",
        title="A Soliton Breathes",
        subtitle="Exact nonlinear focusing, compression and revival",
        category="Waves and spacetime",
        axes=("Position x", "Re ψ", "Im ψ", "Time t"),
        description=(
            "A bound two-soliton solution starts at twice the hyperbolic secant. The peak at x=0 doubles "
            "during compression, then the entire amplitude magnitude returns to its initial profile. The complex "
            "curve at revival retains a global phase shift of π/4. The faint tracks are the histories of fixed "
            "positions, and the bright cross section is the evolving wave as a whole."
        ),
        formula=(
            "iψₜ+ψₓₓ/2+abs(ψ)²ψ=0    ·    "
            "ψ=4 exp(it/2)(cosh(3x)+3 exp(4it) cosh x)/(cosh(4x)+4 cosh(2x)+3 cos(4t))"
        ),
        invariant="abs(ψ(0,t)): 2 → 4 → 2 in one intensity period π/2",
        make=_nonlinear_breather,
        scales=(3.4, 2.65, 2.65, 1.05),
        camera=(.65, .38),
    ),
    Study(
        id="trefoil-phase-vortex",
        title="A Knot Made of Phase",
        subtitle="The trefoil zero of a complex scalar field on S³",
        category="Waves and spacetime",
        axes=("Re z₁", "Im z₁", "Re z₂", "Im z₂"),
        description=(
            "On the unit sphere in two complex coordinates, the zeros of z₁²+z₂³ form one trefoil knot. "
            "The knot winds three times in the first complex coordinate and twice in the second. "
            "On each small meridian, colored samples track the argument of the field through one full turn. "
            "The surrounding meshes are coordinate and meridian guides for the scalar field on S³."
        ),
        formula="F(z₁,z₂)=z₁²+z₂³    ·    z₁=a exp(3iθ), z₂=b exp(2iθ+iπ/3)",
        invariant="a²=b³, a²+b²=1 imply F=0 along the entire trefoil",
        make=_phase_vortex,
        camera=(.71, .43),
    ),
    Study(
        id="crossed-field-purification",
        title="The Frame That Cancels Magnetism",
        subtitle="An electric-dominated crossed field under a physical boost",
        category="Waves and spacetime",
        axes=("Observer x", "Observer y", "Observer z", "Observer time"),
        description=(
            "Cyan arrows show the electric field and amber arrows the magnetic field at sites on an observer's "
            "coordinate grid. Boosting along z changes their magnitudes and eventually reverses the magnetic "
            "arrows. At β=B/E only the electric arrows remain. The grid depicts a uniform field at several "
            "observer times, while the animation control changes the observer rather than advancing those times."
        ),
        formula="E′ₓ=γ(Eₓ−β Bᵧ)    ·    B′ᵧ=γ(Bᵧ−β Eₓ)    ·    γ=(1−β²)⁻¹ᐟ²",
        invariant="E′²−B′²=E²−B²>0 and E′·B′=0 throughout",
        make=_crossed_fields,
        scales=(.92, .92, .80, .92),
        camera=(.68, .43),
    ),
    Study(
        id="abc-beltrami-flow",
        title="The Field That Curls Into Itself",
        subtitle="Time-stamped particle trajectories in a Beltrami flow",
        category="Waves and spacetime",
        axes=("Periodic x", "Periodic y", "Periodic z", "Time t"),
        description=(
            "The ABC velocity field repeats with period 2π in each spatial coordinate. These nine particle "
            "trajectories are integrated numerically, and their coordinates are unwrapped to show uninterrupted "
            "motion. Short arrows mark the steady field at sampled locations. The flow preserves volume even "
            "though an individual marked particle can speed up or slow down."
        ),
        formula=(
            "v=(A sin z+C cos y, B sin x+A cos z, C sin y+B cos x)"
            "    ·    (A,B,C)=(1,.84,.72)"
        ),
        invariant="∇·v=0 and ∇×v=v. Thus the exact flow map has determinant one",
        make=_beltrami_paths,
        scales=(3.6, 3.6, 3.6, 4.3),
        camera=(.55, .41),
    ),
)


if __name__ == "__main__":
    from scipy.integrate import quad
    from .scene import validate_study

    for study in STUDIES:
        validate_study(study)
        maximum = max(sum(len(trace.points) for trace in study.make(float(phase)))
                      for phase in np.linspace(0, 1, 33))
        assert maximum < 4000
        print(f"{study.id}: linked projections and at most {maximum} points per frame")

    # Metric null condition and the independent improper causal-distance integral.
    h = 1e-4
    for time in np.linspace(0., 2.9, 13):
        derivative = (_conformal_time(time + h) - _conformal_time(time - h)) / (2 * h)
        assert abs(np.exp(_HUBBLE * time) * derivative - 1.) < 1e-8
        travel, _ = quad(lambda future: np.exp(-_HUBBLE * future), time, np.inf)
        assert abs(travel + _conformal_time(time)) < 1e-10
    crossing = np.log(2) / _HUBBLE
    assert np.isclose(_conformal_time(crossing) - _conformal_time(0), -_conformal_time(crossing))

    # Proper accelerometer norm computed from time-parametrized paths.
    for rho in _RINDLER_RADII:
        proper_time = np.linspace(-rho, rho, 21)
        events = _rindler_events(rho, proper_time / rho)
        assert np.allclose(events[:, 0] ** 2 - events[:, 3] ** 2, rho**2)
        before = _rindler_events(rho, (proper_time - h) / rho)
        after = _rindler_events(rho, (proper_time + h) / rho)
        velocity = (after - before) / (2 * h)
        acceleration = (after - 2 * events + before) / h**2
        assert np.allclose(velocity[:, 3] ** 2 - velocity[:, 0] ** 2, 1.)
        assert np.allclose(acceleration[:, 0] ** 2 - acceleration[:, 3] ** 2, 1 / rho**2)

    def psi(x, t):
        graph = _breather_graph(x, t)
        return graph[:, 1] + 1j * graph[:, 2]

    x = np.linspace(-2.5, 2.5, 103)
    assert np.allclose(psi(x, 0.), 2 / np.cosh(x))
    assert np.allclose(psi(x, np.pi / 2), np.exp(1j * np.pi / 4) * psi(x, 0.))
    assert abs(abs(psi(0., np.pi / 4)[0]) - 4.) < 1e-12
    h = .00075
    for t in (.28, .56, .79, 1.12):
        wave = psi(x, t)
        dt = (-psi(x, t + 2 * h) + 8 * psi(x, t + h)
              - 8 * psi(x, t - h) + psi(x, t - 2 * h)) / (12 * h)
        dxx = (-psi(x + 2 * h, t) + 16 * psi(x + h, t) - 30 * wave
               + 16 * psi(x - h, t) - psi(x - 2 * h, t)) / (12 * h**2)
        assert np.max(abs(1j * dt + .5 * dxx + abs(wave)**2 * wave)) < 4e-7

    knot = _trefoil(np.linspace(0, TAU, 387))
    assert np.max(abs(_milnor_field(knot))) < 1e-12
    assert np.allclose(np.sum(knot**2, axis=1), 1.)
    for theta in np.linspace(0, TAU, 21):
        ring = _meridian(theta, np.linspace(0, TAU, 253))
        assert np.allclose(np.sum(ring**2, axis=1), 1.)
        values = _milnor_field(ring)
        assert np.min(abs(values)) > .08
        argument = np.unwrap(np.angle(values))
        assert np.isclose((argument[-1] - argument[0]) / TAU, -1.)

    beta = np.linspace(-.88, .88, 121)
    e, b = _observer_fields(beta)
    assert np.allclose(e**2 - b**2, _ELECTRIC**2 - _MAGNETIC**2)
    assert abs(_observer_fields(_CRITICAL_BOOST)[1]) < 1e-12

    x = _ABC_SEEDS
    jacobians = np.array([_abc_jacobian(site) for site in x])
    curl = np.column_stack((jacobians[:, 2, 1] - jacobians[:, 1, 2],
                            jacobians[:, 0, 2] - jacobians[:, 2, 0],
                            jacobians[:, 1, 0] - jacobians[:, 0, 1]))
    assert np.allclose(np.trace(jacobians, axis1=1, axis2=2), 0.)
    assert np.allclose(curl, _abc_vector(x))

    def flow_and_jacobian(_, state):
        point, differential = state[:3], state[3:].reshape(3, 3)
        return np.concatenate((_abc_vector(point[None, :])[0], (_abc_jacobian(point) @ differential).ravel()))

    initial = np.concatenate((x[0], np.eye(3).ravel()))
    variational = solve_ivp(flow_and_jacobian, (0., _ABC_DURATION), initial, method="DOP853",
                            t_eval=np.linspace(0., _ABC_DURATION, 43), rtol=5e-12, atol=5e-13)
    assert variational.success
    for state, time in zip(variational.y.T, variational.t, strict=True):
        assert np.allclose(state[:3], _ABC_SOLUTION.sol(time)[:3], atol=1e-9)
        assert abs(np.linalg.det(state[3:].reshape(3, 3)) - 1.) < 5e-10
    print("Null horizons, proper acceleration, nonlinear PDE, knot winding, field invariants and flow volume verified")
