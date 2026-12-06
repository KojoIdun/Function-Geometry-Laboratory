const FAMILY = "Symmetry & orbits";
const TAU = 2 * Math.PI;
const GRID = [0, .23, .5, .79, 1];
const near = (a, b, eps = 1e-8) => Math.abs(a - b) <= eps;
const norm2 = xs => xs.reduce((sum, x) => sum + x * x, 0);
const point = (id, coords, group = 0) => ({ id: String(id), coords, group });
const basis = (n, i) => Array.from({ length: n }, (_, j) => Number(i === j));
const signs = n => Array.from({ length: 2 ** n }, (_, k) =>
  Array.from({ length: n }, (_, i) => (k >> i & 1) ? 1 : -1));
const pairs = n => Array.from({ length: n }, (_, i) =>
  Array.from({ length: n - i - 1 }, (_, k) => [i, i + k + 1])).flat();
const permute = xs => xs.length < 2 ? [xs] : xs.flatMap((x, i) =>
  permute(xs.filter((_, j) => i !== j)).map(tail => [x, ...tail]));
const countDistinct = coords => new Set(coords.map(row => row.map(x => Math.round(x * 1e8)).join(","))).size;
const bond = (id, a, b, group, samples = 4) => Array.from({ length: samples }, (_, k) => {
  const u = (k + 1) / (samples + 1);
  return point(id + "-" + k, a.map((value, i) => (1 - u) * value + u * b[i]), group);
});
const sequence = spec => ({
  ...spec, family: FAMILY, sample: (t, q = .5) => spec.sample(t, q),
});
const sum = xs => xs.reduce((a, b) => a + b, 0);
const vertexMeasure = (label, value) => ({ label, value });

const cubeSigns = signs(4);
const cubeEdges = pairs(16).filter(([i, j]) =>
  cubeSigns[i].filter((x, k) => x !== cubeSigns[j][k]).length === 1);
const boxSides = (t, q) => {
  const mid = .89 + .13 * q, delta = (.23 + .12 * q) * (2 * t - 1);
  return [mid + delta, mid - delta, .49, 1.57];
};
const boxVertices = (t, q) => {
  const sides = boxSides(t,q);
  return cubeSigns.map(row => row.map((x,i)=>x*sides[i]));
};
const paritySigns = signs(5);
const signClass = row => row.reduce((a, b) => a * b, 1) === 1 ? 0 : 1;
const parityVertices = (t, q) => {
  const side = [.60 + .20 * q, .77, 1.04, .66 + .13 * q, (.55 + .20 * q) * (2 * t - 1)];
  return paritySigns.map(row => row.map((x, i) => x * side[i]));
};
const perms4 = permute([0, 1, 2, 3]);
const permOrbit = (t, q) => {
  const d = (.32 + .23 * q) * (2 * t - 1), a = -.36 - .12 * q;
  const base = [a-d, a, a+d, 1.18+.26*q];
  return perms4.map(p => p.map(i => base[i]));
};
const pentagon = (t, q) => {
  const a = Math.sqrt(.5 + (.30 + .15 * q) * (1 - 2 * t)), b = Math.sqrt(1 - a * a);
  return Array.from({ length: 5 }, (_, k) => {
    const u = TAU * k / 5;
    return [a * Math.cos(u), a * Math.sin(u), b * Math.cos(2*u), b * Math.sin(2*u)];
  });
};
const mirrorBase = (angle, q) =>
  [Math.cos(angle), Math.sin(angle), (.28 + .70 * q) * Math.cos(2*angle), (.28 + .70 * q) * Math.sin(2*angle)];
const mirrorOrbits = (t, q) => signs(1).map(([sign]) =>
  Array.from({ length: 9 }, (_, k) => mirrorBase(TAU*k/9 + sign*.23*(2*t-1), q)));
const axes4 = Array.from({ length: 4 }, (_, i) => [-1,1].map(sign => basis(4,i).map(x => sign*x))).flat();
const cell = [...axes4, ...cubeSigns.map(row => row.map(x => x / 2))];
const dual = pairs(4).flatMap(([i,j]) => signs(2).map(([a,b]) =>
  basis(4,i).map((x,k)=>(a*x+b*Number(k===j))/Math.sqrt(2))));
const radialPair = (t, q) => {
  const delta = (.24 + .24 * q) * (2 * t - 1);
  return [1 + delta, 1 - delta];
};
const quarterTurn = ([x,y,z,w]) => [x - y, x + y, z - w, z + w].map(v=>v/Math.sqrt(2));

export const studies = [
  sequence({
    id: "paired-edge-restoration",
    title: "The two equal edges",
    dimension: 4,
    secondary: "Controls the split and common length of the first two edges.",
    summary: "A four-dimensional box breathes along its first two axes. Their lengths cross, leaving the other two axes at separate fixed lengths. Vertex and edge samples live in the original four coordinates throughout the exchange. At the middle frame, the box acquires a coordinate-swap symmetry that can be checked by exchanging the first two source entries.",
    law: "Aut(B) = C₂⁴ ⋊ ∏ Sₘ over blocks of equal side lengths.",
    proof: "An orthogonal symmetry fixes the centered box and permutes its edge directions. Orthogonal maps preserve lengths, so axes can be exchanged exactly within equal-length blocks. Reflections in four coordinate planes always remain. The varying pair coincides only at t=1/2, so the order rises from 16 to 32 at that one event.",
    experiment: "Select vertices that differ only on the first coordinate, and repeat on the second. Compare their full-coordinate distances at t=1/4 and t=3/4. Set t=1/2 exactly to catch the equal lengths. Bring the first two spokes together and compare the two settings again without changing the model.",
    caveat: "The count concerns the full box in ambient space. The spoke outline encodes signed coordinates. Its display dimensions follow the plotting scale, so the model's edge readings supply the test of equal length.",
    extension: "Hold q fixed and write the crossed half-lengths as m+δ and m−δ. Their sum stays 2m, so the total box volume is 16a₃a₄(m²−δ²), where a₃ and a₄ are the fixed half-lengths. The middle therefore maximizes volume. In the same family the squared distance from the center to any vertex is 2m²+2δ²+a₃²+a₄², which the middle minimizes. One deformation thus sends radius and volume in opposite directions. Compare the middle with two settings equally far from it, and calculate both quantities from the source coordinates. Their exact even dependence on δ also explains why exchanging the first two axes pairs the before and after shapes.",
    sample(t,q) {
      const v = boxVertices(t,q);
      return [...v.map((row,i)=>point("vertex-"+i,row,i%2)),
        ...cubeEdges.flatMap(([i,j])=>bond("edge-"+i+"-"+j,v[i],v[j],2,3))];
    },
    measure(t,q) {
      const [a,b] = boxSides(t,q);
      return [vertexMeasure("First edge",2*a), vertexMeasure("Second edge",2*b),
        vertexMeasure("Orthogonal symmetries", t === .5 ? 32 : 16)];
    },
    verify: () => GRID.every(q => {
      const a = boxSides(.5,q), b = boxSides(.23,q);
      return near(a[0],a[1]) && new Set(b.map(x=>x.toFixed(7))).size===4
        && boxVertices(.51,q).every(v=>near(norm2(v),norm2(boxSides(.51,q))));
    }),
  }),
  sequence({
    id: "sign-character-fusion",
    title: "A sign can disappear",
    dimension: 5,
    secondary: "Changes the transverse span and height of the labeled sign orbits.",
    summary: "Two colored orbits differ by the product of five signs. Stretch across the fifth axis and both sets are visible as complementary vertex families. At the central slice the fifth span collapses. Every colored vertex then lands on a vertex of the other color, paired by reversal of the last sign. The colors preserve provenance through the collision and reappearance.",
    law: "At nonzero fifth span the even-sign group has two 16-point orbits. At zero fifth span it is transitive on the 16 images.",
    proof: "Even sign changes multiply the five signs by a tuple with product +1, preserving the vertex character. If the fifth coordinate is zero, flipping its sign leaves the point fixed. One can therefore realize any change of the first four signs while adjusting the fifth sign, which carries zero amplitude at that instant, to preserve even total parity.",
    experiment: "Choose two differently colored labels with the same first four signs. Reorder the fifth spoke next to the first so its change is easy to trace in the weave. At t=1/4 the first four readouts already match. Set t=1/2 exactly and compare again. Now the fifth values also coincide, which is what makes the two positions identical.",
    caveat: "There are still 32 parameter labels at the singular frame. Orbit size counts geometric images. Labeled traces double up there because their earlier and later positions are distinct.",
    extension: "Pair vertices whose first four signs agree. The full distance of a pair is 2|a₅|, where a₅ is the signed fifth half-length. All paired distances vanish linearly as t approaches one half, with a slope controlled by q. For any opposite-parity pair the set of coordinates whose signs differ has odd cardinality. The squared distance equals four times the sum of the squared half-lengths for those differing coordinates. Near the merger the fifth half-length has the least magnitude, so each vertex's nearest opposite-parity partner is the one with only its fifth sign reversed. Test this with two pinned pairs near t=1/2.",
    sample(t,q) {
      const v = parityVertices(t,q);
      const marks = v.map((row,i)=>point("sign-"+i,row,signClass(paritySigns[i])));
      const bridges = v.slice(0,16).flatMap((row,i)=>bond("fifth-pair-"+i,row,v[i+16],2,4));
      return [...marks,...bridges];
    },
    measure(t,q) {
      return [vertexMeasure("Labeled sign tuples",32),vertexMeasure("Distinct vertices",countDistinct(parityVertices(t,q)))];
    },
    verify: () => GRID.every(q => countDistinct(parityVertices(.5,q))===16
      && countDistinct(parityVertices(.26,q))===32
      && paritySigns.every((row,i)=>signClass(row)!==signClass(paritySigns[i^16]))),
  }),
  sequence({
    id: "triple-permutation-wall",
    title: "A triple wall in a permutation orbit",
    dimension: 4,
    secondary: "Changes the moving triplet’s spacing and its distance from the distinguished entry.",
    summary: "The 24 labels on screen are ordinary coordinate permutations. One distinguished entry sits well away from three others. Those three approach one another together, meet at a chamber wall, then reverse their order. Each label keeps its identity across the collision, so the motion exposes where several formal points represent the same geometric point.",
    law: "|S₄·x| = 24 / ∏mᵢ! for coordinate equality blocks of sizes mᵢ.",
    proof: "A permutation fixes the tuple exactly when it permutes equal entries only. With four distinct entries the orbit has 24 points. The middle tuple has one triple entry and one singleton, so its stabilizer is S₃ and the orbit has four points. The persistent four colors indicate the slot occupied by the singleton, arranging six labels in each family.",
    experiment: "Select two labels with the same singleton slot, then two labels with different singleton slots. Compare them at t=1/4 and t=1/2. The first pair coincides in all four readouts at the center, and the second still differs. Reorder the spokes to check that the distinction depends on the source coordinates.",
    caveat: "The connector samples are an aid for following clusters, rather than extra points counted in the orbit. The exact count uses the permutation witnesses alone.",
    extension: "Fix the slot of the singleton and compute the centroid of the six orders of the remaining entries. Those three centroid coordinates all equal a, and their deviations are the six permutations of (−d,0,d). Each sits in the plane where the deviations sum to zero, at distance √2|d| from the centroid. The six positions form a regular hexagon because exchanging adjacent entries gives squared distance 2d², the same as the squared radius. Consequently the branch is a simultaneous hexagon contraction in four different affine planes. At t=1/2 those centroids persist as the four distinct positions, so the clustered view gives a complete local description of the orbit collapse.",
    sample(t,q) {
      const v=permOrbit(t,q);
      const groups=perms4.map(p=>p.indexOf(3));
      const centers=Array.from({length:4},(_,g)=>{
        const cluster=v.filter((_,i)=>groups[i]===g);
        return Array.from({length:4},(_,j)=>sum(cluster.map(row=>row[j]))/cluster.length);
      });
      return [...v.map((row,i)=>point("perm-"+i,row,groups[i])),
        ...groups.flatMap((g,i)=>bond("cluster-"+i,v[i],centers[g],g,3))];
    },
    measure(t,q) { return [vertexMeasure("Distinct permutations",countDistinct(permOrbit(t,q)))]; },
    verify: () => GRID.every(q => countDistinct(permOrbit(.39,q))===24 && countDistinct(permOrbit(.5,q))===4),
  }),
  sequence({
    id: "fourier-pentagon-simplex",
    title: "A pentagon becomes a four-simplex",
    dimension: 4,
    secondary: "Controls the strength of the imbalance between the two cyclic harmonics.",
    summary: "Five vertices carry two circular harmonics of the same cyclic index. The first harmonic contributes most of the geometry at one end and the second dominates at the other. Their weights become equal in the middle. The visible five-cycle and its diagonal connections acquire the same intrinsic length at that moment, turning the five vertices into a regular four-simplex.",
    law: "vⱼ·vₖ = a² cos(2π(j−k)/5) + b² cos(4π(j−k)/5), with a²+b²=1.",
    proof: "At equal weights the sum of the two cosines is −1/2 for all nonzero index differences modulo five. This is the real part of the sum of the four nontrivial powers of a fifth root of unity, divided by two. Thus all distinct vertex inner products are −1/4, the regular unit simplex condition. Away from equality the two distinct index distances reappear.",
    experiment: "Compare a first-neighbor bond with a diagonal bond using the full coordinate readout. Set t=1/4, t=1/2 and t=3/4. Track both lengths as their order crosses. Try adjacent ruler positions for the two harmonic pairs to see how the coordinate components exchange their contribution to those lengths.",
    caveat: "There are five source vertices. Their edge samples visualize adjacency and supply depth cues, but only the five direction witnesses enter the root-of-unity argument.",
    extension: "The two squared chord lengths always sum to five, even when they are unequal. Indeed, summing the five vertices gives zero and every vertex has unit norm. For a fixed vertex, summing its squared distance to all five gives ten. Its four other vertices split into two at each chord length. A second check uses the sample covariance about zero, whose four diagonal entries are a²/2, a²/2, b²/2 and b²/2 by Fourier orthogonality. The unequal chords trade magnitude while their sum is conserved. At equal weights the covariance becomes I/4, which independently confirms isotropy at the regular simplex frame.",
    sample(t,q) {
      const v=pentagon(t,q);
      return [...v.map((row,i)=>point("cyclic-"+i,row,0)),
        ...pairs(5).flatMap(([i,j])=>bond("chord-"+i+"-"+j,v[i],v[j],(j-i===1||j-i===4)?1:2,9))];
    },
    measure(t,q) {
      const v=pentagon(t,q), d=j=>norm2(v[0].map((x,k)=>x-v[j][k]));
      return [vertexMeasure("Neighbor squared distance",d(1)),vertexMeasure("Diagonal squared distance",d(2))];
    },
    verify: () => GRID.every(q => {
      const v=pentagon(.5,q);
      return pairs(5).every(([i,j])=>near(norm2(v[i].map((x,k)=>x-v[j][k])),2.5))
        && !near(norm2(pentagon(.2,q)[0].map((x,k)=>x-pentagon(.2,q)[1][k])),2.5);
    }),
  }),
  sequence({
    id: "dihedral-mirror-merge",
    title: "A reflection orbit meets its mirror",
    dimension: 4,
    secondary: "Amplifies the second Fourier harmonic in the lifted orbit.",
    summary: "Two nine-point necklaces approach each other from opposite signed offsets. The first coordinate pair records the points on a circle. The second encodes a doubled angular phase, giving two more simultaneous source coordinates for the same orbit. A single reflection carries each family to the other, and at the middle both families occupy the same vertices.",
    law: "C₉ translates the phase by 2π/9. Reflection reverses the phase and exchanges the two C₉ orbits.",
    proof: "The sets with angular starts +δ and −δ coincide exactly when 2δ is a multiple of 2π/9. Over the chosen range |δ|≤0.23, this occurs only at zero. Thus the D₉ orbit has size 18 at generic settings and size nine when a reflection fixes the start. Doubling the phase preserves equivariance, because it doubles both the rotation angle and the sign of the reflected angle.",
    experiment: "Use the weave to inspect both coordinate pairs for matched labels. Compare the differences at t=1/4 with the exact pairing at the center. Changing q expands the second pair's contribution to full separation, while the exact merger threshold stays at t=1/2.",
    caveat: "The faint bonds link labels across the two displaced necklaces. They visualize pair separation and do not add new points to the finite group orbit.",
    extension: "Track the two witnesses with the same cyclic index. If their offsets are ±δ and the second-plane lift has radius c, their squared separation is 4 sin²δ+4c² sin²(2δ). The first phase contributes the usual circle chord. The doubled phase adds another chord with twice the angle. Near the merger the full separation is asymptotic to 2|δ|√(1+4c²). This predicts a measurable dependence on q even though the precise merger frame stays fixed. Compare the distance of one matched pair near the middle at several q values. Repeating the measurement in the first plane alone removes the extra contribution and recovers 2|sin δ|.",
    sample(t,q) {
      const [a,b]=mirrorOrbits(t,q);
      return [...a.map((row,i)=>point("first-"+i,row,0)),
        ...b.map((row,i)=>point("second-"+i,row,1)),
        ...a.flatMap((row,i)=>bond("mirror-"+i,row,b[i],2,8))];
    },
    measure(t,q) { return [vertexMeasure("Orbit size",countDistinct(mirrorOrbits(t,q).flat()))]; },
    verify: () => GRID.every(q=>countDistinct(mirrorOrbits(.5,q).flat())===9
      && countDistinct(mirrorOrbits(.25,q).flat())===18),
  }),
  sequence({
    id: "dual-shell-balance",
    title: "Two dual shells exchange strength",
    dimension: 4,
    secondary: "Controls how strongly the radii of the two shells separate.",
    summary: "Compass-axis and half-sign vertices form one 24-cell shell. Their normalized dual directions form the other. Both stay fixed in angle while their radii trade magnitude, so the changing geometry is genuinely radial. At equal radius the arrangement admits a symmetry that exchanges the two colors. After the crossing it instead identifies two separate model settings.",
    law: "D(Xₜ)=X₁₋ₜ for D=Rₓᵧ(π/4) ⊕ R_zw(π/4), and D exchanges the two 24-cell directions.",
    proof: "Under D, an axial vertex has two equal coordinate magnitudes in one plane. A half-sign vertex becomes supported on one coordinate in each plane. Together these are precisely the 24 dual directions. The square of D preserves the source set, so both shells exchange. Reversing t swaps their radii, making D a symmetry of the uncolored middle frame.",
    experiment: "Select a source direction and its D partner, then compare their norms at t and 1−t. At t=1/2 the norms agree simultaneously. With q set to a large split, compare the radial separation against the signed entries of the same two pinned directions. Moving a spoke changes the order of those entries on screen, while the source separation follows the same law.",
    caveat: "The colors tag membership in the two dual direction sets. The additional middle-frame symmetry exchanges those tags and belongs to the geometry when colors are ignored.",
    extension: "A source direction v and its exchanged direction Dv form angle π/4, independently of which vertex is chosen. In each of the two rotation planes the dot product of a vector with its rotated image is its plane norm squared times cos(π/4). The two plane contributions add. With radii a=1+δ and b=1−δ, the squared length of their joining chord is a²+b²−√2ab, or (2−√2)+(2+√2)δ². Every corresponding join is shortest at balance, even while the source shells stay on distinct directions. Pins at paired phases t and 1−t should give equal full lengths when measured with all four coordinates.",
    sample(t,q) {
      const [a,b]=radialPair(t,q);
      const left=cell.map(row=>row.map(x=>a*x)), right=dual.map(row=>row.map(x=>b*x));
      return [...left.map((row,i)=>point("cell-"+i,row,0)),
        ...right.map((row,i)=>point("dual-"+i,row,1)),
        ...left.flatMap((row,i)=>{
          const turned=quarterTurn(cell[i]);
          const dualEnd=turned.map(x=>b*x), nextEnd=quarterTurn(turned).map(x=>a*x);
          return [...bond("join-a-"+i,row,dualEnd,2,1),...bond("join-b-"+i,dualEnd,nextEnd,2,1)];
        })];
    },
    measure(t,q) {
      const [a,b]=radialPair(t,q);
      return [vertexMeasure("24-cell shell radius",a),vertexMeasure("Dual shell radius",b)];
    },
    verify: () => countDistinct([...cell.map(quarterTurn),...dual])===24
      && countDistinct([...dual.map(quarterTurn),...cell])===24
      && GRID.every(q=>near(radialPair(.17,q)[0],radialPair(.83,q)[1])),
  }),
  sequence({
    id: "directed-edge-midpoint",
    title: "When direction disappears at a midpoint",
    dimension: 5,
    axes: ["Vertex 1", "Vertex 2", "Vertex 3", "Vertex 4", "Vertex 5"],
    secondary: "Bows the paths toward the three vertices outside each ordered edge.",
    summary: "Twenty directed edges of a five-vertex simplex carry moving marks. Near their origins, the marks cluster around five start vertices. At the middle each edge and its reverse share their location. Past that frame they separate again, with the original source labels intact. The bend control moves the paths in coordinates transverse to their endpoint line.",
    law: "xᵢⱼ(t)=(1−t)eᵢ+teⱼ+λt(1−t)Σₖ≠ᵢ,ⱼeₖ, so xᵢⱼ(t)=xⱼᵢ(1−t).",
    proof: "The two emphasized coordinates of an interior point are larger than the three extras for 0<λ<1. Their support recovers the unordered edge. If t differs from one half, their ordering recovers the direction. This yields twenty interiors, ten midpoint images, and five endpoint images. Symmetry under all five coordinate permutations carries these counts uniformly.",
    experiment: "Track two reversed labels around t=1/2 and compare all five coordinates. Then turn up q while keeping time centered. The ten shared positions shift together in their transverse coordinates, with no change to the tier of coincidence.",
    caveat: "The two-point reversal at the middle concerns marked positions. Their trails and source labels carry information about the opposite directed traversals.",
    extension: "For fixed i and j, subtract the reversed witness xⱼᵢ(t) from xᵢⱼ(t). The three off-edge components cancel identically. The remaining difference is (1−2t)(eᵢ−eⱼ), with length √2|1−2t|. Changing q bends the two trajectories together and moves their midpoint, yet leaves this separation law independent of the bend. This gives two complementary tests for the same pair. Their midpoint detects the common displacement toward the other three axes, while their difference detects only progress along the original edge. Repeat around t=1/2. The displacement shared by the pair remains visible when the signed separation vanishes and the two heads arrive together.",
    sample(t,q) {
      const sources=Array.from({length:5},(_,i)=>point("anchor-"+i,basis(5,i),4));
      return [...sources,...directedEdges().flatMap(([i,j], k)=>[
        point("edgehead-"+k,edgePosition(i,j,t,q),i),
        ...Array.from({length:4},(_,l)=>point("path-"+k+"-"+l,edgePosition(i,j,t*(l+1)/5,q),i)),
      ])];
    },
    measure(t,q) {
      const heads=directedEdges().map(([i,j])=>edgePosition(i,j,t,q));
      return [vertexMeasure("Distinct heads",countDistinct(heads))];
    },
    verify: () => GRID.every(q=>[5,20,10,20,5].every((n,k)=>
      countDistinct(directedEdges().map(([i,j])=>edgePosition(i,j,GRID[k],q)))===n)),
  }),
  sequence({
    id: "toroidal-grid-rank-collapse",
    title: "Ninety points collapse to nine",
    dimension: 4,
    secondary: "Changes both torus radii without moving the collapse frame.",
    summary: "A finite product of two circular grids takes shape across two perpendicular planes. Each group shares one angle of the first circle and varies the second. One radius contracts to zero, so every ten-point group merges into a single point. The moving object regains its two-factor geometry as the second radius opens.",
    law: "xᵢⱼ=(a cos(2πi/9),a sin(2πi/9),b cos(2πj/10),b sin(2πj/10)).",
    proof: "The two circular coordinate pairs are independent. For positive radii the 90 pairs are distinct and the C₉×C₁₀ action is free on the grid. At b=0 all of C₁₀ fixes every point, yielding orbit size 90/10=9. The two planes span four dimensions before the merger and a two-dimensional plane at the center.",
    experiment: "Choose two grid labels that share their first index and differ in their second. Step through t=1/4 and t=1/2. The first two spoke readings stay fixed, while the third and fourth shrink to zero at the center. Reorder the weave so those collapsing coordinates are adjacent and compare two q settings.",
    caveat: "This is a finite toroidal grid. Its collapse represents the orbits of the displayed finite action. A continuous product of circles would have whole circular fibers before collapse.",
    extension: "The squared distance between two grid points splits exactly into 4a² sin²(π∆i/9)+4b² sin²(π∆j/10), by orthogonality of the factor planes. Within a fiber of the first angle this tends to zero at a rate set by b. A pair with different first indices retains a positive distance through the collapse. The same information appears in the centroid-centered covariance, whose two eigenvalues in each plane equal a²/2 and b²/2. Computing those values from all 90 labels exhibits two zero eigenvalues at the collapse, including multiplicities. Because all 90 labels enter this calculation, it verifies a true loss of two independent source directions at the midpoint.",
    sample(t,q) {
      return gridCoordinates(t,q).map((row,i)=>point("grid-"+i,row,Math.floor(i/10)%5));
    },
    measure(t,q) {
      return [vertexMeasure("Second radius", gridRadii(t,q)[1]),
        vertexMeasure("Distinct grid points",countDistinct(gridCoordinates(t,q)))];
    },
    verify: ()=>GRID.every(q=>countDistinct(gridCoordinates(.26,q))===90
      && countDistinct(gridCoordinates(.5,q))===9
      && gridCoordinates(.5,q).every(row=>near(row[2],0)&&near(row[3],0))),
  }),
  sequence({
    id: "cyclic-reynolds-contraction",
    title: "Four cyclic orbits share a shorter future",
    dimension: 5,
    secondary: "Separates the fixed-line destinations of the third and fourth orbit families.",
    summary: "Four seeds generate cyclic coordinate orbits. The labels travel toward the fixed line of the action, the direction in which all five coordinates agree. Two families share a destination because their coordinate means match. The other two retain distinct destinations even after every transverse oscillation disappears.",
    law: "P(x)=((Σxᵢ)/5)1, and x(t)=Px+(1−t)(I−P)x.",
    proof: "Averaging the five cyclic coordinate shifts copies each coordinate into each slot once. The mean vector is fixed, so this average is idempotent. Its orthogonal complement is the zero-sum subspace, on which the interpolation scales every vector by 1−t. Consequently all distances within any equal-mean fiber shrink at the same exact rate.",
    experiment: "Compare pins with the same mean and pins with different means, then scrub toward t=1. One difference has no fixed-line component and tends to zero. The other retains a known nonzero component. Place the fifth ruler next to the first and verify that all five destination entries agree for each orbit.",
    caveat: "A centroid retains one coordinate of invariant information. Distinct source configurations with that same mean fall into a single fiber and share its final sample.",
    extension: "For any two starting vectors x and y, write ∆m for their mean difference and d for the difference of their zero-sum parts. Orthogonality gives the exact squared separation at t as 5(∆m)²+(1−t)²‖d‖². Thus distinct destinations are quantified by a positive distance floor. Pairs with equal means instead attain zero. Plot squared separation against (1−t)² for several pairs, using source coordinates and retaining the same two labels throughout. Each result must be a straight line. Its intercept measures the invariant part of the separation, while its slope measures the piece erased by averaging. This decomposition also lets one recover both quantities from two observations.",
    sample(t,q) {
      return reynoldsSeeds(q).flatMap((seed,j)=>{
        const family=reynoldsOrbit(seed,t);
        const pivot=family[0].map(()=>sum(seed)/5);
        return [...family.map((row,k)=>point("orbit-"+j+"-"+k,row,j)),
          point("target-"+j,pivot,4),
          ...family.flatMap((row,k)=>bond("bend-"+j+"-"+k,row,pivot,j,3))];
      });
    },
    measure(t,q) {
      return [vertexMeasure("Transverse scale",1-t), vertexMeasure("Distinct final destinations",
        countDistinct(reynoldsSeeds(q).map(seed=>Array(5).fill(sum(seed)/5))))];
    },
    verify: ()=>GRID.every(q => reynoldsSeeds(q).every(seed=>{
      const orbit=reynoldsOrbit(seed,.31), mean=sum(seed)/5;
      const d=seed.map(x=>x-mean);
      return orbit.every(v=>near(sum(v)/5,mean) && near(norm2(v.map(x=>x-mean)),.69**2*norm2(d)));
    })),
  }),
  sequence({
    id: "lp-spherical-restoration",
    title: "The spherical instant between two norms",
    dimension: 4,
    secondary: "Sets the logarithmic range of p on either side of p=2.",
    summary: "Fixed rays sample the unit sphere of a changing ℓᵖ norm. Axial rays reach one unit for every p, while rays with energy shared among coordinates can shorten or lengthen. There is an instant when every Euclidean radius agrees. At that p the underlying body acquires every ordinary spatial rotation as a symmetry.",
    law: "For an Euclidean unit direction u, the ℓᵖ shell radius is Rₚ(u)=1/(Σ|uᵢ|ᵖ)^(1/p).",
    proof: "Absolute values and the sum make coordinate permutations and sign changes symmetries for all p used here. For a unit diagonal direction each |uᵢ| equals 1/2, so its radius is 4^(1/2−1/p). On an axis the radius is one. These radii match exactly at p=2, where the defining sum is the Euclidean squared norm and the continuous body is the unit sphere.",
    experiment: "Pin an axis marker, a diagonal marker and the common origin. Compare their full-coordinate radii at t=1/4, t=1/2 and t=3/4. The ordering reverses at the spherical instant. Reorder the spokes and verify the reversal from the same coordinate values.",
    caveat: "The finite ray sample has only discrete symmetries. The full rotational statement concerns the analytic body given by its implicit norm equation.",
    extension: "The changing bodies have an independent volume law. Their four-dimensional volume is (2Γ(1+1/p))⁴/Γ(1+4/p). To derive it, work in the positive orthant and substitute uᵢ=xᵢᵖ. The condition becomes Σuᵢ≤1, and the Jacobian contributes p⁻⁴ times the product of uᵢ^(1/p−1). Integrating this product over the simplex gives the Dirichlet integral with four exponents 1/p and a final exponent one, then the sixteen orthants restore the stated factor. At p=2 the law gives π²/2 and as p grows without bound it approaches the volume 16 of the cube. The formula quantifies the intervening shape change beyond a handful of measured radii.",
    sample(t,q) {
      const p=lpExponent(t,q);
      const interior=lpDirections().map(({dir,group},i)=>{
        const size=sum(dir.map(x=>Math.abs(x)**p))**(1/p);
        return point("ray-"+i,dir.map(x=>x/size),group);
      });
      return [...interior,point("norm-origin",[0,0,0,0],5)];
    },
    measure(t,q) {
      const p=lpExponent(t,q);
      return [vertexMeasure("Norm exponent",p),vertexMeasure("Diagonal radius",4**(.5-1/p))];
    },
    verify: ()=>GRID.every(q=>GRID.every(t=>{
      const p=lpExponent(t,q);
      return p>1 && lpDirections().every(({dir})=>{
        const d=sum(dir.map(x=>Math.abs(x)**p))**(1/p);
        return near(sum(dir.map(x=>Math.abs(x/d)**p)),1);
      });
    })),
  }),
  sequence({
    id: "principal-angle-rings",
    title: "Two circles share a line, then move apart",
    dimension: 4,
    secondary: "Shifts the time when the second principal angle reaches zero.",
    summary: "Two unit circles sit in distinct two-planes through a common origin. Each circle retains its own radius. Their joining geometry changes because the plane tilts are independent. One principal angle vanishes at the central frame. The other crosses zero at a different frame set by q. At each event the circles have two actual intersection points.",
    law: "U=span(e₁,e₂), V=span(cos θ e₁+sin θ e₃, cos φ e₂+sin φ e₄).",
    proof: "The matrix of mutual inner products of these two orthonormal bases is diagonal with entries cos θ and cos φ. Its singular values are |cos θ| and |cos φ|. A shared direction arises exactly when one sine vanishes, and its unit vectors give the two circle intersections. The given angles remain small enough that a sine vanishes only when its angle is zero.",
    experiment: "Locate the two intersection frames using the measured principal angles and verify that the coincident source samples are separated by a diameter. Move q and locate the shifting intersection again. At generic frames a projected crossing can still appear, even though no full-coordinate intersection exists.",
    caveat: "A hypothetical ordinary projection can introduce intersections between disjoint rings. Here an intersection requires equality across all four source entries and is certified analytically by a zero principal angle.",
    extension: "There is also a formula for how close the two complete circles can get. For any two unit witnesses, the squared separation is two minus twice their inner product. Maximizing that inner product over the two unit coefficients in each plane gives the largest singular value of the mutual inner-product matrix. The minimum squared separation is therefore 2−2 max(|cos θ|,|cos φ|). Away from an intersection, the shortest bridge follows the pair of principal directions with the smaller angle. At some intermediate frames the shortest bridge changes its preferred direction while keeping its length continuous. Compare that switching event with the later or earlier frame where the distance actually reaches zero.",
    sample(t,q) {
      const [a,b]=hingeAngles(t,q);
      return Array.from({length:120},(_,i)=>{
        const theta=TAU*(i%60)/60, x=Math.cos(theta),y=Math.sin(theta);
        return i<60?point("ring-a-"+i,[x,y,0,0],0):
          point("ring-b-"+(i-60),[x*Math.cos(a),y*Math.cos(b),x*Math.sin(a),y*Math.sin(b)],1);
      });
    },
    measure(t,q) {
      const [a,b]=hingeAngles(t,q);
      return [vertexMeasure("First principal angle",Math.abs(a)),vertexMeasure("Second principal angle",Math.abs(b))];
    },
    verify: ()=>GRID.every(q => {
      const [a,b]=hingeAngles(.5,q), other=.5-(.17+.11*q)/.94;
      return near(a,0)&&!near(b,0)&&near(hingeAngles(other,q)[1],0)
        && !near(hingeAngles(other,q)[0],0);
    }),
  }),
  sequence({
    id: "vanishing-zonotope-generator",
    title: "A generator loses its width",
    dimension: 4,
    secondary: "Changes the direction of the fifth Minkowski segment.",
    summary: "A zonotope is the sum of line segments through the origin. Four axis segments hold a stable core while a fifth segment extends every part of the boundary along an oblique direction. Near the middle the oblique segment retracts. The formal sign sums then pair together and the underlying body returns to the four-dimensional box.",
    law: "h_Z(u)=Σⱼ|u⋅gⱼ| for Z=Σⱼ[−gⱼ,gⱼ].",
    proof: "Maximizing a linear functional over a Minkowski sum reduces to maximizing it on each segment separately. Each generator contributes a width 2|u⋅gⱼ| between opposite supports. As the fifth amplitude goes to zero, its entire contribution disappears. Every sign sum paired by the fifth sign becomes the same position, while all four axis lengths retain their values.",
    experiment: "Examine a direction parallel to the fifth generator and then a direction nearly perpendicular to it. Compute support in each direction before and after the same change of t. The measured support changes strongly along the first direction and weakly along the second. q can uncover which coordinate contributed to the generator alignment.",
    caveat: "All 32 formal sign sums are available for support calculations. Some can lie inside the convex hull at a fully expanded setting. The display preserves their construction labels rather than asserting that each is an extreme vertex.",
    extension: "Subtract the support of the four-axis core from the full support at a fixed time. The difference is |u⋅g₅|. As a function of u this vanishes exactly on a hyperplane perpendicular to the fifth generator, whenever that generator has nonzero length. Moreover its maximum over unit u equals ‖g₅‖. Thus directional support measurements recover the generator up to sign even though the uncolored shape already treats opposite generator signs as equivalent. Choose two q values and locate the directions where the width difference is smallest in each case. The fixed core cancels in this calculation, giving a way to isolate the orientation change without estimating all candidate corners.",
    sample(t,q) {
      const v=zonotopeVertices(t,q);
      return [...v.map((row,i)=>point("sum-"+i,row,i<16?0:1)),
        ...v.slice(0,16).flatMap((row,i)=>bond("generator-"+i,row,v[i+16],2,5))];
    },
    measure(t,q) {
      const g=zoneGenerators(t,q), u=[1,-.5,.25,1];
      const support=sum(g.map(v=>Math.abs(sum(v.map((x,i)=>x*u[i])))));
      return [vertexMeasure("Support in (1, −½, ¼, 1)",support)];
    },
    verify: ()=>GRID.every(q=>GRID.every(t=>{
      const u=[1,-.5,.25,1], dot=v=>sum(v.map((x,i)=>x*u[i]));
      const predicted=sum(zoneGenerators(t,q).map(v=>Math.abs(dot(v))));
      return near(predicted,Math.max(...zonotopeVertices(t,q).map(dot)))
        && countDistinct(zonotopeVertices(.5,q))===16;
    })),
  }),
  sequence({
    id: "exposed-hull-corner-birth",
    title: "Thirty-two points become hull corners",
    dimension: 5,
    secondary: "Changes how far the sign points travel on either side of the support threshold.",
    summary: "Ten reference points form a five-dimensional cross-polytope. Within it, thirty-two sign points move outward along fixed diagonal rays. At one setting the moving points hit the centers of the thirty-two facets. Past that setting, each diagonal point owns a supporting direction and becomes a new extreme point. The reference vertices continue to be extreme.",
    law: "The original hull satisfies Σ|xᵢ|≤1, and a sign point with magnitude s has Σ|xᵢ|=5s.",
    proof: "When 5s≤1 the moving points belong to the original hull. At equality their coordinates are equal barycentric weights on the corresponding signed facet vertices. When 5s>1, the functional with coefficients equal to the five signs is uniquely maximized at that matching point. The coordinate functionals still expose each original reference vertex because the moving coordinates stay below one in magnitude.",
    experiment: "Follow the diagonal witnesses through the middle while inspecting their absolute coordinate sum. At the crossing it equals one. Change q to increase the radial excursion, then use t=1/2 to reproduce the threshold. The five spoke values give the absolute coordinate sum directly.",
    caveat: "This construction tracks membership and extreme points. The dots along rays show how a witness travels toward its facet and are kept apart from the vertex count.",
    extension: "The threshold shifts if the witness direction is perturbed. Start from a sign vector σ and increase one coefficient to (1+ε)σ₁, with ε>0. The old cross-polytope support is the largest absolute coefficient, 1+ε. The matching sign corner gives s(5+ε), since its coordinates agree with all five signs. That direction detects the new corner only once s>(1+ε)/(5+ε), later than the exact birth at s=1/5. Comparing the two support measurements reveals a gap between geometric appearance and detection by a chosen test direction. It also shows why a single sampled direction can miss corners that have already joined the hull boundary.",
    sample(t,q) {
      const s=hullSpan(t,q);
      const reference=Array.from({length:5},(_,i)=>[-1,1].map(sign=>basis(5,i).map(x=>sign*x))).flat();
      return [...reference.map((row,i)=>point("reference-"+i,row,0)),
        ...paritySigns.flatMap((row,i)=>{
          const corner=row.map(x=>s*x);
          return [point("sign-ray-"+i,corner,1),...bond("hullray-"+i,[0,0,0,0,0],corner,2,2)];
        })];
    },
    measure(t,q) {
      const s=hullSpan(t,q);
      return [vertexMeasure("Diagonal ℓ¹ radius",5*s),vertexMeasure("Hull vertices",5*s>1?42:10)];
    },
    verify: ()=>GRID.every(q=>hullSpan(0,q)<.2 && near(hullSpan(.5,q),.2) && hullSpan(1,q)>.2
      && paritySigns.every(sign=>{
        const s=hullSpan(1,q), score=row=>sum(row.map((x,k)=>sign[k]*s*x));
        return score(sign)>1&&paritySigns.filter(row=>near(score(row),score(sign))).length===1;
      })),
  }),
  sequence({
    id: "square-root-deck-exchange",
    title: "One base circuit exchanges the branches",
    dimension: 4,
    axes: ["Real input z", "Imaginary input z", "Real root w", "Imaginary root w"],
    secondary: "Increases the radial modulation of the target loop without crossing the branch point.",
    summary: "Two marked branches lie over the same moving complex input. They agree on the first two coordinates at every moment and have opposite last-coordinate pairs. The input winds once around zero while changing radius. When it returns to its starting value, each branch marker reaches the starting position of its partner. The full lifted path needs another circuit to close.",
    law: "z(t)=r(t)exp(2πit) and w±(t)=±√r(t)exp(πit), with w²=z.",
    proof: "Each positive radius admits two opposite complex roots. The continuously lifted phase increases by π when the base phase increases by 2π. The radial factor returns to its original value because the radius rule is periodic. This exchanges the two roots. It is the nontrivial action of the deck transformation w↦−w on a lift of one winding around the origin.",
    experiment: "Pin the two heads and record all four coordinates at t=0 and t=1. The input entries return and the root entries swap signs. Move the root spokes together so both reversals sit side by side. Increasing q makes the intermediate radial excursion larger while preserving the endpoint exchange.",
    caveat: "The t interval records one full base circuit. The persistent guide trails depict both labeled lifts. Their endpoint exchange follows from path continuity away from the branch point, whose radius stays positive throughout this family.",
    extension: "Along either branch, differentiating w²=z gives 2w ẇ=ż. The ratio of speeds in the two complex planes has the exact magnitude 1/(2√r). Consequently the same change in base input can move the root farther during the part of the loop nearest zero. Increasing q enlarges this range of speed ratios while preserving one complete winding and the endpoint exchange. Compare two adjacent samples near the minimum radius and repeat near the maximum. The finite differences approach the derivative ratio under refinement. This local sensitivity and the global exchange come from different properties of the same map, the derivative 2w and the winding of the base loop.",
    sample(t,q) {
      return [-1,1].flatMap((sign,j)=>[
        point("lift-head-"+j,rootLift(t,q,sign),j),
        ...Array.from({length:50},(_,k)=>point("lift-trail-"+j+"-"+k,rootLift(k/49,q,sign),j+2)),
      ]);
    },
    measure(t,q) {
      const [x,y,u,v]=rootLift(t,q,1);
      return [vertexMeasure("Base radius",Math.hypot(x,y)),vertexMeasure("Gap between roots",2*Math.hypot(u,v))];
    },
    verify: ()=>GRID.every(q=>GRID.every(t=>{
      const [x,y,u,v]=rootLift(t,q,1);
      return near(u*u-v*v,x)&&near(2*u*v,y);
    })&&rootLift(0,q,-1).every((x,k)=>near(x,rootLift(1,q,1)[k]))),
  }),
  sequence({
    id: "complement-subset-contraction",
    title: "Complementary subsets share one center",
    dimension: 5,
    secondary: "Changes the excursion of the marked subsets from the common center.",
    summary: "Every two-element subset of five labels has a three-element complement. The two sizes are colored separately and start at opposite deviations from the common center. As the signed amplitude crosses zero all twenty labels merge, and then the original color families exchange their geometric roles. The shape remains anchored to the midpoint of the ambient cube.",
    law: "p_S(t)=½1+a(t)(χ_S−½1), so p_{Sᶜ}(t)=1−p_S(t) and p_S(1−t)=p_{Sᶜ}(t).",
    proof: "The indicator vector of the complement is 1−χ_S. After centering, the two deviations are negatives. The amplitude function is antisymmetric about the middle, which interchanges the two centered configurations. Every centered indicator has squared norm 5/4, so all witnesses collapse together with the same radial rate.",
    experiment: "Pin a pair of complementary labels and compare each coordinate around the center. Their sums should equal one at every setting. Sweep the motion through the degeneracy and look for the reverse colors occupying the earlier source positions. The sums certify where the two labels are complements in the full five-coordinate cube.",
    caveat: "At the middle the geometry really has one point. The labels supply twenty continuations because their branch directions are retained in the model's description.",
    extension: "The squared distance of two centered indicator samples is a² times the size of their symmetric difference. For two distinct two-element subsets this size is two if they share one label and four if they are disjoint. These give two distance tiers, with ratio √2 whenever a is nonzero. Joining the nearer pairs produces the Johnson graph J(5,2), in which each vertex has six neighbors because one of two retained labels is removed and one of three outside labels is inserted. The complement map preserves the size of the symmetric difference, so it carries that same adjacency graph into the three-element family on the opposite side of the shared center.",
    sample(t,q) {
      const c=Array(5).fill(.5), a=complementAmplitude(t,q);
      return pairs(5).flatMap(([i,j],k)=>[0,1].flatMap(kind=>{
        const row=c.map((x,l)=>x + a*((Number(l===i||l===j)-x)*(kind?-1:1)));
        return [point("subset-"+kind+"-"+k,row,kind),...bond("subset-path-"+kind+"-"+k,c,row,kind+2,4)];
      }));
    },
    measure(t,q) {
      const a=complementAmplitude(t,q);
      return [vertexMeasure("Signed amplitude",a),vertexMeasure("Squared radius around the center",1.25*a*a)];
    },
    verify: ()=>GRID.every(q=>GRID.every(t=>near(complementAmplitude(t,q),-complementAmplitude(1-t,q)))
      && near(complementAmplitude(.5,q),0) && complementAmplitude(.22,q)>0),
  }),
  sequence({
    id: "competing-fourier-folds",
    title: "Threefold and fourfold symmetry take turns",
    dimension: 4,
    secondary: "Changes the radial modulation strength and the size of the harmonic lift.",
    summary: "A lifted radial curve trades a third harmonic for a fourth harmonic. The first two coordinates record a radius and angle. The last pair winds twice around that same angle. At one end, rotating by a third turn preserves the set. At the other, a quarter turn does. The intermediate curve combines the two patterns and loses every nontrivial rotation in this action.",
    law: "r(θ)=1+A(1−t)cos(3θ)+Bt cos(4θ). A phase shift acts with weights 1 and 2 in the two coordinate planes.",
    proof: "The radius is positive, so a rotation shifts the parameter carried by the first plane. Each nonzero Fourier coefficient then constrains the shift α by e^(ikα)=1. With both k=3 and k=4 present, coprimality forces α to be an integer multiple of 2π. At the endpoints one coefficient vanishes and the remaining harmonic gives a cyclic group of order three or four.",
    experiment: "Read the first two coordinates of samples a quarter turn and a third turn apart. Use their squared sums to infer radii, then compare at t=0, t=1/2 and t=1. Pair the last two spokes in the weave to track the double-angle encoding through the same samples.",
    caveat: "The symmetry count concerns the simultaneous angular action with these two weights. Reflections preserve the even radius rule. The displayed threads encode the full four coordinates, so test the angular symmetry with source-radius comparisons.",
    extension: "Recover both amplitudes directly from the radial samples. On the uniform 96-angle grid, averaging r(θ) cos(3θ) gives A(1−t)/2, and averaging r(θ) cos(4θ) gives Bt/2. Each cross average vanishes by orthogonality of the discrete Fourier modes. The two contributions have equal measured amplitudes at t=A/(A+B), generally separate from both symmetry endpoints and from the midpoint. At that balance the full curve still has trivial rotational stabilizer under the chosen phase action because both coefficients are positive. Compare the two sums at that balance and at both endpoints. The same data measure equal strengths at one instant and actual phase repetition at two different settings.",
    sample(t,q) {
      return foldRadii(t,q).map((r,k)=>{
        const a=TAU*k/96, lift=.36+.35*q;
        return point("fold-"+k,[r*Math.cos(a),r*Math.sin(a),lift*r*Math.cos(2*a),lift*r*Math.sin(2*a)],Math.floor(k/24));
      });
    },
    measure(t,q) {
      const radii=foldRadii(t,q);
      return [vertexMeasure("Radial span",Math.max(...radii)-Math.min(...radii)),
        vertexMeasure("Angular rotation count", t === 0 ? 3 : t === 1 ? 4 : 1)];
    },
    verify: ()=>GRID.every(q=>[0,.36,1].every((t,i)=>{
      const r=foldRadii(t,q);
      const shifts=r.filter((_,k)=>r.every((x,j)=>near(x,r[(j+k)%r.length]))).length;
      return shifts===[3,1,4][i]&&r.every(x=>x>0);
    })),
  }),
  sequence({
    id: "simplex-orientation-inversion",
    title: "An oriented simplex passes through flatness",
    dimension: 5,
    secondary: "Controls the shear that keeps all six vertices distinct at the flat frame.",
    summary: "Six ordered vertices enclose a signed volume in five coordinates. One component compresses to zero and then increases with the opposite sign. A fixed shear keeps the margins of the shape visible through the transition. At the middle the points span a four-dimensional hyperplane, while all six vertex labels still occupy different positions.",
    law: "The 5-volume is a·u/5!, with u=(.61+.24q)(2t−1), for the indicated orientation.",
    proof: "Apply an upper-triangular linear map to the origin and five coordinate vertices after centering. The diagonal entries are a,1,1,1,u. Its determinant is a·u. The extra shear displaces the fifth vertex along the second axis even at u=0, keeping its label separate while the ambient determinant vanishes. When u changes sign, the orientation of the ordered vertex list reverses.",
    experiment: "Place the fifth spoke beside the second and set t=1/2 exactly. Use the ordered vertex readouts to check the shear. Then compare the same source labels at t=1/4 and t=3/4. These paired frames have equal distances and opposite signed volume.",
    caveat: "Signed volume requires an ordering of the source vertices and a choice of ambient orientation. The geometry viewed as an unlabeled set carries distances while those orientation choices supply the sign.",
    extension: "At the flat frame the image of the fifth edge from the first vertex is γ times the image of the second edge, where γ is the shear. Since 0<γ<1, the fifth endpoint lies strictly inside that second edge. The six markers remain distinct, but one ceases to be an extreme vertex of their hull. Just before and after flatness the edge determinant is nonzero, so all six vertices are affinely independent and each is extreme. This is a second, combinatorial change at the same event. It is visible by comparing the candidate endpoint with the source-space segment and separates hull incidence from mere pairwise coincidence.",
    sample(t,q) {
      const vertices=simplexVertices(t,q);
      return [...vertices.map((row,i)=>point("simplex-vertex-"+i,row,i)),
        ...pairs(6).flatMap(([i,j])=>bond("simplex-edge-"+i+"-"+j,vertices[i],vertices[j],
          i===5||j===5?4:1,7))];
    },
    measure(t,q) { return [vertexMeasure("Signed 5-volume",shapeAxes(t,q)[0]*shapeAxes(t,q)[1]/120)]; },
    verify: ()=>GRID.every(q=>GRID.every(t=>{
      const v=simplexVertices(t,q), columns=v.slice(1).map(row=>row.map((x,i)=>x-v[0][i]));
      const [a,u]=shapeAxes(t,q);
      return near(det(columns),a*u)&&countDistinct(v)===6;
    })),
  }),
];

function directedEdges() {
  return pairs(5).flatMap(([i,j])=>[[i,j],[j,i]]);
}
function edgePosition(i,j,t,q) {
  const transverse=(.22+.48*q)*t*(1-t);
  return Array.from({length:5},(_,k)=>k===i ? 1-t : k===j ? t : transverse);
}
function gridRadii(t,q) {
  return [.82+.27*q,(.80+.26*q)*Math.abs(2*t-1)];
}
function gridCoordinates(t,q) {
  const [a,b]=gridRadii(t,q);
  return Array.from({length:9},(_,i)=>{
    const u=TAU*i/9;
    return Array.from({length:10},(_,j)=>{
      const v=TAU*j/10;
      return [a*Math.cos(u),a*Math.sin(u),b*Math.cos(v),b*Math.sin(v)];
    });
  }).flat();
}
function reynoldsSeeds(q) {
  const base=[[1.10,-.21,-.36,-.32,-.21],[-.55,.68,-.38,.93,-.68],
    [.44,-.94,.68,-.09,1.17],[-.88,.34,.63,.28,-.07]];
  const means=[0,0,.20+.12*q,-.19-.13*q];
  return base.map((seed,j)=>{
    const offset=means[j]-sum(seed)/5;
    return seed.map(x=>x+offset);
  });
}
function reynoldsOrbit(seed,t) {
  const mean=sum(seed)/5;
  return seed.map((_,i)=>seed.map((__,k)=>mean+(1-t)*(seed[(k+i)%seed.length]-mean)));
}
const fixedNormRays=[
  ...axes4.map(dir=>({dir,group:0})),
  ...dual.map(dir=>({dir,group:1})),
  ...cubeSigns.map(dir=>({dir,group:2})),
  ...pairs(4).flatMap(([i,j])=>[1,2].flatMap(weight=>signs(2).map(([a,b])=>({
    dir:Array.from({length:4},(_,k)=>k===i ? a*weight : k===j ? b*(3-weight) : 0),group:3,
  })))),
];
function lpDirections() { return fixedNormRays; }
function lpExponent(t,q) { return 2*Math.exp((2*t-1)*(.30+.37*q)); }
function hingeAngles(t,q) { return [.70*(2*t-1),.47*(2*t-1)+.17+.11*q]; }
function zoneGenerators(t,q) {
  const axes=[.68,.78,.83,.89].map((a,i)=>basis(4,i).map(x=>x*a));
  return [...axes,[.38+.26*q,.56,-.45,.60].map(x=>x*(2*t-1))];
}
function zonotopeVertices(t,q) {
  const g=zoneGenerators(t,q);
  return paritySigns.map(row=>Array.from({length:4},(_,i)=>sum(row.map((sign,j)=>sign*g[j][i]))));
}
function hullSpan(t,q) { return .2+(.10+.08*q)*(2*t-1); }
function rootLift(t,q,sign) {
  const theta=TAU*t,r=.78+(.20+.12*q)*Math.sin(theta),a=sign*Math.sqrt(r);
  return [r*Math.cos(theta),r*Math.sin(theta),a*Math.cos(theta/2),a*Math.sin(theta/2)];
}
function complementAmplitude(t,q) { return (1-2*t)*(.63+.23*q+.14*Math.cos(TAU*t)); }
function foldRadii(t,q) {
  return Array.from({length:96},(_,k)=>{
    const theta=TAU*k/96;
    return 1+(.18+.14*q)*(1-t)*Math.cos(3*theta)+(.15+.11*q)*t*Math.cos(4*theta);
  });
}
function shapeAxes(t,q) { return [.73+.54*q,(.61+.24*q)*(2*t-1)]; }
function simplexVertices(t,q) {
  const [a,u]=shapeAxes(t,q), shear=.14+.43*q;
  return [[0,0,0,0,0],...Array.from({length:5},(_,i)=>basis(5,i))].map(row=>{
    const [x,y,z,w,v]=row.map(value=>value-1/6);
    return [a*x,y+shear*v,z,w,u*v];
  });
}
function det(rows) {
  const data=rows.map(row=>row.slice());
  let out=1;
  for(let i=0;i<data.length;i++) {
    let pivot=i;
    for(let k=i+1;k<data.length;k++) if(Math.abs(data[k][i])>Math.abs(data[pivot][i])) pivot=k;
    if(near(data[pivot][i],0)) return 0;
    if(pivot!==i) {
      [data[i],data[pivot]]=[data[pivot],data[i]];
      out*=-1;
    }
    const d=data[i][i];
    out*=d;
    for(let k=i+1;k<data.length;k++) {
      const factor=data[k][i]/d;
      for(let j=i+1;j<data.length;j++) data[k][j]-=factor*data[i][j];
    }
  }
  return out;
}

export const essay = `A finite configuration has at least three kinds of identity. A label follows a construction through time. A source point has a position in four or five coordinates. A glyph or weave thread encodes those same values in a display order. Labels can survive after source points merge, because earlier and later phases still distinguish their paths. Pin a few sample labels, use the full readout to check when their coordinates coincide, and reorder the spokes at a fixed model setting. A changing model can move the source positions, while a changing layout rearranges their on-screen representation.

A group action organizes this distinction. Its orbit through x consists of the distinct images of x. Its stabilizer consists of the transformations fixing x. For a finite group G, two transformations produce the same image exactly when they belong to the same left coset of the stabilizer. Hence orbit size times stabilizer size equals |G|. A tuple of four distinct entries has 24 permutations. When three entries agree, the six permutations within that block fix the tuple and only four points remain in its orbit. The colored labels retain all 24 continuations across that special frame. The same reasoning explains a vanishing sign coordinate and a collapsing product of two circular grids.

Symmetry can also grow without any point merger. In the changing box, equal edge lengths let two perpendicular directions exchange. In the four-dimensional Fourier simplex, the balance of two harmonics makes every pairwise distance agree at a particular parameter. The finite configuration then has the full permutation group of a simplex, even though its construction emphasized a cyclic ordering. A different example trades third and fourth radial harmonics. With both harmonics present, each nonzero coefficient imposes a phase-period constraint. Their coprime periods eliminate all nontrivial rotations of the specified kind until one coefficient vanishes.

Several studies expose geometry with a linear functional. The support value of a convex body in direction u is the maximum of u⋅x over the body. A Minkowski sum adds support values because the maximizing choices of its summands are independent. That is why a zonotope loses precisely the width contributed by a generator when that generator reaches zero. For the expanding sign corners of the cross-polytope, the functional with the corresponding signs first touches a facet and then exposes a unique moving vertex. Convex membership and extremality therefore change at a calculable threshold.

An average gives another kind of quotient. Averaging the cyclic coordinate permutations keeps the mean, which lies on the fixed line. The zero-sum component then contracts independently. Other pairs of studies reveal a distinction between an actual coincidence and a change of branch identity. The two complex square-root lifts exchange after one circuit of a positive-radius input loop. A parameterization with labels makes that exchange evident, while the unordered root set already returns after one circuit.

The proof in each entry concerns its source formula, its specified group, or its chosen finite support. The marks carry enough information to verify examples and find where a witness fails, while the analytic identities establish which settings cause the change and which information survives. Compare pinned source coordinates with an independently computed invariant, and use the weave to see which entries drive that agreement. The secondary parameter distinguishes thresholds that follow from the construction from features dependent on chosen length scales or sample sets.`;
