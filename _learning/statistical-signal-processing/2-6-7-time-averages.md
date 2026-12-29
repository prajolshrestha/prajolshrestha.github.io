---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2307
number: "2.6.7"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Time averages and deterministic signals"
description: "From expectation to multimeter: the formulas you really compute, for noise, for periodic signals and for pulses."
objectives:
  - "Compute mean, power, RMS and correlations as time averages"
  - "Separate power signals from energy signals"
  - "Choose the right length of the average for periodic signals"
---

This page collects the formulas that a measuring instrument uses.

## For ergodic processes

Replace every expectation by the overbar, the average over time:

| Quantity | Time average | In the lab |
|---|---|---|
| mean \\(m\_X\\) | \\(\overline{x[k]}\\) | DC value |
| power \\(\mathcal{E}\\{\lvert X\rvert^2\\}\\) | \\(\overline{\lvert x[k]\rvert^2}\\) | average power; its root is the **RMS** value |
| variance \\(\sigma\_X^{\lvert2\rvert}\\) | \\(\overline{\lvert x[k]-m\_X\rvert^2}\\) | AC power |
| ACF \\(R\_{XX}[\kappa]\\) | \\(\overline{x[k+\kappa]\,x^\ast [k]}\\) | correlator |
| CCF \\(R\_{XY}[\kappa]\\) | \\(\overline{x[k+\kappa]\,y^\ast [k]}\\) | correlator |

Whenever you read an RMS value from a meter, you silently assume that the signal is ergodic, at least for the duration of the measurement.

## For deterministic signals

The right-hand side makes sense for *any* signal, also one without any randomness. So we use the same formulas for deterministic signals with finite, non-zero average power, the **power signals**: constants, sines, periodic signals.

This does not turn a deterministic signal into a random process. A process with a single sample function has variance 0 across the ensemble. We borrow the formulas, not the interpretation.

**Periodic signals.** Averaging over exactly one period gives the exact result. But if the period is not a whole number of samples, no window fits exactly. Then take a long one: the error shrinks like \\(1/N\\).

{% include learning_anim.liquid id="ssp-meter" script="ssp-meter" extra="ssp-core"
   caption="Running averages of length N. For the sine with period 20 the curves hit the exact values after every full period. With a period of 20.7 samples they never fit exactly but get closer and closer. The decaying pulse has mean 0 and power 0 in the long run: an energy signal." %}

**Worked example.** \\(x[k]=0.5+\sin(2\pi k/20)\\). Mean 0.5. Power \\(0.25+\frac12=0.75\\) (the cross term averages to 0). RMS \\(\sqrt{0.75}=0.866\\), variance 0.5.

## Energy signals

A single pulse has power 0, because the finite energy is spread over infinite time. Drop the division by the length:

$$
r_{xx}[\kappa] = \sum_{k=-\infty}^{\infty} x[k+\kappa]\,x^*[k], \qquad r_{xy}[\kappa] = \sum_{k=-\infty}^{\infty} x[k+\kappa]\,y^*[k] .
$$

Now \\(r\_{xx}[0]\\) is the **energy**. The symmetries and the maximum at 0 are the same as before. The mean of an energy signal is always 0, so correlation and covariance are the same thing.

**Worked example.** \\(x[k]=0.5^k\\) for \\(k\ge0\\). For \\(\kappa\ge0\\):

$$
r_{xx}[\kappa] = \sum_{k=0}^\infty 0.5^{k+\kappa}\,0.5^k = 0.5^\kappa\sum_{k=0}^\infty 0.25^k = \tfrac43\cdot0.5^{\kappa} .
$$

With a finite recording the two definitions differ only by a factor. Which one is right depends on what you believe about the signal *outside* your recording: does it go on, or is it over?

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Battery planning needs the average motor *power* over a drive, so an RMS current: a power signal. A curb needs one short burst of *energy*: a single pulse of 1.5 A decaying with 0.95 per sample has \\(r\_{xx}[0]\\) \\(=2.25/(1-0.9025)\\) \\(=23.1\\) A². Asking for the average power of the curb makes no sense; it depends on how long you wait afterwards.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The force of steady walking is a power signal with period one stride. If the stride has 100.4 samples, do not average over 100. Averaging over 20 strides reduces the error by a factor of about 20. The impact of a single fall, on the other hand, is judged by its energy.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Ergodic: mean, power and correlations are averages over time. RMS is the root of the power.
- The same formulas serve deterministic power signals. For periodic ones, average over whole periods.
- Pulses have energy instead of power: sum without dividing.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Mean, power and RMS of the signal that repeats 2, 0, 0, 0? And the energy of a single block 2, 0, 0, 0? (0.5; 1; 1. Energy 4.)
</div>
