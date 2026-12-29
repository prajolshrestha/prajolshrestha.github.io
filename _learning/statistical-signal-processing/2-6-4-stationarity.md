---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2304
number: "2.6.4"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Stationarity"
description: "When the statistics do not care what time it is. What this gives, and how to spot when it is missing."
objectives:
  - "Define strict-sense and wide-sense stationary processes"
  - "Use the ACF of one variable and its properties"
  - "Give examples that are only one of the two"
---

If the rules of the game change all the time, yesterday's data are useless. Stationarity is the promise that the rules stay the same. The signal still changes; its **statistics** do not.

## Two versions of the promise

**Strict-sense stationary (SSS).** Every joint density of any order stays the same if you shift all times by the same amount:

$$
f_X(x_1,\dots,x_N;\,k_1+\kappa,\dots,k_N+\kappa) = f_X(x_1,\dots,x_N;\,k_1,\dots,k_N) \quad\text{for all } \kappa .
$$

**Wide-sense stationary (WSS).** Only first and second moments must keep the promise:

$$
m_X[k] = m_X \ \text{(constant)}, \qquad R_{XX}[k+\kappa,\,k] = R_{XX}[\kappa] \ \text{(depends only on the distance)} .
$$

SSS implies WSS (if the moments exist). The reverse does not hold, except for Gaussian processes, where mean and covariance fix everything.

Two processes are *jointly* WSS if both are WSS and also \\(R\_{XY}[k+\kappa,k]\\) \\(=R\_{XY}[\kappa]\\).

{% include learning_anim.liquid id="ssp-stationary" script="ssp-stationary" extra="ssp-core"
   caption="The orange line cuts the ensemble at one time k and moves on. In the stationary case the density at k never changes. The mean may drift, the spread may grow, or, hardest to see, only the rhythm changes: then the density at each k stays the same and only the correlation gives it away." %}

**WSS but not SSS.** Let \\(X[k]\\) be independent samples, \\(\mathcal N(0,1)\\) for even \\(k\\) and ±1 with equal chance for odd \\(k\\). Mean 0, variance 1, uncorrelated: WSS. But the density alternates between a bell and two spikes: not SSS.

A process that is stationary with independent samples is called **IID**: independent, identically distributed. It is strictly white noise plus a constant mean. White *Gaussian* WSS noise is always IID.

## Properties of R[κ] for WSS processes

1. **Even symmetry**: \\(R\_{XX}[-\kappa]\\) \\(=R\_{XX}^\ast [\kappa]\\). For real processes: the same to the left and to the right.
2. **Maximum at zero**: \\(\lvert R\_{XX}[\kappa]\rvert\le R\_{XX}[0]\\). Nothing resembles a signal more than itself without shift.
3. **Periodic processes have a periodic ACF** with the same period.
4. **Large distances**: if the process has no periodic part, samples far apart lose their link, and \\(R\_{XX}[\kappa]\to\lvert m\_X\rvert^2\\).
5. **Cross-correlation**: \\(R\_{XY}[-\kappa]\\) \\(=R\_{YX}^\ast [\kappa]\\). Its maximum can be anywhere, which is why it can measure delays.

*Proof of 2.* For any number \\(c\\),

$$
0 \le \mathcal{E}\{\lvert X[k+\kappa]-c\,X[k]\rvert^2\} = R[0] - 2\operatorname{Re}\{c^*R[\kappa]\} + \lvert c\rvert^2R[0] .
$$

Choose \\(c=R[\kappa]/R[0]\\) and it reads \\(R[0]-\lvert R[\kappa]\rvert^2/R[0]\ge0\\). Done.

**Worked example.** \\(X[k]=W[k]+0.5\,W[k-1]\\) with white \\(W\\) of variance 1: \\(m\_X=0\\), \\(R[0]=1.25\\), \\(R[\pm1]=0.5\\), all others 0. No \\(k\\) appears anywhere: WSS. The random walk of [2.6.2 Mean and correlation functions](/learning/statistical-signal-processing/2-6-2-expectations-of-processes/) has variance \\(k\sigma^2\\): not stationary.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Drive straight on an even floor: the *speed* error is stationary, the same statistics now and in a minute. The *position* error is the sum of all speed errors and grows forever: not stationary. Turn from tiles onto carpet, and even the speed error changes its statistics.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Standing still, the sway of the hip is close to stationary for minutes. Getting up from a chair is not: the loads, the noise of the motors, the vibrations are different in every phase. Walking is a special case in between, with statistics that repeat with each step. It has its own page, [2.6.5 Cyclostationary processes](/learning/statistical-signal-processing/2-6-5-cyclostationary/).
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- SSS: all densities survive a time shift. WSS: constant mean, and an ACF of the distance only.
- SSS ⇒ WSS; the reverse holds for Gaussian processes.
- \\(R[\kappa]\\) is even (conjugate symmetric) and has its maximum at 0.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Could this be the ACF of a real WSS process: \\(R[0]=1\\), \\(R[\pm1]=0.9\\), \\(R[\pm2]=0\\), otherwise 0? (Properties 1 and 2 hold, but the \\(3\times3\\) correlation matrix has the eigenvalue \\(1-0.9\sqrt2=-0.27\\). So no.)
</div>
