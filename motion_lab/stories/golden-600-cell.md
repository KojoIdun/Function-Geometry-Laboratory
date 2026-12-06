## A local structure in a large network

Begin with the brighter vertex, its twelve spokes and the ring of edges at their other ends. The rest of the polytope is present as a faint wire network. As the source and lens turn, the emphasized neighborhood remains attached to the same vertex. The twelve outer points are the nearest neighbors of that vertex. Their own thirty edges form a regular icosahedron inside a three-dimensional affine plane in the source. The film invites us to identify a familiar solid by its distances even when the projected outline looks irregular.

The full object is the 600-cell. Its 120 vertices all have norm one. The sampler builds them in three coordinate families. Eight are the signed coordinate basis vectors. Sixteen have four entries of magnitude 1/2, with all independent signs. The other 96 are even permutations of (0, ±1/2, ±φ/2, ±1/(2φ)), where φ = (1+√5)/2 and the three signs are independent. The identity φ² = φ+1 makes the squared norm of every point in the third family equal to one.

## Nearest neighbors and the golden ratio

For two unit points u and v, the squared distance is 2−2u·v. Distinct points are nearest neighbors when their dot product takes its largest value. In the coordinate list that value is φ/2. The sampler checks the value over all distinct pairs, finds exactly twelve such neighbors for each vertex, and verifies that the graph has 120 × 12 / 2 = 720 edges. Rotating the full source preserves these dot products and keeps the same pairs joined in every frame.

The emphasized vertex is e₄ before the turn. Its neighbors must therefore have fourth coordinate φ/2. The 12 qualifying triples in the other coordinates have magnitudes consisting of zero, 1/2 and 1/(2φ). Their permutations have a fixed cyclic ordering, and their two nonzero signs vary independently. All have the same distance from the center (0,0,0,φ/2) of their affine slice. After an overall rescaling and, if needed, a reflection of the first three axes, these are the familiar triples obtained by cycling (0, ±1, ±φ).

## Recover the local solid

The icosahedron has five edges meeting each vertex. That can be checked directly here by restricting the nearest-neighbor condition to the twelve vertices in the slice. Each has five neighbors among the twelve, giving 12 × 5 / 2 = 30 edges. The triangular faces of the slice give twenty three-element neighbor groups. Together with the emphasized vertex, each group consists of four mutually adjacent vertices and gives a tetrahedron incident at that vertex.

The tetrahedra in the 600-cell account for its name. A supporting plane contains each such group of four. Counting the groups incident at a vertex, then accounting for the four vertices per tetrahedron, gives 120 × 20 / 4 = 600 tetrahedral cells. The duality study recovers those same cells by enumerating their four-vertex sets and verifying that their planes actually support the hull. This support condition matters because an arbitrary clique in a graph attached to a point set cannot be assumed to define an exposed face.

The supporting-plane test has a short analytic check. Take four mutually adjacent vertices v₁ through v₄ and use their sum as a normal. Its dot product with any of those four vertices is 1+3φ/2. At any other vertex, the dot product is at most 4 times φ/2, since each of the four terms is bounded by the largest distinct-vertex dot product. The selected value is greater because φ<2.

## Separate the geometry from the camera

A 3D projection of the highlighted slice can look stretched because its orientation relative to the omitted coordinate changes through the film. A 2D shadow loses another component and can make nonadjacent vertices or edges appear to meet. Any rigid source rotation, on the other hand, preserves the dot products and the icosahedron’s edge lengths. The source coordinate tray retains these values when either lens produces a convincing distortion.

Pause near the start and choose the Axis aligned lens. Pin the bright source vertex and one of the endpoints of its spokes. Compute their dot product from the source coordinates and compare with φ/2. Next, clear the pins and choose two endpoints joined by a bright edge in the ring. Their source squared distance should agree with that of the spoke, 2−φ. Change the X–W angle while keeping the two pins. The same pair can become further apart in one shadow or closer in another even though the four-coordinate distance stays fixed.

## Move from a vertex to a cell

A useful extension starts with the four mutually adjacent vertices of one tetrahedron. Sum their unit vectors and normalize the result. Each of the four vertices then has the same dot product with the new direction. Test that all remaining vertices have smaller dot product, so the direction exposes that tetrahedron. Repeat for nearby tetrahedra and connect two directions whenever their cells share a triangular face. This makes vertices of a new convex hull out of the 600-cell’s facets. The local icosahedron has now led to the regular 120-cell through a test you can perform with coordinates.
