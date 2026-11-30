"""Numerically exact equal-SSR Gaussian animation. Requires numpy, scipy, matplotlib, ffmpeg."""
from pathlib import Path  # Save the animation beside the source file.
import numpy as np  # Evaluate vectors and parameter grids efficiently.
from scipy.optimize import brentq  # Solve for a constant loss along every radial direction.
import matplotlib.pyplot as plt  # Render the three coordinated mathematical views.
from matplotlib.animation import FuncAnimation, FFMpegWriter  # Synchronize frames and export video.

OUT = Path(__file__).resolve().parent  # Make the script portable.
MU, SIGMA = 175., 9.  # Choose an illustrative observed Gaussian; the original data are unavailable.
X = np.arange(125., 226., 5.)  # Use all 21 sample positions for both the vectors and the SSR.
XX = np.linspace(125., 225., 401)  # Draw smooth Gaussian curves separately from the discrete loss samples.
C = .0015  # Choose a closed contour with visible changes in shape.
BLUE, ORANGE, GREEN, DARK = '#246bd1', '#d36b14', '#278354', '#252e3c'  # Match prediction identities across panels.


def gaussian(x, m, s):  # Use a normalized Gaussian probability density everywhere.
    return np.exp(-.5*((x-m)/s)**2)/(s*np.sqrt(2*np.pi))  # Return density at each requested coordinate.


Y = gaussian(X, MU, SIGMA)  # Fix the observed density vector for all frames.


def ssr(m, s):  # Evaluate the squared Euclidean distance from the observed vector.
    return float(np.sum((gaussian(X, m, s)-Y)**2))  # Sum all 21 squared residuals without averaging.


def point(theta):  # Find the true equal-loss point along a direction from the minimum.
    dm, ds = 12*np.cos(theta), 5*np.sin(theta)  # Scale directions to suit the two parameter ranges.
    hi = min(6., 8.9/-ds) if ds < 0 else 6.  # Keep standard deviation positive during root finding.
    r = brentq(lambda r: ssr(MU+r*dm, SIGMA+r*ds)-C, 0, hi, xtol=1e-13)  # Solve SSR=C rather than assuming an ellipse.
    return np.array([MU+r*dm, SIGMA+r*ds])  # Return the actual pair of Gaussian parameters.


ring = np.array([point(t) for t in np.linspace(0, 2*np.pi, 721)])  # Calculate the entire highlighted contour.
progress = np.r_[np.zeros(8), np.linspace(0, 1, 81), np.ones(8)]  # Hold the start and finish and include the exact midpoint.
A = np.array([point(np.pi*(1-t)) for t in progress])  # Move A clockwise from left to right along the upper arc.
B = np.array([point(np.pi*t) for t in progress])  # Move B counterclockwise from right to left along the same arc.
err = max(abs(ssr(*p)-C) for p in np.vstack([ring,A,B]))  # Verify every rendered parameter pair and contour vertex.
assert err < 1e-11  # Refuse to render if numerical loss equality fails.
print(f'Max absolute SSR deviation: {err:.3e}', flush=True)  # Report the numerical validation.

plt.rcParams.update({'font.size':11,'axes.spines.top':False,'axes.spines.right':False,'text.color':DARK,'axes.labelcolor':DARK})  # Establish a clean, readable visual style.
fig = plt.figure(figsize=(12,7.5), facecolor='white')  # Reserve room for three plots and live labels.
fig.text(.06,.98,'Moving along an equal-SSR contour',fontsize=23,weight='bold',va='top')  # Identify the shared experiment.
fig.text(.06,.925,'Two Gaussian predictions • one fixed observed vector • one constant loss',fontsize=12)  # State the invariant.
ac = fig.add_axes([.075,.51,.35,.29])  # Place parameter space in the upper left.
ag = fig.add_axes([.52,.51,.43,.29])  # Place Gaussian curves in the upper right.
av = fig.add_axes([.075,.15,.875,.235])  # Place the full vectors across the bottom.

mg,sg = np.meshgrid(np.linspace(160,190,201),np.linspace(3,23,181))  # Build a grid of positive-sigma parameter combinations.
zz = np.sum((gaussian(X[None,None,:],mg[:,:,None],sg[:,:,None])-Y)**2,axis=2)  # Evaluate the same SSR across the full grid.
cs = ac.contour(mg,sg,zz,levels=[.00025,.00065,.0022,.0032,.0045],colors='#aab5c2',linewidths=.8)  # Show other true loss levels for context.
ac.clabel(cs,fmt='%.5f',fontsize=8)  # Label the surrounding contours numerically.
ac.plot(*ring.T,color=GREEN,lw=2.5)  # Draw the numerically solved equal-SSR ring.
ac.scatter([MU],[SIGMA],marker='*',color=DARK,s=100,zorder=5)  # Mark the actual zero-error minimum.
ac.annotate('Minimum',(MU,SIGMA),xytext=(6,-15),textcoords='offset points',fontsize=9)  # Identify the minimum.
ac.set(xlim=(163,187),ylim=(3,22),xlabel='Mean μ (cm)',ylabel='Standard deviation σ (cm)',title='1   Parameter space: (μ, σ)')  # Keep parameter coordinates fixed.
ac.set_xticks([165,170,175,180,185])  # Show readable mean ticks.
ac.set_yticks([5,10,15,20])  # Show readable standard deviation ticks.
ac.grid(alpha=.12)  # Add faint positional guides.
pa, = ac.plot([],[],'o',color=BLUE,ms=10,markeredgecolor='white',zorder=8)  # Create A's moving marker.
pb, = ac.plot([],[],'o',color=ORANGE,ms=10,markeredgecolor='white',zorder=9)  # Create B's moving marker.
la = ac.annotate('A ↻',(0,0),xytext=(-10,10),textcoords='offset points',ha='right',color=BLUE,weight='bold',zorder=10)  # Attach a clockwise label to A.
lb = ac.annotate('B ↺',(0,0),xytext=(10,10),textcoords='offset points',color=ORANGE,weight='bold',zorder=10)  # Attach a counterclockwise label to B.

obs, = ag.plot(XX,gaussian(XX,MU,SIGMA),color=DARK,lw=2,ls='--',label='Observed (fixed)',zorder=6)  # Keep the observed Gaussian unchanged.
ag.scatter(X,Y,color=DARK,s=10,zorder=7)  # Mark the actual observed vector sample positions.
ga, = ag.plot(XX,gaussian(XX,*A[0]),color=BLUE,lw=2.5,label='Prediction A ↻')  # Create the changing A curve.
gb, = ag.plot(XX,gaussian(XX,*B[0]),color=ORANGE,lw=2.5,ls='-.',label='Prediction B ↺')  # Make B distinguishable when the curves overlap.
ag.set(xlim=(135,215),ylim=(0,.082),xlabel='Height (cm)',ylabel='Probability density (1/cm)',title='2   Data space: Gaussian curves')  # Fix axes so shape changes are genuine.
ag.grid(alpha=.15)  # Add reference guides for comparing densities.

w = 1.25  # Fit three neighboring bars within each five-centimeter sample interval.
av.bar(X-w,Y,width=w,color=DARK,alpha=.8)  # Render the static observed density vector.
va = av.bar(X,gaussian(X,*A[0]),width=w,color=BLUE)  # Render each coordinate of A's prediction vector.
vb = av.bar(X+w,gaussian(X,*B[0]),width=w,color=ORANGE)  # Render each coordinate of B's prediction vector.
av.set(xlim=(122,228),ylim=(0,.082),ylabel='Density (1/cm)',xlabel='Height sample (cm) — each group is one vector coordinate',title='3   Sampled density vectors — all 21 coordinates used in SSR')  # Identify exactly which values enter the loss.
av.set_xticks(X)  # Display all sample coordinates.
av.tick_params(axis='x',labelsize=9)  # Avoid overlapping tick labels.
av.grid(axis='y',alpha=.15)  # Make componentwise comparison easier.

from matplotlib.lines import Line2D  # Supply a legend key for the shared loss contour.
key = Line2D([0],[0],color=GREEN,lw=2.5,label='Equal-SSR ring')  # Match the green contour to its meaning.
fig.legend(handles=[obs,ga,gb,key],loc='upper left',bbox_to_anchor=(.06,.91),ncol=4,frameon=False)  # Share one color legend across plots.
status = fig.text(.075,.433,'',fontsize=10.5,family='monospace')  # Reserve a line for computed parameters and losses.
phase = fig.text(.075,.05,'',fontsize=11,weight='bold')  # Reserve a line describing the current motion phase.
fig.text(.075,.018,'Illustrative observed Gaussian: μ = 175 cm, σ = 9 cm. SSR uses squared density residuals at all 21 sample positions.',fontsize=9,color='#526071')  # Disclose the synthetic data and precise loss definition.


def update(i):  # Synchronize all plotted quantities using the exact same two parameter pairs.
    a,b = A[i],B[i]  # Retrieve the numerically solved parameters for this frame.
    pa.set_data([a[0]],[a[1]])  # Move A along the contour.
    pb.set_data([b[0]],[b[1]])  # Move B along the contour.
    la.xy,lb.xy = tuple(a),tuple(b)  # Keep the labels attached to their moving markers.
    ga.set_ydata(gaussian(XX,*a))  # Update A's continuous prediction.
    gb.set_ydata(gaussian(XX,*b))  # Update B's continuous prediction.
    for bar,val in zip(va,gaussian(X,*a)):  # Iterate over all A density-vector components.
        bar.set_height(val)  # Update one coordinate of A.
    for bar,val in zip(vb,gaussian(X,*b)):  # Iterate over all B density-vector components.
        bar.set_height(val)  # Update one coordinate of B.
    status.set_text(f'A: μ={a[0]:6.2f}  σ={a[1]:5.2f}  SSR={ssr(*a):.6f}     B: μ={b[0]:6.2f}  σ={b[1]:5.2f}  SSR={ssr(*b):.6f}')  # Show the measured losses rather than a hard-coded equality.
    t = progress[i]  # Determine the current motion phase.
    msg = ('START • Opposite sides of the ring; different density vectors.' if t == 0 else 'FINISH • A and B have exchanged positions and density vectors.' if t == 1 else 'MIDPOINT • Both predictions coincide on the upper arc.' if t == .5 else f'MOVING • {t:.0%} of each half-turn completed. Different predictions, same SSR.')  # Describe the geometry at this frame.
    phase.set_text(msg)  # Update the phase caption.
    return [pa,pb,la,lb,ga,gb,*va,*vb,status,phase]  # Return every changed artist for animation support.


if __name__ == '__main__':  # Export only when the source is executed directly.
    ani = FuncAnimation(fig,update,frames=len(progress),interval=1000/12,blit=False)  # Animate the entire synchronized experiment.
    ani.save(OUT/'equal_ssr_animation.mp4',writer=FFMpegWriter(fps=12,codec='libx264',extra_args=['-pix_fmt','yuv420p','-crf','20']),dpi=100)  # Export a standard 1200x750 playable video.
    update(28)  # Select an intermediate frame for a preview.
    fig.savefig(OUT/'equal_ssr_preview.png',dpi=100)  # Save a still image for inspection.
    plt.close(fig)  # Release plotting resources after export.
