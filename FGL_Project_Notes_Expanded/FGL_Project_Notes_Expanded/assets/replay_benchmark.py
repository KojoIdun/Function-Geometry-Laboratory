"""Replay the original animation calculations and check SSR independently, without exporting video."""
from pathlib import Path  # Locate the original source beside this script.
import runpy  # Execute the source while skipping its __main__ export block.
import json  # Print structured evidence for later comparison.
import matplotlib  # Select a headless renderer before running the animation source.
matplotlib.use('Agg')  # Prevent GUI windows during mathematical verification.
import matplotlib.pyplot as plt  # Release figures created by the original source.
import numpy as np  # Inspect and compare the original parameter arrays.
import mpmath as mp  # Calculate an independent high-precision scalar reference.

source = Path(__file__).resolve().with_name('equal_ssr_animation.py')  # Use the bundled original benchmark.
state = runpy.run_path(str(source), run_name='fgl_benchmark_replay')  # Retain its arrays without triggering export.
plt.close('all')  # The reference check does not need the graphical objects.
mp.mp.dps = 55  # Keep high-precision arithmetic separate from the production float64 calculation.
heights = range(125, 226, 5)  # Use the exact 21 samples from the documented experiment.
target = mp.mpf('0.0015')  # Preserve the intended decimal target rather than a float approximation.

def pdf(x, mu, sigma):  # Implement the Gaussian reference separately from the original NumPy evaluator.
    return mp.exp(-((mp.mpf(x) - mu)**2)/(2*sigma**2))/(sigma*mp.sqrt(2*mp.pi))  # Evaluate one density using scalar arithmetic.

observed = [pdf(x, mp.mpf(175), mp.mpf(9)) for x in heights]  # Construct the independent synthetic reference vector.

def reference_ssr(pair):  # Check a production parameter pair without calling its SSR function.
    mu, sigma = (mp.mpf(float(v)) for v in pair)  # Preserve the original numerical parameter values in high precision.
    return mp.fsum((pdf(x, mu, sigma)-y)**2 for x, y in zip(heights, observed))  # Sum every squared component discrepancy.

points = np.vstack([state['ring'], state['A'], state['B']])  # Include all vertices and both sets of animation frames.
residual = max(abs(reference_ssr(p)-target) for p in points)  # Measure the maximum independent objective error.
a, b = state['A'], state['B']  # Read the candidate trajectories for identity checks.
mid = int(np.flatnonzero(state['progress'] == 0.5)[0])  # Find the exact shared midpoint frame.
results = {  # Expose the numerical evidence rather than reporting a blanket proof of correctness.
    'point_evaluations': len(points),  # Counts duplicates and hold frames, intentionally matching the original arrays.
    'production_max_abs_residual': float(state['err']),  # Historical algorithm's replayed objective error.
    'independent_max_abs_residual': float(residual),  # Independent high-precision objective error.
    'minimum_sigma': float(points[:, 1].min()),  # Confirm sampled standard deviations remain positive.
    'midpoint_max_abs_difference': float(np.max(abs(a[mid]-b[mid]))),  # Check that the two candidates meet.
    'endpoint_swap_max_abs_difference': float(max(np.max(abs(a[-1]-b[0])), np.max(abs(b[-1]-a[0])))),  # Check endpoint exchange.
}  # Close the structured evidence record.
assert results['independent_max_abs_residual'] < 1e-11  # Apply the original benchmark's objective tolerance to the independent result.
assert results['minimum_sigma'] > 0  # Reject invalid Gaussian parameters.
assert results['midpoint_max_abs_difference'] < 1e-11  # Check equality of the meeting point at the chosen coordinate scale.
assert results['endpoint_swap_max_abs_difference'] < 1e-11  # Check both endpoint identities.
print(json.dumps(results, indent=2))  # Emit inspectable evidence; no claim is made about global contour completeness.
