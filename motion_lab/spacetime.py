"""Exact and spectral histories with explicit spacetime conventions."""

import numpy as np

from .scene import Study, Trace


TAU = 2 * np.pi


def _direction(polar, azimuth):
    return np.stack(
        (np.sin(polar) * np.cos(azimuth), np.sin(polar) * np.sin(azimuth), np.cos(polar)),
        axis=-1,
    )


def _light_events(time, directions):
    return np.column_stack((time * directions, np.full(len(directions), time)))


def _boost_x(events, rapidity):
    result = events.copy()
    cosh, sinh = np.cosh(rapidity), np.sinh(rapidity)
    result[:, 0] = cosh * events[:, 0] + sinh * events[:, 3]
    result[:, 3] = sinh * events[:, 0] + cosh * events[:, 3]
    return result


def _light_cone(phase):
    rapidity = 0.54 * np.sin(TAU * phase)
    pulse = 1.19 - 0.50 * np.cos(TAU * phase)
    azimuth = np.linspace(0, TAU, 65)
    guide_time = np.linspace(-1.75, 1.75, 71)
    paths = []

    def add(events, ink, *, mode="line", weight=1.0, opacity=1.0):
        paths.append(Trace(
            points=_boost_x(events, rapidity), ink=ink,
            mode=mode, weight=weight, opacity=opacity,
        ))

    # Each guide is a null geodesic through the same event. Under a boost both
    # its slope and its connection to the origin have an exact causal meaning.
    longitude = TAU * np.arange(20) / ((1 + np.sqrt(5)) / 2)
    cos_lat = 1 - 2 * (np.arange(20) + 0.5) / 20
    directions = _direction(np.arccos(cos_lat), longitude)
    for direction in directions:
        ray = np.column_stack((guide_time[:, None] * direction, guide_time))
        add(ray, 0, weight=0.68, opacity=0.27)

    for signed_time in (-1.6, -0.93, -0.38, 0.38, 0.93, 1.6):
        ring = _light_events(signed_time, _direction(np.full_like(azimuth, np.pi / 2), azimuth))
        add(ring, 2 if signed_time < 0 else 0, weight=0.8, opacity=0.37)

    # These latitude rings trace one equal-source-time wavefront on each branch.
    for polar in np.pi * np.array([0.17, 0.33, 0.50, 0.67, 0.83]):
        directions = _direction(np.full_like(azimuth, polar), azimuth)
        add(_light_events(pulse, directions), 1, weight=1.35, opacity=0.86)
        add(_light_events(-pulse, directions), 2, weight=1.08, opacity=0.60)

    # Two opposite x-directed generators make the reciprocal Doppler factors
    # visible in the x–t view.
    for direction, ink in ((1, 3), (-1, 4)):
        ray = np.column_stack((direction * guide_time, np.zeros((len(guide_time), 2)), guide_time))
        add(ray, ink, weight=1.35, opacity=0.76)
    cardinal = _direction(np.pi / 2 * np.ones(8), TAU * np.arange(8) / 8)
    add(_light_events(pulse, cardinal), 1, mode="points", weight=1.65)
    add(np.zeros((1, 4)), 4, mode="points", weight=1.8)
    return tuple(paths)


def _wave_packet(phase):
    focus = 0.68 - 0.52 * np.cos(TAU * phase)
    time_grid = np.linspace(0, 1.4, 12)
    position = np.linspace(-np.pi, np.pi, 109)
    curves = []

    for j, time in enumerate(time_grid):
        curves.append(Trace(
            points=_wave_graph(position, time), ink=0 if j % 3 else 2,
            weight=0.72, opacity=0.29,
        ))
    history_time = np.linspace(0, 1.4, 77)
    for j, x in enumerate(np.linspace(-np.pi, np.pi, 13)[:-1]):
        curves.append(Trace(
            points=_wave_graph(x, history_time), ink=2 if j % 4 else 3,
            weight=0.65, opacity=0.31,
        ))
    curves.append(Trace(
        points=_wave_graph(np.linspace(-np.pi, np.pi, 229), focus), ink=1, weight=1.85,
    ))
    curves.append(Trace(
        points=_wave_graph(np.linspace(-np.pi, np.pi, 31)[:-1], focus),
        ink=4, mode="points", weight=1.05, opacity=0.85,
    ))
    curves.append(Trace(
        points=_wave_graph(0.0, history_time), ink=3, weight=1.3, opacity=0.74,
    ))
    curves.append(Trace(
        points=_wave_graph(0.0, focus), ink=4, mode="points", weight=1.85,
    ))
    return tuple(curves)


_MODES = np.arange(-14, 15)
_CENTRE = np.pi / 2
_RIGHT = np.exp(-0.5 * ((_MODES - 3) / 1.35) ** 2) * np.exp(1j * _MODES * _CENTRE)
_LEFT = np.exp(-0.5 * ((_MODES + 3) / 1.35) ** 2) * np.exp(-1j * _MODES * _CENTRE + 0.44j)
_COEFFICIENTS = (_RIGHT + _LEFT) / np.sqrt(TAU * np.sum(abs(_RIGHT + _LEFT) ** 2))


def _wave_graph(x, time):
    x, time = np.broadcast_arrays(np.atleast_1d(x), np.atleast_1d(time))
    phase = x[:, None] * _MODES - time[:, None] * _MODES**2 / 2
    amplitudes = np.sum(np.exp(1j * phase) * _COEFFICIENTS, axis=1)
    return np.column_stack((x, amplitudes.real, amplitudes.imag, time))


_ENDPOINT_TIME = 12.0
_RADIUS = 0.77
_ANGULAR_SPEED = 2 * TAU / _ENDPOINT_TIME
_AXIAL_SPEED = 0.29
_ORBIT_CLOCK_RATE = np.sqrt(1 - (_RADIUS * _ANGULAR_SPEED) ** 2 - _AXIAL_SPEED**2)
_CHORD_CLOCK_RATE = np.sqrt(1 - _AXIAL_SPEED**2)


def _helix(time):
    time = np.atleast_1d(time)
    angle = _ANGULAR_SPEED * time
    return np.column_stack((
        _RADIUS * np.cos(angle), _RADIUS * np.sin(angle),
        _AXIAL_SPEED * (time - _ENDPOINT_TIME / 2), time,
    ))


def _chord(time):
    time = np.atleast_1d(time)
    return np.column_stack((
        np.full(len(time), _RADIUS), np.zeros(len(time)),
        _AXIAL_SPEED * (time - _ENDPOINT_TIME / 2), time,
    ))


def _worldline(phase):
    moment = _ENDPOINT_TIME * (0.5 - 0.5 * np.cos(TAU * phase))
    complete = np.linspace(0, _ENDPOINT_TIME, 241)
    theta = np.linspace(0, TAU, 65)
    traces = [
        Trace(points=_helix(complete), ink=0, weight=1.05, opacity=0.55),
        Trace(points=_chord(complete), ink=2, weight=1.04, opacity=0.65),
    ]

    for time in np.linspace(0, _ENDPOINT_TIME, 9):
        z, w = _helix(time)[0, 2:]
        guide = np.column_stack((_RADIUS * np.cos(theta), _RADIUS * np.sin(theta),
                                 np.full(len(theta), z), np.full(len(theta), w)))
        traces.append(Trace(points=guide, ink=0, weight=0.65, opacity=0.25))

    # Each bead is the next advance by one unit of the corresponding clock.
    for shape, rate, ink in ((_helix, _ORBIT_CLOCK_RATE, 1), (_chord, _CHORD_CLOCK_RATE, 2)):
        beats = np.arange(1, int(np.floor(_ENDPOINT_TIME * rate)) + 1) / rate
        traces.append(Trace(points=shape(beats), ink=ink, mode="points", opacity=0.84, weight=1.15))
    orbit_point, chord_point = _helix(moment), _chord(moment)
    traces.append(Trace(points=np.vstack((orbit_point, chord_point)), ink=3, weight=1.2, opacity=0.9))
    # A short emphasized arc precedes the current event without wrapping a
    # worldline endpoint onto an unrelated time.
    wake = np.linspace(max(moment - 1.5, 0.0), moment, 53)
    traces.extend((
        Trace(points=_helix(wake), ink=1, weight=1.75, opacity=0.90),
        Trace(points=orbit_point, ink=1, mode="points", weight=1.85),
        Trace(points=chord_point, ink=2, mode="points", weight=1.65),
        Trace(points=_helix([0, _ENDPOINT_TIME]), ink=4, mode="points", weight=1.1, opacity=0.78),
    ))
    return tuple(traces)


STUDIES = (
    Study(
        id="boosted-light-cone",
        title="When Light Meets an Event",
        subtitle="Null generators and two moving wavefronts",
        category="Spacetime",
        axes=("x", "y", "z", "t"),
        description=(
            "The bright rings sample two spherical wavefronts at equal and opposite times in the source frame. "
            "Changing rapidity transforms the events by a physical Lorentz boost, while the display rotates their "
            "projected picture. In the x–t shadow the two axial rays stay on t=±x even as their endpoint scales "
            "change reciprocally. In the x–y shadow a boosted shell can lose its original circular outline."
        ),
        formula="x′ = x cosh η + t sinh η    ·    t′ = x sinh η + t cosh η",
        invariant="t² − x² − y² − z² = 0 for every sampled event, in units c = 1",
        make=_light_cone,
        scales=(2.8, 2.8, 2.8, 2.8),
        camera=(0.57, 0.35),
    ),
    Study(
        id="coherent-wave-history",
        title="A Wave Remembers Its Phase",
        subtitle="Two packets meet on a periodic line",
        category="Spacetime",
        axes=("Position x", "Re ψ", "Im ψ", "Time t"),
        description=(
            "A pair of counterpropagating spectral packets interferes. Transverse lines follow time at fixed x, "
            "while the bright curve is the complex wave at the marked instant. The real and imaginary shadows each "
            "retain one amplitude component. Pair them by position and time to recover ψ. "
            "This is a quantum amplitude graph with two amplitude coordinates in addition to position and time."
        ),
        formula="ψ(x,t) = Σₖ cₖ exp(i kx − i k²t/2),  −14 ≤ k ≤ 14",
        invariant="∫₋π^π abs(ψ)² dx = 2π Σₖ abs(cₖ)² = 1 by Fourier orthogonality",
        make=_wave_packet,
        scales=(3.2, 0.8, 0.8, 1.4),
        camera=(0.65, 0.35),
    ),
    Study(
        id="helix-clocks",
        title="The Long Way Between Two Events",
        subtitle="A helical traveler and an inertial clock",
        category="Spacetime",
        axes=("x", "y", "z", "t"),
        description=(
            "One clock travels around two full turns with a steady axial drift. The other follows the straight "
            "worldline joining the same departure and arrival events. Beads mark equal proper-time intervals "
            "for each clock. The moving crossbar compares simultaneous points in the chosen inertial coordinates. "
            "The x–y shadow keeps the orbit but loses clock order. A shadow containing t recovers that order."
        ),
        formula="r(t) = (R cos Ωt, R sin Ωt, v_z(t−T/2))    ·    dτ/dt = √(1−‖v‖²)",
        invariant=(
            f"Same endpoint events, different elapsed proper times: "
            f"{_ENDPOINT_TIME * _ORBIT_CLOCK_RATE:.2f} along the orbit and "
            f"{_ENDPOINT_TIME * _CHORD_CLOCK_RATE:.2f} on the inertial chord"
        ),
        make=_worldline,
        scales=(0.95, 0.95, 1.9, 6.0),
        camera=(0.68, 0.34),
    ),
)


if __name__ == "__main__":
    from .scene import validate_study

    for study in STUDIES:
        validate_study(study)
        counts = []
        for phase in np.linspace(0, 1, 33):
            traces = study.make(float(phase))
            counts.append(sum(len(trace.points) for trace in traces))
            if study.make is _light_cone:
                cloud = np.vstack([trace.points for trace in traces])
                interval = cloud[:, 3] ** 2 - np.sum(cloud[:, :3] ** 2, axis=1)
                assert np.max(abs(interval)) < 1e-12
        assert max(counts) < 4000, (study.id, max(counts))
        print(f"{study.id}: linked projections and {max(counts)} points per frame verified")

    event = np.array([[0.7, -0.2, 0.6, 2.3], [1.0, 0.0, 0.0, 1.0]])
    transformed = _boost_x(event, 0.49)
    assert np.allclose(_boost_x(transformed, -0.49), event)
    assert np.allclose(transformed[1], event[1] * np.exp(0.49))

    x_grid = np.linspace(-np.pi, np.pi, 65, endpoint=False)
    for time in (0.0, 0.35, 0.71, 1.4):
        graph = _wave_graph(x_grid, time)
        probability = np.sum(graph[:, 1] ** 2 + graph[:, 2] ** 2) * TAU / len(x_grid)
        assert abs(probability - 1) < 1e-12

    def amplitudes(x, time):
        graph = _wave_graph(x, time)
        return graph[:, 1] + 1j * graph[:, 2]

    # Independent fourth-order finite differences check the time sign and the
    # factor of one half in the free Schrödinger equation.
    h = 0.001
    t = 0.51
    dt = (-amplitudes(x_grid, t + 2 * h) + 8 * amplitudes(x_grid, t + h)
          - 8 * amplitudes(x_grid, t - h) + amplitudes(x_grid, t - 2 * h)) / (12 * h)
    dxx = (-amplitudes(x_grid + 2 * h, t) + 16 * amplitudes(x_grid + h, t)
           - 30 * amplitudes(x_grid, t) + 16 * amplitudes(x_grid - h, t)
           - amplitudes(x_grid - 2 * h, t)) / (12 * h**2)
    assert np.max(abs(1j * dt + 0.5 * dxx)) < 1e-7

    endpoints = [0.0, _ENDPOINT_TIME]
    assert np.allclose(_helix(endpoints), _chord(endpoints))
    times = np.linspace(0, _ENDPOINT_TIME, 100)
    for worldline, clock_rate in ((_helix, _ORBIT_CLOCK_RATE), (_chord, _CHORD_CLOCK_RATE)):
        tangent = (worldline(times + h) - worldline(times - h)) / (2 * h)
        assert np.allclose(tangent[:, 3], 1.0)
        assert np.allclose(
            tangent[:, 3] ** 2 - np.sum(tangent[:, :3] ** 2, axis=1),
            clock_rate**2, atol=1e-7,
        )
    assert 0 < _ORBIT_CLOCK_RATE < _CHORD_CLOCK_RATE < 1
    print("Null intervals, boosted ray scaling, Schrödinger evolution, and both proper-time rates verified")
