"""Curated mathematical trails between exact objects in the motion lab."""

ROUTES = [
    {
        "id": "four-coordinates-three-metrics",
        "title": "Four coordinates, three notions of length",
        "summary": "Track the same point under an ordinary rotation, a change of covariance, and a Lorentz boost. Each model uses a different quadratic form to decide what stays constant.",
        "steps": [
            {
                "study": "equal-error-orbits",
                "label": "Preserve a Euclidean residual norm",
                "observation": "Two ordinary plane rotations act on the residual vector r, preserving rᵀr=4. Individual residuals trade size while the total squared error stays fixed.",
                "action": "Pause at a fixed model phase and rotate the X–W lens. Compare the projected lengths before and after. Then advance model time to see the residual transport itself.",
            },
            {
                "study": "gaussian-deformation",
                "label": "Carry the metric with the sample",
                "observation": "For x=Lz and Σ=LLᵀ, xᵀΣ⁻¹x=zᵀz. Here det L=1 preserves volume while stretch and compression change Euclidean lengths.",
                "action": "Move between two model phases and follow the same radial color band. Turn the display lens without advancing time to separate an apparent shape change from a covariance change.",
            },
            {
                "study": "boosted-light-cone",
                "label": "Keep the Lorentz form fixed",
                "observation": "The physical boost acts on coordinates (x,t) through hyperbolic functions. It preserves t²−x²−y²−z². The ordinary rotation used to display the four coordinates instead acts in normalized Euclidean display units.",
                "action": "Change the model phase once, then return to that phase and change the lens. Locate the cone shared by the null samples while distinguishing the physical map from the display map.",
            },
            {
                "study": "helix-clocks",
                "label": "Integrate a local interval along a worldline",
                "observation": "Both travelers join the same two events. Locally each clock measures dτ=√(1−‖v‖²)dt. The helix's transverse motion lowers the integral, despite the matched endpoints.",
                "action": "Compare the endpoints in the 3D view, then rotate time into the main view. Follow the clocks between the endpoints, where their elapsed times can differ.",
            },
        ],
    },
    {
        "id": "fibers-and-return-maps",
        "title": "What comes back after one circuit?",
        "summary": "Compare an irrational flow, an exact phase fiber, a reflected Klein-bottle seam, and an antipodal quotient. Closing a projected path can mean several different things.",
        "steps": [
            {
                "study": "clifford-torus-flow",
                "label": "Return one of two independent phases",
                "observation": "The coordinates form two radius-1/√2 circles, with angular rates 1 and √2. The first circle returns after 2π, but a simultaneous positive return would force √2 to be rational.",
                "action": "Compare the two coordinate pairs. Tilt the W direction into the main view to reveal changes that a view retaining only the first pair would hide.",
            },
            {
                "study": "hopf-fibers",
                "label": "Move around a fiber with constant image",
                "observation": "Multiplying the two complex amplitudes by a common unit phase leaves the Bloch vector unchanged. Each complete phase fiber is a circle, even when two circles appear to cross in a shadow.",
                "action": "Keep the model fixed and tilt an omitted coordinate into the display. Watch the apparent crossings relocate. Compare this with the torus study, where two phases are allowed to vary independently.",
            },
            {
                "study": "klein-seam",
                "label": "Return to the base while reflecting the fiber",
                "observation": "The base circle returns after one turn. Its transverse parameter changes by v↦−v, so a generic lifted marker needs two turns. At a fixed point of reflection the marker already returns after one.",
                "action": "Compare the paired fiber markers near one complete base turn. Orbit the 3D projection to distinguish the resolved four-coordinate seam from any overlap induced by dropping a coordinate.",
            },
            {
                "study": "projective-fold",
                "label": "Identify antipodes before projection",
                "observation": "The four-coordinate polynomial map shares an image for (x,u) and (−x,−u). At fixed C=u², generic opposite B=xu values describe distinct projective lines.",
                "action": "Use the fourth-coordinate view to separate the highlighted twins with shared C. Compare the intrinsic antipodal identification with overlaps that disappear when a different coordinate is retained.",
            },
        ],
    },
    {
        "id": "complex-sheets-and-phase",
        "title": "When an input returns but the state changes",
        "summary": "Follow parameterized curves instead of treating all overlaps as equal. Conjugation, square-root exchange, cube-root cycling, and Fourier phase have distinct return laws.",
        "steps": [
            {
                "study": "sine-ellipses",
                "label": "Conjugate an input slice",
                "observation": "The horizontal input slices at imaginary coordinates ±v yield the same output ellipse. Their imaginary outputs change sign, so the same ellipse is traversed with opposite orientation.",
                "action": "At the same model phase compare the two bright markers and their trails. Tilt toward both input coordinates to see the distinct slices behind a coincident output set.",
            },
            {
                "study": "cubic-branching",
                "label": "Exchange two roots near a simple critical value",
                "observation": "Near z=1, f(z)+2=3(z−1)²+(z−1)³. A loop around −2 exchanges the two roots coming from z=1. The third root stays on its own returning sheet.",
                "action": "Scrub to halfway, when the target has made one circuit. Compare the two branch markers with frame one, then finish the second circuit.",
            },
            {
                "study": "fermat-braid",
                "label": "Cycle three values through an order-three branch",
                "observation": "Around z³=1, the right-hand side of w³=1−z³ has winding one. Continuous cube-root lifting multiplies w by a primitive cube root after a positive circuit. The z input returns each time.",
                "action": "Compare one and three complete model circuits. Keep enough of both complex coordinate pairs in view to see whether the lifted endpoint has returned.",
            },
            {
                "study": "coherent-wave-history",
                "label": "Retain phase behind an intensity view",
                "observation": "Each Fourier coefficient acquires its own unit phase. The total L² norm stays fixed, but relative phases change local interference. The intensity summary alone omits the phase that produced it.",
                "action": "Pause near the encounter of the two packets. Compare the real and imaginary amplitude shadows at the same position and time. Scrub backward to see how different histories meet at that local pattern.",
            },
        ],
    },
    {
        "id": "support-and-symmetry",
        "title": "What a direction can expose",
        "summary": "Separate a support facet, a vertex's adjacency, and a symmetry that survives continuous deformation. All three use four-coordinate sets, with different notions of neighborhood.",
        "steps": [
            {
                "study": "rotating-24-cell",
                "label": "Expose a facet with a support direction",
                "observation": "A supporting normal exposes the vertices maximizing one linear functional. In the 24-cell the extremal faces so selected are octahedra, and reversing the normal selects the opposite face.",
                "action": "Scrub across a support-direction change. Use the large 4D projection to inspect the colored face. Compare a W′ section with the same view with the section turned off.",
            },
            {
                "study": "golden-600-cell",
                "label": "Use local adjacency instead of a support cut",
                "observation": "A fixed vertex v has twelve adjacent vertices with v·u=φ/2. Their common hyperplane is perpendicular to v. In its translated three-space the neighbors form an icosahedron, giving the 600-cell vertex figure.",
                "action": "Orbit around the highlighted twelve neighbors, then compare them in the smaller projection. Test whether a central W′ cut would select the same vertices without aligning its normal to v.",
            },
            {
                "study": "lp-symmetry-morph",
                "label": "Keep the signed permutations through a shape change",
                "observation": "Moving from p=2 toward a large p changes the radius required in a diagonal direction. The norm's sum of coordinate powers is invariant under sign flips and coordinate permutations at every finite p.",
                "action": "Pause on an axis direction, then on a diagonal direction, and compare early and late model phases. Keep the camera fixed while checking which boundary locations have moved.",
            },
        ],
    },
    {
        "id": "energy-versus-observation",
        "title": "Conservation does not determine a trajectory",
        "summary": "Compare an integrable geometric flow, a coupled pendulum, and an observation-augmented chaotic system. The fourth coordinate has different roles in the three studies.",
        "steps": [
            {
                "study": "hamiltonian-vector-field",
                "label": "Derive conservation from a skew generator",
                "observation": "The identity ∇H·J∇H=0 keeps all motion on an energy level. The same level contains solutions with different normal-mode energy shares, so fixing H leaves substantial dynamical freedom.",
                "action": "Inspect a field arrow and an adjacent trajectory at the same frame. Tilt a momentum direction into the projection to see why matching position coordinates alone cannot select a motion.",
            },
            {
                "study": "double-pendulum",
                "label": "Keep energy while tracing different histories",
                "observation": "The plotted coordinates are two angles and two angular velocities. Nearby starts on one energy level can have different time histories. Equal energy is one scalar condition on a four-state system.",
                "action": "Track both marked histories at early and late frames. Hold the time fixed and rotate the W direction into view to recover a velocity component hidden by another projection.",
            },
            {
                "study": "lorenz-flow",
                "label": "Add an observation coordinate explicitly",
                "observation": "The Lorenz vector field advances x,y,z. The fourth coordinate is the assigned observation clock t with ṫ=1. A coincidence of positions in a projected view can belong to different observation times.",
                "action": "Rotate X–W to separate crossings by clock value. Enable a W′ section, then compare it with an uncut projection. A rotated section constrains a mixture of coordinates and time.",
            },
        ],
    },
]

ROUTES.extend([
    {
        "id": "what-iteration-forgets",
        "title": "What an iteration forgets",
        "summary": "Distinguish area preservation, invertible contraction, and genuine folding. All can produce complicated shadows, and their mechanisms can be separated with inverse maps.",
        "steps": [
            {
                "study": "standard-map",
                "label": "Compose two area-preserving shears",
                "observation": "The kick p′=p+K sin q and drift q′=q+p′ each have determinant one. One can undo the drift first and then the kick. The torus uses two circular coordinate pairs in the displayed ℝ⁴.",
                "action": "Hold the iterate fixed and turn the X–W lens. Compare an isolated-looking orbit in one shadow with the fuller cloud after retaining its second angular pair.",
            },
            {
                "study": "henon-delay",
                "label": "Contract area and still have an inverse",
                "observation": "For (x,y)↦(1−a x²+b y,x), b≠0 gives an inverse and determinant −b. In the delay picture the two newest samples recover the older ones, even when a one-coordinate shadow merges histories.",
                "action": "Pause on a marked iterate and tilt the historical W coordinate into view. Advance one step and compare the shift of the delay record with the standard map's movement on a torus.",
            },
            {
                "study": "logistic-bifurcation",
                "label": "Identify distinct inputs in one scalar step",
                "observation": "The identity fᵣ(x)=fᵣ(1−x) holds for fᵣ(x)=r x(1−x). A collision of outputs can therefore come from the model itself rather than loss of a display coordinate.",
                "action": "Browse across parameter settings and look for branching in the long-run sample set. Keep the current parameter fixed while changing the lens, then compare that change with the effect of choosing another parameter.",
            },
            {
                "study": "lorenz-flow",
                "label": "Compare map contraction with flow contraction",
                "observation": "The Lorenz divergence is −(σ+1+β). The differential equation has unique finite-time histories where its flow is defined, yet small volume elements contract. This is closer to the Hénon mechanism than to the scalar fold.",
                "action": "Tilt the clock into the spatial projection to follow when crossings occur. Compare the role of W here with the older-position W in the delay map.",
            },
        ],
    },
    {
        "id": "one-energy-many-motions",
        "title": "One energy, many possible motions",
        "summary": "Compare trajectories in conservative systems and separate conserved values, special orbit closures, and boundary curves that are approached asymptotically.",
        "steps": [
            {
                "study": "hamiltonian-vector-field",
                "label": "Find distinct motions on one energy level",
                "observation": "Skew symmetry of J gives dH/dt=0. Splitting the same total energy differently between normal modes changes the trajectory.",
                "action": "Same-frame compare two displayed histories and rotate into a momentum direction. The resulting separation is compatible with both histories having H=1.",
            },
            {
                "study": "three-body-choreography",
                "label": "Close an orbit in reduced configuration coordinates",
                "observation": "Two planar Jacobi vectors give four configuration coordinates after removal of center-of-mass motion. The three moving marks sample one numerically integrated figure-eight choreography at time shifts of T/3.",
                "action": "Scrub one complete orbit and compare the three markers at thirds of the parameter. Rotate in a plane that mixes the two Jacobi vectors. Test the nearly closing shape while remembering that the preview uses approximate initial data.",
            },
            {
                "study": "duffing-separatrix",
                "label": "Approach a saddle on a special energy",
                "observation": "A homoclinic Duffing orbit returns to its saddle only in infinite time. The added harmonic phase lives on a different factor. This four-coordinate product has an asymptotic seam instead of the choreography's finite approximate return.",
                "action": "Compare the ends of the sampled Duffing branches while exposing the harmonic phase. Examine a W′ section near an endpoint. The visible finite trail stops before the limiting approach is complete.",
            },
            {
                "study": "double-pendulum",
                "label": "See what remains unsettled by energy",
                "observation": "The full mechanical state includes velocities and the equal-energy relation leaves multiple directions open. Closing or nearing an apparent curve in a shadow is consequently insufficient to establish periodicity or a separatrix.",
                "action": "At fixed time bring the hidden angular velocity into view, then follow both trajectories. Compare their numerically observed behavior with the analytic approach in the Duffing model.",
            },
        ],
    },
    {
        "id": "relative-phase-fibers",
        "title": "Relative phase, common phase, and linking",
        "summary": "Use two circular coordinates to distinguish correlated motion, an orthogonal rotation, a geometric torus link, and a phase quotient.",
        "steps": [
            {
                "study": "coupled-limit-cycles",
                "label": "Track two phases in tandem",
                "observation": "The pair of planar oscillators has four state coordinates. Diffusive coupling at κ=.82 bounds the difference norm by its initial value times exp(−.64t). To obtain the bound, use monotonicity of z↦|z|²z and the fact that the linear iω term contributes zero to the derivative of the squared norm.",
                "action": "Split attention between the two coordinate pairs. Change the model frame to track relative phase, then hold one frame and tilt the lens to see which apparent alignment is due merely to projection.",
            },
            {
                "study": "clifford-torus-flow",
                "label": "Test an irrational frequency ratio",
                "observation": "On the Clifford torus the two component radii stay constant, and the frequencies have ratio √2. A phase portrait on one plane can close while the state in four coordinates has not returned.",
                "action": "Compare a repeated point in the first plane with its distinct point in the second. This is the control case for a phase difference that keeps evolving.",
            },
            {
                "study": "isoclinic-displacement",
                "label": "Rotate every vector through one angle",
                "observation": "An isoclinic rotation in ℝ⁴ uses equal-magnitude rotation angles on orthogonal two-planes. For every unit vector v, its inner product with Qv is the same cosine, regardless of how v distributes between the planes.",
                "action": "Freeze the model and orbit the main view. Compare the different projected chords. Then change the model angle to see the invariant's prediction change together for all vectors.",
            },
            {
                "study": "seifert-torus-link",
                "label": "Compare closing winds with linked curves",
                "observation": "The phase constraint in z⁶+w⁹=0 has three connected components because gcd(6,9)=3. Each component winds three times in z and twice in w. The common winding pair describes each component without identifying its distinct placement.",
                "action": "Follow one highlighted component for a complete circuit. Rotate the lens to test apparent crossings, then compare that closed orbit with the irrational Clifford-torus trajectory.",
            },
            {
                "study": "hopf-fibers",
                "label": "Quotient out the common phase",
                "observation": "A Hopf fiber advances both complex phases by the same amount and retains their relative phase. The quotient collapses each such circle to a point of S².",
                "action": "Compare the two Hopf circles with the integer winds from the torus-link study. Keep the model frame fixed while changing the projection so crossings remain camera-dependent.",
            },
        ],
    },
    {
        "id": "facets-edges-and-vertex-figures",
        "title": "Find a feature without trusting its shadow",
        "summary": "Connect four-polytope geometry through support, adjacency, and duality. The same visible outline can come from several different incidences.",
        "steps": [
            {
                "study": "rotating-24-cell",
                "label": "Begin with one exposed face",
                "observation": "A linear functional's maximum over a polytope is attained on a face. The 24-cell model makes octahedral facets visible through support directions rather than visual occlusion.",
                "action": "Pause on a highlighted facet and orbit it. Separate the mathematical facet from any section or silhouette your camera happens to create.",
            },
            {
                "study": "golden-600-cell",
                "label": "Recover a vertex figure from incident edges",
                "observation": "The twelve neighbors of a vertex have common inner product φ/2 with it. The resulting perpendicular hyperplane carries the icosahedral arrangement associated with that vertex.",
                "action": "Keep the source vertex fixed and follow its twelve highlighted neighbors. Compare their arrangement after dropping a different coordinate.",
            },
            {
                "study": "dual-120-cell",
                "label": "Turn incidence around by polarity",
                "observation": "A facet's supporting normal gives a dual vertex after scaling by its support value. Inclusion reverses, so the facets incident to a single original vertex become vertices of a corresponding dual facet.",
                "action": "Compare the dual construction with the single vertex and neighboring edges in the 600-cell. Orbit both before applying a section so their adjacency is not inferred from coincident projected lines.",
            },
            {
                "study": "neighborly-four-curve",
                "label": "Prove every sampled pair forms an edge",
                "observation": "On the trigonometric moment curve, (1−cos(t−a))(1−cos(t−b)) is nonnegative. Expanding the product gives an affine functional of cos t, sin t, cos 2t and sin 2t. It vanishes exactly at the sampled pair a,b, exposing that edge.",
                "action": "Pick out the highlighted pair and compare it with the shadow, where many other edges can overlap. Repeat after a lens rotation to distinguish an exposed segment from a merely visible one.",
            },
        ],
    },
    {
        "id": "coordinate-versus-causal-boundaries",
        "title": "Where a chart ends and where a signal stops",
        "summary": "Compare geometric chart limits, pages with a shared binding, and two horizon constructions. Each imposes a distinct notion of boundary.",
        "steps": [
            {
                "study": "stereographic-shells",
                "label": "Send large chart radii toward a pole",
                "observation": "The matching source latitudes ±h in S³ have equal spatial radii and projected radii √((1±h)/(1∓h)), which are reciprocal. Extending the chart radius to infinity approaches the omitted pole, which belongs to the compact sphere.",
                "action": "Scrub across the sampled latitudes and orbit so W becomes visible. Compare the expanding and shrinking projected shells, then rotate at fixed h to distinguish that change from foreshortening.",
            },
            {
                "study": "open-book-s3",
                "label": "Identify a common page boundary inside S³",
                "observation": "Holding the argument of one nonzero complex coordinate gives an open-book page. As that coordinate vanishes, the pages meet at a common binding circle. The binding lies inside the ambient manifold.",
                "action": "Track two separate pages as they approach their shared ring. Apply a W′ section at a fixed frame and compare its new trace with the binding that exists in the source.",
            },
            {
                "study": "flrw-comoving-horizon",
                "label": "Measure a horizon with conformal travel time",
                "observation": "For radial light in a spatially flat FLRW model, comoving travel distance is the integral of dt/a(t). With a(t)=exp(Ht), the remaining travel distance to infinite time is exp(−Ht)/H and the physical horizon radius is a(t) times that value, namely 1/H.",
                "action": "Look at two tagged time slices of the expanding light history. Hold the model fixed and rotate time into view, then scrub the model to compare how the causal reach itself changes.",
            },
            {
                "study": "rindler-acceleration",
                "label": "Follow an accelerated observer toward a null boundary",
                "observation": "The eternally uniformly accelerated Rindler observer has a hyperbolic worldline in Minkowski coordinates. Its asymptotes are null lines bounding the coordinate wedge. A finite acceleration segment alone does not establish the same global horizon.",
                "action": "Orbit the chart to see the worldline and the bounding null directions together. Compare with the expanding-universe case, whose distance follows the scale factor rather than a choice of uniformly accelerated observer.",
            },
        ],
    },
])

ROUTES.extend([
    {
        "id": "winding-versus-iteration",
        "title": "Count circuits in the right space",
        "summary": "Compare a logarithm's deck shift, root exchanges on two branched curves, and the action of iteration on a unit circle.",
        "steps": [
            {
                "study": "exponential-deck",
                "label": "Accumulate an infinite-order sheet shift",
                "observation": "Lifting one positive winding of a nonzero output through exp increases the logarithm by 2πi. A second winding adds another 2πi. The exponential has no finite critical point.",
                "action": "Compare the start and end of one output circuit. Tilt the input's imaginary axis into the large view to see the lifted sheet shift that the output alone omits.",
            },
            {
                "study": "cubic-branching",
                "label": "Exchange two sheets around a finite branch value",
                "observation": "The simple critical value at −2 has a local two-sheet exchange. Returning the output twice brings the two exchanged lifts back, unlike repeated shifts of the logarithm.",
                "action": "Watch the middle frame, after one turn, and the ending frame after two. Keep the tilted and unrotated views side by side so the endpoint comparison uses the same source values.",
            },
            {
                "study": "fermat-braid",
                "label": "Replace a transposition by a three-cycle",
                "observation": "A simple winding of 1−z³ about zero cycles the three local choices of w in w³=1−z³. The cube-root lifting gives a third-order return.",
                "action": "Scrub in thirds and track the w phase as z returns. Compare the two-cycle above with this three-cycle at the respective marked branch points.",
            },
            {
                "study": "reciprocal-julia",
                "label": "Iterate a map instead of lifting a loop",
                "observation": "For R(z)=1/z², two iterates give z⁴. On the unit circle the argument is multiplied by −2 on each step, while radii off it approach zero or infinity along even iterates. The map's iteration changes the input to the next step.",
                "action": "Inspect the two arrows encoded by the moving point pair, then rotate the lens while holding the model phase still. Compare with the other studies, where one input loop is given and the lift changes sheets.",
            },
        ],
    },
    {
        "id": "when-an-output-map-folds",
        "title": "Find critical output without confusing it with a camera crossing",
        "summary": "Differentiate the declared output map of each graph. A level-set neck, a double-root discriminant, and a deltoid caustic follow three related rank-loss tests.",
        "steps": [
            {
                "study": "lemniscate-neck",
                "label": "Move an output circle through a critical value",
                "observation": "The graph w=z²−1 is smooth because z remains a source coordinate. Its output map has derivative zero at z=0. The output circle reaches the critical value −1 at radius one. Crossing that radius changes the number of loops in the preimage.",
                "action": "Scrub through the touching point and use a fixed lens for the before-and-after comparison. Then rotate at the touching frame to test whether the shared point persists.",
            },
            {
                "study": "cusp-discriminant",
                "label": "Eliminate the repeated real root",
                "observation": "The fold of b=x³+ax, projected to (a,b), is found by adding 3x²+a=0. This gives a=−3x² and b=−2x³, hence a discriminant cusp. At a=−3 the fold levels occur at b=±2.",
                "action": "Inspect both folds while keeping the derivative coordinate visible. A camera-section is a cut of the displayed coordinates. The marked zero-derivative locus comes from the formula.",
            },
            {
                "study": "harmonic-caustic",
                "label": "Watch a whole critical circle acquire cusp images",
                "observation": "The real Jacobian of z²+λz̄ has determinant 4|z|²−λ². Its critical circle maps to the deltoid. The four-coordinate source-output graph remains a smooth graph, even at the image cusps.",
                "action": "Hold λ fixed and orbit past an apparent crossing. Compare that moving overlap with the three marked critical image points. Then advance λ to compare the linear input and quadratic output scale changes.",
            },
            {
                "study": "stereographic-shells",
                "label": "Contrast a chart pole with a fold",
                "observation": "Stereographic projection is invertible away from the pole. Its unbounded scale near the pole reflects the choice of chart. A fold instead has loss of local invertibility at a point in its map's domain.",
                "action": "Inspect the two spherical latitudes and their projected radii. Contrast the stretching of their marks with the mergers selected by derivatives in the preceding studies.",
            },
        ],
    },
    {
        "id": "phase-dynamics-and-phase-winding",
        "title": "Separate return of shape from return of phase",
        "summary": "Compare linear modal rephasing, a nonlinear breather with a phase factor, and topology around a zero of a complex field.",
        "steps": [
            {
                "study": "coherent-wave-history",
                "label": "Watch a norm persist while a pattern changes",
                "observation": "Fourier orthogonality preserves the spatial norm because modal evolution multiplies each coefficient by a unit phase. Local interference still changes as the relative phases vary.",
                "action": "Examine the encounter of the wave packets from two lenses at the same time. Then move time forward to distinguish a new field configuration from a newly exposed amplitude component.",
            },
            {
                "study": "four-dimensional-wave-field",
                "label": "Erase an entire three-dimensional set through phase",
                "observation": "The free four-coordinate wave is odd under w↦−w. Its probability density is even and exactly zero on w=0 at every model time. The interference term distinguishes this field from an incoherent mixture.",
                "action": "Turn an X–W lens from 0° to 90° at fixed model time. Then take the axis-aligned W′=0 section to identify the nodal set without relying on the shadow.",
            },
            {
                "study": "talbot-revival",
                "label": "Return all integer modal phases",
                "observation": "At t=2π, exp(−in²t)=1 for every integer n. At π the phase equals (−1)ⁿ, a half-circle shift. The revival comes from the arithmetic of the exact dispersion multiplier.",
                "action": "Compare t=0, π and 2π, using the same camera. Check for a shift at π and a wave-amplitude return at 2π rather than relying only on intensity.",
            },
            {
                "study": "nonlinear-wave-breather",
                "label": "Return the density with a global phase advance",
                "observation": "For the displayed breather, shifting time by π/2 preserves the numerator's internal oscillation and the denominator, while the leading exp(it/2) multiplies the amplitude by exp(iπ/4). The density returns exactly.",
                "action": "Compare the beginning and end of one breathing period. Bring the imaginary component into the main view to see the phase advance a density picture would omit.",
            },
            {
                "study": "trefoil-phase-vortex",
                "label": "Wind once around a place where phase is undefined",
                "observation": "On the three-sphere the complex function z₁²+z₂³ vanishes on a trefoil. A small positively oriented meridian about a regular zero has phase winding one. Along the zero curve itself the phase is undefined.",
                "action": "Inspect the colored phase samples on a meridian, then move it along the knot. Distinguish this spatial winding from the global time-dependent phase changes in the wave studies.",
            },
        ],
    },
    {
        "id": "symmetry-in-a-moving-field",
        "title": "When symmetry moves with a field",
        "summary": "Start with a finite four-dimensional cage. Carry its symmetry into a continuous field, then compare two exact consequences of changing relative phase.",
        "steps": [
            {
                "study": "rotating-24-cell",
                "label": "Identify an orbit of equivalent vertices",
                "observation": "The 24-cell sends every vertex to every other under a symmetry of the whole cage. The projection changes which of those relations remains visible.",
                "action": "Pause and rotate a display plane while tracking the marked geometry. Carry this lens into the next study to see what a wave can assign to the same orbit.",
            },
            {
                "study": "self-turning-24-cell",
                "label": "Move the bright directions from a cell to its dual",
                "observation": "The degree-six harmonic is invariant under the original 24-cell group. A simultaneous π/4 turn in XY and ZW exchanges the dual cages and reverses the harmonic. At a quarter beat, the density gains that exchange symmetry as its interference term vanishes.",
                "action": "Choose an axis-aligned lens, switch to the body frame, then play from the beginning through the first half. Pause and add an orientation offset to explore the two motions independently.",
            },
            {
                "study": "four-dimensional-wave-field",
                "label": "Use a sign reversal to enforce a permanent node",
                "observation": "In the two-packet wave the sign reversal under reflection constrains the whole amplitude at every time. The 24-cell field has an invariant ground component and an oscillating relative phase, producing a different evolution of zeros.",
                "action": "Compare the stable w=0 section with the earlier field, whose dark directions change with the beat.",
            },
        ],
    },
    {
        "id": "zeros-of-fields",
        "title": "Three reasons a field can vanish",
        "summary": "Compare a zero enforced by odd reflection, a complex zero detected by winding, and a magnetic field that vanishes for a particular observer. Track which transformation defines each statement.",
        "steps": [
            {
                "study": "four-dimensional-wave-field",
                "label": "Find the fixed set of an odd reflection",
                "observation": "The free Schrödinger evolution commutes with reflection in w, and the initial state is odd. At any fixed point of the reflection the complex value equals its own negative. This forces a three-dimensional node.",
                "action": "At fixed time align the W′=0 slice with the reflection plane. Tilt the lens and track the same plane, then advance model time to see the nearby probability bands change.",
            },
            {
                "study": "trefoil-phase-vortex",
                "label": "Encircle a zero with a phase winding",
                "observation": "On S³ the simultaneous zero of two independent real components traces a curve. A small positively oriented meridian has winding one. The local codimension is two, compared with codimension one for the reflected wave.",
                "action": "Follow the phase around a colored meridian. Compare this loop with crossing the nodal hyperplane of the earlier study.",
            },
            {
                "study": "crossed-field-purification",
                "label": "Find a cancellation tied to an observer",
                "observation": "Both E and B describe parts of the same electromagnetic tensor in an inertial frame. An appropriate boost sends B to zero in the electric-dominated perpendicular case and leaves E²−B² positive.",
                "action": "Keep the camera fixed and advance the physical boost toward cancellation. Compare that physical control with the display rotation used to expose the first zero.",
            },
        ],
    },
    {
        "id": "directions-hidden-by-a-frame",
        "title": "Which relation survives a change of frame?",
        "summary": "Compare a physical field transformation, a geometric condition on events, and a kinematic relation between velocity and curl. Their invariants answer distinct questions.",
        "steps": [
            {
                "study": "crossed-field-purification",
                "label": "Expose a frame with vanishing magnetic field",
                "observation": "For crossed fields with E·B=0 and |E|>|B|, a subluminal boost along the appropriate E×B direction can make B′=0. The Lorentz field invariants E²−B² and E·B remain unchanged.",
                "action": "Advance the physical boost parameter to the marked cancellation. Then move only the display camera. A hidden projection of B and a physically zero B′ are different observations.",
            },
            {
                "study": "boosted-light-cone",
                "label": "Keep the causal interval across a physical boost",
                "observation": "The electromagnetic transformation acts on a field tensor. A Lorentz transformation of an event instead preserves its spacetime interval, keeping null points on the cone.",
                "action": "Compare the boosted cone with the previous study's field vectors. Track a marked sample rather than interpreting the camera's ordinary four-coordinate rotation as a boost.",
            },
            {
                "study": "abc-beltrami-flow",
                "label": "Align a field with its curl pointwise",
                "observation": "The ABC vector field satisfies ∇×u=u in the selected units. Wherever u is nonzero, its curl has the same direction and its helicity density is ‖u‖². The identity does not require that speed be constant along a streamline.",
                "action": "Inspect a local field arrow and an adjacent streamline, then follow a marked particle in time. Compare the pointwise directional relation with magnetic cancellation in a transformed observer frame.",
            },
        ],
    },
])

LINKS = {}
for route in ROUTES:
    for current,following in zip(route["steps"],route["steps"][1:]):
        entries=LINKS.setdefault(current["study"],[])
        if not any(link["study"]==following["study"] for link in entries):
            entries.append({
                "study":following["study"],
                "title":following["label"],
                "reason":following["observation"],
            })
    final,previous=route["steps"][-1],route["steps"][-2]
    entries=LINKS.setdefault(final["study"],[])
    if not any(link["study"]==previous["study"] for link in entries):
        entries.append({
            "study":previous["study"],
            "title":previous["label"],
            "reason":previous["observation"],
        })
