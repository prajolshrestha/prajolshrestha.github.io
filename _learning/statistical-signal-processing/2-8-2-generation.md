---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2402
number: "2.8.2"
chapter: "2 Fundamentals of stochastic processes"
section: "2.8 Correlation matrices for random processes"
title: "Generating processes with given statistics"
description: "Run the whitening backwards: from white noise to any correlation you want."
objectives:
  - "Create a random vector with a prescribed covariance matrix"
  - "Use the Cholesky factor"
  - "Add a mean, and extend the idea to long signals"
---

You want to test a controller with realistic noise, a thousand times, without wearing out the robot. So you need a machine that makes noise with the correlation you measured. Random number generators only deliver white noise. The trick: whitening in reverse.

## The recipe

1. **Factorise** the desired covariance matrix, \\(\mathbf{C}=\mathbf{B}\,\mathbf{B}^H\\).
2. **Generate** a vector \\(\mathbf{W}\\) of independent \\(\mathcal N(0,1)\\) numbers.
3. **Multiply and shift**: \\(\mathbf{X}=\mathbf{B}\mathbf{W}+\mathbf{m}\\).

It works because \\(\mathcal{E}\\{\mathbf{B}\mathbf{W}\mathbf{W}^H\mathbf{B}^H\\}\\) \\(=\mathbf{B}\mathbf{I}\mathbf{B}^H\\) \\(=\mathbf{C}\\). If the *correlation* matrix \\(\mathbf{R}\\) is given, compute \\(\mathbf{C}=\mathbf{R}-\mathbf{m}\mathbf{m}^H\\) first. With Gaussian \\(\mathbf{W}\\) the vector \\(\mathbf{X}\\) is exactly normal, \\(\mathcal N(\mathbf{m},\mathbf{C})\\).

Any factor will do. From [2.8.1 Innovations representations](/learning/statistical-signal-processing/2-8-1-innovations/) we have

$$
\mathbf{B} = \mathbf{Q}\boldsymbol{\Lambda}^{1/2} \ \text{(eigenvectors)}, \qquad \mathbf{B} = \mathbf{L}\mathbf{D}^{1/2} \ \text{(triangular)} .
$$

The second one has its own name, the **Cholesky factor**. It is quick to compute and usually the best choice.

{% include learning_anim.liquid id="ssp-forge" script="ssp-forge" extra="ssp-core"
   caption="Top: a white vector w and the forged vector x = L w. Below: the Cholesky factor, the correlation matrix measured from all vectors so far, and the target it approaches. The third target is not stationary: no filter with constant coefficients could make it, but a matrix can." %}

**Worked example.** Target \\(\mathbf{C}=\begin{pmatrix}1&0.8\\\\0.8&1\end{pmatrix}\\). Find \\(\mathbf{L}\\) row by row: \\(l\_{11}=1\\), \\(l\_{21}=0.8\\), and \\(l\_{22}=\sqrt{1-0.8^2}=0.6\\).

$$
X_1 = W_1, \qquad X_2 = 0.8\,W_1 + 0.6\,W_2 .
$$

Check: the variance of \\(X\_2\\) is \\(0.64+0.36=1\\), the covariance is 0.8. In words: the second value is 80 % of the first plus something new.

## Long signals

A signal with a million samples would need a million times million matrix. For stationary signals continue the pattern instead: \\(X[k]=0.8\,X[k-1]+0.6\,W[k]\\). This recursive **filter** gives \\(R[\kappa]\\) \\(=0.8^{\lvert\kappa\rvert}\\) for as long as you like. In general, choose a filter with \\(\lvert H\rvert^2\\) equal to the wanted PSD ([2.7 LTI systems and WSS processes](/learning/statistical-signal-processing/2-7-lti-systems/)). The matrix method remains the tool for short vectors and for everything that is not stationary.

The method controls first and second moments only. If the real noise has heavy tails, Gaussian imitations will be too kind to your controller.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
To test a navigation program, simulate the wheel slip as \\(X[k]=0.8X[k-1]+0.6W[k]\\) times 0.05 m/s. If you used white noise with the same variance, the position error after 100 steps would come out too small by a factor of about 3, since the variance of a sum grows by \\(\frac{1+0.8}{1-0.8}=9\\). The robot would pass every test and fail in the corridor.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Uneven ground for a walking simulator: floor heights at successive footholds with \\(\sigma=2\\) cm and correlation 0.8 from step to step. \\(X[k]=0.8X[k-1]+1.2\,W[k]\\) in cm. A thousand different floors with the same statistics cost nothing, and the robot can fall on all of them.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Factorise \\(\mathbf{C}=\mathbf{B}\mathbf{B}^H\\), then \\(\mathbf{X}=\mathbf{B}\mathbf{W}+\mathbf{m}\\) with white \\(\mathbf{W}\\).
- The Cholesky factor is the standard choice; for long stationary signals use a filter.
- You get the right mean and covariance, not automatically the right type of density.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Find the Cholesky factor of \\(\begin{pmatrix}4&2\\\\2&5\end{pmatrix}\\) and write the two generating equations. (\\(\mathbf{L}=\begin{pmatrix}2&0\\\\1&2\end{pmatrix}\\): \\(X\_1=2W\_1\\), \\(X\_2=W\_1+2W\_2\\).)
</div>
