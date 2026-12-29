---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3151
number: "3.3.1"
chapter: "3 Introduction to estimation theory"
section: "3.3 Bayesian parameter estimation"
title: "Maximum a posteriori (MAP)"
description: "Take the peak of the posterior: maximum likelihood with a memory."
objectives:
  - "Derive the MAP rule and its logarithmic form"
  - "Compute the decision threshold for a binary signal in noise"
  - "See maximum likelihood and regularisation as special cases"
---

If only a hit counts and all misses are equally bad, the best guess is the most probable value: the highest point of the posterior.

## The rule

The cost is 0 if the estimate is within a tiny distance \\(\Delta\\) of the truth and 1 otherwise. The risk is then 1 minus the probability of that small interval, and it is smallest where the posterior is highest:

$$
\hat{\boldsymbol{\phi}}_{\text{MAP}} = \arg\max_{\boldsymbol{\phi}} f_{\boldsymbol{\Phi}\mid\mathbf{X}}(\boldsymbol{\phi}\mid\mathbf{x}) = \arg\max_{\boldsymbol{\phi}}\; f_{\mathbf{X}\mid\boldsymbol{\Phi}}(\mathbf{x}\mid\boldsymbol{\phi})\,f_{\boldsymbol{\Phi}}(\boldsymbol{\phi}) .
$$

The denominator of Bayes' rule does not depend on \\(\boldsymbol{\phi}\\), so you never have to compute it. With logarithms:

$$
\hat{\boldsymbol{\phi}}_{\text{MAP}} = \arg\max_{\boldsymbol{\phi}}\;\big[\ln f_{\mathbf{X}\mid\boldsymbol{\Phi}}(\mathbf{x}\mid\boldsymbol{\phi}) + \ln f_{\boldsymbol{\Phi}}(\boldsymbol{\phi})\big] .
$$

It is the log-likelihood of [3.2.3 Maximum likelihood](/learning/statistical-signal-processing/3-2-3-maximum-likelihood/) plus one extra term. To find the maximum set the derivatives to zero as before. A practical point: likelihoods can be *measured* by taking histograms for known parameter values, and the prior from how often each value occurs.

**Maximum likelihood is the special case of a flat prior**: if \\(f\_{\boldsymbol{\Phi}}\\) is constant, the second term moves nothing.

## Example: one bit in noise

A bit \\(\Phi\in\\{0,1\\}\\) is sent, \\(X=\Phi+N\\) is received, with normal noise of variance \\(\sigma^2\\). Zeros occur with probability \\(p\\). MAP compares

$$
p\;e^{-x^2/2\sigma^2} \quad\text{with}\quad (1-p)\;e^{-(x-1)^2/2\sigma^2}
$$

and takes the larger. They are equal at the threshold

$$
x_0 = \frac12 + \sigma^2\ln\frac{p}{1-p} .
$$

Decide 0 to the left of \\(x\_0\\) and 1 to the right.

{% include learning_anim.liquid id="ssp-mapbit" script="ssp-mapbit" extra="ssp-core"
   caption="The two weighted curves cross at the MAP threshold. With equally likely bits it lies in the middle. If ones are more frequent, it moves to the left: weak evidence is then read as a one. The counters compare the errors of MAP with those of maximum likelihood." %}

For \\(p=0.2\\) and \\(\sigma=0.5\\) the threshold is \\(0.5+0.25\ln0.25=0.153\\). MAP makes 11.2 % errors, maximum likelihood (threshold 0.5) 15.9 %. The gain is largest when the noise is strong; with little noise (\\(\sigma\to0\\)) the threshold returns to the middle, and **the data overrule the prior**.

## Example: a normal prior is a regulariser

Linear model \\(\mathbf{y}\\) \\(=\mathbf{X}^T\mathbf{a}+\text{noise}\\) with noise variance \\(\sigma\_n^2\\), and a prior that the coefficients are small, \\(a\_k\sim\mathcal N(0,\sigma\_p^2)\\). The negative logarithm to be *minimised* is

$$
\frac{1}{2\sigma_n^2}\lVert\mathbf{y}-\mathbf{X}^T\mathbf{a}\rVert^2 + \frac{1}{2\sigma_p^2}\lVert\mathbf{a}\rVert^2 .
$$

This is regularised least squares with \\(\alpha=\sigma\_n^2/\sigma\_p^2\\). The \\(\alpha\\) that looked like a numerical trick in [3.2.2 MMSE and least squares](/learning/statistical-signal-processing/3-2-2-mmse-and-least-squares/) is a statement about prior knowledge.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The gyroscope offset is typically small: prior \\(\mathcal N(0,\,0.01^2)\\) in rad/s. The robot has only four samples at rest, with noise \\(\sigma=0.04\\) and average 0.02. ML says 0.02. MAP weighs: \\(\frac{0.0001}{0.0001+0.0016/4}\cdot0.02\\) \\(=0.2\cdot0.02\\) \\(=0.004\\) rad/s. Four noisy samples are weak evidence for an unusually large offset. After 400 samples the factor would be 0.96.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Contact or air? The force reading is normal around 589 N or 0 N, with \\(\sigma=150\\) N during fast motion. The foot is in contact 60 % of the time. The threshold is \\(294.5+\frac{150^2}{589}\ln\frac{0.4}{0.6}\\) \\(=279\\) N. If the step clock says that the foot should be in the air (contact only 5 %), the threshold rises to 407 N. Same sensor, same reading, a different decision, and a better one.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- MAP maximises likelihood × prior; the normalisation is not needed.
- Flat prior: MAP = ML. Normal prior: MAP = regularised least squares.
- The prior moves the threshold. Its influence fades as the data get better.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Three heads in three flips, with the prior \\(f(p)=6p(1-p)\\) for the chance of heads. Find the MAP estimate. (Maximise \\(p^3\cdot p(1-p)=p^4(1-p)\\): \\(\hat p=4/5\\) instead of the ML value 1.)
</div>
