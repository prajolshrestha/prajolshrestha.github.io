---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2203
number: "2.4.3"
chapter: "2 Fundamentals of stochastic processes"
section: "2.4 Linear transforms of random variables"
title: "Expectations of transformed vectors"
description: "Means and covariances pass through a matrix by two short formulas. Then: why sums become normal."
objectives:
  - "Push mean and covariance through a matrix"
  - "Compute the variance of any linear combination"
  - "State the central limit theorem and when it fails"
---

Transforming a whole density is hard work. Transforming mean and covariance takes two matrix products, and that is often all you need.

## Two formulas

With \\(\mathbf{Y}=\mathbf{A}\mathbf{X}\\), exchange expectation and matrix:

$$
\mathbf{m}_{\mathbf{Y}} = \mathcal{E}\{\mathbf{A}\mathbf{X}\} = \mathbf{A}\,\mathbf{m}_{\mathbf{X}},
$$

$$
\mathbf{R}_{\mathbf{YY}} = \mathcal{E}\{\mathbf{A}\mathbf{X}\,\mathbf{X}^H\mathbf{A}^H\} = \mathbf{A}\,\mathbf{R}_{\mathbf{XX}}\,\mathbf{A}^H, \qquad \mathbf{C}_{\mathbf{YY}} = \mathbf{A}\,\mathbf{C}_{\mathbf{XX}}\,\mathbf{A}^H .
$$

The cross-correlations need only one factor: \\(\mathbf{R}\_{\mathbf{YX}}\\) \\(=\mathbf{A}\mathbf{R}\_{\mathbf{XX}}\\) and \\(\mathbf{R}\_{\mathbf{XY}}\\) \\(=\mathbf{R}\_{\mathbf{XX}}\mathbf{A}^H\\). (Third and higher moments do not simplify like this; you need all joint moments of the inputs.)

**Worked example.** The leaking channels of [2.4.2 Linear transform of random vectors](/learning/statistical-signal-processing/2-4-2-linear-transform-vectors/) with uncorrelated inputs of variance 1, \\(\mathbf{C}\_{\mathbf{XX}}=\mathbf{I}\\):

$$
\mathbf{C}_{\mathbf{YY}} = \mathbf{A}\mathbf{A}^T = \begin{pmatrix} 1.4^2+0.6^2 & 1.4\cdot0.5+0.6\cdot1.1 \\ \cdot & 0.5^2+1.1^2 \end{pmatrix} = \begin{pmatrix} 2.32 & 1.36 \\ 1.36 & 1.46 \end{pmatrix} .
$$

Mixing created a correlation of \\(1.36/\sqrt{2.32\cdot1.46}\\) \\(=0.74\\) out of nothing.

## Linear combinations

One output is the special case \\(Y\\) \\(=\mathbf{a}^H\mathbf{X}\\) \\(=\sum\_i a\_i^\ast X\_i\\):

$$
m_Y = \mathbf{a}^H\mathbf{m}_{\mathbf{X}}, \qquad \sigma_Y^{\lvert2\rvert} = \mathbf{a}^H\mathbf{C}_{\mathbf{XX}}\,\mathbf{a} .
$$

If the \\(X\_i\\) are uncorrelated, \\(\mathbf{C}\_{\mathbf{XX}}\\) is diagonal and only squares remain: \\(\sigma\_Y^{\lvert2\rvert}\\) \\(=\sum\_i\lvert a\_i\rvert^2\sigma\_{X\_i}^{\lvert2\rvert}\\). Averaging \\(N\\) uncorrelated values, \\(a\_i=1/N\\), gives \\(\sigma^2/N\\): the most used result in all of measurement.

**Two real variables as one complex.** For \\(Y=X\_R+jX\_I\\), that is \\(\mathbf{a}^H=(1,\,j)\\), the absolute variance is \\(\sigma\_R^2+\sigma\_I^2\\). It has forgotten how the power is split and whether the parts are correlated. The pseudo-variance remembers:

$$
\sigma_Y^2 = \mathcal{E}\{(Y-m_Y)^2\} = \sigma_R^2-\sigma_I^2+2j\,C_{RI} .
$$

From the two together you recover everything: \\(\sigma\_R^2\\) \\(=\frac12(\sigma\_Y^{\lvert2\rvert}+\operatorname{Re}\,\sigma\_Y^2)\\), \\(\sigma\_I^2\\) \\(=\frac12(\sigma\_Y^{\lvert2\rvert}-\operatorname{Re}\,\sigma\_Y^2)\\), \\(C\_{RI}\\) \\(=\frac12\operatorname{Im}\,\sigma\_Y^2\\).

## The central limit theorem

Take a sum of \\(N\\) **independent** variables, \\(Y=\sum\_i a\_iX\_i\\). Its density is the convolution of \\(N\\) densities. Whatever they look like, under very general conditions the result approaches a normal density as \\(N\\) grows, with the mean and variance from the formulas above.

{% include learning_anim.liquid id="ssp-clt" script="ssp-clt" extra="ssp-core"
   caption="Add one term after the other. The density (blue) approaches the normal one with the same mean and variance (dashed). On the right the normalised kurtosis falls towards 0. The last choice breaks the rule: one term is much louder than all the others together, and the sum keeps its two humps." %}

Why? Each convolution smooths. In the language of [2.3.2 Generating functions](/learning/statistical-signal-processing/2-3-2-generating-functions/): cumulants add, so after scaling the sum to variance 1, the third cumulant shrinks like \\(1/\sqrt N\\) and the fourth like \\(1/N\\). Only mean and variance are left, and the density without higher cumulants is the normal one.

The theorem **fails** when a single term dominates. No crowd of small effects can hide one big one.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
One more second of straight driving changes the sideways error by speed times heading error: \\(y\_{\text{new}}=y+0.5\,\theta\\). With \\(\mathbf{A}=\begin{pmatrix}1&0.5\\\\0&1\end{pmatrix}\\) and the covariance after 10 s, \\(\begin{pmatrix}0.33&0.10\\\\0.10&0.04\end{pmatrix}\\):

$$
\mathbf{A}\mathbf{C}\mathbf{A}^T = \begin{pmatrix} 0.44 & 0.12 \\ 0.12 & 0.04 \end{pmatrix} .
$$

\\(\sigma\_y\\) grows from 0.57 to 0.66 m in one second, without any new error, only because the old heading error keeps pushing. This is the prediction step of a Kalman filter.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The arm of [2.4.2 Linear transform of random vectors](/learning/statistical-signal-processing/2-4-2-linear-transform-vectors/) with shoulder at 0° and elbow at 90° has \\(\mathbf{J}=\begin{pmatrix}-0.3&-0.3\\\\0.3&0\end{pmatrix}\\). Independent joint errors of 0.01 rad give

$$
\mathbf{C} = 10^{-4}\,\mathbf{J}\mathbf{J}^T = 10^{-4}\begin{pmatrix} 0.18 & -0.09 \\ -0.09 & 0.09 \end{pmatrix}:
$$

the hand is uncertain by 4.2 mm in \\(x\\) and 3 mm in \\(y\\), and the two errors are correlated.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(\mathbf{m}\_{\mathbf{Y}}\\) \\(=\mathbf{A}\mathbf{m}\_{\mathbf{X}}\\) and \\(\mathbf{C}\_{\mathbf{YY}}\\) \\(=\mathbf{A}\mathbf{C}\_{\mathbf{XX}}\mathbf{A}^H\\), for every density.
- Variance of a combination: \\(\mathbf{a}^H\mathbf{C}\mathbf{a}\\). Averaging \\(N\\) uncorrelated values divides the variance by \\(N\\).
- Sums of many independent terms tend to be normal, unless one term dominates.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X\_1\\) and \\(X\_2\\) have variance 1 and correlation 0.8. What are the variances of \\(X\_1+X\_2\\) and \\(X\_1-X\_2\\)? (\\(2+1.6=3.6\\) and \\(2-1.6=0.4\\). Differences of similar signals are small: the idea behind stereo coding in [2.8.3 Discrete Karhunen-Loève transform](/learning/statistical-signal-processing/2-8-3-dklt/).)
</div>
