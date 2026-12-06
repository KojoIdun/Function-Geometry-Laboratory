## Follow the bright packet through its history

A bright filament crosses a quieter mesh of earlier and later curves. Its first coordinate is position around a circle, and its second is the model time assigned to the whole filament. The remaining two coordinates are the real and imaginary parts of the wave. A single marker follows the wave value at position x=1.28. As the frame advances, the bright curve cuts successive time slices through a four-coordinate history built from eleven Fourier modes.

The mesh gives the current packet context. Some wires hold time fixed and run across the full circle. Other wires hold a position fixed and trace that point's changing complex amplitude. Four stronger wires mark times 0, π/2, π and 2π. The mathematical question is whether changes in these curves can be predicted from phase information alone. At three special stages the answer is exact, even though the shapes between them can look complicated.

## Each Fourier mode keeps its amplitude

Write ψ(x,t)=Σₙ cₙ exp(inx−in²t), with n from −5 to 5. The factor exp(−in²t) solves the scalar evolution obtained by putting a Fourier mode into i∂ₜψ=−∂ₓ²ψ. Differentiating with respect to t produces −in². Applying the negative second derivative in x produces n². Both operations therefore give the same coefficient after multiplication by i on the time side.

Every mode changes by a complex number of modulus one. Over a full circle the integral of exp(i(n−m)x) vanishes for unequal integers n,m and is 2π for n=m. Expanding |ψ|² and integrating therefore gives 2πΣₙ|cₙ|² at every time. The coefficients are normalized to make this sum one. Pointwise intensity can vary substantially through interference even while the integral stays constant. The program uses a finite periodic wave with an exact expression, so this norm argument involves a finite sum and requires no infinite-series convergence.

## Return, translation and splitting

At t=2π, every n² is an integer, and exp(−2πin²)=1. Every complex amplitude returns, including the phase of the probe. The mode n=1 is present, so an exact return of all coefficients forces exp(−it)=1. This makes 2π the fundamental positive revival time for the modeled packet. At t=π, the parity identity n²≡n modulo two gives exp(−iπn²)=exp(−iπn). The last factor is exactly the effect of replacing x by x−π. The packet at π is the initial packet translated by half a circle.

At t=π/2, the modal factor is 1 for even n and −i for odd n. Let A multiply the original packet and B multiply the half-circle translate. The translate contributes sign +1 on even modes and −1 on odd modes. Matching phases gives A+B=1 and A−B=−i. Therefore A=(1−i)/2 and B=(1+i)/2, and the packet is the coherent sum of those two translated profiles. Relative phase is part of this equality. For this particular choice of coefficients the initial packet is real, since c₋ₙ is the complex conjugate of cₙ. The two profiles at the split carry a purely imaginary relative cross coefficient, so the real cross term in their intensity vanishes. Their intensity is exactly the half-weighted sum of the initial intensity and its translate.

## Why a projected return can be deceptive

The original frame uses (x,t,Re ψ,Im ψ). A time slice can be compared across the whole spatial circle, while a projection plot may omit one complex component. A zero in the retained component can be accompanied by a large component perpendicular to it. Likewise, apparent alignment of the initial and final wires in one camera is insufficient to identify the recurrence. The phase arithmetic verifies agreement of both amplitude components at every x.

The fourth-coordinate lens mixes normalized display coordinates before taking a lower-dimensional view. The film's evolution changes the modal factors in the source. A lens change leaves those factors fixed and changes which coordinate directions are visible. Their different effects are easiest to see at the probe, which stays at the same x during the entire film. The pinned source values recover its amplitudes even if the camera places it among other wires.

The displayed position axis opens the circle into the interval [0,2π]. Endpoints of a spatial slice can appear separated because the graph retains the numerical position labels x=0 and x=2π. The amplitudes agree there term by term, since exp(2πin)=1. A half-circle translation can be followed across that seam by preserving the model's periodic identification.

## Use the landmarks as a comparison test

Pause near the beginning, one quarter, one half, and the end of the timeline. The bright current filament meets the four highlighted time wires at these stages. Compare the pattern at half time with the beginning after shifting x by π. At quarter time, retain both amplitude components in a view and examine the two packet copies. For a clean time section, choose an axis-aligned lens and a slice normal to the second coordinate, then compare that slice with the bright filament.

A natural extension samples t=2πp/q for relatively prime integers p,q. The multiplier exp(−2πipn²/q) depends only on n modulo q. Expanding that periodic multiplier in its finite Fourier series expresses the wave as a superposition of at most q translates separated by 2π/q. Some coefficients can vanish by cancellation. Those finite quadratic sums predict which packet copies are visible as the denominator changes.
