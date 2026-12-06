const FAMILY = "Spectrum & metric";
const TAU = 2 * Math.PI;
const EPS = 2e-9;

const sum = items => items.reduce((total, item) => total + item, 0);
const dot = (a, b) => sum(a.map((value, i) => value * b[i]));
const scale = (a, k) => a.map(value => k * value);
const add = (a, b) => a.map((value, i) => value + b[i]);
const norm2 = a => dot(a, a);
const diag = d => d.map((value, i) => d.map((_, j) => i === j ? value : 0));
const matvec = (a, v) => a.map(row => dot(row, v));
const transpose = a => a[0].map((_, j) => a.map(row => row[j]));
const matmul = (a, b) => {
  const columns = transpose(b);
  return a.map(row => columns.map(col => dot(row, col)));
};
const near = (a, b, tolerance = EPS) => Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
const vectorNear = (a, b, tolerance = EPS) => a.length === b.length && a.every((v, i) => near(v, b[i], tolerance));
const matrixNear = (a, b, tolerance = EPS) => a.length === b.length && a.every((row, i) => vectorNear(row, b[i], tolerance));
const mark = (id, coords, group = 0) => ({id, coords, group});
const measure = (label, value) => ({label, value});
const axis = (n, k, sign = 1) => Array.from({length:n}, (_, i) => i === k ? sign : 0);

function directions(n) {
  const points = Array.from({length:2 * n}, (_, i) => axis(n, i >> 1, i % 2 ? -1 : 1));
  const frequency = n === 4 ? 12 : 8;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    for (let k = 0; k < frequency; k++) {
      const angle = TAU * (k + 0.5) / frequency;
      points.push(add(axis(n, i, Math.cos(angle)), axis(n, j, Math.sin(angle))));
    }
  }
  for (let bits = 0; bits < 2 ** n; bits++) {
    points.push(Array.from({length:n}, (_, i) => (bits >> i & 1 ? 1 : -1) / Math.sqrt(n)));
  }
  return points;
}

const D4 = directions(4);
const D5 = directions(5);
const PAIR4 = D4.filter((_, i) => i < 8 || i >= 80 || i % 3 === 0);
const PAIR5 = D5.filter((_, i) => i < 10 || i >= 90 && i % 2 === 0 || i < 90 && i % 3 === 0);

function cloud(directions, formula, prefix, group = 0) {
  return directions.map((v, i) => mark(prefix + i, formula(v, i), typeof group === "function" ? group(v, i) : group));
}

function sweep(test) {
  return [0, 0.17, 0.5, 0.73, 1].every(t => [0, 0.3, 0.5, 1].every(q => test(t, q)));
}

function covariance(points) {
  const n = points[0].length;
  const mean = Array.from({length:n}, (_, i) => sum(points.map(p => p[i])) / points.length);
  return Array.from({length:n}, (_, i) => Array.from({length:n}, (_, j) =>
    sum(points.map(p => (p[i] - mean[i]) * (p[j] - mean[j]))) / points.length));
}

function determinant(input) {
  const a = input.map(row => [...row]);
  let result = 1;
  for (let i = 0; i < a.length; i++) {
    let pivot = i;
    for (let j = i + 1; j < a.length; j++) {
      if (Math.abs(a[j][i]) > Math.abs(a[pivot][i])) pivot = j;
    }
    if (Math.abs(a[pivot][i]) < 1e-13) return 0;
    if (pivot !== i) {
      [a[i], a[pivot]] = [a[pivot], a[i]];
      result = -result;
    }
    result *= a[i][i];
    for (let j = i + 1; j < a.length; j++) {
      const k = a[j][i] / a[i][i];
      for (let l = i + 1; l < a.length; l++) a[j][l] -= k * a[i][l];
    }
  }
  return result;
}

// Symmetric Jacobi rotations give an orthonormal eigensystem for these small matrices.
function eigensystem(input) {
  const n = input.length;
  const a = input.map(row => [...row]);
  const basis = diag(Array(n).fill(1));
  for (let turn = 0; turn < n*n*20; turn++) {
    let p = 0;
    let q = 1;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (Math.abs(a[i][j]) > Math.abs(a[p][q])) [p, q] = [i, j];
    }
    if (Math.abs(a[p][q]) < 1e-13) break;
    const angle = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const app = a[p][p];
    const apq = a[p][q];
    const aqq = a[q][q];
    a[p][p] = c*c*app - 2*c*s*apq + s*s*aqq;
    a[q][q] = s*s*app + 2*c*s*apq + c*c*aqq;
    a[p][q] = a[q][p] = 0;
    for (let i = 0; i < n; i++) {
      if (i !== p && i !== q) {
        const oldp = a[i][p];
        const oldq = a[i][q];
        a[i][p] = a[p][i] = c*oldp - s*oldq;
        a[i][q] = a[q][i] = s*oldp + c*oldq;
      }
      const oldp = basis[i][p];
      const oldq = basis[i][q];
      basis[i][p] = c*oldp - s*oldq;
      basis[i][q] = s*oldp + c*oldq;
    }
  }
  return a.map((row, i) => ({value:row[i], vector:basis.map(v => v[i])}))
    .sort((first, second) => first.value - second.value);
}

function spectralVector(eigen, v, power) {
  return eigen.reduce((out, {value, vector}) => add(out, scale(vector, power(value)*dot(vector, v))), v.map(() => 0));
}

function diagonalImage(d, vector, power = x => x) {
  return vector.map((value, i) => power(d[i]) * value);
}

const study = record => ({family:FAMILY, ...record});

function crossingScales(t, q) {
  const drift = (2*t-1) * (0.18 + 0.34*q);
  return [1.0 + drift, 1.0 - drift, 0.43, 1.74];
}

const crossing = study({
  id:"metric-eigenvalue-crossing", title:"The crossing of two axes", dimension:4,
  summary:"Two principal radii pass through equality while their material axes stay fixed. The cloud grows along one tracked direction as it shrinks along the other. The two highlighted marks remain attached to those directions, even as the order of the two radii swaps midway through the motion.",
  law:"A(t) = diag(1+s, 1−s, 0.43, 1.74), where s = (2t−1)(0.18+0.34q).",
  proof:"The two moving eigenvalues are the first two diagonal entries, since their coordinate vectors are eigenvectors for every t. They meet at one when t=1/2. Sorting gives the moving pair 1−|s| and 1+|s|. The absolute value appears only at the ordering step. At the crossing, any unit vector in the first two coordinate directions is an eigenvector of eigenvalue one.",
  experiment:"Follow the first two highlighted axis marks through the middle frame. Compare their coordinates and the reported separation. Sweep q to change how fast they exchange their ordering without changing where the equality occurs.",
  caveat:"The animated set is the image of a unit sphere under A. Its visible radii represent the eigenvalues here because A is positive and acts directly on the source directions.",
  extension:"Use the middle slice as a control for area. The two moving radii sum to two, but their product is 1−s². The coordinate plane through the first two axes therefore has elliptical area π(1−s²). Since the other radii stay fixed, the total four-dimensional volume follows the same factor. Compare two frames equally far from the crossing. They have equal area even though the individual axis radii have exchanged values. A constant trace constrains their sum without requiring constant area or volume.",
  secondary:"crossing slope",
  sample:(t,q) => cloud(D4,v => diagonalImage(crossingScales(t,q),v),"axis-",(v,i) => i < 2 ? 1 : i < 4 ? 2 : 0),
  measure:(t,q) => {
    const [a,b]=crossingScales(t,q);
    return [measure("first tracked radius",a), measure("second tracked radius",b), measure("moving gap",Math.abs(a-b))];
  },
  verify:() => sweep((t,q) => {
    const d=crossingScales(t,q);
    return near(d[0]+d[1],2) && near(Math.abs(d[0]-d[1]),2*Math.abs(2*t-1)*(0.18+0.34*q))
      && d.every(value => value>0);
  })
});

function gapBlock(t,q) {
  const s=0.52*(2*t-1);
  const c=0.3*q;
  return [[1+s,c,0,0],[c,1-s,0,0],[0,0,0.32,0],[0,0,0,1.7]];
}

const avoidance = study({
  id:"metric-avoided-crossing", title:"The gap that changes the axes", dimension:4,
  summary:"Turn on coupling between the first two directions. As the two would-be radii trade places, the shape turns within their shared plane and leaves a finite gap. The fixed material marks and the moving principal directions give two ways to track the same deformation.",
  law:"The upper block is [[1+s, c],[c, 1−s]], with s = 0.52(2t−1) and c = 0.3q.",
  proof:"Its characteristic equation is (1−λ)²−s²−c²=0. The eigenvalues are 1±√(s²+c²), so their closest approach has gap 2c at t=1/2. When c is positive the block has one eigenvector line for each eigenvalue. Conjugating by a planar rotation erases the off-diagonal entry for an angle whose doubled-angle tangent is c/s, with the quadrant determined by (s,c).",
  experiment:"First set q=0 and scrub past the zero gap. Then give q a small positive value and repeat. At the middle frame the moving principal directions are diagonal lines in the first two coordinates. Watch the axis of the larger radius approach one material direction, then the other.",
  caveat:"At zero coupling and the middle frame the eigenvectors in the equal-eigenvalue plane are nonunique. Either displayed orthonormal frame in that plane is valid.",
  extension:"Follow the larger eigenvector line and compare how quickly it turns for weak versus strong coupling. Its angle satisfies 2θ=atan2(c,s), using the appropriate continuous quadrant. Differentiating yields θ′=−cs′/[2(s²+c²)]. At the midpoint the magnitude therefore scales as 1/c. The level gap stays positive whenever c is positive, yet the principal direction can turn arbitrarily quickly near the middle as the coupling weakens. Try two small positive values of q at the same playback rate and measure the angular change across the same narrow interval.",
  secondary:"off-diagonal coupling",
  sample:(t,q) => {
    const a=gapBlock(t,q);
    const principal=eigensystem(a);
    return [...cloud(D4,v => matvec(a,v),"material-",(v,i)=>i<4?1:0),
      ...principal.flatMap(({value,vector}, i) => [-1,1].map(sign =>
        mark("principal-"+i+"-"+sign,scale(vector,value*sign),i<2?3:2)))];
  },
  measure:(t,q) => [measure("moving gap",2*Math.hypot(0.52*(2*t-1),0.3*q)),measure("moving trace",2)],
  verify:() => sweep((t,q) => {
    const a=gapBlock(t,q);
    const [s,c]=[a[0][0]-1,a[0][1]];
    const expected=[0.32,1-Math.hypot(s,c),1+Math.hypot(s,c),1.7].sort((x,y)=>x-y);
    const eigen=eigensystem(a);
    return vectorNear(eigen.map(e=>e.value),expected) &&
      eigen.every(e=>vectorNear(matvec(a,e.vector),scale(e.vector,e.value)));
  })
});

function shearMatrix(t,q) {
  const s=(2*t-1)*(0.25+1.15*q);
  return [[1,s,0,0,0],[0,1,0.45*s,0,0],[0,0,1,-0.29*s,0],
    [0,0,0,1,0.41*s],[0,0,0,0,1]];
}

function cube(n) {
  return Array.from({length:2**n}, (_, bits) =>
    Array.from({length:n}, (_, i) => bits>>i&1?1:-1));
}

const CUBE5=cube(5);

const gramShear = study({
  id:"metric-unit-volume-shear", title:"A sheared cube with fixed volume", dimension:5,
  summary:"Track the signs of the 32 corners of a five-dimensional cube as material identities. The middle frame restores the unit cube and the other frames show skew parallelepipeds. Long edges and acute angles emerge even though the oriented five-dimensional volume has the same value throughout the shear.",
  law:"B(t) is upper triangular with ones on its diagonal. Its Gram matrix G=BᵀB obeys det G=(det B)²=1.",
  proof:"Multiplying a signed corner by B sends each generating edge to one column of B. The squared volume of the column parallelepiped is its Gram determinant, since the determinant of BᵀB is the product of the two determinants. Changing any entry strictly above the diagonal leaves det B equal to one, while the corresponding column length and its inner products can change.",
  experiment:"Select two corners that differ only in their second sign. Their separation tracks the length of the second column of B. Compare a strong shear with the midpoint, where that column returns to a coordinate direction and its length is one.",
  caveat:"Areas of individual glyph outlines describe the spoke layout. The determinant concerns the original five-dimensional cell and can be evaluated from the five edge vectors.",
  extension:"Apply the two opposite shear settings in sequence as a separate algebra check. Here B(s)=I+sN, with the same strictly upper triangular matrix N at every frame. Composing the signs gives B(s)B(−s)=I−s²N². The (1,3) entry is −0.45s², since the original shear connects the third coordinate to the second and the second to the first. Inspect those edge components at the two outer frames, then compute the composed displacement. Both volumes are one even though opposite signs alone leave a second-order shear.",
  secondary:"shear strength",
  sample:(t,q) => cloud(CUBE5,v=>scale(matvec(shearMatrix(t,q),v),0.5),"corner-",v=>v[0]===1?1:2),
  measure:(t,q) => {
    const b=shearMatrix(t,q);
    const g=matmul(transpose(b),b);
    return [measure("five-volume",determinant(b)),measure("edge 2 length",Math.sqrt(g[1][1])),
      measure("Gram determinant",determinant(g))];
  },
  verify:() => sweep((t,q) => {
    const b=shearMatrix(t,q);
    const g=matmul(transpose(b),b);
    return near(determinant(b),1) && near(determinant(g),1) && near(g[0][1],b[0][1]);
  })
});

function varianceScales(t,q) {
  const s=1.95*(2*t-1);
  return [0.61+0.5*q,1.05,1.31,0.82,s];
}

const covarianceCollapse = study({
  id:"metric-covariance-collapse", title:"A covariance direction collapses", dimension:5,
  summary:"Track a symmetric sample cloud while one axis shrinks to zero and opens on the other side. Opposite labels in the fifth direction meet at the middle. Their meeting is a rank change of the covariance matrix supported by the computed samples.",
  law:"If the symmetric unit sample has covariance I/5, applying diag(d) gives covariance diag(d₁²,…,d₅²)/5.",
  proof:"The input sample is invariant under each coordinate sign flip, which forces the mean and off-diagonal covariances to vanish. It is also invariant under permuting coordinate axes, so all diagonal entries agree. Their sum is the mean squared norm, one. Applying a diagonal linear map to centered samples multiplies covariance on the left and right by its diagonal factors.",
  experiment:"Move through t=1/2 and inspect the fifth variance numerically. Track the corresponding positive and negative axis samples to see them pass through the same source location. Adjust q and compare how it changes the first variance without moving the fifth-axis collapse.",
  caveat:"Inspect the fifth coordinate on its own ruler to see the physical direction collapse. Covariance remains insensitive to the sign of its scale.",
  extension:"Compare a pair of frames at t and 1−t with q held fixed. Their fifth coordinate factors have opposite signs and equal magnitudes. Because the source set is invariant under reflection of that axis, the two geometric clouds coincide as sets and their covariance matrices agree exactly. The persistent labels still distinguish the two histories. An axis point assigned a positive fifth label at the first frame comes from the opposite side at the second. This gives an explicit ambiguity when covariance is used to recover a deformation.",
  secondary:"first-axis input scale",
  sample:(t,q) => cloud(D5,v=>diagonalImage(varianceScales(t,q),v),"population-",(v,i)=>i===8||i===9?2:i<2?1:0),
  measure:(t,q) => {
    const d=varianceScales(t,q);
    return [measure("first coordinate variance",d[0]**2/5),measure("fifth coordinate variance",d[4]**2/5),
      measure("covariance rank",d[4]===0?4:5)];
  },
  verify:() => sweep((t,q) => {
    const d=varianceScales(t,q);
    const actual=covariance(D5.map(v=>diagonalImage(d,v)));
    return matrixNear(actual,diag(d.map(x=>x*x/5)));
  })
});

const WHITE_LAMBDA=[0.06,0.24,0.71,1.46,2.38];

function whiteScales(t,q) {
  return WHITE_LAMBDA.map(value => Math.sqrt(5*value) * (value+0.46*q)**(-t/2));
}

const whitening = study({
  id:"metric-ridge-whitening", title:"Whitening against a ridge", dimension:5,
  summary:"A strongly elongated cloud gradually approaches equal spread in every direction. A ridge parameter limits amplification along the smallest covariance mode. The moving axis marks show which direction corrects fastest and where residual anisotropy remains.",
  law:"C_t = diag(λᵢ(λᵢ+ε)^(−t)), with ε=0.46q.",
  proof:"For a diagonal covariance C and a linear filter W_t=(C+εI)^(−t/2), the new covariance is W_t C W_tᵀ. The three matrices share the same principal axes, so the entries multiply componentwise to the displayed formula. At t=1 and ε=0 the output covariance is the identity. At positive ε the remaining variances are λᵢ/(λᵢ+ε), with the strongest suppression in modes that had the smallest original spread.",
  experiment:"Compare q=0 and q=1 at t=1. Read the two reported extremal variances, then revisit the initial cloud and track the same small-radius axis mark. Raising the ridge should make the smallest output variance stay further below one.",
  caveat:"This construction assumes strictly positive original modes. A vanishing mode cannot be whitened to unit variance by a finite linear map.",
  extension:"At the whitening endpoint, compare anisotropy by taking the ratio of the largest to smallest variance. When ε=0 the ratio is one. With ε>0 it is λmax(λmin+ε)/[λmin(λmax+ε)], which increases with ε whenever λmax exceeds λmin. The largest amplification of any input direction is meanwhile bounded by ε^(−1/2). Thus the ridge trades a guarantee on amplification for residual inequality of output spread. Use several q values at t=1 to verify both trends and identify the smallest original mode as the one imposing the tightest requirement.",
  secondary:"ridge regularization",
  sample:(t,q) => cloud(D5,v=>diagonalImage(whiteScales(t,q),v),"whiten-",(v,i)=>i<2?2:i===8||i===9?1:0),
  measure:(t,q)=> {
    const d=whiteScales(t,q).map(x=>x*x/5);
    return [measure("least variance",Math.min(...d)),measure("greatest variance",Math.max(...d))];
  },
  verify:() => sweep((t,q) => matrixNear(
    covariance(D5.map(v=>diagonalImage(whiteScales(t,q),v))),
    diag(WHITE_LAMBDA.map(x=>x*(x+0.46*q)**(-t)))
  ))
});

function polarMetric(t,q) {
  return [0.48+0.42*q+1.55*t,1.2+0.2*Math.sin(Math.PI*t),2.22-1.44*t,0.91+0.37*q];
}

const polarDual=study({
  id:"metric-polar-ellipsoid", title:"The ellipsoid and its polar", dimension:4,
  summary:"The same unit direction feeds two clouds. One marks the surface of an ellipsoid and the other marks its matching support vectors. A long radius in the first cloud is accompanied by a short reciprocal radius in the second. Their points encode a supporting-plane relation in the original coordinates.",
  law:"For Q positive, x=Q^(−1/2)d and y=Q^(1/2)d satisfy xᵀQx=yᵀQ⁻¹y=x·y=1 for ‖d‖=1.",
  proof:"The polar of the unit ellipsoid consists of y with x·y at most one for every x in it. Substitute x=Q^(−1/2)z. The maximum over ‖z‖≤1 is the norm of Q^(−1/2)y by Cauchy–Schwarz. Equality occurs when z is the normalized direction of that vector. Thus the polar is the ellipsoid of the inverse metric, and the plotted paired points attain equality.",
  experiment:"Choose one principal-axis marker from each color. Multiply their signed radii if they point in the same direction. Compare the product with the moving radii during the sweep, then repeat for a non-axis sample with a dot product.",
  caveat:"The duality pairs points by support direction. Compare two complete coordinate readouts to determine its supporting dot product.",
  extension:"Beyond individual support points, the volumes give another exact reciprocal law. An ellipsoid obtained from the four-ball by Q^(−1/2) has volume equal to the ball’s volume times det(Q)^(−1/2). The polar uses Q^(1/2) and the reciprocal factor, so the product of volumes equals the squared unit-ball volume. Track several axis pairs and multiply the four primal radii before repeating for the polar. Both volume factors can vary while their product stays fixed, even when the two clouds have extensive overlap in the projected plane.",
  secondary:"anisotropy offset",
  sample:(t,q)=> {
    const d=polarMetric(t,q);
    return [...cloud(PAIR4,v=>diagonalImage(d,v,x=>1/Math.sqrt(x)),"surface-",1),
      ...cloud(PAIR4,v=>diagonalImage(d,v,Math.sqrt),"support-",2)];
  },
  measure:(t,q)=> [measure("first primal radius",1/Math.sqrt(polarMetric(t,q)[0])),
    measure("first polar radius",Math.sqrt(polarMetric(t,q)[0])),measure("paired dot product",1)],
  verify:()=> sweep((t,q)=> {
    const d=polarMetric(t,q);
    return PAIR4.every(v=> {
      const x=diagonalImage(d,v,r=>1/Math.sqrt(r));
      const y=diagonalImage(d,v,Math.sqrt);
      return near(dot(x,y),1) && near(dot(x,diagonalImage(d,x)),1)
        && near(dot(y,diagonalImage(d,y,r=>1/r)),1);
    });
  })
});

const BASE_MODE=[0.32,0.73,1.2,1.89];

function lowRankMetric(t,q) {
  const raw=[1,0.53+q,0.63,-0.41];
  const u=scale(raw,1/Math.sqrt(norm2(raw)));
  return BASE_MODE.map((value,i)=>u.map((component,j)=>(i===j?value:0)+1.65*t*u[i]*component));
}

const interlacing=study({
  id:"metric-rank-one-interlacing", title:"One-direction update, four moving modes", dimension:4,
  summary:"A progressively stronger contribution along a single direction lifts several principal radii. They rise while respecting upper barriers set by the next original mode. The shell changes in more than one coordinate direction when the update is a mixture of the original axes.",
  law:"A(t)=D+1.65t uuᵀ. In ascending order, λᵢ(D)≤λᵢ(A)≤λᵢ₊₁(D) for i<4.",
  proof:"The added quadratic form is nonnegative on every vector, so the min–max characterization makes each eigenvalue nondecreasing. On u⊥ the update vanishes. Intersect u⊥ with the span of the first i+1 original eigenvectors. At least i dimensions remain, and the Rayleigh quotient there is bounded by λᵢ₊₁(D). This gives the upper interlacing bound.",
  experiment:"Track the least and greatest moving radii while making the second component of u larger with q. Inspect the smallest slack beneath an upper barrier. Use the eigenvalue readout together with the full-coordinate marks to separate similar principal lengths.",
  caveat:"The largest eigenvalue has no next original mode to bound it. At t=0 every moving radius begins on its original eigenvalue.",
  extension:"At the beginning, approximate each eigenvalue’s initial slope using the first few frames. The eigenvectors of D there are its coordinate axes. Differentiating the eigenvalue equation and testing against the initial axis shows λᵢ′(0)=1.65uᵢ², because all four initial eigenvalues are distinct. Their slopes therefore sum to 1.65. Raising q moves a larger share of the total initial response toward the second coordinate after renormalizing u. Compare the measured rise of the tracked radii with that slope formula as you shorten the sampled time interval.",
  secondary:"direction of the update",
  sample:(t,q)=> {
    const a=lowRankMetric(t,q);
    const eigen=eigensystem(a);
    return [...cloud(D4,v=>matvec(a,v),"updated-",0), ...eigen.flatMap(({value,vector},i)=>
      [-1,1].map(sign=>mark("updated-principal-"+i+"-"+sign,scale(vector,sign*value),i===3?2:1)))];
  },
  measure:(t,q)=>{
    const values=eigensystem(lowRankMetric(t,q)).map(e=>e.value);
    return [measure("smallest eigenvalue",values[0]),measure("largest eigenvalue",values[3]),
      measure("nearest upper barrier",Math.min(...values.slice(0,3).map((v,i)=>BASE_MODE[i+1]-v)))];
  },
  verify:()=>sweep((t,q)=>{
    const a=lowRankMetric(t,q);
    const es=eigensystem(a);
    return es.every(({value,vector},i)=>value>=BASE_MODE[i]-EPS &&
      (i===3||value<=BASE_MODE[i+1]+EPS) &&
      vectorNear(matvec(a,vector),scale(vector,value))) &&
      near(sum(es.map(e=>e.value))-sum(BASE_MODE),1.65*t);
  })
});

function schurData(t,q) {
  return {d:[1.45,1.21,0.87,1.14+0.40*q],b:scale([0.54+0.28*q,0.44,0.26,0],t),k:1.55};
}

function schurPair(t,q,v) {
  const {d,b,k}=schurData(t,q);
  const base=dot(v,diagonalImage(d,v));
  const tangent=dot(b,v);
  const u=scale(v,1/Math.sqrt(base-tangent*tangent/k));
  return {section:[...scale(v,1/Math.sqrt(base)),0],
    witness:[...u,-dot(b,u)/k], shadow:[...u,0]};
}

const schur=study({
  id:"metric-schur-projection", title:"A section and a wider marginal", dimension:5,
  summary:"A central slice and the four-coordinate marginal of a tilted ellipsoid coincide initially. The marginal points are embedded back into five coordinates at w=0. Growing the coupling separates them, and the source witness identifies the w coordinate needed for each boundary point.",
  law:"For E(u,w)=uᵀBu+2w b·u+κw², min over w gives uᵀ(B−bbᵀ/κ)u.",
  proof:"Complete the square in w to obtain κ(w+b·u/κ)² plus the Schur quadratic form. Fixing w=0 gives the section with metric B. Allowing any w before projecting produces the entire Schur ellipsoid, because the minimizing w is available for every u. Its boundary can grow in the b direction even though no points are added to the original unit ellipsoid.",
  experiment:"At t=0 the three groups share the same coordinates. Increase t and follow a first-axis direction across the section, embedded marginal, and source witness groups. Compare their fifth-coordinate values from the glyphs or coordinate readout. Change q to vary the coupling.",
  caveat:"All three groups are given as five real coordinates. The marginal group is a mathematical image at w=0 encoded by the same full-coordinate glyphs and threads as the other samples.",
  extension:"Take a point inside the projected ellipsoid and keep its u coordinates fixed. Completing the square gives the entire allowable interval of w, centered at −b·u/κ. Its half-width is √((1−uᵀSu)/κ), where S=B−bbᵀ/κ, because that is the slack left in the energy bound. At the projected boundary the interval shrinks to one witness. Take the first four entries of one marked marginal point and multiply them by a factor r slightly below one on paper. The half-width becomes √((1−r²)/κ). This calculation compares a unique boundary witness with the possible source preimages of an interior point.",
  secondary:"coupling toward the first axis",
  sample:(t,q)=> {
    const pairs=PAIR4.map(v=>schurPair(t,q,v));
    return pairs.slice(0,38).flatMap(({section,witness,shadow},i)=>[
      mark("slice-"+i,section,1),mark("witness-"+i,witness,2),mark("shadow-"+i,shadow,3)
    ]);
  },
  measure:(t,q)=>{
    const {section,witness,shadow}=schurPair(t,q,[1,0,0,0]);
    return [measure("section radius",section[0]),measure("marginal radius",shadow[0]),
      measure("witness w",witness[4])];
  },
  verify:()=>sweep((t,q)=>{
    const {d,b,k}=schurData(t,q);
    return PAIR4.every(v=>{
      const {section,witness,shadow}=schurPair(t,q,v);
      const u=witness.slice(0,4);
      const w=witness[4];
      const energy=dot(u,diagonalImage(d,u))+2*w*dot(b,u)+k*w*w;
      return near(energy,1) && near(dot(section.slice(0,4),diagonalImage(d,section.slice(0,4))),1)
        && near(w,-dot(b,shadow.slice(0,4))/k) && norm2(shadow)>=norm2(section)-EPS;
    });
  })
});

const S2=Array.from({length:13},(_,i)=>{
  const z=1-2*(i+0.5)/13;
  const phi=Math.PI*(3-Math.sqrt(5))*i;
  const r=Math.sqrt(1-z*z);
  return [r*Math.cos(phi),r*Math.sin(phi),z];
});

function signatureSetting(t,q) {
  return (2*t-1)*(0.53+0.54*q);
}

const signature=study({
  id:"metric-changing-signature", title:"The waist changes sign", dimension:4,
  summary:"A stack of spherical cross-sections flares toward its ends, straightens into a cylinder, then narrows as the last quadratic coefficient changes sign. The sampled fourth-coordinate range is kept fixed so the change is attributable directly to the metric form.",
  law:"The level set is x²+y²+z²+σw²=1, so the sphere at height w has radius √(1−σw²).",
  proof:"Restricting the equation to a fixed w removes the last variable and gives a sphere when its remaining radius squared is positive. If σ is positive, the full level set is an ellipsoid and has finite ends. At zero it is a cylinder over S². If σ is negative, the radius grows with the magnitude of w and the level set is a connected one-sheeted hyperboloid in four coordinates.",
  experiment:"Track two sections equally far from the center while moving t across the midpoint. Their radii should both equal one there. Increase q to give a stronger contrast between the narrowing and flaring ends of the sweep.",
  caveat:"Only nine heights are sampled. The finite display cutoff does not close the cylinder or hyperboloid.",
  extension:"Extend the height range in the formula after choosing a negative coefficient. The ratio of radius to absolute height approaches √(−σ), the slope of an asymptotic cone. On the positive side the allowed heights end exactly at ±1/√σ, where the cross-sections shrink to points. Neither boundary behavior needs to be guessed from the truncated cloud. Compare the measured radii at the two largest sampled heights, then calculate the radius at twice the display cutoff. Repeat for the opposite coefficient and check whether the requested height remains admissible.",
  secondary:"strength of the last quadratic coefficient",
  sample:(t,q)=>{
    const sigma=signatureSetting(t,q);
    return Array.from({length:9},(_,i)=>0.18*(i-4)).flatMap((w,i)=>
      cloud(S2,v=>[...scale(v,Math.sqrt(1-sigma*w*w)),w],"section-"+i+"-",i===4?1:i%3+2));
  },
  measure:(t,q)=>{
    const sigma=signatureSetting(t,q);
    return [measure("fourth coefficient",sigma),measure("outer sample radius",Math.sqrt(1-sigma*0.72**2))];
  },
  verify:()=>sweep((t,q)=>signature.sample(t,q).every(({coords})=>
    near(norm2(coords.slice(0,3))+signatureSetting(t,q)*coords[3]**2,1)))
});

const TENSOR_GRID=Array.from({length:96},(_,i)=>[TAU*(i%12)/12,TAU*Math.floor(i/12)/8]);

function tensorScales(t,q) {
  const a=0.93+0.37*q;
  return [a,a*t*(0.4+0.6*q)];
}

function tensorPoint(t,q,[u,v]) {
  const [a,b]=tensorScales(t,q);
  const c=Math.cos(u),s=Math.sin(u),d=Math.cos(v),r=Math.sin(v);
  return [a*c*d+b*s*r,a*c*r-b*s*d,a*s*d-b*c*r,a*s*r+b*c*d];
}

const tensor=study({
  id:"metric-tensor-rank-opening", title:"Opening a second singular direction", dimension:4,
  axes:["M₁₁","M₁₂","M₂₁","M₂₂"],
  summary:"Every mark is a real two-by-two matrix, plotted as four entries. Two independently rotating factor directions sweep out a rank-one surface at the start. A second singular value then opens that surface into a full-rank family while the factor angles keep their original sample identities.",
  law:"M=R(u)diag(a,b)R(v)ᵀ. Its singular values are a≥b≥0, determinant ab, and squared Frobenius norm a²+b².",
  proof:"Both rotations are orthogonal with determinant one. Multiplying MᵀM removes the left rotation and leaves a rotated diagonal matrix with entries a² and b². Thus b=0 makes the image of each matrix a line. Dropping the b component gives a rank-one approximation at Frobenius distance b. Any rank-one approximation kills a unit vector and M has norm at least b on that vector, which proves optimality.",
  experiment:"At t=0, take two matrix entries from a mark and calculate its determinant with the other two. Repeat later. At q=1 and t=1 the singular values coincide, so the two angle labels become redundant through their difference.",
  caveat:"The full four-coordinate separation concerns matrix entries. Computing it from all four entries gives the Frobenius distance used to evaluate rank-one approximation.",
  extension:"Invert the mapping in one of the frames with b>0. In the left singular direction associated with b, a unit input to the inverse grows to length 1/b. Along the stronger direction it grows to 1/a. That gives the condition number a/b, which diverges near the rank-one endpoint. Use one selected marked matrix to recover both singular lengths from its determinant and squared Frobenius norm. Compare frames with similar Frobenius norms and calculate which one most amplifies a disturbance in its weak direction.",
  secondary:"second singular value target",
  sample:(t,q)=>cloud(TENSOR_GRID,v=>tensorPoint(t,q,v),"matrix-",(v,i)=>Math.floor(i/12)%4),
  measure:(t,q)=>{
    const [a,b]=tensorScales(t,q);
    return [measure("matrix determinant",a*b),measure("best rank-one error",b),measure("singular gap",a-b)];
  },
  verify:()=>sweep((t,q)=>{
    const [a,b]=tensorScales(t,q);
    return TENSOR_GRID.every(p=>{
      const x=tensorPoint(t,q,p);
      const rankOne=tensorPoint(0,q,p);
      return near(x[0]*x[3]-x[1]*x[2],a*b)
        && near(norm2(x),a*a+b*b) && near(norm2(x.map((v,i)=>v-rankOne[i])),b*b);
    });
  })
});

function skewScales(t,q) {
  return [0.96+0.44*q,(2*t-1)*(0.68+0.35*q)];
}
const skew=study({
  id:"metric-pfaffian-flip", title:"A sign the determinant cannot see", dimension:4,
  summary:"Two orthogonal planes carry signed skew actions. One plane contracts to the origin and returns with its orientation reversed. A determinant readout treats both sides of the reversal equally, while the Pfaffian retains the sign.",
  law:"J=diag([[0,a],[−a,0]], [[0,b],[−b,0]]). Then Pf(J)=ab and det J=a²b².",
  proof:"Write the alternating form as a dx₁∧dx₂ + b dx₃∧dx₄. Its square has twice the coefficient ab on dx₁∧dx₂∧dx₃∧dx₄, since a degree-two form commutes with another degree-two form and either individual term squares to zero. The determinant comes separately from multiplying the two block determinants. It stays positive whenever both blocks are invertible.",
  experiment:"Pin opposite second-plane marks and move t through the midpoint. Their signed positions reverse as b crosses zero. Compare the two distances at symmetric times and check that the two Pfaffian signs are opposite while the determinants agree.",
  caveat:"The Pfaffian sign uses the chosen orientation. Reversing the orientation of the ambient basis reverses that sign.",
  extension:"Recover the sign directly as an oriented volume. Form the ordered four vectors e₁, Je₁, e₃ and Je₃ in the selected coordinates. The second and fourth vectors are −a e₂ and −b e₄, so the determinant of those columns is ab. As the second moving axis crosses zero, that oriented volume reverses while its absolute magnitude agrees at paired symmetric times. This gives a geometric reading of the Pfaffian in this block model and explains why swapping two coordinate axes changes the sign convention.",
  secondary:"strength of the skew blocks",
  sample:(t,q)=>{
    const [a,b]=skewScales(t,q);
    return cloud(D4,([x,y,z,w])=>[a*y,-a*x,b*w,-b*z],"skew-",(v,i)=>i<4?1:i<8?2:0);
  },
  measure:(t,q)=>{
    const [a,b]=skewScales(t,q);
    return [measure("Pfaffian",a*b),measure("determinant",(a*b)**2),measure("rank",b===0?2:4)];
  },
  verify:()=>sweep((t,q)=>{
    const [a,b]=skewScales(t,q);
    const j=[[0,a,0,0],[-a,0,0,0],[0,0,0,b],[0,0,-b,0]];
    return near(determinant(j),(a*b)**2) &&
      matrixNear(matmul(transpose(j),j),diag([a*a,a*a,b*b,b*b]));
  })
});

function lp(v,p) {
  return p===Infinity?Math.max(...v.map(Math.abs)):sum(v.map(x=>Math.abs(x)**p))**(1/p);
}

function lpPair(t,q,d) {
  const p=1+t*(7+6*q);
  const x=scale(d,1/lp(d,p));
  const y=x.map(v=>v===0?0:Math.sign(v)*Math.abs(v)**(p-1));
  return {x,y,p};
}

const normShape=study({
  id:"metric-norm-polar-morph", title:"From diamonds toward cubes", dimension:4,
  summary:"The unit sphere of a changing norm moves from a sharp cross-polytope toward a round-edged cube. A second cloud marks matching support vectors on the dual ball. The two shells exchange their rounding as the exponent passes through two.",
  law:"The ℓᵖ unit ball has polar ℓʳ unit ball, where 1/p+1/r=1.",
  proof:"Hölder bounds x·y by ‖x‖ₚ‖y‖ᵣ. For a selected unit x with p>1, yᵢ=sgn(xᵢ)|xᵢ|^(p−1) has dual norm one and x·y=1, so the bound is sharp. At p=1 take the coordinate sign on the support of x and zero elsewhere. This choice gives at least one supporting point of the unit cube, with all supported coordinates saturated.",
  experiment:"Compare the two diagonal marks at the start, near the instant when p=2, and late in the sweep. The coordinate-axis radii stay one while the diagonal radii respond in opposite directions. Use q to change how close the final shape comes to a cube.",
  caveat:"The source has rounded corners for p>1. At p=1 the source is the cross-polytope and its polar is an exact cube.",
  extension:"Try a direction with unequal nonzero coordinates and compare the primal point x and supporting point y. Their dot product remains one, but they generally stop lying on the same radial line. Cauchy–Schwarz then gives ‖x‖₂‖y‖₂ greater than one. The equality on a coordinate axis or a direction with all nonzero magnitudes equal comes from proportionality there. At p=2 the two points agree for every direction and the product is always one. This separates the polar support relation from a simpler reciprocal-radius rule that holds only in special directions.",
  secondary:"late norm exponent",
  sample:(t,q)=>{
    const pairs=PAIR4.map(d=>lpPair(t,q,d));
    return pairs.flatMap(({x,y},i)=>[mark("body-"+i,x,1),mark("polar-"+i,y,2)]);
  },
  measure:(t,q)=>{
    const {p,x,y}=lpPair(t,q,[0.5,0.5,0.5,0.5]);
    return [measure("primal exponent",p),measure("diagonal primal radius",Math.sqrt(norm2(x))),
      measure("diagonal polar radius",Math.sqrt(norm2(y)))];
  },
  verify:()=>sweep((t,q)=>PAIR4.every(d=>{
    const {x,y,p}=lpPair(t,q,d);
    return near(lp(x,p),1) && near(lp(y,p===1?Infinity:p/(p-1)),1) && near(dot(x,y),1);
  }))
});

function correlationSetting(t,q) {
  return -0.25 + 1.25*t**(0.60+1.65*q);
}

function correlationRoot(t,q) {
  const rho=correlationSetting(t,q);
  const radial=Math.sqrt(1-rho);
  const shift=(Math.sqrt(1+4*rho)-radial)/5;
  return Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>shift+(i===j?radial:0)));
}

function interpolants(vertices, steps, prefix, group=0) {
  const points=[];
  for(let i=0;i<vertices.length;i++) for(let j=i+1;j<vertices.length;j++) {
    for(let k=1;k<=steps;k++) {
      const f=k/(steps+1);
      points.push(mark(prefix+"-"+i+"-"+j+"-"+k,add(scale(vertices[i],1-f),scale(vertices[j],f)),group));
    }
  }
  return points;
}

const correlation=study({
  id:"metric-equicorrelation-simplex", title:"Five directions become one", dimension:5,
  summary:"Five unit vectors start as the vertices of a centered regular four-simplex. As their common pairwise correlation increases, the simplex lifts and shrinks toward a single unit vector. Intermediate edge markers preserve each vertex pair’s identity during the collapse.",
  law:"G=(1−ρ)I+ρ11ᵀ has eigenvalue 1+4ρ on the all-ones line and eigenvalue 1−ρ on its orthogonal complement.",
  proof:"The all-ones matrix acts by five on its own span and by zero on orthogonal vectors. Thus G is a Gram matrix exactly for −1/4≤ρ≤1. Its positive square root provides five actual vectors whose pairwise inner products equal ρ. At the lower endpoint their sum vanishes. At the upper endpoint every pair of vectors has squared distance 2−2ρ=0.",
  experiment:"At each end, compare two vertices and then inspect their common mean. Watch what happens to edge length and mean length at the same time. Changing q adjusts when the increase happens during the sweep.",
  caveat:"The simplex lies in an affine four-plane while it has five distinct vertices. Its linear span can still be five-dimensional away from the centered endpoint.",
  extension:"The affine four-volume can be computed without choosing coordinates in the moving simplex’s plane. Take one vertex as the base. The four edge differences have Gram matrix (1−ρ)(I₄+11ᵀ), because their diagonal entries are twice their common off-diagonal entry. The determinant is 5(1−ρ)⁴. Dividing the square root by 4! gives the four-volume. As ρ tends to one, it shrinks quadratically in 1−ρ even while the center of the cloud moves outward. Compare this four-dimensional volume loss within the affine span with the distance between any two selected vertices.",
  secondary:"correlation sweep timing",
  sample:(t,q)=>{
    const vs=correlationRoot(t,q);
    return [...vs.map((v,i)=>mark("vertex-"+i,v,i+1)),...interpolants(vs,6,"edge")];
  },
  measure:(t,q)=>{
    const rho=correlationSetting(t,q);
    return [measure("common cosine",rho),measure("pairwise distance",Math.sqrt(2-2*rho)),
      measure("norm of mean",Math.sqrt((1+4*rho)/5))];
  },
  verify:()=>sweep((t,q)=>{
    const rho=correlationSetting(t,q);
    const b=correlationRoot(t,q);
    const g=b.map((v,i)=>b.map((_,j)=>i===j?1:rho));
    return matrixNear(matmul(b,transpose(b)),g) &&
      vectorNear(eigensystem(g).map(e=>e.value),
        [1-rho,1-rho,1-rho,1-rho,1+4*rho].sort((a,b)=>a-b));
  })
});

function graphLaplacian(q) {
  const weights=[1.16,0.85*q,1.05,0.72];
  const l=diag(Array(5).fill(0));
  weights.forEach((w,i)=>{
    l[i][i]+=w;
    l[i+1][i+1]+=w;
    l[i][i+1]=l[i+1][i]=-w;
  });
  return l;
}

const heat=study({
  id:"metric-diffusion-bridge", title:"Diffusion across a weak bridge", dimension:5,
  axes:["site 1","site 2","site 3","site 4","site 5"],
  summary:"Five colored unit impulses and their edge mixtures diffuse on a short weighted chain. A weak middle link lets each side nearly equilibrate before the two sides mix. Removing it leaves two conserved totals and separates the terminal cloud into two families.",
  law:"p(t)=exp(−3tL)p₀ and d‖p‖²/dt=−6Σ wᵢ(pᵢ−pᵢ₊₁)².",
  proof:"The graph Laplacian is symmetric and its quadratic form is a sum of weighted squared differences. Its rows sum to zero, so the heat equation preserves the total population. Each connected component contributes one constant zero mode. The positive eigenmodes decay at rates set by their eigenvalues. When a link has weight zero, no heat passes across it.",
  experiment:"Set q to zero and compare the trace starting at site one to the trace starting at site five. The original two groups retain their own mass. Add a small bridge and follow the fraction in the first two sites of each impulse at the end.",
  caveat:"The final displayed time is finite. Positive coupling makes global equilibrium the long-time limit and can still leave visible differences at the final frame.",
  extension:"The weak link gives a useful upper bound for the first positive decay rate when q is positive. Test the graph Rayleigh quotient on the mean-zero vector (3,3,−2,−2,−2). Its only nonzero edge difference is five, across the bridge, and its squared norm is 30. The first nontrivial eigenvalue is therefore at most 25w/30=5w/6, where w is the bridge conductance. Compare this bound with the reported rate as q approaches zero. Both quantities tending to zero is consistent with the long-lived imbalance between the two sides.",
  secondary:"bridge conductance",
  sample:(t,q)=>{
    const eigen=eigensystem(graphLaplacian(q));
    const v=Array.from({length:5},(_,i)=>spectralVector(eigen,axis(5,i),x=>Math.exp(-3*t*x)));
    return [...v.map((p,i)=>mark("hot-site-"+i,p,i+1)),...interpolants(v,6,"mixture")];
  },
  measure:(t,q)=>{
    const eigen=eigensystem(graphLaplacian(q));
    const impulse=spectralVector(eigen,axis(5,0),x=>Math.exp(-3*t*x));
    return [measure("smallest nontrivial mode",Math.max(0,eigen[1].value)),
      measure("site 1 impulse mass",sum(impulse)),measure("mass beyond the bridge",sum(impulse.slice(2)))];
  },
  verify:()=>sweep((t,q)=>{
    const l=graphLaplacian(q);
    const eigen=eigensystem(l);
    const impulse=spectralVector(eigen,axis(5,0),x=>Math.exp(-3*t*x));
    const disconnected=eigen.filter(e=>Math.abs(e.value)<EPS).length;
    return l.every(row=>near(sum(row),0)) && disconnected===(q===0?2:1)
      && eigen.every(({value,vector})=>value>-EPS && vectorNear(matvec(l,vector),scale(vector,value)))
      && near(sum(impulse),1) && impulse.every(v=>v>=-EPS) &&
      (q!==0 || near(sum(impulse.slice(2)),0));
  })
});

function landmarkCloud(t,q) {
  const input=[[-1,-1,0,0],[1,-1,0,0],[-1,1,0,0],[1,1,0,0],
    [0.31,-0.24,1.13*t,0],[-0.23,0.36,0.52*t,1.18*q*t]];
  const mean=input[0].map((_,i)=>sum(input.map(p=>p[i]))/input.length);
  return input.map(p=>p.map((v,i)=>v-mean[i]));
}

function gramsFromDistances(points) {
  const distances=points.map(p=>points.map(q=>norm2(p.map((v,i)=>v-q[i]))));
  const rowMean=distances.map(row=>sum(row)/row.length);
  const mean=sum(rowMean)/rowMean.length;
  const gram=distances.map((row,i)=>row.map((d,j)=>-0.5*(d-rowMean[i]-rowMean[j]+mean)));
  return [distances,gram];
}

const embedding=study({
  id:"metric-distances-reveal-rank", title:"Recover hidden directions from distances", dimension:4,
  summary:"Four square corners stay coplanar as two marked landmarks lift into two independent directions. Their pairwise distances carry enough information to recover the centered Gram matrix without first choosing axes for the two lift directions.",
  law:"If Dᵢⱼ=‖pᵢ−pⱼ‖², then G=−JDJ/2 for J=I−11ᵀ/n and centered points.",
  proof:"Expand Dᵢⱼ as ‖pᵢ‖²+‖pⱼ‖²−2pᵢ·pⱼ. Multiplying on both sides by J kills the first two terms because each has one constant factor. It centers the points in the remaining product. The rank of this Gram matrix is the rank of the centered coordinate array, so a distance matrix measures the number of independent spatial dimensions in these points.",
  experiment:"Begin at t=0 and note the dimension from the Gram rank. Move to a positive t with q=0, then increase q. One new direction is inferred from distances in each step. Emphasize the fourth spoke or reorder the weave to compare that coordinate with the inferred rank.",
  caveat:"The Gram matrix recovers a centered configuration only up to orthogonal transformation. Reordering the display rulers keeps all source coordinates and preserves the distance matrix.",
  extension:"Choose the first three square corners and the two lifted landmarks. They form a four-simplex when both lift coefficients are nonzero. From distances alone, recover the Gram entry between two edges based at the first corner as half the sum of their squared lengths minus half the squared distance between their endpoints. Its determinant gives the squared four-volume of the associated parallelepiped. In the supplied coordinates that volume scales as qt², so doubling t at fixed positive q multiplies it by four. The square face itself keeps its original area.",
  secondary:"fourth-coordinate lift",
  sample:(t,q)=>{
    const points=landmarkCloud(t,q);
    return [...points.map((p,i)=>mark("landmark-"+i,p,i%5+1)),...interpolants(points,5,"ruler")];
  },
  measure:(t,q)=>{
    const [d,g]=gramsFromDistances(landmarkCloud(t,q));
    const eigen=eigensystem(g);
    return [measure("centered Gram rank",eigen.filter(e=>e.value>1e-8).length),
      measure("largest squared distance",Math.max(...d.flat()))];
  },
  verify:()=>sweep((t,q)=>{
    const points=landmarkCloud(t,q);
    const [,g]=gramsFromDistances(points);
    const rank=eigensystem(g).filter(e=>e.value>1e-8).length;
    return matrixNear(g,matmul(points,transpose(points))) && rank===(t===0?2:q===0?3:4);
  })
});

function gaussianRadii(t,q) {
  const a=[1.8,0.65,0.9,1.4,0.56];
  const b=[0.58+0.2*q,1.5+0.3*q,1.2,0.65,1.3-0.4*q];
  const transport=a.map((v,i)=>(1-t)*v+t*b[i]);
  const mixture=a.map((v,i)=>Math.sqrt((1-t)*v*v+t*b[i]*b[i]));
  return {a,b,transport,mixture};
}

const gaussian=study({
  id:"metric-covariance-transport", title:"Two paths between covariance shells", dimension:5,
  summary:"Two clouds connect the same diagonal Gaussian covariance endpoints. One interpolates their coordinate radii and the other interpolates their variances. The paths separate between endpoints, most visibly in the directions that change their original spread by the largest amount.",
  law:"The transport radius is (1−t)aᵢ+t bᵢ. Interpolating covariances instead gives √((1−t)aᵢ²+t bᵢ²).",
  proof:"For each coordinate, coupling X=aᵢZ and Y=bᵢZ with the same unit-variance normal Z attains E[XY]=aᵢbᵢ, the largest covariance allowed by Cauchy–Schwarz. This minimizes E[(X−Y)²] in every coordinate at once. The interpolant in that optimal coupling therefore has the linearly changing radius. The competing squared radius exceeds its value by t(1−t)(bᵢ−aᵢ)².",
  experiment:"Compare both colors at a marked coordinate axis halfway through. Find the axis with the largest gap and see whether it changes when q modifies the target covariance. Both models should agree at each end.",
  caveat:"The dots mark deterministic radius directions. The calculation describes full Gaussian distributions with positive diagonal covariance.",
  extension:"Sum the squared-radius differences over all five directions. The trace difference of the covariance interpolation and transport covariance is exactly t(1−t) times the squared distance between their endpoint radius vectors. The largest total difference therefore occurs halfway through irrespective of q. Test this with the reported endpoint distance and the five measured directional radii at the midpoint. Two directions with similar initial volumes can contribute very differently depending on how far their endpoint radii move. This links the separation of the two intermediate shells to the transport cost at their endpoints.",
  secondary:"shape of target covariance",
  sample:(t,q)=>{
    const {transport,mixture}=gaussianRadii(t,q);
    return [...cloud(PAIR5,v=>diagonalImage(transport,v),"transport-",1),
      ...cloud(PAIR5,v=>diagonalImage(mixture,v),"variance-",2)];
  },
  measure:(t,q)=>{
    const {a,b,transport,mixture}=gaussianRadii(t,q);
    return [measure("endpoint transport distance",Math.sqrt(norm2(a.map((v,i)=>v-b[i])))),
      measure("greatest squared-radius gap",Math.max(...mixture.map((v,i)=>v*v-transport[i]**2)))];
  },
  verify:()=>sweep((t,q)=>{
    const {a,b,transport,mixture}=gaussianRadii(t,q);
    return a.every((v,i)=>near(mixture[i]**2-transport[i]**2,t*(1-t)*(v-b[i])**2)) &&
      near(norm2(transport.map((v,i)=>v-a[i])),t*t*norm2(a.map((v,i)=>v-b[i])));
  })
});

const PROB_DIRECTIONS=[[0,0,0,0,0],...PAIR5.slice(0,53)];

function probabilityPair(q,d) {
  const base=[0.46,0.25,0.13,0.09,0.07];
  const target=[0.07+0.10*q,0.10,0.17,0.26+0.13*q,0.40-0.23*q];
  const perturb=(p,dir)=>{
    const values=p.map((v,i)=>v*(1+0.36*dir[i]));
    return scale(values,1/sum(values));
  };
  return [perturb(base,d),perturb(target,d.slice().reverse())];
}

function squareRootPaths(t,q,dir) {
  const [p,r]=probabilityPair(q,dir);
  const a=p.map(Math.sqrt),b=r.map(Math.sqrt);
  const angle=Math.acos(Math.min(1,dot(a,b)));
  const tilted=angle<1e-12?a:add(scale(a,Math.sin((1-t)*angle)/Math.sin(angle)),
    scale(b,Math.sin(t*angle)/Math.sin(angle)));
  const linear=p.map((value,i)=>Math.sqrt((1-t)*value+t*r[i]));
  return {tilted,linear,a,b,angle};
}

const probability=study({
  id:"metric-probability-geodesic", title:"Probability takes a spherical route", dimension:5,
  axes:["√p₁","√p₂","√p₃","√p₄","√p₅"],
  summary:"Each five-category probability vector is shown as its componentwise square root on the positive part of a unit sphere. Two sets of paths connect matching endpoint distributions. One follows a great-circle segment at constant angular speed. The other follows ordinary probability mixtures.",
  law:"With a=√p and b=√r, their angle is θ=arccos Σ√(pᵢrᵢ). The great-circle path uses sine weights sin((1−t)θ)/sin θ and sin(tθ)/sin θ.",
  proof:"The square-root map places any distribution on the unit sphere because the probabilities sum to one. Resolve b into its component along a and a unit tangent direction. The stated sine combination becomes cos(tθ)a plus sin(tθ) times that tangent, so its length is one and its angle from a is tθ. All coordinates stay nonnegative because the two endpoint coefficients stay nonnegative.",
  experiment:"Pin the central prior at t=0 and follow both highlighted successors. Compare each successor’s angle from the prior with t times the endpoint angle. Change q to change where the target mass is concentrated.",
  caveat:"This is spherical geometry of square roots. Euclidean distance in the original probability coordinates defines a different interpolation problem.",
  extension:"Enter an exact phase close to zero and compare equal-sized hypothetical transfers involving common and rare categories. For a small change δpᵢ, √(pᵢ+δpᵢ) changes to first order by δpᵢ/(2√pᵢ). The resulting squared distance in the displayed coordinates begins at one quarter of Σ δpᵢ²/pᵢ. The same absolute transfer has a bigger geometric effect when a category is rare. Pick two q settings and inspect the initial movement in a coordinate whose starting mass is small, using the square-root readout to compare it with the raw probability change.",
  secondary:"target probability composition",
  sample:(t,q)=>PROB_DIRECTIONS.flatMap((d,i)=>{
    const {tilted,linear}=squareRootPaths(t,q,d);
    return [mark("great-circle-"+i,tilted,i===0?3:1),mark("arithmetic-"+i,linear,i===0?4:2)];
  }),
  measure:(t,q)=>{
    const {tilted,linear,a,angle}=squareRootPaths(t,q,PROB_DIRECTIONS[0]);
    return [measure("endpoint angle in radians",angle),measure("great-circle angle so far",Math.acos(Math.min(1,dot(a,tilted)))),
      measure("mixture angle so far",Math.acos(Math.min(1,dot(a,linear))))];
  },
  verify:()=>sweep((t,q)=>PROB_DIRECTIONS.every(d=>{
    const {tilted,linear,a,angle}=squareRootPaths(t,q,d);
    return near(norm2(tilted),1) && near(norm2(linear),1) && near(dot(a,tilted),Math.cos(t*angle))
      && tilted.every(v=>v>=0) && linear.every(v=>v>=0);
  }))
});

export const studies=[crossing,avoidance,gramShear,covarianceCollapse,whitening,polarDual,
  interlacing,schur,signature,tensor,skew,normShape,correlation,heat,embedding,gaussian,probability];

export const essay = `A deformation is a change in the original coordinates of a set that can alter its internal distances. This family makes such changes through matrix coefficients, quadratic forms, and data summaries in four or five coordinates. A point retains a material label during the sweep. Its glyph includes a signed spoke for every source coordinate, and its thread touches each coordinate ruler in Weave mode. Reordering the rulers moves the readout arrangement and preserves all the data. A labelled pair can therefore provide a reproducible geometric measurement.

A symmetric matrix supplies orthogonal axes and real eigenvalues. When the matrix is positive, those axes describe the principal directions of an ellipsoid constructed by applying the matrix to a unit sphere. The rule changes if the matrix instead defines an energy constraint xᵀQx=1. In that case a principal radius is the inverse square root of the corresponding eigenvalue. This dependence matters when comparing the matrix image, the ellipsoid, and its polar. A norm-preserving basis change can simplify a calculation while a change in the eigenvalues can deform the actual set.

Several experiments make the difference between an eigenvalue and its ordered index visible. A diagonal family can keep its coordinate directions fixed while the eigenvalues exchange order. The ordered pair has a cusp at equality even when the individual matrix entries are smooth. Adding one symmetric coupling changes the characteristic polynomial and can keep the pair separated. When spectral marks rotate rapidly in a small gap, their movement is a feature of the eigenspaces. Rank and eigenvalues are often more stable descriptions of the geometric event than the angle of an individual near-degenerate basis vector.

Gram matrices turn shapes into computations about pairings. The entries BᵀB record lengths and angles of an edge basis, and its determinant gives squared volume. The same principle relates covariance to a cloud through centered averages of coordinate products. When the average uses a normalized symmetric sample, coordinate sign changes force mixed products to cancel. A zero mode of the resulting covariance means one direction has no variation in that sample. A low-resolution picture can hide nonzero variation. Comparing the exact source model with its displayed distances keeps these possibilities separate.

A quadratic region also has distinct sections and marginals. A section fixes a coordinate before evaluating the inequality. A marginal allows that coordinate to vary and records the remaining tuple. Completing the square identifies the coordinate that minimizes energy and gives a smaller effective form through the Schur complement. The corresponding marginal can grow even though every source point stays bound by the same form. Here the sample records keep explicit five-coordinate representations of the section, embedded marginal and minimizing witness.

The metric itself can also change. Hölder duality pairs two norm balls by a supporting direction and a dot product. Square-root probability coordinates place distributions on a sphere where natural angular distances are available. Diagonal Gaussian transport interpolates standard deviations because a shared normal variable realizes the least squared cost between endpoints. These constructions use different notions of distance. The full coordinate readouts let you apply the distance formula associated with each result and compare it with another metric on the same samples.

A useful way to work through the family is to predict a numerical invariant before moving the time control. Choose a particular pair of marked samples, identify which ambient coordinates enter the calculation, and compare the prediction against the source readout. Then hold the model frame still and switch from Glyphs to Weave. All source distances persist through the change of display. Repeating the test with a different value of the second model parameter helps separate the mathematical cause of the motion from its appearance in either encoding.`;
