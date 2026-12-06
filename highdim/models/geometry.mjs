/** Explicit high-dimensional geometry with stable source samples. */

const TAU = 2 * Math.PI;
const FAMILY = "Shape & topology";
const TIMES = [0, .18, .5, .81, 1];
const CONTROLS = [0, .37, 1];
const range = n => Array.from({length:n}, (_,i) => i);
const axis = (dimension,index) => range(dimension).map(i => Number(i===index));
const dot = (a,b) => a.reduce((sum,x,i) => sum+x*b[i],0);
const norm2 = a => dot(a,a);
const norm = a => Math.sqrt(norm2(a));
const scale = (a,s) => a.map(x => x*s);
const add = (a,b) => a.map((x,i) => x+b[i]);
const sub = (a,b) => a.map((x,i) => x-b[i]);
const close = (a,b,tolerance=2e-10) => Math.abs(a-b)<=tolerance*(1+Math.max(Math.abs(a),Math.abs(b)));
const point = (id,coords,group) => ({id,coords,group});
const circle = n => range(n).map(i => [Math.cos(TAU*i/n),Math.sin(TAU*i/n)]);
const plusMinus = [-1,1];
const signs = d => range(2**d).map(k => range(d).map(i => k&(1<<i)?1:-1));
const stats = (...pairs) => pairs.map(([label,value]) => ({label,value}));

/** Exact unit directions with axial markers and a deterministic interior spread. */
function sphereDirections(d,count) {
  const directions=range(d).flatMap(i => plusMinus.map(s => scale(axis(d,i),s)));
  for(let j=directions.length;j<count;j++) {
    const v=range(d).map(i => Math.sin((j+1)*(i+2)*.7549)+Math.cos((j+3)*(i+1)*1.725));
    directions.push(scale(v,1/norm(v)));
  }
  return directions;
}

function study({check,...model}) {
  const {sample,dimension}=model;
  const verify=()=>{
    const ids=sample(0,.5).map(s=>s.id);
    return ids.length<=128 && new Set(ids).size===ids.length &&
      TIMES.every(t=>CONTROLS.every(q=>{
        const readings=sample(t,q);
        return readings.length===ids.length && readings.every((p,i)=>
          p.id===ids[i] && p.coords.length===dimension && p.coords.every(Number.isFinite)
            && Number.isInteger(p.group) && p.group>=0 && p.group<=5) && check(readings,t,q);
      }));
  };
  return {family:FAMILY,...model,verify};
}

const TORUS_A=circle(8), TORUS_B=circle(12);
const torusParameters=(t,q)=>{
  const total=.72+.56*q, angle=t*Math.PI/2;
  return [total*Math.sin(angle),t===1?0:total*Math.cos(angle),total];
};
const torusPinch=study({
  id:"torus-fiber-collapse",
  title:"Two Circles Trade Their Radius",
  dimension:4,
  secondary:"Shared radius of the ambient three-sphere",
  summary:"Eight angles on one circle and twelve on the other create a Cartesian grid inside four coordinates. Each colored orbit follows a distinct first angle. At both ends of the timeline one circle has collapsed and the other carries all nonzero coordinates. The coincident points keep their angle labels.",
  law:"(x,y,z,w) = (a cos u, a sin u, b cos v, b sin v), with a = R sin(πt/2), b = R cos(πt/2).",
  proof:"The first and last coordinate pairs have squared lengths a² and b², which sum to R². When both radii are positive, each pair independently recovers its own angle and the image is S¹×S¹. A zero radius removes one angle from the image and leaves a circle.",
  experiment:"At t=½ pin angle-0-0 and angle-0-3. Their first two coordinates agree, while their last two coordinates lie on different directions around the second circle. Save the frame as a reference and advance to t=1. The second circle now contributes zero and the pinned coordinate tuples agree.",
  caveat:"The collapsing object is the image of a parameterized family. A single coordinate can agree before collapse because complementary coordinates still distinguish angles. Check the entire tuple when deciding whether two source markers have met.",
  extension:"The two angular directions also determine an intrinsic area. Differentiation with respect to u and v gives perpendicular vectors of lengths a and b, so the area element is ab du dv. Integrating both angles gives 4π²ab = 2π²R² sin(πt). With the radius control held fixed, the area peaks exactly halfway through the sweep, although the ambient distance of every marker from the origin remains R even at the endpoints. Compare two adjacent markers on each angular direction at t=¼ and t=¾. The two directional spacings exchange their underlying radius factors, while the total area agrees at the two frames.",
  sample:(t,q)=>{
    const [a,b]=torusParameters(t,q);
    return TORUS_A.flatMap((u,i)=>TORUS_B.map((v,j)=>point(`angle-${i}-${j}`,[...scale(u,a),...scale(v,b)],i%4)));
  },
  measure:(t,q)=>{
    const [a,b,R]=torusParameters(t,q);
    return stats(["First radius",a],["Second radius",b],["Ambient squared radius",R*R]);
  },
  check:(points,t,q)=>{
    const [a,b,R]=torusParameters(t,q);
    return points.every(({coords:p})=>close(norm2(p.slice(0,2)),a*a) &&
      close(norm2(p.slice(2)),b*b)&&close(norm2(p),R*R));
  },
});

const TUBE_SPINE=sphereDirections(3,14), TUBE_FIBER=sphereDirections(3,8);
const tubeParameters=(t,q)=>{
  const maj=.72+.63*q;
  return [maj,maj*(.13+.87*t)];
};
const focalTube=study({
  id:"focal-sphere-tube",
  title:"A Sphere Carries a Sphere",
  dimension:5,
  axes:["Spine X₁","Spine X₂","Spine X₃","Normal Y₁","Normal Y₂"],
  secondary:"Radius of the central two-sphere",
  summary:"A two-sphere lives in the first three coordinates of five-space. Each point of the sphere carries a second sphere of normal directions. Increasing the tube radius eventually brings all its inward poles to one point. Neighboring patches still wind around the original central sphere.",
  law:"(X,Y) = ((R+r v₀)u, r(v₁,v₂)) for u,v∈S², 0<r≤R.",
  proof:"The nearest point on the central sphere in the first three coordinates has the direction u of X. The squared distance to it is (‖X‖−R)²+‖Y‖²=r². For r<R, X stays nonzero and recovers u uniquely. At r=R the inward pole v₀=−1 makes X=Y=0 for every u.",
  experiment:"Pin tube-0-0 and tube-1-0, inward poles from opposite spine directions. They share two zero normal coordinates throughout. Advance the radius and check that all three spine coordinates reach zero together at t=1. Compare with tube-0-1, whose outward pole remains at distance R+r from the origin.",
  caveat:"For r<R the whole source is a smooth product S²×S². The final sampled image reaches the focal radius, where its recovery from normal coordinates fails.",
  extension:"The inward and outward poles tell us how area is distributed before the focal event. Across the central sphere, source tangent lengths at a fixed fiber direction are multiplied by R+r v₀. In the two fiber directions tangent lengths are multiplied by r. These pairs of tangent directions are perpendicular, so the four-dimensional area element relative to the two unit spheres is r²(R+r v₀)². At r=R this element vanishes at the inward pole and stays positive elsewhere. Track neighboring central directions at the inner and outer poles. Their chord-length ratio is (R−r)/(R+r), and the ratio of their local central area factors is its square.",
  sample:(t,q)=>{
    const [R,r]=tubeParameters(t,q);
    return TUBE_SPINE.flatMap((u,i)=>TUBE_FIBER.map((v,j)=>point(`tube-${i}-${j}`,
      [...scale(u,R+r*v[0]),r*v[1],r*v[2]],j%5)));
  },
  measure:(t,q)=>{const [R,r]=tubeParameters(t,q); return stats(["Spine radius",R],["Tube radius",r],["Minimum ‖X‖",R-r]);},
  check:(points,t,q)=>{
    const [R,r]=tubeParameters(t,q);
    const geometry=points.every(({coords:p})=>close((norm(p.slice(0,3))-R)**2+norm2(p.slice(3)),r*r));
    return geometry && (t!==1 || points.filter(p=>p.id.endsWith("-0")).every(p=>close(norm(p.coords),0)));
  },
});

const CAPSULE_CROSS=sphereDirections(3,12), CAPSULE_CAP=sphereDirections(4,18);
const capsuleParameters=(t,q)=>[1.36*t,.56+.51*q];
const capsule=study({
  id:"capsule-growth-four",
  title:"A Four-Ball Stretches a Spine",
  dimension:4,
  secondary:"Rounding radius around the line segment",
  summary:"A sphere of spatial markers grows into two curved end caps joined by a straight barrel. The source is the set of points a fixed distance from a finite line segment in four dimensions. The barrel normals retain no component along the segment, while the ends smoothly turn into axial directions.",
  law:"d((x,Y),[-a,a]e₁)² = max(0,|x|−a)² + ‖Y‖² = r².",
  proof:"The nearest axial coordinate is x clipped to [−a,a]. Inside that interval, the distance constraint fixes the transverse radius r. Past either endpoint the nearest point stays at that endpoint, giving a hemisphere. The two formulas meet at x=±a and share the same outward normal there.",
  experiment:"Keep one end-cap marker and one barrel marker highlighted while you extend the segment. Compare the changing axial separation and the fixed transverse radius in complementary planes. The barrel stations coincide at t=0 because the entire spine has length zero.",
  caveat:"The picture samples the boundary of the distance neighborhood. The barrel is a product of an interval with a two-sphere. At its sampled stations the last three coordinates satisfy a fixed length constraint, even though each component varies separately.",
  extension:"The solid enclosed by these markers has an exact four-volume. Every cross-section perpendicular to the spine inside [−a,a] is a three-ball of radius r. The two rounded ends together have the same volume as one four-ball of radius r, since they are translated halves of that ball. The total is therefore 2a·(4πr³/3)+π²r⁴/2. At fixed r, two equal increases of spine length add equal four-volumes even late in the sweep. Repeat the comparison at another radius. The gain per unit of added spine length scales as r³, whereas the starting volume scales as r⁴. The same visible extension can therefore have very different quantitative effects.",
  sample:(t,q)=>{
    const [a,r]=capsuleParameters(t,q);
    const barrel=[-1,-.5,0,.5,1].flatMap((s,i)=>CAPSULE_CROSS.map((d,j)=>point(`barrel-${i}-${j}`,[a*s,...scale(d,r)],1)));
    const caps=plusMinus.flatMap((s,i)=>CAPSULE_CAP.map((d,j)=>point(`cap-${i}-${j}`,
      [s*(a+r*Math.abs(d[0])),...scale(d.slice(1),r)],2+i)));
    return [...barrel,...caps];
  },
  measure:(t,q)=>{
    const [a,r]=capsuleParameters(t,q);
    return stats(["Spine length",2*a],["Transverse radius",r],["Total axial length",2*(a+r)]);
  },
  check:(points,t,q)=>{const [a,r]=capsuleParameters(t,q); return points.every(({coords:p})=>
    close(Math.max(0,Math.abs(p[0])-a)**2+norm2(p.slice(1)),r*r));},
});

const NECK_DIRECTIONS=sphereDirections(3,13);
const neckParameters=(t,q)=>[.92*(2*t-1),.58+.67*q];
const quadricNeck=study({
  id:"quadric-neck-reconnection",
  title:"A Neck Joins Two Sheets",
  dimension:4,
  secondary:"How far the sampled window follows the sheets",
  summary:"A family of four-coordinate quadrics passes from two disjoint sheets through a double cone to a joined hourglass. Each horizontal ring of markers retains a fixed radial parameter. The smallest rings reveal whether the central gap is open, touching at one point, or filled by a positive-radius neck.",
  law:"x²+y²+z²−w²=c, with c moving through zero. Sample at ρ²=s²+max(c,0) and w²=s²+max(−c,0).",
  proof:"For c>0, w is unrestricted and the sphere radius √(c+w²) stays positive, giving S²×ℝ. For c<0, w has a sign and satisfies |w|≥√(−c). Each sheet can be recovered as a graph over ℝ³. At c=0 the two cones share the origin, where the quadratic gradient vanishes.",
  experiment:"Pin sheet-0-0-1 and sheet-1-0-1. Before t=½ their first three coordinates already agree and the opposite w values keep them apart. Inspect both pins at t=½, then move past it and check that they agree at a nonzero transverse radius.",
  caveat:"Only a bounded window of each noncompact quadric is displayed. The connecting neck and singular meeting are statements about the exact equation, independent of the sampling cutoff.",
  extension:"Uniform dilation by a factor λ multiplies the level c by λ². This gives a direct comparison across frames on each side of the cone. Halving the magnitude of a negative level multiplies the distance between the opposing w-axis tips by 1/√2. Halving a positive level multiplies the central sphere radius by the same factor, so its area is halved. These measurements involve different directions and different sets of markers. Compare levels with equal magnitude on opposite sides of the transition. Twice the positive neck radius equals the negative tip separation, while one whole surface is connected and the other has two components.",
  sample:(t,q)=>{
    const [c,extent]=neckParameters(t,q);
    return plusMinus.flatMap((sign,side)=>[0,.26,.59,1].flatMap((unit,band)=>{
      const s=unit*extent, radius=Math.sqrt(s*s+Math.max(c,0));
      const w=sign*Math.sqrt(s*s+Math.max(-c,0));
      return NECK_DIRECTIONS.map((d,i)=>point(`sheet-${side}-${band}-${i}`,[...scale(d,radius),w],side+(band===0?2:0)));
    }));
  },
  measure:(t,q)=>{
    const [c]=neckParameters(t,q);
    return stats(["Level c",c],["Central gap in w",2*Math.sqrt(Math.max(-c,0))],["Neck radius",Math.sqrt(Math.max(0,c))]);
  },
  check:(points,t,q)=>{
    const [c]=neckParameters(t,q);
    return points.every(({coords:p})=>close(norm2(p.slice(0,3))-p[3]**2,c)) &&
      close(Math.min(...points.map(({coords:p})=>Math.abs(p[3]))),Math.sqrt(Math.max(0,-c)));
  },
});

const LENS_DIRECTIONS=sphereDirections(4,11);
const lensParameters=(t,q)=>{
  const r=.74+.58*q;
  return [r,r*(1-t)];
};
const ballLens=study({
  id:"contact-lens-five",
  title:"Two Balls Make a Lens",
  dimension:5,
  axes:["X₁","X₂","X₃","X₄","Cap height"],
  secondary:"Common radius of the intersecting five-balls",
  summary:"Imagine two equal five-dimensional balls approaching each other along their fifth axis. Only the boundary of the overlap is drawn. Opposite colors distinguish the cap supplied by each ball. Their common rim is a genuine three-sphere within the four-dimensional plane where the balls have equal boundary distance.",
  law:"The two centers are ±d e₅, with d=R(1−t). The boundary at height h has transverse radius √(R²−(|h|+d)²).",
  proof:"A point must lie within both radii. At positive h the negative center lies farther away and provides the active inequality. Reflection reverses that role for h<0. At the shared equator both constraints coincide and its four-coordinate radius is √(R²−d²). At first contact d=R this radius is zero.",
  experiment:"Pin lens-0-2-1 and lens-1-2-1 at the first contact, then advance to t=¼. Their four transverse coordinates agree and their cap heights have opposite signs. Compare their separation in height with the rim radius, which measures a different direction of growth.",
  caveat:"The caps are sampled boundaries, and the full overlap includes an interior. Equal transverse coordinates occur on opposite caps, while the signed height identifies the farther center whose ball contributes the boundary there.",
  extension:"Let δ=R−d be the depth of one cap. Its transverse four-ball at height h has volume (π²/2)[R²−(h+d)²]². Integrating over both height ranges gives the lens volume as π² times the integral of v²(2R−v)² from zero to δ, with v=R−d−|h|. At first contact its leading behavior is 4π²R²δ³/3. Thus doubling a small penetration nearly multiplies volume by eight. By comparison, the rim radius grows initially as √(2Rδ), and the axial thickness is exactly 2δ. The same early frames can look broad in the equatorial direction and remain extremely thin in height. Those different growth rates follow from the same distance inequalities.",
  sample:(t,q)=>{
    const [R,d]=lensParameters(t,q);
    return plusMinus.flatMap((sign,side)=>[0,.25,.5,.75,1].flatMap((u,station)=>{
      const height=u*(R-d), radius=Math.sqrt(Math.max(0,R*R-(height+d)**2));
      return LENS_DIRECTIONS.map((v,j)=>point(`lens-${side}-${station}-${j}`,[...scale(v,radius),sign*height],u===0?4:side));
    }));
  },
  measure:(t,q)=>{const [R,d]=lensParameters(t,q); return stats(["Center separation",2*d],["Rim radius",Math.sqrt(R*R-d*d)],["Axial thickness",2*(R-d)]);},
  check:(points,t,q)=>{
    const [R,d]=lensParameters(t,q);
    return points.every(({coords:p})=>{
      const [h,x2]=[p[4],norm2(p.slice(0,4))];
      const distances=[x2+(h-d)**2,x2+(h+d)**2];
      return close(Math.max(...distances),R*R) && Math.min(...distances)<=R*R+1e-9;
    });
  },
});

const DRILL_ANGLES=[circle(4),circle(5)];
const drillParameters=(t,q)=>{
  const R=.72+.52*q;
  return [R,R*.75*t];
};
const drilledBall=study({
  id:"drill-a-four-ball",
  title:"Make a Tunnel Through a Four-Ball",
  dimension:4,
  secondary:"Radius of the original four-ball",
  summary:"A cylindrical opening grows around the plane spanned by X and Y. The display tracks its inner wall alongside the part of the outer sphere that remains. A second circle, in the last two coordinates, gives the direction around the hole and persists as every cross-section of the passage changes.",
  law:"Keep ‖(x,y,z,w)‖≤R and ‖(z,w)‖≥r. The wall is at ‖(z,w)‖=r and the outside lies on the radius-R sphere.",
  proof:"For r>0 a point decomposes as a direction of (z,w) and a point in the solid set ‖(x,y)‖²+ρ²≤R², ρ≥r. That solid set is convex. It can contract to ((0,0),r), so the drilled body retracts to the radius-r circle in the (z,w) plane.",
  experiment:"Pin wall-1-0-0 and wall-1-1-0. Their first two coordinates agree throughout. As the hole opens, each point attains distance r from the center plane and their pair distance grows as √2 r. Confirm this in the last two coordinates while the outer radius readout stays fixed.",
  caveat:"At r=0 the full ball has no hole. Wall markers in that first frame lie on the future drilling plane as guides. They become an actual inner boundary immediately once r is positive.",
  extension:"At fixed radial coordinate ρ=‖(z,w)‖, the allowed (x,y) form a disk of area π(R²−ρ²). Integrating that area against the polar area element 2πρ dρ from r to R gives the surviving four-volume π²(R²−r²)²/2. Its fraction of the original volume is (1−r²/R²)². The rim radius in the readout is √(R²−r²), so you can obtain the same fraction by taking the fourth power of the rim radius divided by R. At a very small positive r, most of the volume remains while the loop around the tunnel already carries one full winding. Track one circuit of wall markers to see which angular coordinate records that change.",
  sample:(t,q)=>{
    const [R,r]=drillParameters(t,q);
    const [around,across]=DRILL_ANGLES;
    const markers=(position,prefix,group)=>[0,.5,1].flatMap((u,k)=>
      around.flatMap((a,i)=>across.map((b,j)=>{
        const [s,radial]=position(u);
        return point(`${prefix}-${k}-${i}-${j}`,[...scale(b,s),...scale(a,radial)],group);
      })));
    const outer=markers(u=>{const radial=r+(R-r)*u;return [Math.sqrt(Math.max(0,R*R-radial*radial)),radial];},"skin",0);
    const wall=markers(u=>[u*Math.sqrt(R*R-r*r),r],"wall",3);
    return [...outer,...wall];
  },
  measure:(t,q)=>{const [R,r]=drillParameters(t,q);return stats(["Outer radius",R],["Aperture radius",r],["Rim transverse radius",Math.sqrt(R*R-r*r)]);},
  check:(points,t,q)=>{
    const [R,r]=drillParameters(t,q);
    return points.every(({id,coords:p})=>id.startsWith("skin")?
      close(norm2(p),R*R)&&norm(p.slice(2))>=r-1e-9:
      close(norm2(p.slice(2)),r*r)&&norm(p)<=R+1e-9);
  },
});

const HELMERT=range(5).map(k=>{
  const denominator=Math.sqrt((k+1)*(k+2));
  return range(6).map(i=>i<=k?1/denominator:i===k+1?-(k+1)/denominator:0);
});
const simplexScale=q=>.64+.72*q;
const fiveSimplex=study({
  id:"simplex-tip-truncation",
  title:"Clip One Corner of a Five-Simplex",
  dimension:5,
  secondary:"Stretch of the fifth visible source coordinate",
  summary:"A single corner of a five-simplex recedes into five separately tracked edge points. Those points form the vertices of a new four-dimensional facet. Their barycentric labels track the cut and preserve the ancestry of each edge point when it finally meets an old vertex.",
  law:"λᵢ≥0, Σλᵢ=1, λ₀≤1−t. Along the five incident edges, the new vertices satisfy λ₀=1−t and λⱼ=t.",
  proof:"The plane cuts exactly those edges incident to vertex zero. The removed cap is a homothetic five-simplex with linear factor t, so its share of the full five-volume is t⁵. Encoding the six barycentric coordinates in a basis of the sum-zero hyperplane removes the common affine offset and yields five source coordinates.",
  experiment:"Start at t=0 while the new markers coincide at one point, then follow their separation. Compare the small removed volume for early t against the very visible displacement of a few boundary points. Move to the final frame and check how the residual vertices merge with the opposite facet.",
  caveat:"The remaining volume fraction approaches zero at t=1, even though a four-dimensional facet survives. The secondary stretch rescales the complete body, leaving the volume fraction unchanged.",
  extension:"Volume and center of mass change on different scales. For uniform density the full simplex has mean λ₀=1/6, since permutations of the six vertices preserve volume. A point in the removed cap has λ₀=1−t+tμ₀ in terms of the barycentric height μ₀ of a point in the full simplex. The cap's mean height is therefore 1−5t/6. Subtracting its contribution to the full first moment gives mean height [1/6−t⁵(1−5t/6)]/(1−t⁵) for the surviving body. At halfway the cap is only one thirty-second of the original volume even though its mean height is 7/12. The readout's volume fraction and the cut markers' barycentric heights supply both ingredients for this calculation.",
  sample:(t,q)=>{
    const convert=l=>HELMERT.map((b,i)=>dot(b,l)*(i===4?simplexScale(q):1));
    return range(5).flatMap(k=>{
      const j=k+1,v=axis(6,j),cap=add(scale(axis(6,0),1-t),scale(v,t));
      return [point(`old-${j}`,convert(v),0),point(`cap-${j}`,convert(cap),3)];
    });
  },
  measure:(t,q)=>stats(["Cut barycentric height",1-t],["Removed five-volume fraction",t**5],["Fifth-axis stretch",simplexScale(q)]),
  check:(points,t,q)=>points.every(({id,coords:p})=>{
    const j=Number(id.slice(4));
    const raw=p.map((v,i)=>v/(i===4?simplexScale(q):1));
    const recovered=range(6).map(i=>1/6+raw.reduce((sum,v,k)=>sum+v*HELMERT[k][i],0));
    return recovered.every((v,i)=>close(v,id.startsWith("old")?Number(i===j):i===0?1-t:i===j?t:0));
  }),
});

const TESSERACT_VERTICES=signs(4);
const cubeStretch=q=>.66+.68*q;
const tessCut=study({
  id:"tesseract-corner-truncation",
  title:"Sixteen Corners Become Facets",
  dimension:4,
  secondary:"First-axis stretch after the symmetric cut",
  summary:"The four-cube has sixteen corners, and each corner is incident to four edges. Cutting at each corner creates one marker on each incident edge. Markers from opposite ends of an edge meet at its midpoint in the final frame, leaving thirty-two distinct vertex positions.",
  law:"In cube coordinates, intersect |xᵢ|≤1 with v·x≤4−t for every corner sign vector v.",
  proof:"For a corner v, the distances 1−vᵢxᵢ along its four axes are nonnegative. Their sum equals t on the cut. The four points with all of this distance on one axis are therefore the new tetrahedral facet's vertices. The sixteen removed interiors are disjoint for cuts through the edge midpoints, each of four-volume t⁴/4!.",
  experiment:"Pin corner-0-0 and corner-1-0, generated at opposite ends of the same edge. Increase the cut and track their first coordinates. The other three coordinates agree throughout, and the first values approach zero from opposite directions until both markers occupy the same edge midpoint.",
  caveat:"The markers carry the corner from which they originated. At the final coincidence there are fewer distinct positions than marker identities. An anisotropic secondary stretch preserves incidence while changing lengths.",
  extension:"At the final frame there are two kinds of three-dimensional facets. Each old facet lies on one of the eight planes xᵢ=±1. In its other three coordinates it is a cube clipped at all eight corners at edge midpoints, giving a cuboctahedron with twelve vertices. Each new facet is still a tetrahedron, because its four corner-distance coordinates remain nonnegative and sum to one. The resulting polytope has twenty-four facets of these two kinds. Trace an edge midpoint where two labels meet. That point belongs to the two tetrahedra of the edge's old endpoints and to the three old facets fixing the other coordinates, for five incident facets altogether.",
  sample:(t,q)=>TESSERACT_VERTICES.flatMap((v,i)=>range(4).map(j=>{
    const p=v.map((x,k)=>x*(k===j?1-t:1)*(k===0?cubeStretch(q):1));
    return point(`corner-${i}-${j}`,p,j);
  })),
  measure:(t,q)=>stats(["Corner cut length",t],["Four-volume left",16*(1-t**4/24)*cubeStretch(q)],["Remaining volume fraction",1-t**4/24]),
  check:(points,t,q)=>points.every(({id,coords:p})=>{
    const [,i,j]=id.split("-").map(Number);
    const raw=p.map((x,k)=>x/(k===0?cubeStretch(q):1));
    return close(dot(raw,TESSERACT_VERTICES[i]),4-t) && close(Math.abs(raw[j]),1-t) &&
      TESSERACT_VERTICES.every(v=>dot(v,raw)<=4-t+1e-9);
  }),
});

const sliceValue=(t,q)=>(2*t-1)*(.12+.88*q);
const crossSlice=study({
  id:"cross-polytope-level-slice",
  title:"Slice Across Ten Signed Vertices",
  dimension:5,
  secondary:"Maximum distance of the cutting plane from the center level",
  summary:"A diagonal plane travels through the five-dimensional cross-polytope. Its twenty labeled markers live where edges between positive and negative coordinate vertices intersect that plane. The center slice has opposite points in matched pairs. Near an end, several distinct intersections converge toward the same positive or negative vertex.",
  law:"Slice Σ|xᵢ|≤1 by Σxᵢ=s. For −1<s<1 its vertices are (1+s)eᵢ/2−(1−s)eⱼ/2 with i≠j.",
  proof:"Within a signed orthant, fixing the sum and total absolute sum fixes the total positive and negative mass separately. A vertex concentrates each mass on one index. The two occupied indices must differ. The ordered pair (i,j) gives twenty choices in five dimensions. At either extreme s=±1, one total mass vanishes and the slice is a four-simplex.",
  experiment:"Set the slice span to maximum and examine the endpoint. Follow two intersections sharing the same positive vertex while their negative indices differ. Cancel their shared coordinates mentally and check that their remaining separation scales with 1−s.",
  caveat:"The antipodal pair across one coordinate axis is a diameter, so intersections along that diameter are interior points. The sampled frame represents the slice's vertices.",
  extension:"The arithmetic center of the twenty labeled points is (s/5,…,s/5), because every coordinate receives each of the two signed masses equally often. Their squared distances from that center all equal (5+3s²)/10. Thus all vertices lie on a common sphere in the section plane, and its radius increases as |s| grows. Compare that global radius with the separation of a pair sharing its positive index. Their distance is (1−s)/√2 because their difference contains only the two negative coordinates. As s approaches one the pair collapses even as the common sphere expands. This predicts simultaneous crowding at each surviving corner and increased distance from the moving center.",
  sample:(t,q)=>{
    const s=sliceValue(t,q);
    return range(5).flatMap(i=>range(5).filter(j=>j!==i).map(j=>point(`cross-${i}-${j}`,
      sub(scale(axis(5,i),(1+s)/2),scale(axis(5,j),(1-s)/2)),i)));
  },
  measure:(t,q)=>{const s=sliceValue(t,q);return stats(["Slice level",s],["Positive mass",(1+s)/2],["Negative mass",(1-s)/2]);},
  check:(points,t,q)=>{
    const s=sliceValue(t,q);
    return points.every(({coords:p})=>close(p.reduce((a,b)=>a+b,0),s) &&
      close(p.reduce((a,b)=>a+Math.abs(b),0),1));
  },
});

const ZONO_SOURCE=signs(5);
const TEST_NORMALS=[[1,-.5,.7,-.3],[-.22,.51,.8,-.2],[.45,.6,-.74,.91]];
const extraGenerator=q=>[.59,.29+.62*q,.43,.28];
const zonotope=study({
  id:"zonotope-generator-collapse",
  title:"Where a Hidden Generator Goes",
  dimension:4,
  secondary:"Obliquity of the fifth generator before it is flattened",
  summary:"The markers come from the thirty-two sign choices of a five-cube, then combine five generators in four coordinates. The first four generators stay independent. The fifth begins at zero and lengthens along an oblique direction, splitting the pairs that initially share one source position.",
  law:"Z(t) is the convex hull of Σᵢ₌₁⁴sᵢeᵢ + t s₅ v, with sᵢ=±1. Its support function is Σ|nᵢ|+t|n·v|.",
  proof:"A linear functional reaches its maximum over a sign choice independently for each generator. Its contribution is the absolute value of its pairing with that generator. Thus turning on the fifth generator increases support except in directions perpendicular to it. At t=0 the two fifth-sign choices give the same location for each other sign pattern.",
  experiment:"Pin cube-image-0 and cube-image-16. At t=¼ their four-coordinate difference is v/2, and at t=½ it is v. Change obliquity at that fixed time and check that only the second component changes. Repeating with cube-image-1 and cube-image-17 gives the same difference.",
  caveat:"Every sign sample participates in the construction. Some of the displayed samples can lie inside the convex hull. Their continued visibility is useful for tracing the many-to-one map from the original cube.",
  extension:"The four-volume of the hull is 16[1+tΣ|vᵢ|]. To derive it, translate the hull so it is the original cube swept by the segment from zero to 2tv. Outside the cube the swept volume decomposes, up to shared boundaries, into prisms drawn from the forward facets. Each such facet has three-volume eight, and its normal sweep distance is 2t|vᵢ|. The prisms account for the added volume because a line parallel to v leaves the original cube through a unique forward facet away from edge cases of zero volume. This predicts a constant rate of volume gain while the marked fifth-sign pairs separate linearly.",
  sample:(t,q)=>{
    const v=extraGenerator(q);
    return ZONO_SOURCE.map((s,i)=>point(`cube-image-${i}`,add(s.slice(0,4),scale(v,t*s[4])),s[4]>0?1:3));
  },
  measure:(t,q)=>stats(["Length of extra generator",t*norm(extraGenerator(q))],["Five-cube source markers",32]),
  check:(points,t,q)=>TEST_NORMALS.every(n=>close(Math.max(...points.map(({coords:p})=>dot(p,n))),
    n.reduce((sum,x)=>sum+Math.abs(x),0)+t*Math.abs(dot(n,extraGenerator(q))))),
});

const JOIN_LEFT=circle(5), JOIN_RIGHT=circle(6);
const joinRadii=q=>[.68+.56*q,1.24-.48*q];
const polygonJoin=study({
  id:"cayley-product-slice",
  title:"A Polygon Becomes a Product",
  dimension:5,
  axes:["Pentagon X","Pentagon Y","Hexagon X","Hexagon Y","Layer height"],
  secondary:"Trade the relative widths of the endpoint polygons",
  summary:"A pentagon and a hexagon occupy orthogonal coordinate planes at opposite heights. Both endpoint polygons remain visible as guides. In between, a selected slice has thirty markers, one for each pair of endpoint corners. The heights are essential to the construction, so the source is five-dimensional.",
  law:"At h=2t−1 in conv((P,0,−1),(0,Q,+1)), the section is ((1−t)P)×(tQ) at height h.",
  proof:"A point of the convex hull is a convex combination of one point from each endpoint layer. Grouping the weights by layer determines the common coefficient t from height alone. The independent choices within P and Q then give the scaled Cartesian product. At an endpoint one factor has scale zero.",
  experiment:"Pin product-0-0 and product-0-1. Near the lower end their separation is small. In the weave, compare the coincident pentagon and height values with the separating hexagon values. The last coordinate stays identical for both points as the entire slice changes height.",
  caveat:"The two angular factors play different geometric roles. Each marker pair records vertices, while the slice conclusion follows from the affine weights and holds throughout both polygons and their product.",
  extension:"Let A and B denote the areas of the pentagon and hexagon at the chosen widths. In the slice their areas become (1−t)²A and t²B. Since their coordinate planes are orthogonal, the four-volume of the product is AB t²(1−t)². Its maximum is exactly at the halfway slice for every setting of the width control. That volume can peak at a frame where one polygon still seems much wider than the other. The entire join has five-volume AB/15, obtained by integrating the section volumes with height element dh=2 dt. The guide layers themselves have no four-volume even though their polygons have positive area.",
  sample:(t,q)=>{
    const [a,b]=joinRadii(q);
    const left=JOIN_LEFT.map((u,i)=>point(`pentagon-${i}`,[...scale(u,a),0,0,-1],0));
    const right=JOIN_RIGHT.map((v,j)=>point(`hexagon-${j}`,[0,0,...scale(v,b),1],2));
    const middle=JOIN_LEFT.flatMap((u,i)=>JOIN_RIGHT.map((v,j)=>point(`product-${i}-${j}`,
      [...scale(u,(1-t)*a),...scale(v,t*b),2*t-1],3)));
    return [...left,...right,...middle];
  },
  measure:(t,q)=>{const [a,b]=joinRadii(q);return stats(["Slice height",2*t-1],["First factor radius",(1-t)*a],["Second factor radius",t*b]);},
  check:(points,t,q)=>{
    const [a,b]=joinRadii(q);
    return points.filter(p=>p.group===3).every(({coords:p})=>
      close(p[4],2*t-1)&&close(norm(p.slice(0,2)),(1-t)*a)&&close(norm(p.slice(2,4)),t*b));
  },
});

const bendLength=q=>.79+.55*q;
const BEND_TRANSVERSE=[...signs(3),[0,0,0],...range(3).flatMap(i=>plusMinus.map(s=>scale(axis(3,i),s)))];
const SHEET_STATIONS=[-1,-.75,-.4,0,.4,.75,1];
function bendCoords(s,d,kappa) {
  const horizontal=kappa===0?s:Math.sin(kappa*s)/kappa;
  const depth=kappa===0?0:2*Math.sin(kappa*s/2)**2/kappa;
  return [horizontal,...d,depth];
}
const bentSheet=study({
  id:"bend-four-sheet-five-space",
  title:"Bend a Four-Sheet Without Stretching It",
  dimension:5,
  axes:["Longitudinal X","Material u","Material v","Material w","Bend depth"],
  secondary:"Length of the sheet in its bending direction",
  summary:"A four-dimensional rectangular sheet gains curvature in an extra ambient coordinate. Its first direction bends along a circle while the three transverse coordinate distances remain fixed. The middle stations reveal where the sheet bows and the corners show its shrinking axial chord.",
  law:"(s,u,v,w) maps to (sin(κs)/κ, u,v,w, (1−cos(κs))/κ). At κ=0 use the flat limit.",
  proof:"The s derivative is a unit vector in the first and fifth coordinate plane. The three other derivatives are orthonormal and perpendicular to it. Thus the induced metric keeps all four intrinsic distances. Along the bent line the chord between stations separated by Δs has length 2 sin(κΔs/2)/κ.",
  experiment:"Pin sheet-0-0 and sheet-6-0, the two end markers with equal transverse coordinates. Their bend depths agree, so subtracting their longitudinal values gives the full chord. Compare it with the fixed material length 2L and with the measurements at the saved flat reference.",
  caveat:"The allowed sheet length and curvature stop short of a full wrap. The source remains embedded, so material-length preservation here does not require identifying overlapping points.",
  extension:"The midpoint's displacement from the line joining the ends is the circular sagitta (1−cos(κL))/κ. Near the flat frame it grows as κL²/2. The end-to-end chord, meanwhile, is 2L−κ²L³/3 to second order in κ. Thus the bow can become visible while the chord readout has barely changed. Compare the symmetric end markers with their corresponding midpoint at the same transverse coordinates. At a fixed small curvature the longer sheet increases the leading sagitta like L², and increases the leading chord deficit like L³. These are extrinsic measurements of an isometric bend. Along the material the two endpoints stay exactly 2L apart.",
  sample:(t,q)=>{
    const kappa=1.36*t;
    return SHEET_STATIONS.flatMap((f,i)=>BEND_TRANSVERSE.map((d,j)=>point(`sheet-${i}-${j}`,
      bendCoords(f*bendLength(q),scale(d,.43),kappa),i===0||i===6?3:i===3?4:0)));
  },
  measure:(t,q)=>{
    const k=1.36*t,L=bendLength(q);
    return stats(["Material length",2*L],["Endpoint chord",k===0?2*L:2*Math.sin(k*L)/k],["Curvature",k]);
  },
  check:(points,t,q)=>{
    const first=points[0].coords,last=points[6*BEND_TRANSVERSE.length].coords;
    const k=1.36*t,L=bendLength(q);
    return close(norm(sub(first,last)),k===0?2*L:2*Math.sin(k*L)/k) &&
      points.every(({coords:p})=>k===0?close(p[4],0):close(p[0]**2+(p[4]-1/k)**2,1/(k*k)));
  },
});

const METRIC_DIRECTIONS=sphereDirections(4,36);
const hyperbolicRadius=q=>.29+.29*q;
function metricShell(a,b) {
  const den=1-a*a*b*b;
  return [a*(1-b*b)/den,b*(1-a*a)/den];
}
const hyperbolicShells=study({
  id:"hyperbolic-shell-compression",
  title:"Equal Metric Radius, Unequal Euclidean Size",
  dimension:4,
  secondary:"Hyperbolic radius of the outer moving shell",
  summary:"Two nested spheres approach the boundary of the Poincaré four-ball. Their Euclidean radii contract as their hyperbolic center moves outward. The unit sphere gives a fixed outer reference and a marked center shows the point from which hyperbolic distances are measured.",
  law:"For hyperbolic center a e₁ and b=tanh(R/2), the Euclidean center is a(1−b²)/(1−a²b²) and Euclidean radius is b(1−a²)/(1−a²b²).",
  proof:"The Poincaré distance formula gives cosh d=1+2‖x−a e₁‖²/[(1−‖x‖²)(1−a²)]. Substituting cosh R=(1+b²)/(1−b²) and completing the square gives the stated Euclidean sphere. Its radius shrinks toward zero as a approaches one even while R stays fixed.",
  experiment:"Keep the radius control unchanged and move the center outward. Compare the source readout for the Euclidean center with the hyperbolic center marker. Verify that the two center notions separate and that the hyperbolic radius stays fixed while the visible sphere compresses.",
  caveat:"The unit sphere is the model's ideal boundary. Its displayed points are a geometric guide, and finite Poincaré distance is computed only for points strictly inside the ball.",
  extension:"The axial intercepts of the outer shell simplify to x₋=(a−b)/(1−ab) and x₊=(a+b)/(1+ab). These are equal hyperbolic steps from a, because the signed hyperbolic coordinate of a point x on the axis is 2 artanh(x). Euclidean distances from the marked center to the intercepts have ratio (a−x₋)/(x₊−a)=(1+ab)/(1−ab). At a=0 it is one, and as the center moves right the inward step takes up more Euclidean space than the outward step. Follow the two axial markers and compare those inequalities with the exact shells. Each point stays at the same hyperbolic distance from a throughout the movement.",
  sample:(t,q)=>{
    const a=.86*t,b=hyperbolicRadius(q);
    const edge=METRIC_DIRECTIONS.map((d,i)=>point(`ideal-${i}`,d.slice(),0));
    const shells=[.53*b,b].flatMap((v,j)=>{
      const [c,r]=metricShell(a,v);
      return METRIC_DIRECTIONS.map((d,i)=>point(`metric-${j}-${i}`,add(scale(d,r),[c,0,0,0]),j===0?1:3));
    });
    return [...edge,...shells,point("metric-center",[a,0,0,0],4)];
  },
  measure:(t,q)=>{
    const a=.86*t,b=hyperbolicRadius(q),[c,r]=metricShell(a,b);
    return stats(["Hyperbolic radius",2*Math.atanh(b)],["Euclidean radius",r],["Center offset",a-c]);
  },
  check:(points,t,q)=>{
    const a=.86*t,b=hyperbolicRadius(q);
    return points.filter(p=>p.group===1||p.group===3).every(({coords:p,group})=>{
      const v=group===1?.53*b:b;
      const inferred=1+2*norm2(sub(p,[a,0,0,0]))/((1-norm2(p))*(1-a*a));
      return norm2(p)<1 && close(inferred,(1+v*v)/(1-v*v));
    });
  },
});

const OFFSET_NORMALS=sphereDirections(4,54);
const semiaxes=q=>[1.04+.56*q,.74,.91,.86-.27*q];
const offsetDepth=t=>.63*t;
function ellipsoidSupport(a,n) {return Math.sqrt(n.reduce((sum,x,i)=>sum+(x*a[i])**2,0));}
function ellipsoidContact(a,n) {
  const h=ellipsoidSupport(a,n);
  return n.map((x,i)=>x*a[i]**2/h);
}
const normalOffset=study({
  id:"convex-normal-offset",
  title:"Grow a Body Along Its Normals",
  dimension:4,
  secondary:"Aspect ratio of the undeformed ellipsoid",
  summary:"Each inner sample marks where a supporting hyperplane touches the ellipsoid. The paired outer sample moves outward by a common distance along that point's unit normal. An offset grows in the direction perpendicular to the boundary, so its paths generally differ from rays through the center.",
  law:"For normal n, hₑ(n)=√Σ(aᵢnᵢ)², xᵢ=aᵢ²nᵢ/hₑ. The boundary of E+sB has contact x+s n.",
  proof:"Maximizing a linear functional on the ellipsoid becomes a linear maximization on the unit ball after dividing by each semiaxis. The maximum is hₑ with contact x. The support of a Minkowski sum adds, and the offset ball contributes s for a unit normal. Thus the contact is x+s n for every direction.",
  experiment:"Compare an axial pair with an oblique pair. At an axis both motions are radial. At an oblique contact identify the outward step and ask whether its line points to the origin. Change the aspect ratio to increase the distinction.",
  caveat:"This is an outward offset of a convex body. A common positive normal distance is well defined here. Inward offsets or offsets of nonconvex surfaces can reach singular positions.",
  extension:"For every unit direction n, the width between opposing supporting planes increases by exactly 2s. This follows by adding the support values at n and −n, each of which gains s. Consequently the difference between any two original widths remains constant, while their ratio moves toward one as the offset increases. In the source, compare the two opposite first-axis contacts with the opposite fourth-axis contacts. Their respective widths are 2(a₁+s) and 2(a₄+s). The secondary control changes their starting difference. At any fixed setting of that control, the time sweep preserves the difference despite moving all four contacts. The same width law holds for oblique supporting directions.",
  sample:(t,q)=>{
    const a=semiaxes(q),s=offsetDepth(t);
    return OFFSET_NORMALS.flatMap((n,i)=>{
      const x=ellipsoidContact(a,n);
      return [point(`contact-${i}`,x,0),point(`offset-${i}`,add(x,scale(n,s)),3)];
    });
  },
  measure:(t,q)=>stats(["Normal distance",offsetDepth(t)],["Axial support",semiaxes(q)[0]+offsetDepth(t)]),
  check:(points,t,q)=>{
    const a=semiaxes(q),s=offsetDepth(t);
    return OFFSET_NORMALS.every((n,i)=>{
      const x=points[2*i].coords,y=points[2*i+1].coords;
      return close(norm2(x.map((v,k)=>v/a[k])),1) && close(norm(sub(y,x)),s) &&
        close(dot(n,y),ellipsoidSupport(a,n)+s);
    });
  },
});

const PARA_AXIS=[1,1.27,.74,1.72];
const PARA_DIRS=sphereDirections(4,52);
const PARA_GUIDES=sphereDirections(4,14);
const paraboloidHeight=x=>x.reduce((sum,v,i)=>sum+PARA_AXIS[i]*v*v,0);
function paraboloidSlice(t,q) {
  const s=[.22+.86*q,.38*(1-q),.16,.42*q];
  const center=s.map((v,i)=>v/(2*PARA_AXIS[i]));
  const level=1.54*t;
  return {s,center,level,intercept:level-paraboloidHeight(center)};
}
const tiltedParaboloid=study({
  id:"paraboloid-tangent-lift",
  title:"A Tilted Plane Lifts an Exact Section",
  dimension:5,
  axes:["X₁","X₂","X₃","X₄","Quadratic height"],
  secondary:"Tilt of the affine cutting plane",
  summary:"A lifted quadratic surface uses four horizontal coordinates and a fifth coordinate for height. A moving affine plane begins tangent to it, then rises so their intersection becomes an ellipsoidal shell. Moving the secondary control changes the plane's normal and shifts the tangency point along the surface.",
  law:"h=xᵀAx and h=s·x+b, with A positive diagonal. The intersection obeys (x−c)ᵀA(x−c)=b+cᵀAc, c=A⁻¹s/2.",
  proof:"Subtract the affine height from the quadratic height. Completing the square centers the remaining quadratic form at c. The right side increases as the plane rises, so a single contact point opens into a shell with principal radii √[(b+cᵀAc)/Aᵢ]. Every sampled section point is lifted back onto the original graph.",
  experiment:"Pin plane-cut-0 and plane-cut-1 at the tangent frame and change plane tilt. The coincident point slides to the place whose gradient matches the slope. Advance to t=¼ and compare the separation of these samples in their first coordinate and in quadratic height.",
  caveat:"The pale graph samples give the paraboloid's context. Only the brighter samples are constrained to the affine cutting plane. A coordinate tuple verifies the exact incidence by giving both the input of the graph and its computed height.",
  extension:"Put L=b+cᵀAc. At fixed L every horizontal principal radius √(L/Aᵢ) is independent of the plane slope. The extent in the height direction has another rule. On the section, height relative to its value at the horizontal center is s·(x−c). Writing y=A¹ᐟ²(x−c) makes ‖y‖=√L and turns that height difference into (A⁻¹ᐟ²s)·y. Cauchy–Schwarz gives exact peak-to-peak height 2√(L sᵀA⁻¹s). At a fixed positive time, change the tilt while comparing horizontal spread and lifted spread. The true height extrema usually lie between the sampled directions, so the visible markers give a lower bound for the full range at that slope.",
  sample:(t,q)=>{
    const {center,level}=paraboloidSlice(t,q);
    const rails=[.36,.72,1.14].flatMap((r,k)=>PARA_GUIDES.map((d,i)=>{
      const x=scale(d,r);
      return point(`paraboloid-${k}-${i}`,[...x,paraboloidHeight(x)],0);
    }));
    const section=PARA_DIRS.map((d,i)=>{
      const x=center.map((v,k)=>v+d[k]*Math.sqrt(level/PARA_AXIS[k]));
      return point(`plane-cut-${i}`,[...x,paraboloidHeight(x)],3);
    });
    return [...rails,...section];
  },
  measure:(t,q)=>{const p=paraboloidSlice(t,q);return stats(["Height above tangency",p.level],["Plane intercept",p.intercept],["Tangency shift",norm(p.center)]);},
  check:(points,t,q)=>{
    const {s,center,level,intercept}=paraboloidSlice(t,q);
    return points.filter(p=>p.group===3).every(({coords:p})=>{
      const x=p.slice(0,4);
      return close(p[4],paraboloidHeight(x)) && close(p[4],dot(x,s)+intercept) &&
        close(paraboloidHeight(sub(x,center)),level);
    });
  },
});

const INVERSION_DIRECTIONS=sphereDirections(4,51);
const SOURCE_SPHERE_RADIUS=.44;
const sphereDistance=t=>.94+1.12*t;
const inversionRadius=q=>.68+.46*q;
const invert=(x,r)=>scale(x,r*r/norm2(x));
const reciprocalSphere=study({
  id:"four-sphere-inversion",
  title:"A Sphere Maps to a Reciprocal Sphere",
  dimension:4,
  secondary:"Radius of the reference sphere for inversion",
  summary:"A reference sphere moves away from the inversion center. A second sphere records the inverse of each marker in the first. Close source markers can have widely separated images, and the transformation changes meaningfully with radius and distance despite every frame still being a pair of spheres.",
  law:"I(x)=k²x/‖x‖². A sphere of radius r around d e₁ with d>r maps to radius k²r/(d²−r²) and center k²d/(d²−r²)e₁.",
  proof:"Write the original equation ‖x−d e₁‖²=r² and substitute x=k²y/‖y‖². Multiplying by ‖y‖² gives a quadratic with constant coefficient k⁴ and linear term −2dk²y₁. Completing its square gives the stated radius and center. The product of each paired pair's distances from the origin is k².",
  experiment:"Follow a near-side marker and a far-side marker. Advance time to move their source sphere away, then watch their inverse sphere approach the origin and shrink. Verify the reciprocal distance relation on both marked pairs.",
  caveat:"The allowed sphere never meets the inversion center. A source sphere passing through the center would have an affine-hyperplane image when the undefined point is removed.",
  extension:"For any nonzero source points p and q, their inverse separation is k²‖p−q‖/(‖p‖‖q‖). Squaring both sides verifies this directly by expanding the dot product in the two inverse coordinates. Equal source chords can therefore have unequal inverse lengths. Compare a pair near the origin-facing side of the sphere with a matching pair reflected across its equatorial plane. The near pair has smaller radial distances in the denominator and a longer inverse chord. In the infinitesimal limit the stretch at any given point is k²/‖p‖² in every direction. Stretch varies along the sphere while the local map preserves angles at each individual point.",
  sample:(t,q)=>{
    const d=sphereDistance(t),k=inversionRadius(q);
    return INVERSION_DIRECTIONS.flatMap((u,i)=>{
      const p=add(scale(u,SOURCE_SPHERE_RADIUS),[d,0,0,0]);
      return [point(`source-${i}`,p,0),point(`inverse-${i}`,invert(p,k),3)];
    });
  },
  measure:(t,q)=>{
    const d=sphereDistance(t),k=inversionRadius(q),den=d*d-SOURCE_SPHERE_RADIUS**2;
    return stats(["Source center",d],["Inverse center",k*k*d/den],["Inverse radius",k*k*SOURCE_SPHERE_RADIUS/den]);
  },
  check:(points,t,q)=>{
    const d=sphereDistance(t),k=inversionRadius(q),den=d*d-SOURCE_SPHERE_RADIUS**2;
    const inverseCenter=[k*k*d/den,0,0,0];
    return INVERSION_DIRECTIONS.every((_,i)=>{
      const p=points[2*i].coords,y=points[2*i+1].coords;
      return close(norm(p)*norm(y),k*k) && close(norm(sub(y,inverseCenter)),k*k*SOURCE_SPHERE_RADIUS/den)
        && close(norm(sub(invert(y,k),p)),0);
    });
  },
});

export const studies = [
  torusPinch, focalTube, capsule, quadricNeck, ballLens, drilledBall,
  fiveSimplex, tessCut, crossSlice, zonotope, polygonJoin, bentSheet,
  hyperbolicShells, normalOffset, tiltedParaboloid, reciprocalSphere,
];

export const essay = `A source object can move without changing its mathematical identity, and its shape can change while the display addresses stay fixed. In these studies every displayed marker has a source position in four or five coordinates. A stable marker label makes it possible to ask what happened to that particular sample as a radius changes or a cut advances. Read the source measurement alongside the coordinate glyphs. A section applies an extra condition before choosing the remaining points. The weave then shows every coordinate of each chosen point.

The torus and the focal tube demonstrate two kinds of collapse. In a product of circles, each independent angle contributes one independent factor while its radius stays positive. Sending one radius to zero leaves the other circle. A two-sphere with a two-sphere of normal directions gives a four-dimensional tube in five-space. Its inner poles come together at the focal radius, where the original central point can no longer be recovered. In both cases the source labels still exist when their images coincide. To see the difference experimentally, pin two labels that approach and check exactly which coordinates go to zero as the collapse is reached.

Level and inequality descriptions offer another approach. The sign in a quadratic neck equation decides whether a transverse radius can vanish. In the lens example, two distance inequalities choose which curved cap supplies the boundary. In the drilled ball, restricting a last-coordinate radius removes an entire plane and leaves a circular direction that cannot contract inside the remaining body. These pictures sample the exact boundaries and theorems describe the complete sets. Sparse visual gaps deserve care when making a statement about connectivity.

For polytopes, incidence follows from affine rules. A barycentric coordinate measures how far a source point is toward one corner. Thresholding it creates a new facet and provides a direct volume law. Cutting all corners of a cube gives a different count because both ends of every edge receive their own tracked point. A diagonal plane through a cross-polytope must share a total amount between positive and negative coordinate contributions. In a join of polygons, height instead fixes two convex weights. Those weights give a Cartesian product at each intermediate level.

Some studies keep geometry by changing how it is measured. Bending a four-dimensional rectangle into five-space preserves its intrinsic metric because the four derivative directions stay orthonormal. The straight chord between two material points can shorten all the same. Poincaré shells preserve hyperbolic distance, using a metric that expands Euclidean distances near the ideal boundary. Their apparent compression can be predicted by completing a square in the distance equation. An ellipsoid offset grows by equal distance along supporting normals, which are usually different from the rays through its center.

Predict a change before sweeping a control. Save an early setting as a reference and compare pinned coordinate tuples at later times. Then hold source time still and compare the same measurements in glyph and weave modes. A validated invariant is one that can be checked from the source coordinates or derived from the construction. A display can help establish where to look and which value to test. When two different mechanisms produce similar displays, compare the formulas for what happens away from the striking frame. For example, the drilled ball keeps a circle's winding, while the contact lens begins at a point and stays convex as it gains volume.`;
