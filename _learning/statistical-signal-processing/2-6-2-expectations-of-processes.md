---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2302
number: "2.6.2"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Mean and correlation functions"
description: "Averages across the ensemble: mean, autocorrelation and covariance as functions of time."
objectives:
  - "Compute the mean and the autocorrelation function of a simple process"
  - "Distinguish ACF, ACV, CCF and CCV"
  - "Use their symmetry and positive semidefiniteness"
---

The expectation averages over all outcomes at a fixed time, down through the pile of sample functions. It is an **ensemble average**, not an average over time.

## First-order quantities

$$
m_X[k] = \mathcal{E}\{X[k]\}, \qquad \mathcal{E}\{\lvert X[k]\rvert^2\} \ \text{(average power)}, \qquad \sigma_X^{\lvert2\rvert}[k] = \mathcal{E}\{\lvert X[k]-m_X[k]\rvert^2\} .
$$

They are those of [2.3.1 Moments of one random variable](/learning/statistical-signal-processing/2-3-1-moments/) and [2.3.6 Moments of complex variables](/learning/statistical-signal-processing/2-3-6-complex-variables/), one set for every \\(k\\). For complex processes use the absolute squares; \\(\mathcal{E}\\{X^2[k]\\}\\) is not a power.

## Two time instants

How much does the value at \\(k\_1\\) have to do with the value at \\(k\_2\\)? The **autocorrelation function** (ACF) and the **autocovariance function** (ACV) answer:

$$
R_{XX}[k_1,k_2] = \mathcal{E}\{X[k_1]\,X^*[k_2]\}, \qquad C_{XX}[k_1,k_2] = R_{XX}[k_1,k_2] - m_X[k_1]\,m_X^*[k_2] .
$$

For two processes there are the **cross-correlation** (CCF) and **cross-covariance** (CCV):

$$
R_{XY}[k_1,k_2] = \mathcal{E}\{X[k_1]\,Y^*[k_2]\}, \qquad C_{XY}[k_1,k_2] = R_{XY}[k_1,k_2] - m_X[k_1]\,m_Y^*[k_2] .
$$

{% include learning_anim.liquid id="ssp-twotimes" script="ssp-twotimes" extra="ssp-core"
   caption="The recipe as a picture. Cut the ensemble at k₁ and at k₂. Every sample function gives one point in the scatter plot. The correlation of that cloud is one value of the ACF below. As k₂ moves away from k₁ the cloud loses its tilt and the ACF falls." %}

## Properties

- **On the diagonal**: \\(R\_{XX}[k,k]\\) \\(=\mathcal{E}\\{\lvert X[k]\rvert^2\\}\ge0\\), the power.
- **Swapping the times conjugates**: \\(R\_{XX}[k\_1,k\_2]\\) \\(=R\_{XX}^\ast [k\_2,k\_1]\\) and \\(R\_{XY}[k\_1,k\_2]\\) \\(=R\_{YX}^\ast [k\_2,k\_1]\\).
- **Positive semidefinite**: for any times \\(k\_i\\) and numbers \\(a\_i\\),

$$
\sum_i\sum_j a_i\,a_j^*\,R_{XX}[k_i,k_j] = \mathcal{E}\Big\{\Big\lvert\sum_i a_iX[k_i]\Big\rvert^2\Big\} \ge 0 .
$$

It is [2.3.7 Properties of correlation matrices](/learning/statistical-signal-processing/2-3-7-correlation-matrix-properties/) again: the ACF is an endless correlation matrix. (It does not mean that every value of \\(R\_{XX}\\) is positive.)

**Worked examples.** The random slope \\(X[k]=Bk\\) with \\(\mathcal{E}\\{B^2\\}=1\\):

$$
R_{XX}[k_1,k_2] = \mathcal{E}\{B^2\}\,k_1k_2 = k_1k_2 .
$$

The random walk \\(X[k]=W[1]+\dots+W[k]\\) with uncorrelated \\(W\\) of variance \\(\sigma^2\\): the two sums share their first \\(\min(k\_1,k\_2)\\) terms, all others average out, so

$$
R_{XX}[k_1,k_2] = \sigma^2\min(k_1,k_2) .
$$

Neither depends only on the distance \\(k\_1-k\_2\\). Processes for which it does are the subject of [2.6.4 Stationarity](/learning/statistical-signal-processing/2-6-4-stationarity/).

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The heading error of a robot without a compass is a random walk with \\(\sigma=0.02\\) rad per step. After 25 steps the variance is \\(25\cdot0.0004=0.01\\) rad², after 100 steps 0.04 rad². The covariance between the two moments is \\(0.0004\cdot25=0.01\\), so the correlation coefficient is \\(0.01/\sqrt{0.01\cdot0.04}\\) \\(=0.5\\). A compass reading at \\(k=100\\) therefore also tells you something about where the robot was
heading at \\(k=25\\). This is the idea of smoothing: correcting the past.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Let \\(X[k]\\) be the left and \\(Y[k]\\) the right foot force, walking with two steps per second (one full stride per second, 100 samples). The CCF between "left now" and "right half a stride later" is large, because the right foot then does what the left foot did. If it drops, the robot has started to limp.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(m\_X[k]\\) and \\(R\_{XX}[k\_1,k\_2]\\) average over the ensemble, at fixed times.
- ACF minus the product of means is the ACV; two processes give CCF and CCV.
- The ACF is Hermitian and positive semidefinite, with the power on the diagonal.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X[k]=A+W[k]\\) with a random constant \\(A\\) (\\(\mathcal{E}\\{A\\}=0\\), variance 2) and independent white noise \\(W\\) of variance 1. Find \\(R\_{XX}[k\_1,k\_2]\\). (3 for \\(k\_1=k\_2\\), otherwise 2. The common \\(A\\) links all times.)
</div>
