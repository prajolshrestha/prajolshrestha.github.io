---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2251
number: "2.5.1"
chapter: "2 Fundamentals of stochastic processes"
section: "2.5 Normal random vectors"
title: "The density of a normal random vector"
description: "A mean vector and a covariance matrix define the whole landscape. Its contour lines are ellipses."
objectives:
  - "Know the definition of jointly normal and why \"each one is normal\" is not enough"
  - "Write down and derive the joint density"
  - "Measure distances in units of the covariance (Mahalanobis distance)"
---

One normal variable is fixed by two numbers. For \\(N\\) of them you might fear a monster. It is not: a mean vector and a covariance matrix are enough.

## Definition

The variables \\(X\_1,\dots,X\_N\\) are **jointly normal** if **every** linear combination \\(\mathbf{a}^T\mathbf{X}\\) is a normal variable. Every single \\(X\_i\\) is then normal too (choose \\(\mathbf{a}\\) with a single 1).

The reverse is wrong. Take \\(X\\) normal with variance 1 and flip its sign with a fair coin: \\(Y=\pm X\\). \\(Y\\) is normal as well. But \\(X+Y\\) is exactly 0 half of the time, which no normal variable does. \\(X\\) and \\(Y\\) are normal, but not jointly.

## The density

$$
f_{\mathbf{X}}(\mathbf{x}) = \frac{1}{\sqrt{(2\pi)^N\det\mathbf{C}}}\; \exp\!\Big(-\tfrac12\,(\mathbf{x}-\mathbf{m})^T\mathbf{C}^{-1}(\mathbf{x}-\mathbf{m})\Big)
$$

**Where it comes from**, in four steps.

1. For any \\(\mathbf{s}\\) the variable \\(\mathbf{s}^T\mathbf{X}\\) is normal with mean \\(\mathbf{s}^T\mathbf{m}\\) and variance \\(\mathbf{s}^T\mathbf{C}\mathbf{s}\\). So from [2.3.2 Generating functions](/learning/statistical-signal-processing/2-3-2-generating-functions/) the generating function of the vector is \\(\Phi\_{\mathbf{X}}(\mathbf{s})\\) \\(=\exp(\mathbf{s}^T\mathbf{m}+\frac12\mathbf{s}^T\mathbf{C}\mathbf{s})\\).
2. Turn the axes with the eigenvectors of \\(\mathbf{C}\\): \\(\mathbf{Z}=\mathbf{U}^T\mathbf{X}\\) has the diagonal covariance \\(\operatorname{diag}(\lambda\_1,\dots,\lambda\_N)\\).
3. For a diagonal matrix the exponent is a sum, so \\(\Phi\_{\mathbf{Z}}\\) is a **product** of one-dimensional functions, and the density is a product of one-dimensional normal densities \\(\prod\_i\frac{1}{\sqrt{2\pi\lambda\_i}}e^{-(z\_i-m\_{Z\_i})^2/2\lambda\_i}\\).
4. Turn back. A rotation has determinant 1, \\(\prod\lambda\_i=\det\mathbf{C}\\), and \\(\sum\_i(z\_i-m\_{Z\_i})^2/\lambda\_i\\) \\(=(\mathbf{x}-\mathbf{m})^T\mathbf{C}^{-1}(\mathbf{x}-\mathbf{m})\\).

Step 3 contains a famous result. Uncorrelated \\(Z\_i\\) led to a product density, so

$$
\text{jointly normal and uncorrelated} \;\Longrightarrow\; \text{independent.}
$$

## Distance in units of the spread

The exponent contains the squared **Mahalanobis distance**

$$
d^2 = (\mathbf{x}-\mathbf{m})^T\mathbf{C}^{-1}(\mathbf{x}-\mathbf{m}) .
$$

The density is constant where \\(d\\) is constant, and those lines are ellipses, with axes along the eigenvectors and half-lengths \\(d\sqrt{\lambda\_i}\\).

{% include learning_anim.liquid id="ssp-ellipse" script="ssp-ellipse" extra="ssp-core"
   caption="Samples of a two-dimensional normal vector with the ellipses d = 1 and d = 2. Whatever σ₁, σ₂ and ρ you choose, about 39 % of the samples end up inside the first and 86 % inside the second." %}

In two dimensions the probability inside distance \\(d\\) is \\(1-e^{-d^2/2}\\): 39.3 % for \\(d=1\\), 86.5 % for \\(d=2\\), 98.9 % for \\(d=3\\). In one dimension it was 68 %, 95 %, 99.7 %. The more dimensions, the more ways to be far out.

**Worked example.** \\(\mathbf{C}=\begin{pmatrix}5&2\\\\2&2\end{pmatrix}\\), so \\(\mathbf{C}^{-1}=\frac16\begin{pmatrix}2&-2\\\\-2&5\end{pmatrix}\\). The points \\((2,1)\\) and \\((-1,2)\\) are equally far from the origin, \\(\sqrt5\\). But

$$
d^2(2,1) = \tfrac56 = 0.83, \qquad d^2(-1,2) = \tfrac{30}{6} = 5 .
$$

The first is a perfectly normal value, the second is rare: it lies across the short axis of the ellipse.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The filter believes that sideways and heading errors have the covariance \\(\begin{pmatrix}0.33&0.10\\\\0.10&0.04\end{pmatrix}\\). Now a camera says: 0.5 m off, heading +0.17 rad. That gives \\(d=0.9\\), quite ordinary. The same 0.5 m with heading \\(-0.17\\) rad gives \\(d=3.4\\), a chance of 0.3 %. Each number alone looked harmless; only together they are suspicious. Robots
throw away measurements with a large \\(d\\); this is called gating.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Each foot landing misses its target by a normal error with \\(\sigma=1\\) cm in both directions, independent. How large must a stepping stone be for 95 % of the landings? Solve \\(1-e^{-d^2/2}=0.95\\): \\(d=2.45\\), so a radius of 2.45 cm. The one-dimensional 1.96 would be too small.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Jointly normal: every linear combination is normal. Mean vector and covariance matrix say everything.
- Uncorrelated + jointly normal = independent.
- Contours are ellipses along the eigenvectors; the Mahalanobis distance measures how unusual a point is.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Write out the density for \\(N=2\\), zero means, \\(\sigma\_1=\sigma\_2=1\\) and correlation \\(\rho\\). Check that \\(\rho=0\\) gives a product. (With \\(\det\mathbf{C}=1-\rho^2\\): \\(\frac{1}{2\pi\sqrt{1-\rho^2}}\exp\big(-\frac{x^2-2\rho xy+y^2}{2(1-\rho^2)}\big)\\).)
</div>
