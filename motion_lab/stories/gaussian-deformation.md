## A cloud with a memory

At the beginning, the cloud looks almost round. As it turns, one direction lengthens, another thins, and color bands slide across the visible projection. Every speck represents a four-coordinate sample and carries its source identity throughout the film. The program begins with 570 Gaussian vectors. It adds the negative of each one so that the finite cloud is centered exactly. You can see pairs of short trails leading to the bright markers. Each marked source direction has an antipodal partner that undergoes the same linear transformation.

The film uses one fixed sample to make cause and effect visible. If fresh points were drawn for every frame, changes in the boundary of a sparse cloud could come from sampling fluctuation. Here a point’s change of position comes from the selected transformation. The four bands come from the original Euclidean radii, with thresholds 1.20, 1.95, and 2.78. A point keeps its band as the cloud changes shape.

## Four stretches and two turns

Write a source point as z. The new point x is Lz, with L formed by a diagonal stretch followed by an orthogonal turn. There are four positive stretch factors of the form exp(a cᵢ), with a varying smoothly from zero to one and back. The four coefficients are 0.79, −0.66, 0.47, and −0.60. Their sum is zero, so the product of the four factors is exp(0)=1. The two rotations act in the first and fourth, and the second and third, coordinate planes. Each has determinant one. The entire transformation therefore preserves four-dimensional volume.

A determinant of one permits dramatic changes in shape. A positive stretch can double a length while a contraction elsewhere pays for the same volume. The four straight guides mark transformed coordinate directions. The six thin hoops start as radius-two circles in the coordinate planes. Their images appear as ellipses, revealing how the stretches act in pairs. The cloud is a finite sample of a distribution whose Gaussian tails extend indefinitely.

## Recovering the original radius

If Z has identity covariance, then X=LZ has covariance Σ=LLᵀ. Because L is invertible, Σ⁻¹=(Lᵀ)⁻¹L⁻¹. Substitute x=Lz into xᵀΣ⁻¹x and the factors cancel, leaving zᵀz. This is the squared Mahalanobis radius of x. It measures displacement using the covariance of the cloud against which you are comparing it. An elongated direction counts less per unit of Euclidean displacement than a compressed direction.

This is why a color assignment remains valid in every phase. A source sphere of radius r becomes the ellipsoid xᵀΣ⁻¹x=r². The radius-two hoops all lie on one such ellipsoid. This statement holds point by point, independently of how many samples are drawn. Σ in the derivation is the model covariance. The covariance estimated from 570 independent draws and their negatives is close to that matrix with sampling variation, even though the paired sample mean is exactly zero.

## A shadow and a section

Projecting a cloud onto two axes keeps the covariance of the retained coordinates. For a linear projection P, the resulting covariance is PΣPᵀ. Correlations that involve discarded axes can disappear. Two four-dimensional clouds can therefore share the same planar marginal and still have different geometry in four coordinates. One simple example keeps the same variances and changes the sign of a covariance between X and W. A projection dropping W cannot distinguish the two signs.

For that example, use unit variances and a correlation c between X and W, with |c|<1 and all other correlations zero. The 3D marginal dropping W stays spherical for both signs. A view in the X–W plane shows the major diagonal switching when c changes sign.

A genuine section asks which points satisfy a fixed coordinate condition. That question is closer to conditioning a Gaussian on the coordinate than to averaging the coordinate away. For example, a section at large positive W can favor positive X when X and W are positively correlated. The studio approximates a section with displayed samples and a finite thickness. Its shape and density can vary with the thickness, the direction of the cut, and the available sample points.

## Try separating shape from viewpoint

Pause near the midpoint, where the stretch is strongest, and pin one bright marker. Use the X–W plane to change the viewing angle while the model time remains fixed. The pin moves in the image, but you are still looking at the same vector. Restore the lens and move the time control. Now the vector itself changes because L changes. The two controls produce similar motion on screen with different mathematical causes.

Enable a section and move it away from the center. Compare that selective slice with the whole shadow at the same frame. Then revisit the nearly round start and ask which future outlying directions you could predict from the colors alone. A useful next experiment is to hide the fourth coordinate completely and try to infer the sign of a correlation involving it. Which complementary view would give you the missing evidence?
