## Four numbers from one record

A cloud of turquoise marks bends into thin bands. A gold point advances through the iteration order, with a blue thread connecting its recent visits. The apparent strand is a record of consecutive outputs of a discrete rule. The displayed observation starts after discarding the first 160 delay rows. The long cloud places the current visit in the context of the next 2,350 recorded samples.

Each point stores four successive scalar values in reverse chronological order, (xₙ,xₙ₋₁,xₙ₋₂,xₙ₋₃). The newest entry is the horizontal source coordinate. In the spatial pane the oldest entry is omitted. In the main pane a four-dimensional rotation can bring some of that earlier value into a visible direction. This choice makes a temporal pattern into geometry. One bend may be easier to interpret when the memory of the previous two or three steps is allowed to separate nearby visible samples.

## How the memory works

The recurrence uses xₙ₊₁=1−1.4xₙ²+0.3xₙ₋₁. Both the present value and the previous value matter. On the two-coordinate state, call them x and y, so the next pair is (X,Y)=(1−1.4x²+0.3y,x). The second output stores the old x exactly. With that entry available, the first output gives y=(X−1+1.4Y²)/0.3. That inverse works for every real pair of outputs. An observer who stores just X could lose the information carried by Y.

The earlier delays in the visualization are therefore determined by the first two coordinates. For example xₙ₋₂=(xₙ−1+1.4xₙ₋₁²)/0.3, and applying the same relation to the once delayed pair gives xₙ₋₃. The map that takes a two-coordinate state to all four delays is a smooth graph over its first two entries. Four recorded values give the lens more ways to display the orbit while leaving the underlying state dimension equal to two.

Suppose only X is perturbed by a measurement error ε, with Y held fixed. The recovered old value of y changes by ε/0.3. Errors in Y also contribute, through the squared term in the inverse. This is a concrete asymmetry between area contraction in the forward direction and error amplification under reconstruction. An invertible map can retain information exactly while making the use of imperfect data quite difficult.

## Contraction without losing invertibility

Differentiate the map on its two independent variables. The derivative has rows (−2.8x,0.3) and (1,0), so its determinant is always −0.3. A small oriented area reverses orientation and keeps only 30 percent of its size at every step. For any region of finite area, invertibility and change of variables give an exact factor of 0.3 after one step. After ten steps the remaining area fraction is about six millionths. The image can still contain the information needed to invert the operation.

To understand the bends, keep y fixed and vary x. The output (X,Y) lies on the parabola X=1−1.4Y²+0.3y. Its two sides can project to the same X value. The second output Y distinguishes them. Repeated nonlinear bending, followed by net area contraction, can create thin visible bands. Determinant alone proves the contraction rate of area. It leaves room for expansion along some directions and for a range of global orbit behaviors.

## Where the numerical evidence stops

Two points glowing near one another can be neighbors in the display while belonging to distant places in the iteration sequence. In a 2D shadow, any coordinate combination parallel to an omitted direction disappears. A higher-dimensional representation offers additional coordinate combinations, and further projections still have their own omissions. This is why the ribbon looks more separated in one frame and more compressed in another even though the source record is unchanged.

The determinant calculation proves a property of the two-coordinate map for every state. The rendered cloud shows only one launch evolved for a finite interval in floating-point arithmetic. It gives a useful view of a long-run pattern. Establishing the dimension of an attractor or proving a particular form of chaotic behavior is a separate argument. Useful next evidence could include estimates over several resolutions or rigorous bounds on expansion in selected directions.

## Reconstruct a hidden reading

Pause the studio at a clear gold point and pin it. Read the first two source values and compute the third from the inverse formula. Apply the formula a second time to recover the fourth. The displayed readout is rounded and carries studio quantization, so expect agreement to the precision it supports. Now turn X–W by a quarter-turn in the Axis aligned preset. The older delay can become a principal visible coordinate, while its reconstructed source value stays the same.

As an extension, vary the memory coefficient b in the recurrence while retaining the quadratic term. For nonzero b the inverse divides by b, so reconstruction should become more sensitive to measurement error as b approaches zero. At b=0 the previous value drops out of the forward formula and the two-state map loses its inverse. Compare the sizes of forward errors and backward errors with deliberately rounded readings. Such a study would put a quantitative boundary on what older delays can recover from a finite-precision observation.
