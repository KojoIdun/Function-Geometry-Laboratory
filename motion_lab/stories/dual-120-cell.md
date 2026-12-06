## Find the shared pentagon

Look for a pair of neighboring cells picked out from the wire network. One cell persists as the second changes, and their common pentagon has the clearest stroke. Each highlighted cell is a regular dodecahedron, living in its own three-dimensional supporting plane. The contact they share has five vertices. Their relationship comes from exchanging vertices and facets of another four-dimensional solid, the 600-cell. The neighbor sweep visits all twelve cells sharing a pentagonal face with the reference cell.

The source geometry has 600 vertices, 1,200 edges and 120 cells. These are four-coordinate points and incidences, established before the film lens places the scene on a screen. The light network can look very dense from some angles. Following the common pentagon gives a smaller piece to test when the complete outline is difficult to parse.

## Make vertices from supporting planes

Take the 600-cell as a convex polytope containing the origin in its interior. A facet has an outward unit normal n and an inequality n·x ≤ h, where h is its positive support height. Its four vertices are the points at equality. The polar dual consists of the points y such that y·x ≤ 1 for every x in the original polytope. The normal scaled to n/h lies in the polar and attains equality at all four facet vertices. These four independent plane conditions make it a vertex of the polar.

The sampler finds the tetrahedra by testing four-point groups of pairwise nearest neighbors in the 600-cell. The sum of the four points gives a normal to their affine plane. One can verify that the four specified points maximize dot product with this normal and that every other point gives a strictly smaller value. All facets have the same supporting height. Normalizing all the directions to unit length therefore makes one common change of scale to the polar. There are 600 directions, explaining the vertex count of the scene.

The independence of the four equality conditions also follows geometrically. The differences of four vertices of a tetrahedron span three tangent directions, and their supporting plane lies at nonzero distance from the origin. Including any one of the vertices therefore supplies the fourth independent direction.

## Exchange triangles, edges and cells

A triangle is shared by two original tetrahedra. The two normals supply the endpoints of an edge in the dual. This can be seen by imposing equality in the polar inequalities for the three original triangle vertices. The resulting supporting equalities cut out their corresponding dual edge. Counting four triangles per tetrahedron with each counted twice gives 600 × 4 / 2 = 1,200 dual edges.

The correspondence also runs from a single original vertex to a full cell of the dual. In the 600-cell its nearest neighbors are the vertices of an icosahedron. The twenty triangular faces of that icosahedron determine twenty incident tetrahedra, and their normals give the twenty vertices of a dodecahedron in the dual. Each of the twelve original edges at the selected vertex has five tetrahedra around it, corresponding to the five neighbors around a vertex of the icosahedral figure. Their normal vectors form one pentagon. This gives the twelve pentagonal faces of the dual cell, whose thirty edges are counted by adding five edges per face and dividing by two.

## Trace a moving incidence

Pause while two differently colored cells are visible. Use the rotated 4D view to identify two endpoints of one bright shared edge. Pin them and inspect the source values and the display distances. Then change the angle in the Z–W plane. Record what happens to the projected distance and keep the original incidence in mind. Turn back to the original view and clear the pins. Try the same operation with an edge lying in only one selected cell. Relative position and projected length can move in both cases, yet the chosen edge retains its membership throughout the lens change.

Now advance the playhead until the neighboring cell switches. Trace one old shared edge and one new one in consecutive frames. The switch changes which complete supporting cell is emphasized. It keeps the entire reference cell present. Pause during a clear view and try counting five successive corners along the bright boundary. The underlying geometry gives five even when two corners look close enough to merge in shadow.

## Follow duality one step further

Choose a visible dual corner and trace the edges that meet it. There are four, corresponding to the four triangular faces of its original tetrahedron. The three vertices on a primal triangle specify the three dual cells meeting along its dual edge. Its three boundary edges specify the three pentagons there. Try building a paired incidence table for one highlighted dodecahedron and the original vertex from which it arose. Identify which highlighted features would become which objects after another polar dual. With the origin kept in the interior and scale convention recorded, taking the polar twice returns the original convex polytope. This offers a check on the whole correspondence that applies beyond these two regular examples.
