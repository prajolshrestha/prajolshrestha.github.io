---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2306
number: "2.6.6"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Ergodicity"
description: "When is one long recording as good as a thousand short ones?"
objectives:
  - "Define ergodicity and say what it is needed for"
  - "Give a stationary process that is not ergodic"
  - "Estimate how long you must record"
---

All our expectations average over the ensemble. But you have **one** robot, **one** patient, **one** recording. Can you average over time instead?

## Definition

A stationary process is **ergodic** if the time averages of (almost) every single sample function are equal to the ensemble averages. With an overbar for the time average:

$$
\overline{x[k]} = \lim_{N\to\infty}\frac{1}{2N+1}\sum_{k=-N}^{N} x[k] \;=\; m_X \quad\text{with probability 1,}
$$

and in the same way for powers, correlations and all other moments. (Often one only asks for this up to second order.) Two processes are jointly ergodic if their cross-moments can be found this way as well.

**Ergodic implies stationary.** A time average is one number for all times. If the ensemble mean changed with \\(k\\), they could not be equal.

**Stationary does not imply ergodic.** Every sample function must, in the long run, visit everything the ensemble has to offer:

{% include learning_anim.liquid id="ssp-ergodic" script="ssp-ergodic" extra="ssp-core"
   caption="Top: five recordings. Bottom: their running time averages. In the ergodic case all of them end at the ensemble mean. In the second case each recording has its own constant offset: perfectly stationary, but no recording ever learns about the others. In the third case the averages do converge, only very slowly." %}

The second case is \\(X[k]=A+W[k]\\) with a random constant \\(A\\). The time average gives the value of \\(A\\) in *this* recording, not its ensemble mean.

## How long is long enough?

The time average over \\(N\\) samples is a random variable. For a process with neighbour correlation \\(a\\) (ACF \\(\sigma^2a^{\lvert\kappa\rvert}\\)) its variance is, for large \\(N\\),

$$
\operatorname{var}(\overline{X}_N) \approx \frac{\sigma^2}{N}\cdot\frac{1+a}{1-a} .
$$

The last factor says how many samples it takes to get one *new* piece of information. For \\(a=0.8\\) it is 9: 600 samples are worth 67 independent ones, and the standard deviation of the average is \\(0.12\,\sigma\\). For \\(a=0.985\\) it is 132, and 600 samples are worth fewer than 5.

## In practice

For real processes ergodicity can almost never be proven. It is an **assumption** that you make, and should be able to defend: is my recording long compared with the memory of the process? Does it contain all operating conditions?

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
One hour of recordings from one robot, in one building. The gyroscope of *this* robot has a constant offset of 0.01 rad/s that came with it from the factory. Averaging longer finds this offset ever more exactly, but says nothing about the spread of offsets across all robots of the series. For that you need many robots: an ensemble.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
To learn the noise of a joint sensor, let the robot stand still for a minute: ergodic is a fair assumption. To learn the forces of walking, one minute of steady walking on a flat floor is not enough, however precise the averages are. Stairs, grass and turns never appear in it.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Ergodic: averages over time in one recording equal averages over the ensemble.
- Ergodic ⇒ stationary, not the other way round. A random constant offset is the standard counterexample.
- Correlated samples count less: \\(N\\) samples are worth about \\(N\frac{1-a}{1+a}\\) independent ones.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Is the sine with random phase of [2.6.5 Cyclostationary processes](/learning/statistical-signal-processing/2-6-5-cyclostationary/) ergodic in mean and ACF? And with random amplitude *and* random phase? (Yes: the time averages are 0 and \\(\frac{A^2}{2}\cos\Omega\_0\kappa\\). No: the power \\(A^2/2\\) then differs from recording to recording.)
</div>
