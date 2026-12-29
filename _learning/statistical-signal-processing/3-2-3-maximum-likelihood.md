---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3103
number: "3.2.3"
chapter: "3 Introduction to estimation theory"
section: "3.2 Classical parameter estimation"
title: "Maximum likelihood"
description: "Which parameters make the observed data most probable? The most widely used recipe in estimation."
objectives:
  - "Write down likelihood and log-likelihood"
  - "Derive the ML estimates for mean and variance of normal data"
  - "Explain why the ML variance is biased, and where N − 1 comes from"
---

You find wet footprints on the floor. Who was it? You ask for each person in the house: how probable would these prints be if it had been *them*? And you suspect the one for whom they are most probable. That is maximum likelihood.

## The likelihood function

Take the density of the data for given parameters, \\(f\_{\mathbf{X}}(\mathbf{x}\mid\boldsymbol{\phi})\\). Read it the other way: the data \\(\mathbf{x}\\) are fixed (you have measured them) and \\(\boldsymbol{\phi}\\) varies. As a function of \\(\boldsymbol{\phi}\\) it is called the **likelihood**. The ML estimate is where it is largest:

$$
\hat{\boldsymbol{\phi}}_{\text{ML}} = \arg\max_{\boldsymbol{\phi}} f_{\mathbf{X}}(\mathbf{x}\mid\boldsymbol{\phi}) .
$$

It is not a density in \\(\boldsymbol{\phi}\\) (its area is not 1) and it does not say how probable a parameter is. Only comparisons count.

For independent data the likelihood is a product of \\(N\\) factors. The logarithm turns it into a sum and leaves the maximum where it is. So one maximises the **log-likelihood** by setting its derivatives to zero:

$$
\frac{\partial}{\partial\phi_k}\sum_{i=1}^N \ln f_X(x_i\mid\boldsymbol{\phi}) = 0, \qquad k=1,\dots,K .
$$

{% include learning_anim.liquid id="ssp-mountain" script="ssp-mountain" extra="ssp-core"
   caption="Left: the likelihood as a mountain seen from above, over the two parameters mean and σ (dark is high). Each new observation reshapes it. The orange dot is the summit, the ML estimate; the green cross is the truth. Right: the normal density that belongs to the summit. More data make the mountain narrow and the estimate certain." %}

## Normal data: mean and variance

$$
\ln f = -\frac N2\ln(2\pi\sigma^2) - \frac{1}{2\sigma^2}\sum_{i=1}^N(x_i-m)^2 .
$$

Derivative with respect to \\(m\\): \\(\frac{1}{\sigma^2}\sum\_i(x\_i-m)\\) \\(=0\\). With respect to \\(\sigma^2\\): \\(-\frac{N}{2\sigma^2}+\frac{1}{2\sigma^4}\sum\_i(x\_i-m)^2\\) \\(=0\\). Therefore

$$
\hat m_{\text{ML}} = \frac1N\sum_{i=1}^Nx_i, \qquad \hat\sigma^2_{\text{ML}} = \frac1N\sum_{i=1}^N(x_i-\hat m_{\text{ML}})^2 .
$$

The old friends from [2.0 Basic statistics: describing data](/learning/statistical-signal-processing/2-0-basic-statistics/), now with a reason. Note that \\(m\\) appeared only in \\(\sum\_i(x\_i-m)^2\\): **for normal noise, maximum likelihood is least squares**. For Laplacian noise you would minimise \\(\sum\_i\lvert x\_i-m\rvert\\) and get the median.

## Why N − 1?

With the *true* mean, \\(\frac1N\sum(x\_i-m)^2\\) is unbiased. But we use \\(\hat m\\), which was fitted to the same data. Split:

$$
\sum_i(x_i-m)^2 = \sum_i(x_i-\hat m)^2 + N(\hat m-m)^2 .
$$

Take expectations: \\(N\sigma^2\\) \\(=\mathcal{E}\\{\sum\_i(X\_i-\hat M)^2\\}+N\cdot\frac{\sigma^2}{N}\\), so the sum with \\(\hat m\\) has mean \\((N-1)\sigma^2\\), and

$$
\mathcal{E}\{\hat\sigma^2_{\text{ML}}\} = \frac{N-1}{N}\,\sigma^2 .
$$

Too small by 20 % for \\(N=5\\). Dividing by \\(N-1\\) repairs it. The ML estimate is *asymptotically* unbiased: the bias disappears as \\(N\\) grows. This is typical: under mild conditions ML estimators are consistent and reach the Cramér-Rao bound for large \\(N\\), but for small \\(N\\) there is no guarantee.

## Vectors

For \\(N\\) independent normal vectors \\(\mathbf{x}\_i\\) with \\(K\\) elements the same steps give

$$
\hat{\mathbf{m}}_{\text{ML}} = \frac1N\sum_i\mathbf{x}_i, \qquad \hat{\mathbf{C}}_{\text{ML}} = \frac1N\sum_i(\mathbf{x}_i-\hat{\mathbf{m}})(\mathbf{x}_i-\hat{\mathbf{m}})^T .
$$

You need more than \\(K\\) vectors, or the estimated matrix is singular.

## Another density, same recipe

Waiting times with \\(f(x)=\lambda e^{-\lambda x}\\): \\(\ln f\\) \\(=N\ln\lambda-\lambda\sum\_ix\_i\\), derivative \\(\frac N\lambda-\sum\_ix\_i=0\\), so \\(\hat\lambda=1/\bar x\\). No new idea needed.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Two sensors measure the same wall. Sonar: 3.10 m, \\(\sigma=0.10\\) m. Laser: 3.00 m, \\(\sigma=0.02\\) m. The log-likelihood is a sum of two parabolas, and its maximum is the average weighted with \\(1/\sigma^2\\):

$$
\hat\phi = \frac{100\cdot3.10+2500\cdot3.00}{100+2500} = 3.004 \text{ m}, \qquad \sigma = \frac{1}{\sqrt{2600}} = 0.0196 \text{ m} .
$$

The better sensor dominates, but the poor one still helps a little.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The robot stumbles after 40, 10, 100 and 50 steps. With an exponential model the ML estimate is \\(\hat\lambda=1/\bar x=1/50\\): one stumble in 50 steps. After a software update: 200, 90 and 310 steps, so 1 in 200. Three numbers are not much, though. A confidence interval should go with it.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Likelihood: the density of the data, read as a function of the parameters. ML picks its maximum.
- Take the logarithm; set derivatives to zero. Normal data give the average and the (1/N) variance.
- ML = least squares for normal noise. It is good for large \\(N\\), possibly biased for small \\(N\\).
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
A coin shows \\(h\\) heads in \\(n\\) flips. The likelihood is \\(p^h(1-p)^{n-h}\\). Find \\(\hat p\_{\text{ML}}\\). What does it say after 3 flips with 3 heads, and do you believe it? (\\(h/n\\); \\(\hat p=1\\). No: here prior knowledge would help, see [3.3 Bayesian parameter estimation](/learning/statistical-signal-processing/3-3-bayesian-estimation/).)
</div>
