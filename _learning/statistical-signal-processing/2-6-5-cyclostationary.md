---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2305
number: "2.6.5"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Cyclostationary processes"
description: "Statistics that repeat: footsteps, seasons, engines, bit clocks."
objectives:
  - "Define strict-sense and wide-sense cyclostationary processes"
  - "Show that a random start phase makes them stationary"
  - "Compare a sine with random amplitude to a sine with random phase"
---

The temperature at noon is not stationary over the year. But every July looks like the July before. Many machines behave like this: the statistics change with time, and they **repeat**.

## Definition

A process is **cyclostationary** with period \\(M\\) if its statistics survive shifts by whole periods \\(\lambda M\\), but not necessarily other shifts. Strict sense: all joint densities. Wide sense (WSCS), for every integer \\(\lambda\\):

$$
m_X[k+\lambda M] = m_X[k], \qquad R_{XX}[k_1+\lambda M,\,k_2+\lambda M] = R_{XX}[k_1,k_2] .
$$

So there is one mean and one variance **per phase**, \\(M\\) of each. In general such a process is not stationary.

{% include learning_anim.liquid id="ssp-walker" script="ssp-walker" extra="ssp-core"
   caption="A humanoid walks at two steps per second; the hip sensor delivers 100 samples per second. Fold the recording with the step period of 50 samples: every phase of the step has its own mean and its own spread. The spread is largest at the impact of the foot. Fold it with the wrong period and the pattern washes out." %}

## Forget the start time and it becomes stationary

Suppose you switch on your recorder at a random moment: \\(\tilde X[k]=X[k-\Delta]\\), where \\(\Delta\\) is uniform on \\(0,\dots,M-1\\) and independent of \\(X\\). Then \\(\tilde X\\) is stationary. Its statistics are averages over one period:

$$
m_{\tilde X} = \frac1M\sum_{k=0}^{M-1} m_X[k], \qquad R_{\tilde X\tilde X}[\kappa] = \frac1M\sum_{k=0}^{M-1} R_{XX}[k+\kappa,\,k] .
$$

(Use the law of total expectation: average with \\(\Delta\\) fixed, then over \\(\Delta\\); every phase is equally likely.) The process did not change, only your **knowledge of the clock**. If you know the phase, use it. If you throw it away, you get a stationary model with a larger variance.

## Two sines

**Random amplitude.** \\(X[k]=A\cos(\Omega\_0k)\\) with \\(A\\) uniform on \\([0,A\_0]\\). The clock is fixed, so

$$
m_X[k] = \tfrac{A_0}{2}\cos\Omega_0k, \qquad R_{XX}[k_1,k_2] = \tfrac{A_0^2}{3}\cos\Omega_0k_1\,\cos\Omega_0k_2, \qquad \sigma_X^2[k] = \tfrac{A_0^2}{12}\cos^2\Omega_0k .
$$

All of them change with time and repeat (if \\(2\pi/\Omega\_0\\) is rational): cyclostationary. At the zero crossings the variance is 0, because every sample function crosses there.

**Random phase.** \\(X[k]=A\cos(\Omega\_0k+\Phi)\\) with fixed \\(A\\) and \\(\Phi\\) uniform on \\([0,2\pi)\\). The mean is 0, and with \\(\cos\alpha\cos\beta\\) \\(=\frac12[\cos(\alpha-\beta)+\cos(\alpha+\beta)]\\) the second term averages out:

$$
R_{XX}[k_1,k_2] = \tfrac{A^2}{2}\cos\big(\Omega_0(k_1-k_2)\big) .
$$

Only the distance counts: wide-sense stationary. Every sample function is still a perfect sine.

{% include learning_anim.liquid id="ssp-acf3d" script="ssp-acf3d" extra="ssp-core" engine3d=true
   caption="The ACF as a landscape over the two times. Random amplitude: an egg box, high only at certain times. Random phase: a corrugated roof, level along the diagonal, which is what stationary looks like. The orange marker walks along a line of constant lag and shows the difference." %}

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
A flat spot on the wheel hits the floor once per turn. With a circumference of 0.5 m, 0.5 m/s and 100 samples per second, the vibration is cyclostationary with \\(M=100\\). Average the recording over many turns, phase by phase: random noise shrinks, the flat spot stays and shows its *angle* on the wheel.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
With one variance for the whole gait, an alarm must tolerate the violent impact phase, and misses small faults in the calm swing phase. With one mean and variance per phase (50 of each here) the same data give a much sharper alarm. The robot knows its own step clock, so this information is free.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Cyclostationary: mean and ACF repeat with period \\(M\\); one set of statistics per phase.
- With a uniformly random start phase it becomes stationary, with period-averaged statistics.
- Sine with random amplitude: cyclostationary. Sine with random phase: WSS with \\(R[\kappa]\\) \\(=\frac{A^2}{2}\cos\Omega\_0\kappa\\).
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X[k]=c[k]\,W[k]\\) with white \\(W\\) (variance 1) and \\(c[k]\\) alternating between 1 and 3. What is the variance per phase, and what remains after phase randomisation? (1 and 9; a white stationary process with variance 5.)
</div>
