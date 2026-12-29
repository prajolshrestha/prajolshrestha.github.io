---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2403
number: "2.8.3"
chapter: "2 Fundamentals of stochastic processes"
section: "2.8 Correlation matrices for random processes"
title: "Discrete Karhunen-Loève transform"
description: "The best possible basis for keeping a signal in as few numbers as possible."
objectives:
  - "Derive that eigenvectors are the optimal basis for compression"
  - "Compute the error of keeping K coefficients"
  - "Know when the DFT is just as good"
---

You may send only \\(K\\) of the \\(N\\) numbers of a vector. Which \\(K\\)? Sending the first \\(K\\) samples would be silly. Change the basis first, so that the energy sits in few coefficients, then drop the rest. The question is: which basis?

## The problem

Let \\(\mathbf{X}\\) have zero mean and correlation matrix \\(\mathbf{R}\\). Take any orthonormal basis \\(\mathbf{a}\_1,\dots,\mathbf{a}\_N\\) and write

$$
\mathbf{X} = \sum_{i=1}^N W_i\,\mathbf{a}_i, \quad W_i = \mathbf{a}_i^H\mathbf{X}, \qquad\qquad \widehat{\mathbf{X}} = \sum_{i=1}^K W_i\,\mathbf{a}_i .
$$

The error consists of the dropped terms. The basis vectors are orthonormal, so the mean square error is the sum of their powers:

$$
\mathcal{E}\{\lVert\mathbf{X}-\widehat{\mathbf{X}}\rVert^2\} = \sum_{i=K+1}^{N}\mathcal{E}\{\lvert W_i\rvert^2\} = \sum_{i=K+1}^{N}\mathbf{a}_i^H\mathbf{R}\,\mathbf{a}_i .
$$

Minimise this under the condition \\(\mathbf{a}\_i^H\mathbf{a}\_i=1\\). With a Lagrange multiplier \\(\lambda\_i\\) for each condition, setting the gradient to zero gives

$$
\mathbf{R}\,\mathbf{a}_i = \lambda_i\,\mathbf{a}_i .
$$

The best basis vectors are the **eigenvectors of the correlation matrix**, and the error is \\(\sum\_{i\gt K}\lambda\_i\\). To make it small, keep the \\(K\\) **largest** eigenvalues. This transform, \\(\mathbf{W}=\mathbf{Q}^H\mathbf{X}\\), is the discrete **Karhunen-Loève transform** (DKLT). It is the PCA of [2.8.1 Innovations representations](/learning/statistical-signal-processing/2-8-1-innovations/) seen as a coding method.

{% include learning_anim.liquid id="ssp-dklt" script="ssp-dklt" extra="ssp-core"
   caption="A block of 24 samples is rebuilt from its strongest coefficients. One basis vector is added at a time. The first ones are slow waves that catch most of the signal; the eigenvalues on the right show how little is left to gain after a few of them." %}

{% include learning_plot.liquid id="ssp_klt_vs" caption="Dropping raw samples loses power in proportion. The DKLT needs 6 of 24 numbers to keep the error near 5 percent. The DFT, which knows nothing about the signal, is not far behind." %}

**Worked example.** \\(\mathbf{R}=\begin{pmatrix}5&2\\\\2&2\end{pmatrix}\\) with eigenvalues 6 and 1. Keep one number. Keeping \\(X\_1\\) and dropping \\(X\_2\\) loses \\(2/7=29\,\%\\) of the power. Keeping \\(W\_1=(2X\_1+X\_2)/\sqrt5\\) loses \\(1/7=14\,\%\\): half as much.

## The coding chain

{% include diagram.liquid name="ssp-klt-chain" alt="The vector is multiplied by the eigenvector matrix, the K strongest coefficients are transmitted, and the receiver adds the corresponding basis vectors" caption="Only K numbers travel. The receiver must know the basis vectors." %}

The price: the best basis depends on the signal's statistics, so the receiver must know it. If the statistics change often, as with speech and music, sending new basis vectors eats up the gain. Practical coders use a fixed transform.

## When the DFT is the DKLT

If a stationary process is **periodic** with \\(N\\), its correlation matrix is *circulant*: every row is the previous one shifted by one place, the last element coming back in front. Such matrices have the same eigenvectors, whatever the numbers in them: the exponentials \\(\frac{1}{\sqrt N}e^{j2\pi\nu k/N}\\). So

- the DFT **is** the DKLT for periodic processes,
- the eigenvalues are the DFT of one period of the ACF, the power spectrum,
- and there is a fast algorithm, the FFT.

For non-periodic stationary signals the DFT is only approximately optimal; it gets better with growing \\(N\\). For smooth signals the closely related cosine transform (DCT) is almost perfect: with 6 of 24 coefficients in the plot above it leaves 5.13 % error against 5.12 % for the DKLT and 7.34 % for the DFT. This is why JPEG uses it.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
A distance sensor looks around in 24 directions. Neighbouring directions see the same wall, with correlation 0.94. The first 6 DKLT coefficients hold 95 % of the variance. The robot can store a map of 10,000 scans in a quarter of the memory, and compare two scans by 6 numbers instead of 24.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
28 joint angles recorded over many steps form vectors with strongly linked elements. Suppose the five largest eigenvalues hold 95 % of the variance: then five numbers per moment describe the gait. Planning in this 5-dimensional space is much easier than in 28 dimensions, and a movement with a large *remaining* part is one the robot has never made before.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- The best \\(K\\)-term approximation uses the eigenvectors with the largest eigenvalues. Error = sum of the dropped eigenvalues.
- The basis depends on the signal and must be known at the receiver.
- For periodic stationary signals the DFT is the DKLT; for smooth ones the DCT comes very close.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Left and right stereo channels have power 1 each and correlation 0.9. Find the DKLT and the error if you send only one channel of it. (Eigenvectors \\((1,1)/\sqrt2\\) and \\((1,-1)/\sqrt2\\): the sum and the difference. Eigenvalues 1.9 and 0.1; error \\(0.1/2=5\,\%\\). Audio coders call it mid/side stereo.)
</div>
