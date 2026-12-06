"""A rotating 24-cell density pattern from two exact oscillator modes."""

import numpy as np

from .scene import Study, Trace
from .topology import CELL24_NORMALS, CELL24_VERTICES, CELL24_WALK, _chunks, _edges, _edge_walk


BEAT_TIME = np.pi / 3
OMEGA = .75
BODY_TURNS = .125
WITNESS_RADIUS = 2.
MODE_AMPLITUDE = 1 / 24
NORMALIZATION = np.sqrt(301) / 16
SAMPLE_RADII = (1.55, 1.79, 2., 2.22, 2.40)
DUAL_WALK = _chunks(_edge_walk(_edges(CELL24_NORMALS, .5, 8)))


def harmonic6(points):
    """The harmonic part of the centered sixth directional moment."""
    squares = np.asarray(points, dtype=float)**2
    radius_squared = np.sum(squares, axis=-1)
    fourth = np.sum(squares**2, axis=-1)
    sixth = np.sum(squares**3, axis=-1)
    # The four sign choices cancel all odd exponents in each coordinate pair.
    moment = (3*sixth + 15*(fourth*radius_squared - sixth)) / 2
    return moment - 15/8 * radius_squared**3


def body_rotate(points, angle):
    """Actively rotate both orthogonal planes by the same signed angle."""
    c, s = np.cos(angle), np.sin(angle)
    x, y, z, w = np.moveaxis(np.asarray(points, dtype=float), -1, 0)
    return np.stack((c*x-s*y, s*x+c*y, c*z-s*w, s*z+c*w), axis=-1)


def lab_amplitude(points, time):
    """Evaluate a normalized solution of the oscillator with a rotation generator."""
    pts = np.asarray(points, dtype=float)
    ground = np.exp(-np.sum(pts*pts, axis=-1)/2) / np.pi
    body = body_rotate(pts, -OMEGA*time)
    beat = 1 + MODE_AMPLITUDE*harmonic6(body)*np.exp(-6j*time)
    return ground * np.exp(-2j*time) * beat / NORMALIZATION


def relative_density(body_points, time):
    """Return density divided by the shared radial envelope G²/N²."""
    relative_mode = MODE_AMPLITUDE * harmonic6(body_points)
    return (1 + relative_mode*np.cos(6*time))**2 + (relative_mode*np.sin(6*time))**2


def _angular_samples():
    """Trace the angular sectors between each vertex and its six incident dual normals."""
    associated = np.isclose(CELL24_VERTICES @ CELL24_NORMALS.T, 1/np.sqrt(2))
    first, second = np.nonzero(associated)
    arcs = []
    for fraction in (.24, .48, .72):
        directions = (1-fraction)*CELL24_VERTICES[first] + fraction*CELL24_NORMALS[second]
        arcs.append(directions / np.linalg.norm(directions, axis=1, keepdims=True))
    return np.concatenate([CELL24_VERTICES, CELL24_NORMALS, *arcs])


DIRECTIONS = _angular_samples()
SHELL_POINTS = np.concatenate([r*DIRECTIONS for r in SAMPLE_RADII])
SHELL_H = MODE_AMPLITUDE * harmonic6(SHELL_POINTS)
TEST_DIRECTIONS = np.array([[1/np.sqrt(2), 1/np.sqrt(2), 0., 0.], [0., 1., 0., 0.]])
TEST_RADIUS = np.linspace(1.21, 2.39, 37)
TEST_RAYS = TEST_DIRECTIONS[:, None, :] * TEST_RADIUS[None, :, None]


def _cages(angle):
    original = body_rotate(WITNESS_RADIUS * CELL24_VERTICES, angle)
    dual = body_rotate(WITNESS_RADIUS * CELL24_NORMALS, angle)
    result = []
    for points, paths, ink in ((original, CELL24_WALK, 0), (dual, DUAL_WALK, 3)):
        result.extend(Trace(points[path], ink=ink, weight=.94, opacity=.47) for path in paths)
        result.append(Trace(points, ink=ink, mode="points", weight=1.28, opacity=.78))
    return result


def _density_samples(time, angle):
    points = body_rotate(SHELL_POINTS, angle)
    interference = np.cos(6*time)
    # Divide by the common Gaussian envelope before comparing shell points.
    relative = (1+SHELL_H*interference)**2 + (SHELL_H*np.sin(6*time))**2
    limits = (
        (0., .16, 2, .65, .20),
        (.16, .60, 2, .83, .47),
        (.60, 1., 2, .75, .36),
        (1., 1.35, 1, .69, .30),
        (1.35, 2.30, 1, .90, .47),
        (2.30, 4., 1, 1.17, .70),
        (4., np.inf, 1, 1.49, .91),
    )
    traces = []
    for low, high, ink, weight, opacity in limits:
        selected = points[(relative >= low) & (relative < high)]
        if len(selected):
            traces.append(Trace(selected, ink=ink, mode="points", weight=weight, opacity=opacity))
    return traces


def _laboratory_witnesses(time, angle):
    """Leave radial rulers fixed in space while their local density changes."""
    marked = WITNESS_RADIUS * TEST_DIRECTIONS
    samples = relative_density(body_rotate(marked, -angle), time)
    traces = [Trace(ray, ink=4, weight=.77, opacity=.45) for ray in TEST_RAYS]
    for point, ratio in zip(marked, samples, strict=True):
        # The guide remains findable even if its density vanishes.
        response = min(1., float(ratio)/4)
        traces.append(Trace(point[None, :], ink=4, mode="points",
                            weight=1.08 + 1.91*response, opacity=.30 + .67*response))
    return traces


def make_self_turning(phase):
    time = BEAT_TIME * float(phase)
    angle = OMEGA*time
    return tuple([*_cages(angle), *_density_samples(time, angle), *_laboratory_witnesses(time, angle)])


def density_readout(phase):
    time = BEAT_TIME * phase
    marked = WITNESS_RADIUS * TEST_DIRECTIONS
    original, dual = relative_density(marked, time)
    fixed_a, fixed_b = relative_density(body_rotate(marked, -OMEGA*time), time)
    readings = {"Original": original, "Dual": dual, "Fixed A": fixed_a, "Fixed B": fixed_b}
    return "Density relative to envelope at radius 2", {key: f"{value:.2f}×" for key, value in readings.items()}


STUDIES = (
    Study(
        id="self-turning-24-cell",
        title="The Self-Turning 24-Cell",
        subtitle="An interference beat passes through two cages while the body turns in four-space",
        category="Polytopes",
        axes=("Spatial x", "Spatial y", "Spatial z", "Spatial w"),
        description=(
            "The two wire cages mark the original and dual 24-cell directions at the same radius two. "
            "All four axes are spatial. Nested shells of points encode the calculated density relative "
            "to the shared radial Gaussian envelope. Teal means enhanced density and amber means "
            "suppressed density. Gold radial guides stay fixed in laboratory space, and their marker "
            "sizes and brightness track local density. Within the turning body a ground mode and a "
            "degree-six harmonic mode beat once in model time π/3. The body turns through 45° in both "
            "orthogonal planes at angular speed 3/4, exchanging the two cage positions in laboratory space. "
            "The body turn is part of the exact rotating-generator model. Changing the projection lens "
            "alone leaves the field unchanged."
        ),
        formula="ψ_lab = e^(−2it) G(r)[1 + H₆(R⁻¹x)e^(−6it)/24]/N   ·   θ = 3t/4",
        invariant="The radius-two cage densities relative to the common envelope are 2 ± 2 cos(6t).",
        make=make_self_turning,
        camera=(1.14, .52),
        film_fit_to_lines=True,
        body_turns=BODY_TURNS,
        studio_readout=density_readout,
        layer_labels=(
            "Original 24-cell cage",
            "Density above Gaussian envelope",
            "Density below Gaussian envelope",
            "Dual 24-cell cage",
            "Laboratory-frame witnesses",
        ),
    ),
)


def check_self_turning():
    """Check the polynomial, exact interference witnesses, dynamics, and views."""
    from .scene import validate_study

    rng = np.random.default_rng(51)
    pts = .64 * rng.standard_normal((19, 4))
    r2 = np.sum(pts**2, axis=1)
    dots = pts @ CELL24_VERTICES.T
    assert np.allclose(np.sum(dots**4, axis=1), 3*r2**2)
    assert np.allclose(harmonic6(pts), np.sum(dots**6, axis=1) - 15/8*r2**3)
    assert np.allclose(harmonic6(CELL24_VERTICES), 3/8)
    assert np.allclose(harmonic6(CELL24_NORMALS), -3/8)
    turned = body_rotate(CELL24_VERTICES, np.pi/4)
    assert np.allclose(np.max(turned @ CELL24_NORMALS.T, axis=1), 1)
    turned_again = body_rotate(CELL24_NORMALS, np.pi/4)
    assert np.allclose(np.max(turned_again @ CELL24_VERTICES.T, axis=1), 1)
    assert np.allclose(harmonic6(body_rotate(pts,np.pi/4)), -harmonic6(pts))

    # Hermite quadrature integrates the Gaussian-weighted polynomial H₆² exactly.
    samples, weights = np.polynomial.hermite.hermgauss(8)
    positions = np.stack(np.meshgrid(*([samples]*4), indexing="ij"), axis=-1).reshape(-1,4)
    product_weights = np.prod(np.stack(np.meshgrid(*([weights]*4), indexing="ij"), axis=-1), axis=-1).ravel()/np.pi**2
    harmonic = harmonic6(positions)
    assert np.isclose(product_weights @ harmonic, 0)
    assert np.isclose(product_weights @ harmonic**2, 405/4)
    assert np.isclose(1 + MODE_AMPLITUDE**2*405/4, NORMALIZATION**2)
    assert np.allclose(relative_density(WITNESS_RADIUS*CELL24_VERTICES,0),4)
    assert np.allclose(relative_density(WITNESS_RADIUS*CELL24_NORMALS,0),0)
    assert np.allclose(relative_density(WITNESS_RADIUS*CELL24_VERTICES,BEAT_TIME/2),0)
    assert np.allclose(relative_density(WITNESS_RADIUS*CELL24_NORMALS,BEAT_TIME/2),4)
    assert np.allclose(np.abs(lab_amplitude(WITNESS_RADIUS*CELL24_VERTICES,BEAT_TIME)),0)

    # Finite-difference independent check of i∂tψ=(Hosc+ΩJ)ψ.
    generator_direction = np.column_stack((-pts[:,1],pts[:,0],-pts[:,3],pts[:,2]))
    h = 1e-4
    for time in (.03, .37, .83):
        field = lab_amplitude(pts,time)
        plus = np.stack([lab_amplitude(pts+h*axis,time) for axis in np.eye(4)],axis=-1)
        minus = np.stack([lab_amplitude(pts-h*axis,time) for axis in np.eye(4)],axis=-1)
        gradient = (plus - minus)/(2*h)
        laplacian = np.sum(plus + minus - 2*field[:,None],axis=1)/h**2
        j = -1j*np.sum(generator_direction*gradient,axis=1)
        lhs = 1j*(lab_amplitude(pts,time+h)-lab_amplitude(pts,time-h))/(2*h)
        assert np.allclose(lhs, -.5*laplacian + .5*r2*field + OMEGA*j, atol=3e-7)
    validate_study(STUDIES[0])


if __name__ == "__main__":
    check_self_turning()
    print("24-cell harmonic, normalized modes, exchange, rotation generator, and views verified.")
