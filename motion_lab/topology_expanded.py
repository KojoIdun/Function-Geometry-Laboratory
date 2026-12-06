"""Six four-coordinate incidence, topology, and symmetry studies."""

from itertools import combinations, product

import numpy as np

from .scene import Study, Trace
from .topology import (
    CELL24_VERTICES, CELL600_VERTICES, PHI, _chunks, _edge_walk, _rotate,
)


TAU = 2.0 * np.pi


def _complex_pair(z, w):
    return np.stack((z.real, z.imag, w.real, w.imag), axis=-1)


def _dual_120_geometry():
    primal = CELL600_VERTICES
    contact = np.isclose(primal @ primal.T, PHI / 2.0, atol=1e-12, rtol=0.0)
    tetrahedra = []
    for a, contact_row in enumerate(contact):
        later = np.flatnonzero(contact_row & (np.arange(len(primal)) > a))
        for b, c, d in combinations(later, 3):
            if contact[b, c] and contact[b, d] and contact[c, d]:
                tetrahedra.append((a, b, c, d))
    tetrahedra = np.asarray(tetrahedra)
    assert tetrahedra.shape == (600, 4)
    normals = primal[tetrahedra].sum(axis=1)
    vertices = normals / np.linalg.norm(normals, axis=1, keepdims=True)

    # Every candidate tetrahedron is an actual facet: its normal exposes
    # exactly its four vertices and all facets have the same support height.
    height = vertices @ primal.T
    supported = np.isclose(height, height.max(axis=1)[:, None], atol=1e-12, rtol=0.0)
    assert np.all(supported.sum(axis=1) == 4)
    assert np.all(np.take_along_axis(supported, tetrahedra, axis=1))
    assert np.allclose(height.max(axis=1), height[0].max())

    face_incidence = {}
    for vertex, tetrahedron in enumerate(tetrahedra):
        for triangle in combinations(tetrahedron, 3):
            face_incidence.setdefault(triangle, []).append(vertex)
    assert all(len(pair) == 2 for pair in face_incidence.values())
    edges = np.asarray(sorted(face_incidence.values()))
    assert edges.shape == (1200, 2)
    assert np.all(np.bincount(edges.ravel()) == 4)

    # In the dual, the primal vertices give 120 dodecahedral facets.
    cell_vertices = tuple(np.any(tetrahedra == v, axis=1) for v in range(len(primal)))
    cell_edges = tuple(edges[mask[edges].all(axis=1)] for mask in cell_vertices)
    assert all(mask.sum() == 20 for mask in cell_vertices)
    assert all(len(boundary) == 30 for boundary in cell_edges)
    assert np.allclose(vertices[cell_vertices[3]] @ primal[3], height[0].max())

    # A primal edge supplies the five dual vertices of a shared pentagon.
    neighbors = np.flatnonzero(contact[3])
    shared = tuple(edges[(cell_vertices[3] & cell_vertices[b])[edges].all(axis=1)]
                   for b in neighbors)
    assert len(neighbors) == 12 and all(len(pentagon) == 5 for pentagon in shared)
    assert all(len(set(pentagon.ravel())) == 5 for pentagon in shared)
    return vertices, _chunks(_edge_walk(edges), 24), cell_vertices, cell_edges, neighbors, shared


(DUAL_VERTICES, DUAL_WALK, DUAL_CELLS, DUAL_CELL_EDGES,
 DUAL_NEIGHBORS, DUAL_PENTAGONS) = _dual_120_geometry()


def _make_dual_120(phase):
    u = float(phase)
    t = TAU * u
    vertices = _rotate(DUAL_VERTICES, 0, 3, 0.26 * np.sin(t))
    vertices = _rotate(vertices, 1, 2, 0.18 * (1.0 - np.cos(t)))
    traces = [
        Trace(vertices[path], ink=0, weight=0.71, opacity=0.24)
        for path in DUAL_WALK
    ]
    traces.append(Trace(vertices, ink=0, mode="points", weight=0.8, opacity=0.42))
    choice = int(np.floor(u * len(DUAL_NEIGHBORS))) % len(DUAL_NEIGHBORS)
    neighbor = int(DUAL_NEIGHBORS[choice])
    for vertex, ink in ((3, 1), (neighbor, 3)):
        traces.extend(
            Trace(vertices[edge], ink=ink, opacity=0.85, weight=1.54)
            for edge in DUAL_CELL_EDGES[vertex]
        )
        traces.append(Trace(
            vertices[DUAL_CELLS[vertex]], ink=ink, mode="points", weight=1.24, opacity=0.86,
        ))
    traces.extend(Trace(vertices[edge], ink=4, weight=2.1) for edge in DUAL_PENTAGONS[choice])
    return tuple(traces)


def _link_radius():
    lo, hi = 0.0, 1.0
    for _ in range(64):
        split = (lo + hi) / 2.0
        if split**3 < (1.0 - split)**4.5:
            lo = split
        else:
            hi = split
    r2 = (lo + hi) / 2.0
    return np.sqrt(r2), np.sqrt(1.0 - r2)


LINK_R, LINK_S = _link_radius()


def _link_component(t, k, offset=0.0):
    alpha = (2*k + 1) * np.pi / 6.0 + offset
    z = LINK_R * np.exp(1j * (3.0*t + alpha))
    w = LINK_S * np.exp(2.0j * t)
    if offset == 0.0:
        assert np.allclose(z**6 + w**9, 0.0, atol=1e-12, rtol=0.0)
    return _complex_pair(z, w)


def _link_geometry():
    mesh = []
    angles = np.linspace(0.0, TAU, 61)
    for fixed in np.arange(8) * TAU/8.0:
        fixed_z = np.full_like(angles, LINK_R * np.exp(1j*fixed), dtype=complex)
        fixed_w = np.full_like(angles, LINK_S * np.exp(1j*fixed), dtype=complex)
        mesh.extend((
            Trace(_complex_pair(fixed_z, LINK_S * np.exp(1j*angles)), ink=0, weight=0.65, opacity=0.36),
            Trace(_complex_pair(LINK_R * np.exp(1j*angles), fixed_w), ink=0, weight=0.65, opacity=0.36),
        ))
    phase = np.linspace(0.0, TAU, 181)
    for k, ink in enumerate((1, 2, 3)):
        coords = _link_component(phase, k)
        assert np.allclose(coords[0], coords[-1])
        mesh.append(Trace(coords, ink=ink, weight=1.7, opacity=0.95))
        for offset in (-0.064, 0.064):
            mesh.append(Trace(_link_component(phase, k, offset), ink=ink, weight=0.68, opacity=0.49))
    return tuple(mesh)


LINK_MESH = _link_geometry()


def _make_link(phase):
    t = TAU * float(phase)
    traces = []
    for k, ink in enumerate((1, 2, 3)):
        run = np.linspace(t - 0.32, t, 37)
        traces.append(Trace(_link_component(run, k), ink=4, weight=2.0, opacity=0.88))
        traces.append(Trace(
            _link_component(np.array([t, t+TAU/2.0]), k), ink=ink, mode="points", weight=1.7,
        ))
    return LINK_MESH + tuple(traces)


def _open_book_point(eta, psi, page):
    z = np.cos(eta) * np.exp(1j * psi)
    w = np.sin(eta) * np.exp(1j * page)
    z, w = np.broadcast_arrays(z, w)
    points = _complex_pair(z, w)
    assert np.allclose(np.linalg.norm(points, axis=-1), 1.0)
    return points


def _page_mesh(page, ink, active):
    points = []
    slice_count, spoke_count, outline = (6, 10, 73) if active else (4, 6, 53)
    eta = np.linspace(0.0, np.pi / 2.0, 39 if active else 27)
    azimuth = np.linspace(0.0, TAU, outline)
    for offset in np.linspace(0.22, 1.38, slice_count):
        points.append(Trace(
            _open_book_point(offset, azimuth, page), ink=ink,
            weight=1.18 if active else 0.88, opacity=0.86 if active else 0.43,
        ))
    for phi in np.arange(spoke_count) * TAU/spoke_count:
        points.append(Trace(
            _open_book_point(eta, phi, page), ink=ink,
            weight=1.08 if active else 0.75, opacity=0.78 if active else 0.38,
        ))
    return tuple(points)


BOOK_BINDING = _open_book_point(0.0, np.linspace(0.0, TAU, 121), 0.0)
BOOK_PAGES = tuple(
    trace for ink, angle in enumerate(np.arange(4) * TAU / 4.0)
    for trace in _page_mesh(angle, ink, active=False)
)


def _make_open_book(phase):
    t = TAU * float(phase)
    moving = _page_mesh(t, 4, active=True)
    markers = _open_book_point(np.array([0.0, 0.45, 0.99, np.pi/2.0]), np.pi/4.0, t)
    assert np.allclose(markers[0, 2:], 0.0)
    assert np.allclose(_open_book_point(0.0, np.linspace(0.0, TAU, 121), t), BOOK_BINDING)
    return BOOK_PAGES + moving + (
        Trace(BOOK_BINDING, ink=1, weight=2.0, opacity=0.9),
        Trace(markers, ink=4, mode="points", weight=1.75),
    )


def _on_isoclinic(source, first, second):
    data = _rotate(source, 0, 1, first)
    return _rotate(data, 2, 3, second)


def _isoclinic_source_mesh():
    roots = CELL24_VERTICES
    adjacency = np.isclose(roots @ roots.T, 0.5, atol=1e-12, rtol=0.0)
    edges = np.argwhere(np.triu(adjacency, 1))
    return tuple(
        Trace(roots[path], ink=0, weight=0.64, opacity=0.34)
        for path in _chunks(_edge_walk(edges), 16)
    )


ISO_MESH = _isoclinic_source_mesh()


def _make_isoclinic(phase):
    t = TAU * float(phase)
    a = 0.62 + 0.40*np.sin(t)
    b = 0.31*a
    angle = np.linspace(0.0, a, 31)
    anisotropic_angle = np.linspace(0.0, b, 31)
    roots = CELL24_VERTICES
    iso = np.stack([_on_isoclinic(roots, q, q) for q in angle], axis=1)
    anisotropic = np.stack([
        _on_isoclinic(roots, q, r) for q, r in zip(angle, anisotropic_angle, strict=True)
    ], axis=1)
    isotropic_dot = np.einsum("ij,ij->i", roots, iso[:, -1, :])
    aniso_dot = np.einsum("ij,ij->i", roots, anisotropic[:, -1, :])
    assert np.allclose(isotropic_dot, np.cos(a))
    assert np.allclose(aniso_dot, np.sum(roots[:, :2]**2, axis=1)*np.cos(a)
                        + np.sum(roots[:, 2:]**2, axis=1)*np.cos(b))
    assert np.ptp(aniso_dot) > 1e-3
    traces = [
        Trace(points, ink=1, weight=1.25, opacity=0.89)
        for points in iso
    ]
    traces.extend(Trace(points, ink=2, weight=0.87, opacity=0.57) for points in anisotropic)
    traces.extend((
        Trace(roots, ink=0, mode="points", weight=1.29, opacity=0.88),
        Trace(iso[:, -1, :], ink=1, mode="points", weight=1.5),
        Trace(anisotropic[:, -1, :], ink=2, mode="points", weight=1.27, opacity=0.9),
    ))
    return ISO_MESH + tuple(traces)


def _sphere_grid():
    around = np.linspace(0.0, TAU, 61)
    traces = []
    for azimuth in np.arange(4)*np.pi/4.0:
        traces.append(np.column_stack((
            np.sin(around) * np.cos(azimuth), np.sin(around) * np.sin(azimuth),
            np.cos(around),
        )))
    for height in (-0.65, 0.0, 0.65):
        radius = np.sqrt(1.0 - height**2)
        traces.append(np.column_stack((
            radius*np.cos(around), radius*np.sin(around), np.full_like(around, height),
        )))
    return tuple(traces)


STEREO_SPHERES = _sphere_grid()
STEREO_POLE = np.array([0.0, 0.0, 0.0, 1.0])
STEREO_EQUATOR = tuple(
    Trace(np.column_stack((curve, np.zeros(len(curve)))), ink=0, weight=0.81, opacity=0.47)
    for curve in STEREO_SPHERES
)


def _stereo_project(x):
    image = x[:, :3] / (1.0 - x[:, 3, None])
    return np.column_stack((image, np.zeros(len(image))))


def _stereo_latitude(h, direction):
    return np.column_stack((direction*np.sqrt(1.0 - h*h), np.full(len(direction), h)))


def _make_stereo(phase):
    t = TAU * float(phase)
    h = 0.44 + 0.23*np.sin(t)
    curves = []
    for sign, ink in ((-1.0, 2), (1.0, 1)):
        for arc in STEREO_SPHERES:
            pieces = _stereo_latitude(sign*h, arc)
            image = _stereo_project(pieces)
            assert np.allclose(np.linalg.norm(pieces, axis=1), 1.0)
            assert np.allclose(np.linalg.norm(image, axis=1), np.sqrt((1+sign*h)/(1-sign*h)))
            curves.append(Trace(pieces, ink=ink, weight=0.91, opacity=0.53))
            curves.append(Trace(image, ink=ink, weight=1.33, opacity=0.85))

    phi = t + np.arange(4)*TAU/4.0
    beta = 0.67 + 0.18*np.cos(t)
    direction = np.column_stack((
        np.sin(beta)*np.cos(phi), np.sin(beta)*np.sin(phi), np.full(len(phi), np.cos(beta)),
    ))
    north = _stereo_latitude(h, direction)
    south = _stereo_latitude(-h, direction)
    large, small = _stereo_project(north), _stereo_project(south)
    assert np.allclose(np.linalg.norm(large, axis=1)*np.linalg.norm(small, axis=1), 1.0)
    for outer, upper, inner, lower in zip(large, north, small, south, strict=True):
        for ray, ink in ((np.array([STEREO_POLE, upper, outer]), 4),
                         (np.array([STEREO_POLE, inner, lower]), 3)):
            assert np.linalg.matrix_rank(ray[1:] - ray[:1], tol=1e-10) == 1
            curves.append(Trace(ray, ink=ink, weight=1.12, opacity=0.65))
    for points, ink in ((large, 1), (small, 2), (north, 4), (south, 3)):
        curves.append(Trace(points, ink=ink, mode="points", weight=1.38))
    return STEREO_EQUATOR + tuple(curves)


def _neighborly_curve(t):
    return np.stack((np.cos(t), np.sin(t), np.cos(2*t), np.sin(2*t)), axis=-1) / np.sqrt(2.0)


CURVE_T = np.arange(17)*TAU/17.0
CURVE_VERTICES = _neighborly_curve(CURVE_T)
CURVE_EDGES = np.asarray(list(combinations(range(len(CURVE_T)), 2)))
CURVE_WALK = _chunks(_edge_walk(CURVE_EDGES))
CURVE_BLEND = _neighborly_curve(np.linspace(0.0, TAU, 241))


def _support(t, a, b):
    return (1.0-np.cos(t-a))*(1.0-np.cos(t-b))


def _support_plane(a, b):
    offset = 1.0 + 0.5*np.cos(a-b)
    normal = np.sqrt(2.0)*np.array([
        -np.cos(a)-np.cos(b), -np.sin(a)-np.sin(b),
        0.5*np.cos(a+b), 0.5*np.sin(a+b),
    ])
    return offset, normal


def _plane_ribbon(start, end, normal, offset):
    line = end - start
    direction = line / np.linalg.norm(line)
    _, _, vh = np.linalg.svd(np.stack((direction, normal/np.linalg.norm(normal))))
    y, z = vh[2], vh[3]
    # This small box is an affine hyperplane guide. It is separate from the
    # exposed polytope face, which consists only of the tracked chord.
    corners = np.array([
        start + f*line + sy*0.12*y + sz*0.12*z
        for f, sy, sz in product((0.0, 1.0), (-1.0, 1.0), (-1.0, 1.0))
    ])
    assert np.allclose(corners @ normal + offset, 0.0)
    edges = np.array([
        (i, j) for i, j in combinations(range(8), 2)
        if (i^j).bit_count() == 1
    ])
    return tuple(Trace(corners[e], ink=4, weight=1.03, opacity=0.66) for e in edges)


def _make_neighborly(phase):
    u = float(phase) % 1.0
    left = int(u * len(CURVE_T))
    right = (left + 3 + int(5*u)) % len(CURVE_T)
    a, b = CURVE_T[[left, right]]
    start, end = CURVE_VERTICES[[left, right]]
    offset, normal = _support_plane(a, b)
    values = _support(CURVE_T, a, b)
    assert np.allclose(CURVE_VERTICES @ normal + offset, values)
    assert set(np.flatnonzero(np.isclose(values, 0.0))) == {left, right}
    assert np.all(values >= 0.0)
    traces = [
        Trace(CURVE_VERTICES[walk], ink=0, weight=0.74, opacity=0.39)
        for walk in CURVE_WALK
    ]
    traces.extend((
        Trace(CURVE_BLEND, ink=3, weight=1.6, opacity=0.93),
        Trace(CURVE_VERTICES, ink=0, mode="points", weight=1.33, opacity=0.85),
        Trace(np.array([start, end]), ink=1, weight=2.27),
        Trace(np.array([start, end]), ink=4, mode="points", weight=1.78),
    ))
    return tuple(traces) + _plane_ribbon(start, end, normal, offset)


FOUR_AXES = ("x", "y", "z", "w")
COMPLEX_AXES = ("Re z", "Im z", "Re w", "Im w")

STUDIES = (
    Study(
        id="dual-120-cell", title="The 120-cell by duality",
        subtitle="Tetrahedra become vertices and pentagons lock adjacent cells together",
        category="Polytopes", axes=FOUR_AXES,
        description=(
            "The network is the regular 120-cell, obtained by taking outward normals "
            "of all 600 tetrahedral facets of the 600-cell. Two colored cells are "
            "neighboring dodecahedra. Their bright shared face is a pentagon. The "
            "moving selection visits the neighbors of a fixed cell."
        ),
        formula="Dual vertices come from primal facets and dual edges cross primal triangles",
        invariant="600 vertices, 1,200 edges and 120 dodecahedral cells",
        make=_make_dual_120, camera=(0.59, 0.34),
    ),
    Study(
        id="seifert-torus-link", title="The (6,9) torus link",
        subtitle="The (6,9) torus link winds inside the three-sphere",
        category="Topology", axes=COMPLEX_AXES,
        description=(
            "The three bright centerlines are the link cut out by z⁶+w⁹=0 on the unit "
            "three-sphere. The faint grid and ribbons trace its supporting torus. "
            "The two complex phases run at rates three and two. Their locking "
            "condition creates three distinct closed components because gcd(6,9)=3."
        ),
        formula="z⁶+w⁹=0 and |z|²+|w|²=1",
        invariant="Three linked components, each with (3,2) phase winding",
        make=_make_link, camera=(0.69, 0.40),
    ),
    Study(
        id="open-book-s3", title="The open book of the three-sphere",
        subtitle="Every disk page ends on the same circle",
        category="Topology", axes=COMPLEX_AXES,
        description=(
            "Fix the argument of w to get a disk page. Its boundary is the circle w=0. "
            "The bright page turns through all arguments while its binding stays fixed. "
            "Off the binding, each point of the three-sphere selects a unique page "
            "through its nonzero w phase."
        ),
        formula="(z,w)=(cos η e^(iφ), sin η e^(iα)), 0≤η≤π/2",
        invariant="The page interiors are disjoint and all share the boundary w=0",
        make=_make_open_book, camera=(0.60, 0.31),
    ),
    Study(
        id="isoclinic-displacement", title="Equal-angle displacement",
        subtitle="A rotation moves every direction through the same 4D angle",
        category="Four-dimensional symmetry", axes=FOUR_AXES,
        description=(
            "Both sets of arcs start at the same 24 unit directions. The brighter "
            "set applies equal rotations in two orthogonal planes, so each endpoint "
            "makes the same inner-product angle with its start. The other set uses "
            "unequal angles and the displacement now depends on the source direction."
        ),
        formula="v·R(a,b)v = cos(a)(x²+y²) + cos(b)(z²+w²)",
        invariant="For a=b, the source-to-image inner product is cos(a) for every unit v",
        make=_make_isoclinic, camera=(0.62, 0.33),
    ),
    Study(
        id="stereographic-shells", title="The reciprocal shells",
        subtitle="Mirror latitudes become inverse-radius spheres under stereographic projection",
        category="Four-dimensional geometry", axes=FOUR_AXES,
        description=(
            "Two spherical latitudes of the unit three-sphere have heights +h and −h. "
            "They share the same source radius. Rays from the north pole put their "
            "stereographic images in the plane w=0, where one sphere expands and the "
            "other contracts. Their image radii are reciprocal."
        ),
        formula="P(x,y,z,w)=(x,y,z)/(1−w) and ρ(w)=√((1+w)/(1−w))",
        invariant="The image radii satisfy ρ(h)ρ(−h)=1",
        make=_make_stereo, camera=(0.71, 0.37),
    ),
    Study(
        id="neighborly-four-curve", title="Every pair is an edge",
        subtitle="A single harmonic curve supports a complete graph in four dimensions",
        category="Polytopes", axes=("cos t / √2", "sin t / √2", "cos 2t / √2", "sin 2t / √2"),
        description=(
            "Seventeen samples lie on a trigonometric moment curve in four coordinates. "
            "For any chosen pair a,b, a nonnegative trigonometric polynomial of degree "
            "two vanishes only at that pair. It is affine in the four source coordinates. "
            "The highlighted chord is therefore an exposed edge of the convex hull."
        ),
        formula="f(t)=(1−cos(t−a))(1−cos(t−b))≥0 with zeros at a,b",
        invariant="All 136 pairs among the 17 samples are actual convex-hull edges",
        make=_make_neighborly, camera=(0.56, 0.33),
    ),
)
