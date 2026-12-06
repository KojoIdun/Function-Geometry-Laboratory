"""Rigid four-polytopes and great-circle fibers with checked coordinates."""

from itertools import combinations, permutations, product

import numpy as np

from .scene import Study, Trace


TAU = 2.0 * np.pi
PHI = (1.0 + np.sqrt(5.0)) / 2.0


def _rotate(points, first, second, angle):
    """Rotate two coordinates while preserving all inner products."""
    rotated = points.copy()
    c, s = np.cos(angle), np.sin(angle)
    rotated[:, first] = c * points[:, first] - s * points[:, second]
    rotated[:, second] = s * points[:, first] + c * points[:, second]
    return rotated


def _edges(vertices, adjacent_dot, expected_degree):
    inner = vertices @ vertices.T
    adjacency = np.isclose(inner, adjacent_dot, atol=1e-12, rtol=0.0)
    assert np.allclose(np.diag(inner), 1.0)
    assert np.max(inner[np.triu_indices(len(vertices), 1)]) <= adjacent_dot + 1e-12
    assert np.all(adjacency.sum(axis=1) == expected_degree)
    return np.argwhere(np.triu(adjacency, 1))


def _edge_walk(edges):
    """Walk every edge once in a connected graph of even degrees."""
    neighbors = {}
    for a, b in edges:
        neighbors.setdefault(int(a), set()).add(int(b))
        neighbors.setdefault(int(b), set()).add(int(a))
    assert all(len(targets) % 2 == 0 for targets in neighbors.values())
    stack, circuit = [min(neighbors)], []
    while stack:
        a = stack[-1]
        if neighbors[a]:
            b = min(neighbors[a])
            neighbors[a].remove(b)
            neighbors[b].remove(a)
            stack.append(b)
        else:
            circuit.append(stack.pop())
    assert len(circuit) == len(edges) + 1 and circuit[0] == circuit[-1]
    return np.array(circuit[::-1])


def _chunks(walk, length=16):
    """Leave adjacent fragments joined at their shared endpoint."""
    return tuple(walk[i:i + length + 1] for i in range(0, len(walk) - 1, length))


def _cell24_geometry():
    """Unit-normalized D₄ roots and the octahedral facets they bound."""
    roots = []
    for first, second in combinations(range(4), 2):
        for a, b in product((-1.0, 1.0), repeat=2):
            point = np.zeros(4)
            point[first], point[second] = a, b
            roots.append(point)
    raw = np.asarray(roots)
    vertices = raw / np.sqrt(2.0)
    edges = _edges(vertices, 0.5, 8)
    normals = np.concatenate((np.eye(4), -np.eye(4), np.array(
        list(product((-0.5, 0.5), repeat=4))
    )))
    facets = np.isclose(normals @ raw.T, 1.0)
    assert len(vertices) == len(facets) == 24 and len(edges) == 96
    assert np.all(facets.sum(axis=1) == 6)
    assert np.all(facets.sum(axis=0) == 6)
    facet_edges = tuple(edges[facet[edges].all(axis=1)] for facet in facets)
    assert all(len(boundary) == 12 for boundary in facet_edges)
    return vertices, edges, normals, facets, facet_edges


CELL24_VERTICES, CELL24_EDGES, CELL24_NORMALS, CELL24_FACETS, CELL24_BOUNDARIES = _cell24_geometry()
CELL24_WALK = _chunks(_edge_walk(CELL24_EDGES))
CELL24_FACET_WALKS = tuple(_edge_walk(edges) for edges in CELL24_BOUNDARIES)


def _make_cell24(phase):
    t = TAU * float(phase)
    vertices = _rotate(CELL24_VERTICES, 0, 3, 0.36 * np.sin(t))
    vertices = _rotate(vertices, 1, 2, 0.18 * (1.0 - np.cos(t)))
    traces = [Trace(points=vertices[path], ink=0, weight=0.8, opacity=0.44) for path in CELL24_WALK]
    traces.append(Trace(points=vertices, ink=0, mode="points", weight=1.0, opacity=0.72))

    # The probe picks a support plane and its antipodal partner.
    direction = np.array([np.cos(t), 0.28, -0.24, np.sin(t)])
    facet = int(np.argmax(CELL24_NORMALS @ direction))
    opposite = int(np.argmax(CELL24_NORMALS @ -CELL24_NORMALS[facet]))
    for facet, ink, opacity in ((facet, 1, 0.99), (opposite, 2, 0.82)):
        traces.append(Trace(points=vertices[CELL24_FACET_WALKS[facet]],
                            ink=ink, weight=1.75, opacity=opacity))
        traces.append(Trace(
            points=vertices[CELL24_FACETS[facet]], ink=ink, mode="points",
            weight=1.6, opacity=opacity,
        ))
    return tuple(traces)


def _hopf_fiber(theta, longitude, phase):
    """Lift a fixed point on the base sphere to its entire U(1) orbit."""
    north, south = np.cos(theta / 2.0), np.sin(theta / 2.0)
    angle = phase + longitude
    return np.stack((
        north * np.cos(phase), north * np.sin(phase),
        south * np.cos(angle), south * np.sin(angle),
    ), axis=-1)


def _hopf_map(points):
    x, y, z, w = points.T
    return np.column_stack((2.0 * (x*z + y*w), 2.0 * (x*w - y*z),
                            x*x + y*y - z*z - w*w))


def _hopf_geometry():
    parameter = np.linspace(0.0, TAU, 79)
    specifications = []
    bands = ((0.44, 4), (0.98, 6), (np.pi / 2.0, 8), (2.21, 6), (2.68, 4))
    for ink, (theta, count) in enumerate(bands):
        for ring in range(count):
            longitude = TAU * (ring + 0.21 * ink) / count
            points = _hopf_fiber(theta, longitude, parameter)
            image = _hopf_map(points)
            target = np.array([np.sin(theta) * np.cos(longitude),
                               np.sin(theta) * np.sin(longitude), np.cos(theta)])
            assert np.allclose(np.linalg.norm(points, axis=1), 1.0)
            assert np.allclose(image, target)
            assert np.allclose(points[0], points[-1])
            specifications.append((ink, ring, theta, longitude, points))
    return tuple(specifications)


HOPF_FIBERS = _hopf_geometry()
HOPF_POLES = tuple(_hopf_fiber(theta, 0.0, np.linspace(0.0, TAU, 97))
                   for theta in (0.0, np.pi))


def _make_hopf(phase):
    t = TAU * float(phase)
    traces = [
        Trace(points=points, ink=ink, weight=1.35, opacity=0.64 if ring % 2 else 0.82)
        for ink, ring, _, _, points in HOPF_FIBERS
    ]
    traces.extend(
        Trace(points=points, ink=ink, weight=2.0, opacity=0.94)
        for ink, points in zip((0, 4), HOPF_POLES, strict=True)
    )
    for ink in range(5):
        markers = np.vstack([
            _hopf_fiber(theta, longitude, t + longitude / 3.0)
            for band, _, theta, longitude, _ in HOPF_FIBERS if band == ink
        ])
        traces.append(Trace(points=markers, ink=ink, mode="points", weight=1.55))
    for ink, theta in ((0, 0.0), (4, np.pi)):
        markers = _hopf_fiber(theta, 0.0, t + TAU * np.arange(5) / 5.0)
        traces.append(Trace(points=markers, ink=ink, mode="points", weight=1.7))
    return tuple(traces)


def _even(perm):
    inversions = sum(perm[i] > perm[j] for i, j in combinations(range(4), 2))
    return inversions % 2 == 0


def _cell600_geometry():
    """The 120 unit quaternions of a coordinate realization of the 600-cell."""
    coordinate_axes = np.concatenate((np.eye(4), -np.eye(4)))
    half_signs = np.asarray(list(product((-0.5, 0.5), repeat=4)))
    even_permutations = tuple(perm for perm in permutations(range(4)) if _even(perm))
    golden_family = []
    for signs in product((-1.0, 1.0), repeat=3):
        base = (0.0, signs[0] / 2.0, signs[1] * PHI / 2.0, signs[2] / (2.0 * PHI))
        golden_family.extend(tuple(base[i] for i in perm) for perm in even_permutations)
    vertices = np.concatenate((coordinate_axes, half_signs, golden_family))
    assert len(np.unique(vertices, axis=0)) == 120
    edges = _edges(vertices, PHI / 2.0, 12)
    assert len(edges) == 720

    # At any vertex, the twelve neighbors form its regular icosahedral vertex
    # figure. All of its vertices lie in the affine plane v·x = φ/2.
    handle = 3  # e₄
    lower = np.isclose(vertices @ vertices[handle], PHI / 2.0)
    ring_edges = edges[lower[edges].all(axis=1)]
    spokes = edges[(edges == handle).any(axis=1)]
    neighbor_degree = np.bincount(ring_edges.ravel(), minlength=len(vertices))
    assert lower.sum() == len(spokes) == 12 and len(ring_edges) == 30
    assert np.all(neighbor_degree[lower] == 5)
    return vertices, edges, handle, lower, ring_edges, spokes


(CELL600_VERTICES, CELL600_EDGES, CELL600_HANDLE, CELL600_NEIGHBORS,
 CELL600_FIGURE, CELL600_SPOKES) = _cell600_geometry()
CELL600_WALK = _chunks(_edge_walk(CELL600_EDGES))


def _make_cell600(phase):
    t = TAU * float(phase)
    vertices = _rotate(CELL600_VERTICES, 0, 3, 0.49 * np.sin(t))
    vertices = _rotate(vertices, 1, 2, 0.20 * (1.0 - np.cos(t)))
    traces = [
        Trace(points=vertices[path], ink=0, weight=0.68, opacity=0.21)
        for path in CELL600_WALK
    ]
    traces.extend(
        Trace(points=vertices[edge], ink=1, weight=1.75, opacity=0.86)
        for edge in CELL600_FIGURE
    )
    traces.extend(
        Trace(points=vertices[edge], ink=2, weight=1.43, opacity=0.83)
        for edge in CELL600_SPOKES
    )
    traces.append(Trace(points=vertices, ink=0, mode="points", weight=0.85, opacity=0.54))
    traces.append(Trace(
        points=vertices[CELL600_NEIGHBORS], ink=1, mode="points", weight=1.32, opacity=0.96
    ))
    traces.append(Trace(
        points=vertices[[CELL600_HANDLE]], ink=3, mode="points", weight=2.1
    ))
    return tuple(traces)


STUDIES = (
    Study(
        id="rotating-24-cell", title="The rotating 24-cell",
        subtitle="A direction sweep finds pairs of octahedral facets",
        category="Polytopes", axes=("x", "y", "z", "w"),
        description=(
            "The 24 unit vertices come from the D₄ roots. Every vertex has eight neighbors "
            "and each highlighted supporting plane cuts out a regular octahedron. The two "
            "highlighted cells are opposite facets of the same rotating 4-polytope."
        ),
        formula="V = { permutations of (±1, ±1, 0, 0) } / √2",
        invariant="24 vertices, 96 edges and 24 octahedral facets",
        make=_make_cell24, camera=(0.63, 0.33),
    ),
    Study(
        id="hopf-fibers", title="Hopf fibers",
        subtitle="A sphere whose points lift to linked circles",
        category="Topology", axes=("Re z₁", "Im z₁", "Re z₂", "Im z₂"),
        description=(
            "Each colored band groups fibers over one latitude of the base sphere. "
            "Every trace stays on the unit three-sphere. The moving points travel "
            "along their great circles while each image under the Hopf map stays fixed."
        ),
        formula="(z₁,z₂) = e^(iu)(cos(θ/2), e^(iφ) sin(θ/2))",
        invariant="|z₁|² + |z₂|² = 1, with one fixed Hopf image per fiber",
        make=_make_hopf, camera=(0.67, 0.27),
    ),
    Study(
        id="golden-600-cell", title="The golden 600-cell",
        subtitle="An icosahedron hidden in the neighbors of a single vertex",
        category="Polytopes", axes=("x", "y", "z", "w"),
        description=(
            "All 120 unit vertices have twelve nearest neighbors. Focus on the bright "
            "vertex and the twelve edges that meet it. The thirty edges between those "
            "neighbors form an icosahedron in a three-dimensional affine slice."
        ),
        formula="Adjacent v·u = φ/2, where φ = (1 + √5)/2",
        invariant="120 vertices, 720 edges, and a regular icosahedral vertex figure",
        make=_make_cell600, camera=(0.51, 0.34),
    ),
)
