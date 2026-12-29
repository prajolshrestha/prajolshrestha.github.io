---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2303
number: "2.6.3"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "White, Gaussian and unrelated processes"
description: "The vocabulary for processes: uncorrelated, orthogonal, independent, white, strictly white, Gaussian."
objectives:
  - "Define uncorrelated, orthogonal and independent processes"
  - "Tell white from strictly white noise"
  - "Explain why the output of a filter tends to be Gaussian"
---

Some processes are so useful as building blocks that they have names. Most of the names are about what is **missing**: missing links between two processes, or between different times of one process.

## Two processes

\\(X[k]\\) and \\(Y[k]\\) are, for all pairs of times \\(k\_1,k\_2\\),

- **uncorrelated** if \\(C\_{XY}[k\_1,k\_2]=0\\),
- **orthogonal** if \\(R\_{XY}[k\_1,k\_2]=0\\),
- **independent** if every joint density of samples of \\(X\\) and samples of \\(Y\\) is the product of the two parts.

The relations of [2.3.4 Correlation and covariance](/learning/statistical-signal-processing/2-3-4-joint-moments/) carry over: independent implies uncorrelated, and with one zero mean, uncorrelated is orthogonal.

## White noise

A process is **white** if different time instants are uncorrelated and the mean is zero:

$$
C_{XX}[k_1,k_2] = R_{XX}[k_1,k_2] = \sigma_X^{\lvert2\rvert}[k_1]\;\delta[k_1-k_2] .
$$

The past gives no *linear* hint about the future. It is **strictly white** if different samples are even independent. White is the weaker claim:

**Example.** Take independent \\(W[k]\sim\mathcal N(0,1)\\) and \\(X[k]=W[k]\,W[k-1]\\). Then \\(\mathcal{E}\\{X[k]X[k-1]\\}\\) \\(=\mathcal{E}\\{W[k]\\}\,\mathcal{E}\\{W^2[k-1]\\}\,\mathcal{E}\\{W[k-2]\\}\\) \\(=0\\), so \\(X\\) is white. But if \\(\lvert W[k-1]\rvert\\) is large, both \\(X[k]\\) and \\(X[k-1]\\) tend to be large. The magnitudes are linked: not strictly white.

**Complex white noise** hides a surprise. \\(X=X\_R+jX\_I\\) is white already if the correlations of the parts cancel in the sum. For instance \\(X\_R\\) may have correlation \\(+0.5\\) between neighbours and \\(X\_I\\) \\(-0.5\\): neither part is white, the complex process is. "White" says nothing about real and imaginary part separately.

## Gaussian processes

A process is **Gaussian** (normal) if any selection of its samples is jointly normal. From [2.5.1 The density of a normal random vector](/learning/statistical-signal-processing/2-5-1-normal-random-vectors/) we know what this buys:

- \\(m\_X[k]\\) and \\(C\_{XX}[k\_1,k\_2]\\) describe it **completely**. No other densities are needed.
- A *white* Gaussian process is automatically *strictly* white.

"White" and "Gaussian" have nothing to do with each other. White is about links over time, Gaussian about the shape of the density. A sequence of fair coin flips ±1 is strictly white and not Gaussian at all.

## Why filter outputs are Gaussian

A linear filter forms weighted sums, \\(Y[k]\\) \\(=\sum\_\kappa h[\kappa]X[k-\kappa]\\).

- If the input is Gaussian, the output is exactly Gaussian: sums of jointly normal variables.
- If the input is strictly white with any density, the output is a sum of many independent terms, and the central limit theorem pushes it towards Gaussian. The longer the memory of the filter, the better.

{% include learning_anim.liquid id="ssp-bitsgauss" script="ssp-bitsgauss" extra="ssp-core"
   caption="Coin flips ±1 run through the recursive filter Y[k] = a Y[k−1] + X[k]. With a = 0 the output has two values. With a = 0.5 the histogram fills an interval, with a = 0.95 it is a bell." %}

For this filter cumulants tell exactly how good the approximation is. The normalised kurtosis of the output is \\(-2\,\frac{1-a^2}{1+a^2}\\): −2 for \\(a=0\\), −1.2 for \\(a=0.5\\), −0.10 for \\(a=0.95\\).

A practical note: a filter that starts from an arbitrary state needs some time until the start is forgotten. Only after this transient do these statements hold.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The wheel speed error jumps between "grip" and "slip", far from Gaussian. The position error is its running sum, a filter with a very long memory. After a few dozen steps it looks Gaussian. This is why Gaussian models work for positions even where they are wrong for the individual slips.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Two accelerometers, on the left and the right hip, have independent sensor noise. But both also feel the same impact of each step. So the *noises* are uncorrelated processes, the *signals* are not. Averaging the two halves the noise variance and keeps the common motion.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- White: samples uncorrelated over time, zero mean. Strictly white: independent.
- Gaussian: all joint densities normal; mean and autocovariance say everything.
- White is about time, Gaussian about the density. Filters with a long memory make Gaussian outputs.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X[k]\\) is strictly white with values ±1. Is \\(Y[k]=X[k]X[k-1]\\) white? Strictly white? (White, by the same calculation as above. Here even independent from sample to sample: given all past values, the new factor \\(X[k]\\) is a fresh fair flip.)
</div>
