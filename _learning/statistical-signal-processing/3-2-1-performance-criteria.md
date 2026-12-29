---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3101
number: "3.2.1"
chapter: "3 Introduction to estimation theory"
section: "3.2 Classical parameter estimation"
title: "How good is an estimator?"
description: "Bias, variance, mean square error, consistency, and the Cramér-Rao bound."
objectives:
  - "Compute bias, variance and mean square error of an estimator"
  - "Explain the trade between bias and variance"
  - "Use the Cramér-Rao bound to judge whether an estimator can be improved"
---

Throw darts at a target you cannot see. Each throw is one estimate from one set of data. You can miss in two ways: all darts land together but off to one side, or they are centred but scattered widely.

## Bias

$$
\hat\phi_{\text{bias}} = \mathcal{E}\{\hat\Phi\} - \phi
$$

An estimator is **unbiased** if this is 0 *for every possible* \\(\phi\\), and **asymptotically unbiased** if it goes to 0 as \\(N\to\infty\\).

*The average*, \\(\hat m=\frac1N\sum\_ix\_i\\): \\(\mathcal{E}\\{\hat M\\}\\) \\(=\frac1N\sum\_i\mathcal{E}\\{X\_i\\}\\) \\(=m\\). Unbiased, for every density.

## Mean square error

$$
J_{\text{MSE}} = \mathcal{E}\{(\hat\Phi-\phi)^2\} = \underbrace{\mathcal{E}\{(\hat\Phi-\mathcal{E}\{\hat\Phi\})^2\}}_{\text{variance}} + \underbrace{\big(\mathcal{E}\{\hat\Phi\}-\phi\big)^2}_{\text{bias}^2}
$$

(Insert \\(\pm\mathcal{E}\\{\hat\Phi\\}\\) and square; the mixed term has mean 0. For vectors, sum over the elements.) So the same error can be made of much bias and little variance, or the other way round.

*The average* of uncorrelated data has variance \\(\sigma^2/N\\) and no bias, so \\(J\_{\text{MSE}}=\sigma^2/N\\).

## Can a biased estimator be better?

Shrink the average a little: \\(\hat m=\lambda\,\bar x\\). Then

$$
J(\lambda) = \lambda^2\,\frac{\sigma^2}{N} + (1-\lambda)^2m^2, \qquad \lambda_{\text{opt}} = \frac{m^2}{m^2+\sigma^2/N} < 1 .
$$

A bit of bias buys a larger reduction in variance. But look at \\(\lambda\_{\text{opt}}\\): it contains \\(m\\), **the number we are looking for**. The best estimator in the mean square sense cannot be built, because it depends on the unknown truth.

{% include learning_anim.liquid id="ssp-darts" script="ssp-darts" extra="ssp-core"
   caption="Each blue dot is one estimate of the green target, from N noisy observations, scaled by λ. With λ = 1 the cloud is centred on the target. Shrink it: the cloud gets smaller and moves away. The best λ lies in between, and it depends on where the target is." %}

With the target \\((1.2,\,0.9)\\), \\(\sigma=2\\) per axis and \\(N=6\\): \\(\lambda\_{\text{opt}}=0.63\\), with an error of 0.84 instead of 1.33. As \\(N\\) grows, \\(\lambda\_{\text{opt}}\to1\\) and the advantage disappears.

The usual way out: allow only unbiased estimators and among them look for the one with the smallest variance, the **MVU** estimator (minimum variance unbiased).

## Consistency

With more and more data the estimate should find the truth. An estimator is **consistent** if for every \\(\varepsilon\gt 0\\)

$$
\lim_{N\to\infty} P\big(\lvert\hat\Phi-\phi\rvert\ge\varepsilon\big) = 0 .
$$

For unbiased estimators it is enough that the variance goes to 0. This follows from the Chebyshev inequality \\(P(\lvert\hat\Phi-\phi\rvert\ge\varepsilon)\le\sigma\_{\hat\Phi}^2/\varepsilon^2\\). The average is consistent, since \\(\sigma^2/N\to0\\). "Just the first value" is not. (For vectors use the covariance matrix of \\(\hat{\boldsymbol{\Phi}}\\), which also shows how the errors of different parameters are linked.)

## The limit: the Cramér-Rao bound

How much can the data say about \\(\phi\\) at all? Look at the density of the data as a function of the parameter. If a small change of \\(\phi\\) changes \\(f\_{\mathbf{X}}(\mathbf{x}\mid\phi)\\) strongly, the data are informative. The **Fisher information** measures this,

$$
J_F(\phi) = \mathcal{E}\Big\{\Big(\frac{\partial\ln f_{\mathbf{X}}(\mathbf{X}\mid\phi)}{\partial\phi}\Big)^2\Big\},
$$

and for every unbiased estimator

$$
\sigma_{\hat\Phi}^2 \;\ge\; \frac{1}{J_F(\phi)} .
$$

For vectors, \\(\mathbf{C}\_{\hat{\boldsymbol{\Phi}}\hat{\boldsymbol{\Phi}}}-\mathbf{J}\_F^{-1}\\) is positive semidefinite, and the bound for element \\(i\\) is the diagonal entry \\([\mathbf{J}\_F^{-1}]\_{ii}\\). An unbiased estimator that reaches the bound cannot be improved; it is MVU.

**Normal data.** \\(\ln f\\) \\(=\text{const}-\sum\_i\frac{(x\_i-m)^2}{2\sigma^2}\\), derivative \\(\frac{1}{\sigma^2}\sum\_i(x\_i-m)\\), mean square \\(\frac{N\sigma^2}{\sigma^4}\\) \\(=\frac{N}{\sigma^2}\\). The bound is \\(\sigma^2/N\\): **the average reaches it**. For normal data nothing beats the average.

**Laplacian data** (heavy tails): the information is twice as large, the bound \\(\sigma^2/(2N)\\). The average still has \\(\sigma^2/N\\) and misses it by a factor of 2. The median comes close:

{% include learning_plot.liquid id="ssp_mean_median" caption="For Laplacian noise the median beats the mean as soon as N exceeds 2, and approaches the bound. For normal noise it would be the other way round: the median then has a variance 1.57 times larger than the mean." %}

The best estimator depends on the density of the noise. Without knowing it, "average everything" is a habit, not a law.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Before each drive the robot stands still and averages its gyroscope to find the offset. Noise \\(\sigma=0.05\\) rad/s, \\(N=100\\) samples: the offset is known to 0.005 rad/s. In 10 s of driving that becomes a heading error of 0.05 rad, about 3°. Four times the waiting time halves it, and no cleverer formula can do better if the noise is normal.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Force sensors in the feet pick up short spikes from cable movement: heavy tails. The mean of 25 samples is thrown off by a single spike; the median ignores it. For the *shape* of an impact it is different: a median would also delete the real peak. Know your noise, then choose.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- MSE = variance + bias². A little bias can reduce the MSE, but the best amount depends on the truth.
- Consistent: the estimate converges to the truth as data accumulate.
- The Cramér-Rao bound limits every unbiased estimator. The average reaches it for normal data, not for others.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X\\) is uniform on \\([0,\phi]\\). Is \\(\hat\phi=2\bar x\\) unbiased? What is its variance? Is it consistent? (Yes, as \\(\mathcal{E}\\{X\\}=\phi/2\\). Variance \\(4\cdot\frac{\phi^2}{12N}\\) \\(=\frac{\phi^2}{3N}\\). Consistent.)
</div>
