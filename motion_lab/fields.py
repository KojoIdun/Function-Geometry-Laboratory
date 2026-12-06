"""Deforming Gaussian clouds, Hamiltonian flow and hypercubic Lp boundaries."""

from itertools import permutations, product

import numpy as np

from .scene import Study, Trace


TAU = 2 * np.pi


def _rotation(axis_a, axis_b, angle):
    transform = np.eye(4)
    cos, sin = np.cos(angle), np.sin(angle)
    transform[np.ix_([axis_a, axis_b], [axis_a, axis_b])] = [[cos, -sin], [sin, cos]]
    return transform


def _basis_hoop(axis_a, axis_b, count):
    angle = np.linspace(0, TAU, count)
    points = np.zeros((count, 4))
    points[:, axis_a], points[:, axis_b] = np.cos(angle), np.sin(angle)
    return points


_PLANES = tuple((i, j) for i in range(4) for j in range(i + 1, 4))


# Keeping the independent draws and their negatives makes the sample exactly
# centered. Each source row keeps its identity throughout the deformation.
_NORMAL_DRAWS = np.random.default_rng(37019).standard_normal((570, 4))
_GAUSSIAN_SOURCE = np.concatenate((_NORMAL_DRAWS, -_NORMAL_DRAWS))
_RADII = np.linalg.norm(_GAUSSIAN_SOURCE, axis=1)
_RADIUS_GROUPS = np.digitize(_RADII, [1.20, 1.95, 2.78])
_SIGMA_HOOPS = tuple(_basis_hoop(i, j, 89) for i, j in _PLANES)
_GAUSSIAN_AXES = np.eye(4)
_TRACK_TARGETS = 2.25 * np.array([[1., 0., 1., 0.], [0., 1., 0., 1.]]) / np.sqrt(2)
_TRACK_INDICES = np.argmin(np.linalg.norm(_NORMAL_DRAWS[:, None] - _TRACK_TARGETS, axis=2), axis=0)
_GAUSSIAN_TRACKS = np.vstack((_NORMAL_DRAWS[_TRACK_INDICES], -_NORMAL_DRAWS[_TRACK_INDICES]))


def _covariance_factor(phase):
    amount = 0.5 - 0.5 * np.cos(TAU * phase)
    stretch = np.exp(amount * np.array([0.79, -0.66, 0.47, -0.60]))
    turn = _rotation(0, 3, 1.24 * amount) @ _rotation(1, 2, 0.88 * np.sin(TAU * phase))
    return turn * stretch


def _gaussian_cloud(phase):
    factor = _covariance_factor(phase)
    samples = _GAUSSIAN_SOURCE @ factor.T
    traces = [
        Trace(points=samples[_RADIUS_GROUPS == i], ink=ink, mode="points",
              weight=weight, opacity=opacity)
        for i, (ink, weight, opacity) in enumerate(
            ((1, .98, .85), (0, .76, .56), (3, .80, .44), (2, .93, .58)),
        )
    ]
    for j, hoop in enumerate(_SIGMA_HOOPS):
        traces.append(Trace(points=(2 * hoop) @ factor.T, ink=0 if j % 2 else 1,
                            weight=.65, opacity=.34))
    for axis in _GAUSSIAN_AXES:
        traces.append(Trace(points=np.vstack((-2.1 * axis, 2.1 * axis)) @ factor.T,
                            ink=4, weight=.9, opacity=.43))
    time = np.linspace(max(0.0, phase - .20), phase, 35)
    for source in _GAUSSIAN_TRACKS:
        history = np.array([_covariance_factor(u) @ source for u in time])
        traces.append(Trace(points=history, ink=2, weight=1.1, opacity=.64))
    traces.append(Trace(points=_GAUSSIAN_TRACKS @ factor.T, ink=4, mode="points", weight=1.6))
    return tuple(traces)


# K mixes the two chosen position coordinates. The two rotated normal modes
# together give solutions in all four canonical coordinates.
_MODE_ANGLE = np.deg2rad(32)
_MODE_SPEEDS = np.array([1.0, 1.5])
_MODE_PERIOD = 2 * TAU
_MODAL_BASIS = np.array([
    [np.cos(_MODE_ANGLE), -np.sin(_MODE_ANGLE)],
    [np.sin(_MODE_ANGLE), np.cos(_MODE_ANGLE)],
])
_STIFFNESS = (_MODAL_BASIS * _MODE_SPEEDS**2) @ _MODAL_BASIS.T
_FIELD_AXIS = np.random.default_rng(73926).standard_normal((53, 4))
_FIELD_ENERGIES = .40 + .30 * (1 + np.cos(np.linspace(0, TAU, len(_FIELD_AXIS))))


def _energy(points):
    q, p = points[:, :2], points[:, 2:]
    return (np.einsum("ni,ij,nj->n", q, _STIFFNESS, q) + np.sum(p * p, axis=1)) / 2


def _vector_field(points):
    return np.column_stack((points[:, 2:], -points[:, :2] @ _STIFFNESS))


_FIELD_POINTS = _FIELD_AXIS * np.sqrt(_FIELD_ENERGIES / _energy(_FIELD_AXIS))[:, None]
_FIELD_VECTORS = _vector_field(_FIELD_POINTS)
_FIELD_TIPS = _FIELD_POINTS + .14 * _FIELD_VECTORS


def _flow(times, fractions, offsets):
    theta = np.asarray(times)[:, None] * _MODE_SPEEDS + offsets
    root = np.sqrt(2 * np.asarray(fractions))
    normal_displacement = np.cos(theta) * root / _MODE_SPEEDS
    normal_momentum = -np.sin(theta) * root
    return np.column_stack((normal_displacement @ _MODAL_BASIS.T,
                            normal_momentum @ _MODAL_BASIS.T))


_FRACTIONS = (.14, .35, .58, .80, .93)
_OFFSETS = ((0., .35), (.53, .94), (.98, 1.54), (1.81, -.38), (2.47, .88))


def _hamiltonian_flow(phase):
    time = _MODE_PERIOD * phase
    guide_time = np.linspace(0, _MODE_PERIOD, 177)
    wake_time = np.linspace(time - .85, time, 45)
    traces = [
        Trace(points=np.vstack((start, tip)), ink=0, weight=.66, opacity=.25)
        for start, tip in zip(_FIELD_POINTS, _FIELD_TIPS)
    ]
    traces.append(Trace(points=_FIELD_TIPS, ink=0, mode="points", weight=.8, opacity=.49))
    heads = []
    for index, (fraction, offset) in enumerate(zip(_FRACTIONS, _OFFSETS)):
        modal_energy = (fraction, 1 - fraction)
        complete = _flow(guide_time, modal_energy, offset)
        wake = _flow(wake_time, modal_energy, offset)
        ink = index % 4
        traces.append(Trace(points=complete, ink=ink, weight=.8, opacity=.34))
        traces.append(Trace(points=wake, ink=ink, weight=1.55, opacity=.97))
        heads.append(wake[-1])
    traces.append(Trace(points=np.array(heads), ink=4, mode="points", weight=1.7))
    return tuple(traces)


# Complete orbits under signed coordinate permutations keep the finite cloud
# symmetric at every p, including changes to the W direction.
_SYMMETRY_SIGNS = np.array(tuple(product((-1, 1), repeat=4)))
_PERMUTATIONS = np.array(tuple(permutations(range(4))))
_DIRECTION_SEEDS = (
    (1., .84, .56, .23), (1., .91, .79, .64), (1., .62, .32, .17),
    (1., .90, .52, .19), (1., .40, .21, .08), (1., .77, .64, .47),
)
_SIGNED_ORBITS = tuple(np.asarray(seed)[_PERMUTATIONS][:, None, :] * _SYMMETRY_SIGNS
                       for seed in _DIRECTION_SEEDS)
_MORPH_HOOPS = tuple(_basis_hoop(i, j, 105) for i, j in _PLANES)


def _p_boundary(directions, norm_power):
    length = np.sum(np.abs(directions)**norm_power, axis=-1, keepdims=True)**(1 / norm_power)
    return directions / length


def _p_cloud(phase):
    norm_power = 2. + 28. * (0.5 - 0.5 * np.cos(TAU * phase))
    traces = []
    for index, orbit in enumerate(_SIGNED_ORBITS):
        cloud = _p_boundary(orbit.reshape(-1, 4), norm_power)
        traces.append(Trace(points=cloud, ink=index % 4, mode="points",
                            weight=.72 + .10 * (index % 3), opacity=.38 + .07 * (index % 3)))
    for index, hoop in enumerate(_MORPH_HOOPS):
        traces.append(Trace(points=_p_boundary(hoop, norm_power), ink=1 if index % 2 else 0,
                            weight=.9, opacity=.58))
    corners = _p_boundary(_SYMMETRY_SIGNS, norm_power)
    radii = np.linspace(4**(-.5), 4**(-1 / norm_power), 15)
    for corner in _SYMMETRY_SIGNS:
        traces.append(Trace(points=radii[:, None] * corner, ink=2, weight=.62, opacity=.30))
    traces.append(Trace(points=corners, ink=4, mode="points", weight=1.5))
    return tuple(traces)


STUDIES = (
    Study(
        id="gaussian-deformation",
        title="The Shape of a Gaussian",
        subtitle="One sample, many covariance ellipsoids",
        category="Fields and clouds",
        axes=("x₁", "x₂", "x₃", "x₄"),
        description=(
            "The same 570 Gaussian draws and their negatives follow an invertible linear map. Stretching two "
            "principal directions and compressing the others deforms the cloud while rotating its axes. "
            "Color groups are source radius bands. The hoops are mapped radius-two sections, and the short "
            "trails follow four selected sample directions. A coordinate shadow retains the corresponding "
            "covariance submatrix and can lose the mixing carried by omitted axes."
        ),
        formula="x(t)=L(t)z    ·    Σ(t)=L(t)L(t)ᵀ",
        invariant="x(t)ᵀΣ(t)⁻¹x(t) = ‖z‖² pointwise, with det L(t) = 1 at every phase",
        make=_gaussian_cloud,
        camera=(0.60, 0.36),
    ),
    Study(
        id="hamiltonian-vector-field",
        title="A Current That Keeps Its Energy",
        subtitle="A coupled Hamiltonian vector field in four coordinates",
        category="Fields and clouds",
        axes=("Position q₁", "Position q₂", "Momentum p₁", "Momentum p₂"),
        description=(
            "Each short segment starts at a field sample and ends at its marked tip, pointing along the "
            "Hamiltonian vector field. The brighter histories solve the coupled equations exactly using two "
            "normal modes. All five moving histories have H=1, with different shares of energy in each mode. "
            "The position shadow can hide a direction of motion, which momentum coordinates reveal."
        ),
        formula="H(q,p)=(pᵀp+qᵀKq)/2     ·    (q′,p′)=(p,−Kq)=J∇H",
        invariant="dH/dt = ∇H · J∇H = 0 because J is skew-symmetric",
        make=_hamiltonian_flow,
        camera=(0.54, 0.44),
    ),
    Study(
        id="lp-symmetry-morph",
        title="A Sphere Learns to Have Corners",
        subtitle="A four-dimensional cloud keeps its signed-permutation symmetry",
        category="Fields and clouds",
        axes=("x₁", "x₂", "x₃", "x₄"),
        description=(
            "The cloud begins on the Euclidean unit sphere and approaches the boundary of a four-dimensional "
            "cube as p rises to 30. Every highlighted direction keeps its identity. Coordinate-plane hoops show "
            "the section shapes, and radial guides connect p=2 to the current corner-direction samples. "
            "Signed coordinate permutations preserve every sampled boundary throughout the change."
        ),
        formula="xₚ(u)=u/‖u‖ₚ    ·    2≤p≤30    ·    limₚ→∞ xₚ(u)=u/maxᵢ abs(uᵢ)",
        invariant="Σᵢ abs(xₚ,ᵢ)ᵖ = 1 at each finite p, and all coordinate-axis intersections stay fixed",
        make=_p_cloud,
        camera=(0.70, 0.37),
    ),
)


if __name__ == "__main__":
    from .scene import validate_study

    for study in STUDIES:
        validate_study(study)
        maximum = max(sum(len(trace.points) for trace in study.make(float(phase)))
                      for phase in np.linspace(0, 1, 33))
        assert maximum < 4000
        print(f"{study.id}: linked projections and {maximum} points per frame verified")

    ordered_radii = np.concatenate([_RADII[_RADIUS_GROUPS == i] for i in range(4)])
    assert len(set(_TRACK_INDICES)) == len(_TRACK_INDICES)
    for phase in np.linspace(0, 1, 33):
        factor = _covariance_factor(phase)
        covariance = factor @ factor.T
        assert abs(np.linalg.det(factor) - 1) < 1e-12
        assert np.all(np.linalg.eigvalsh(covariance) > 0)
        cloud = np.concatenate([trace.points for trace in _gaussian_cloud(phase)[:4]])
        squared_radius = np.einsum("ni,ij,nj->n", cloud, np.linalg.inv(covariance), cloud)
        assert np.allclose(squared_radius, ordered_radii**2, rtol=1e-12, atol=1e-12)
        assert np.allclose(cloud.mean(axis=0), 0.0)

    times = np.linspace(0, _MODE_PERIOD, 121)
    h = .0001
    for fraction, offsets in zip(_FRACTIONS, _OFFSETS):
        modal_energy = (fraction, 1 - fraction)
        orbit = _flow(times, modal_energy, offsets)
        tangent = (_flow(times + h, modal_energy, offsets)
                   - _flow(times - h, modal_energy, offsets)) / (2 * h)
        assert np.allclose(_energy(orbit), 1.0)
        assert np.allclose(orbit[0], orbit[-1])
        assert np.allclose(tangent, _vector_field(orbit), atol=1e-8)
    dqdp = _vector_field(_FIELD_POINTS)
    gradient = np.column_stack((_FIELD_POINTS[:, :2] @ _STIFFNESS, _FIELD_POINTS[:, 2:]))
    assert np.max(np.abs(np.sum(dqdp * gradient, axis=1))) < 1e-12

    for p in (2., 3., 6., 13., 30.):
        for orbit in _SIGNED_ORBITS:
            shell = _p_boundary(orbit.reshape(-1, 4), p)
            assert np.allclose(np.sum(abs(shell)**p, axis=1), 1.0)
            assert np.allclose(shell.mean(axis=0), 0.0)
            assert np.min(np.max(abs(shell), axis=1)) >= 4**(-1.0 / p) - 1e-12
        assert np.array_equal(_p_boundary(np.eye(4), p), np.eye(4))
    print("Mahalanobis radii, Hamiltonian tangent dynamics, and Lp conservation verified")
