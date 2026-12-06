## A rhythm viewed through successive delays

A moving cluster of blue marks passes through a violet cloud. At first it sits near one position on the green diagonal branch. Later it visits separated locations near alternating amber branches. The separation belongs to a map of one scalar variable. Each plotted point records (xₙ,xₙ₋₁,xₙ₋₂,r), with three consecutive population readings and a parameter identifying the rule used for their entire run. The delays make the orbit's recent order visible alongside its values.

The faint survey samples 91 parameter values from r=2.70 to r=4.00. Each run begins at x₀=0.37, discards a long transient, and contributes 28 terminal delay records. The selected value of r changes with the film phase, while each blue sequence is computed at its own fixed r. A marker highlights one of 54 terminal observations of that run. The algebraic curves extend through both attracting and repelling regimes, so attraction can be read by comparing the blue records with those curves.

## A stable fixed point reaches a threshold

One step of the logistic map is fᵣ(x)=r x(1−x). The quadratic is nonnegative on [0,1] and reaches its maximum r/4 at x=1/2. For 0≤r≤4 this gives fᵣ([0,1])⊆[0,1]. To find fixed points, solve x=r x(1−x). One solution is x=0. For x≠0, division by x gives x*=1−1/r, the green branch. Its three delay coordinates coincide since repeated application gives the same reading.

A small perturbation δ around x* is sent to fᵣ′(x*)δ to first order, and fᵣ′(x*)=r(1−2x*)=2−r. For 1<r<3 the magnitude is less than one, giving local attraction. Throughout the early part of the displayed scan the derivative is negative, so successive deviations switch sign. At r=3 it reaches −1. Beyond that point a small deviation grows in magnitude, while the exact fixed point continues to exist and still maps to itself.

## The two-cycle has its own stability law

To find points returning after two steps, expand fᵣ(fᵣ(x))−x. The factors for x=0 and x=x* account for the fixed points. The remaining quadratic, r²x²−r(r+1)x+(r+1)=0, gives x±=(r+1±√((r−3)(r+1)))/(2r). For r>3 these real distinct points exchange under fᵣ. They coincide with x* at r=3, where a new rhythm branches out of the existing one.

A two-cycle is a fixed point of the second iterate. Its multiplier is fᵣ′(x₊)fᵣ′(x₋). The sum of the roots is (r+1)/r and their product is (r+1)/r². Inserting these into r²(1−2x₊)(1−2x₋) gives 4+2r−r². This decreases from 1 at r=3 and reaches −1 at r=1+√6, approximately 3.449. The stronger amber pair follows the stable interval and the dimmer continuation keeps the same algebraic values after the cycle loses attraction. The branch remains a valid periodic orbit throughout the displayed continuation.

## What the delay view and finite survey can resolve

On the two-cycle, the records alternate between (x₊,x₋,x₊) and (x₋,x₊,x₋). The equality between the first and third entries witnesses the two-step return. The difference between the first and second entries witnesses that one step changes the value. In the fourth coordinate, every record of the selected run belongs to the same r slice. Mixing r into a view reveals how attractors change across a parameter survey. Rotating that axis out can make separate parameter slices occupy overlapping screen positions.

Each simulated record has finite transient time, and near a multiplier of magnitude one convergence can be slow. A cluster still approaching the green or amber branch may retain visible spread after the common burn-in. Higher-period windows can fall between adjacent survey parameters. A cloud of terminal samples supplies evidence for the orbit of 0.37 at those specific settings. The stability claims above follow separately from derivatives evaluated on exact algebraic branches.

The two-cycle gap itself has a useful scale. Its exact difference x₊−x₋ is √((r−3)(r+1))/r, which grows near onset like (2/3)√(r−3). Doubling the distance from threshold therefore multiplies the leading predicted split by √2. A dense local scan could compare this growth law with the geometric separation observed in the plotted trajectories.

A run seeded at zero stays identically zero throughout the scan. The derivative there is r, whose magnitude exceeds one on the displayed interval. This repelling solution is absent from the terminal observations of the modeled seed.

## Find one split, then look for the next

Pause the studio near r=2.9, just above r=3, and near r=3.5. The corresponding film fractions are about 0.15, 0.25, and 0.62 because the scan runs from 2.70 to 4.00. Compare the green branch and the two amber delay patterns at each setting. Isolate colors to distinguish the selected blue run from the violet survey. A section normal to W′ in the axis-aligned lens can select a parameter slab in normalized display units. Use pinned source coordinates to read the actual r.

A useful extension is to fix finely spaced r values near 1+√6, use several initial conditions, and check whether xₙ returns after four iterations while the two-step gap stays nonzero. The product of four derivatives would then test the attraction of that candidate cycle. Increasing the burn-in near either threshold tests whether a seemingly broad cluster reflects slow convergence. The geometric split becomes much more convincing once the orbit's return law and linear stability agree.
