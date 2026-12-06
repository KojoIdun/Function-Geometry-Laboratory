## Two launches on a wrapped surface

Look for the two gold fixed-point marks. A compact blue group of dots gathers near one, and an orange run makes a much wider excursion from the other. The bright samples move through the iteration sequence. Short connecting chords indicate the order of recent samples. The underlying map updates in discrete steps, so the chords help you follow its itinerary between displayed dots.

Both the angle θ and the momentum coordinate p are reduced modulo 2π in this study. The four source entries are cos θ, sin θ, cos p and sin p. Two circle pairs keep the coordinates continuous at the angular seams. In a conventional rectangular plot, a jump from just below 2π to just above zero would look like a long trip across the page. The circle embedding identifies those two nearby values correctly and gives a torus of possible states.

## A kick followed by a drift

In one step p′=p+K sin θ, then θ′=θ+p′, with K=1.20. Imagine applying a kick that moves momentum while holding angle still. Then drift through the angle using the updated momentum. Each step can be undone in the opposite order. Get θ=θ′−p′ first. Then subtract the original kick to get p=p′−K sin θ. This reverse computation is well defined on the same torus, and the numerical reconstruction is used to verify both drawn sequences.

The kick’s derivative is a shear: an angle change shifts the resulting momentum by K cos θ times that change. The drift is a shear in the other direction. Each derivative has determinant one, as does their product. Consequently a region transported by the map keeps the same angle–momentum area. The shape of that region can become elongated, tilted or folded across the coordinate seams. The result concerns area measured in θ and p, before embedding or taking a shadow.

In the original four-dimensional embedding, the θ and p tangent vectors both have unit length and use perpendicular coordinate pairs. That makes the induced local surface area equal to angle–momentum area. A planar shadow can foreshorten either tangent. Measuring a region by its pixel footprint would therefore confound the map’s dynamics with the camera.

## Why the two centers differ

In the first fixed state θ=π and p=0. The kick is zero, and so is the drift. The second fixed state has θ=0 and p=0, with the same cancellation. To distinguish them, perturb each state slightly and differentiate the update. The derivative in (θ,p) order has rows (1+K cos θ,1) and (K cos θ,1). Its trace is therefore 2+K cos θ.

At θ=π that trace is 0.8. A real two-by-two matrix of determinant one with trace strictly between −2 and 2 has two conjugate unit-modulus eigenvalues. The linearized action is elliptic, which helps explain the compact blue orbit nearby. At θ=0 the trace is 3.2. The eigenvalues there are real, reciprocal and unequal. A perturbation can grow along one eigendirection while shrinking along the other. That hyperbolic linearization explains why the orange launch can leave the immediate neighborhood of its fixed point.

## What an island would require

A point cloud of one orbit gives a sample of where that particular initial condition has travelled. The blue trace in this movie stays close to its center throughout the represented interval. A statement about a closed invariant curve would require a curve that maps onto itself throughout its domain. One compact orbit can suggest where to look for such a curve. Establishing an island boundary would require a separate argument about the full curve.

The orange cloud also needs a careful reading. A hyperbolic linearization controls nearby motion and gives a precise local statement about growth and contraction. The later global itinerary involves the nonlinearity of the sine kick and the repeated wrap around the torus. Area conservation and local hyperbolicity leave open how much of the torus this orbit will visit. A projected overlap can also hide different p values, so visually crowded regions are best examined with coordinate readouts.

## Compare the two histories

Choose Axis aligned in the studio and pause early. Pin each bright head and each center in turn, so that you can compare each launch with its own nearby equilibrium. Step through saved samples, using the same fixed camera for several observations. Then rotate X–W to make the second circle’s sine component more visible in the shadow. Track whether a cloud that looked compressed was hiding a spread in momentum. The readout gives cos p and sin p together, enough to reconstruct the wrapped p value.

For an extension, take a small rectangle of initial conditions near each center and transport all its boundary points through several iterations. Try recovering its area in a local angular chart before and after, cutting at a seam if necessary. Compare how the two shapes deform and whether the sampling is still dense enough to resolve thin filaments. This experiment would reveal the relation between visible deformation and the exact determinant-one law. It would also help distinguish a thin transported region from a compressed shadow of an unchanged area.
