"""Three nonlinear surfaces with intrinsic seams and branch symmetries."""

import numpy as np

from .scene import Study, Trace


TAU = 2.0 * np.pi
ZETA = np.exp(1j * TAU / 3.0)


def _real_coordinates(z, w):
    """Keep two complex coordinates in their four shared real coordinates."""
    return np.stack((z.real, z.imag, w.real, w.imag), axis=-1)


def _klein(u, v):
    """The mapping torus of the reflection v ↦ −v, embedded in C².

    Since a has positive modulus, it fixes u modulo 2π and cos v. Once a
    lift of u is chosen, b gives sin v. The two first derivatives are
    orthogonal with nonzero lengths, so this injective map of the compact
    quotient is a smooth embedding.
    """
    a = (1.13 + 0.43 * np.cos(v)) * np.exp(1j * u)
    b = 0.43 * np.sin(v) * np.exp(0.5j * u)
    return _real_coordinates(a, b)


def _klein_geometry():
    transverse = np.linspace(0.0, TAU, 57)
    longitude = np.linspace(0.0, 2.0 * TAU, 121)
    traces = []
    for k, u in enumerate(np.linspace(0.0, TAU, 15, endpoint=False)):
        ink = (2 if k % 5 == 0 else 0)
        traces.append(Trace(_klein(u, transverse), ink=ink, weight=0.83, opacity=0.48))
    latitudes = np.linspace(0.0, np.pi, 10)
    for k, v in enumerate(latitudes):
        u = longitude[:61] if k in (0, len(latitudes) - 1) else longitude
        points = _klein(u, v)
        assert np.allclose(points[0], points[-1])
        traces.append(Trace(points, ink=1 if k % 3 else 3, opacity=0.73, weight=1.16))
    seam = _klein(0.0, transverse)
    traces.append(Trace(seam, ink=4, weight=1.5, opacity=0.87))
    assert np.allclose(_klein(TAU, transverse), _klein(0.0, -transverse))
    return tuple(traces)


KLEIN_GRID = _klein_geometry()


def _make_klein(phase):
    u = 2.0 * TAU * float(phase)
    # Mark a generic longitudinal loop and its partner one base turn ahead.
    loop = _klein(np.linspace(u - 0.76, u, 37), 0.92)
    v = np.array([0.28, 0.92, 1.53, 2.17, 2.79])
    marks = _klein(u, v)
    reflected = _klein(u + TAU, v)
    assert np.allclose(marks[:, :2], reflected[:, :2])
    assert np.allclose(marks[:, 2:], -reflected[:, 2:])
    return KLEIN_GRID + (
        Trace(loop, ink=4, weight=2.28),
        Trace(marks, ink=4, mode="points", weight=1.7),
        Trace(reflected, ink=3, mode="points", weight=1.53),
    )


def _fermat_trace(z, w):
    assert np.max(np.abs(z**3 + w**3 - 1.0)) < 4e-13
    return _real_coordinates(z, w)


def _lift_fermat(z, branch):
    """Follow one sheet continuously along a path avoiding branch points."""
    cube = 1.0 - z**3
    absolute = np.cbrt(np.abs(cube))
    return absolute * np.exp(1j * (np.unwrap(np.angle(cube)) + TAU * branch) / 3.0)


def _branch_loop(t, radius, center, branch=0):
    """Follow a positive loop about one simple branch point."""
    p = radius * np.exp(1j * t)
    z = ZETA**center * (1.0 + p)

    # The factor in parentheses has positive real part at the chosen radii.
    # Thus the unwrapped argument of 1−z³ is t+π+arg(3+3p+p²).
    factor = 3.0 + 3.0 * p + p*p
    assert np.all(factor.real > 0.0)
    w = np.cbrt(np.abs(p * factor)) * np.exp(
        1j * (t + np.pi + np.angle(factor) + TAU * branch) / 3.0
    )
    return z, w


def _fermat_geometry():
    arg = np.linspace(0.0, TAU, 73)
    traces = []
    for radius in (0.25, 0.5, 0.79, 1.18, 1.38):
        z = radius * np.exp(1j * arg)
        for sheet in range(3):
            w = _lift_fermat(z, sheet)
            assert np.allclose(w[0], w[-1])
            traces.append(Trace(_fermat_trace(z, w), ink=sheet, weight=0.9, opacity=0.63))
    r = np.linspace(0.08, 1.4, 45)
    for phi in (0.19 + np.arange(6) * TAU / 6.0):
        z = r * np.exp(1j * phi)
        for sheet in range(3):
            w = _lift_fermat(z, sheet)
            traces.append(Trace(_fermat_trace(z, w), ink=sheet, weight=0.69, opacity=0.36))
    t = np.linspace(0.0, 3.0 * TAU, 151)
    for k in range(3):
        for radius in (0.24, 0.4):
            z, w = _branch_loop(t, radius, k)
            assert np.allclose(z[0], z[-1]) and np.allclose(w[0], w[-1])
            assert np.allclose(z[0], z[50]) and np.allclose(ZETA*w[0], w[50])
            traces.append(Trace(
                _fermat_trace(z, w), ink=3 if radius < 0.3 else 4,
                weight=1.32, opacity=0.75,
            ))
    roots = ZETA ** np.arange(3)
    traces.append(Trace(
        _fermat_trace(roots, np.zeros_like(roots)), ink=4, mode="points", weight=1.5,
    ))
    return tuple(traces)


FERMAT_GRID = _fermat_geometry()


def _make_fermat(phase):
    t = 3.0 * TAU * float(phase)
    tails = []
    for center in range(3):
        z, w = _branch_loop(np.linspace(t - 0.56, t, 31), 0.24, center)
        tails.append(Trace(_fermat_trace(z, w), ink=4, weight=2.04))
    z, w = _branch_loop(t, 0.24, 0)
    z_copies = z * ZETA ** np.arange(3)
    w_copies = w * ZETA ** np.arange(3)
    copies = _fermat_trace(np.repeat(z_copies, 3), np.tile(w_copies, 3))
    return FERMAT_GRID + tuple(tails) + (
        Trace(copies, ink=4, mode="points", weight=1.63),
    )


def _projective_plane(theta, phi):
    """Evaluate [x:u] ↦ (xu, u²) on unit representatives in R × C.

    For u nonzero, C gives u up to sign and B fixes x up to that same sign.
    The two points with u=0 represent one projective point. The derivative
    of C detects changes in u off the pole, and the derivative of B detects
    them at the pole. Thus the map on the compact quotient is an embedding.
    """
    x = np.cos(theta)
    u = np.sin(theta) * np.exp(1j * phi)
    b, c = x*u, u*u
    assert np.allclose(b*b, (1.0 - np.abs(c))*c)
    return _real_coordinates(b, c)


def _projective_geometry():
    phi = np.linspace(0.0, TAU, 101)
    traces = []
    for k, theta in enumerate(np.linspace(0.14, 1.45, 10)):
        points = _projective_plane(theta, phi)
        assert np.allclose(points[0], points[-1])
        traces.append(Trace(points, ink=1 if k % 2 else 0, opacity=0.68, weight=1.12))
    theta = np.linspace(-np.pi / 2.0, np.pi / 2.0, 95)
    for k, phi0 in enumerate(np.linspace(0.0, np.pi, 14, endpoint=False)):
        points = _projective_plane(theta, phi0)
        assert np.allclose(points[0], points[-1])
        traces.append(Trace(points, ink=3 if k % 3 else 2, opacity=0.63, weight=0.98))
    # Follow the boundary once in the image. A once-round lift on S² goes
    # through two copies of the same boundary curve.
    boundary = _projective_plane(np.pi / 2.0, np.linspace(0.0, np.pi, 91))
    traces.append(Trace(boundary, ink=4, opacity=0.94, weight=1.47))
    check_theta = np.linspace(0.0, np.pi, 47)
    assert np.allclose(
        _projective_plane(check_theta, 0.62),
        _projective_plane(np.pi - check_theta, 0.62 + np.pi),
    )
    return tuple(traces)


PROJECTIVE_GRID = _projective_geometry()


def _make_projective(phase):
    phi = TAU * float(phase)
    theta = 0.58 + 0.18 * np.sin(phi)
    first = _projective_plane(theta, np.linspace(phi - 0.32, phi, 37))
    second = _projective_plane(theta, np.linspace(phi + np.pi - 0.32, phi + np.pi, 37))
    marks = _projective_plane(theta, np.array([phi, phi + np.pi]))
    assert np.allclose(marks[0, :2], -marks[1, :2])
    assert np.allclose(marks[0, 2:], marks[1, 2:])
    boundary = _projective_plane(np.pi / 2.0, np.array([phi]))
    return PROJECTIVE_GRID + (
        Trace(first, ink=1, weight=2.1),
        Trace(second, ink=3, weight=2.1),
        Trace(marks[:1], ink=1, mode="points", weight=1.8),
        Trace(marks[1:], ink=3, mode="points", weight=1.8),
        Trace(boundary, ink=4, mode="points", weight=1.5),
    )


STUDIES = (
    Study(
        id="klein-seam", title="The returning seam",
        subtitle="One turn reverses the fiber of an embedded Klein bottle",
        category="Topology", axes=("Re a", "Im a", "Re b", "Im b"),
        description=(
            "This mesh is embedded in four real coordinates. Its base angle comes from a. "
            "The signed position around the fiber uses b. One base turn sends v to −v, "
            "and two turns bring a generic marker back. Dropping a coordinate changes "
            "the image and can make separate points overlap."
        ),
        formula="a=(R+r cos v)e^(iu), b=r sin v e^(iu/2)",
        invariant="F(u+2π,v)=F(u,−v)",
        make=_make_klein, camera=(0.67, 0.36),
    ),
    Study(
        id="fermat-braid", title="The Fermat braid",
        subtitle="A branch loop cycles three sheets of a complex curve",
        category="Complex symmetry", axes=("Re z", "Im z", "Re w", "Im w"),
        description=(
            "The woven lines are sampled paths on a smooth complex curve with two real "
            "dimensions. The bright markers include independent cube-root rotations of "
            "each complex coordinate. Follow one lifted loop around a point with w=0. "
            "Its z coordinate returns after one circuit and its w coordinate advances "
            "to the next sheet. Three circuits close the lift."
        ),
        formula="z³+w³=1, with symmetry (z,w)↦(ζᵃz,ζᵇw), ζ³=1",
        invariant="Every plotted point satisfies z³+w³=1",
        make=_make_fermat, camera=(0.66, 0.29),
    ),
    Study(
        id="projective-fold", title="The antipodal fold",
        subtitle="A projective plane threaded into four real coordinates",
        category="Topology", axes=("Re B", "Im B", "Re C", "Im C"),
        description=(
            "Each source is a line in three real dimensions, represented by a unit pair "
            "(x,u) with x real and u complex. The quadratic map is unchanged by a common "
            "sign reversal. Recovering u from C and x from B fixes the original line. "
            "At a typical fixed C, "
            "the moving twins have opposite B. Both coordinates together distinguish "
            "their source lines."
        ),
        formula="(B,C)=(xu,u²), x²+|u|²=1",
        invariant="B²=(1−|C|)C, with |C|≤1",
        make=_make_projective, camera=(0.59, 0.34),
    ),
)
