---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2308
number: "2.6.8"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Applications of correlation functions"
description: "Find a tone buried in noise, and measure a delay, a distance or a direction."
objectives:
  - "Detect a periodic signal in strong noise from the ACF"
  - "Measure a delay with the peak of the cross-correlation"
  - "Know the limits: sampling grid, periodic signals, finite recordings"
---

Correlation is the workhorse of measurement. Two applications explain most of the others.

## The basic correlator

In practice you have a finite recording of \\(N\\) samples and estimate

$$
\widehat R_{XY}[\kappa] = \frac1N\sum_{k=0}^{N-1} x[k+\kappa]\,y[k] .
$$

It relies on ergodicity, and its random error shrinks with \\(1/\sqrt N\\). That error is the price for the "vanishing" terms below: they only vanish in the long run.

## A periodic signal in noise

Observe \\(Y[k]=X[k]+N[k]\\) with a periodic \\(X\\) and zero-mean noise \\(N\\) that is uncorrelated with it. The cross terms vanish, so

$$
R_{YY}[\kappa] = R_{XX}[\kappa] + R_{NN}[\kappa] .
$$

The noise has no period, so \\(R\_{NN}[\kappa]\to0\\) for large \\(\kappa\\). White noise is gone already at \\(\kappa=1\\). \\(R\_{XX}\\) is periodic and **never dies out**. Look at large lags and only the hidden signal is left.

{% include learning_anim.liquid id="ssp-tone" script="ssp-tone" extra="ssp-core"
   caption="A sine with power 0.5 in noise with variance 10: the noise is 20 times stronger, and nothing can be seen in the recording. In the measured autocorrelation the sine grows out of the noise floor as the recording gets longer." %}

Here the signal-to-noise ratio is \\(10\log\_{10}(0.5/10)=-13\\) dB. After 200,000 samples the error of the ACF is about 0.022, against a sine of amplitude 0.5. You find the period and the power, but not the phase: the ACF has forgotten it.

## Measuring a delay

Two sensors receive the same signal \\(U\\), one of them later by \\(\kappa\_0\\) samples, each with its own noise:

$$
X[k] = U[k] + N_1[k], \qquad Y[k] = \alpha\,U[k-\kappa_0] + N_2[k] .
$$

If the noises are uncorrelated with \\(U\\) and with each other, only one term survives:

$$
R_{YX}[\kappa] = \alpha\,R_{UU}[\kappa-\kappa_0] .
$$

It is the ACF of \\(U\\), shifted. Its maximum sits at \\(\kappa=\kappa\_0\\). **Find the peak and you have the delay.**

{% include learning_anim.liquid id="ssp-bat" script="ssp-bat" extra="ssp-core"
   caption="The master of this method. A bat sends a short falling chirp and correlates the echo with it. The echo itself is hidden in noise, but the correlation has a sharp peak at the right delay. More noise, or a shorter call, and sooner or later the wrong peak wins." %}

A signal with a narrow \\(R\_{UU}\\) is best, that is, one with a large bandwidth: noise, chirps, codes. From delay to distance: multiply by the wave speed (and divide by 2 if the signal went there and back). From delay to direction: use two receivers.

## What can go wrong

- **Sampling grid.** The true delay is rarely a whole number of samples. Interpolate around the peak, or sample faster.
- **Periodic signals.** The peaks repeat with the period, and you cannot tell which one is right. If the period is not a whole number of samples, the highest peak may even be a wrong one.
- **Short recordings.** The noise terms have not averaged out yet and may produce the highest peak.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
A sonar at 100,000 samples per second, a wall at 3 m. The echo returns after \\(2\cdot3/343=17.5\\) ms, 1749 samples. One sample more or less means \\(343\cdot10^{-5}/2=1.7\\) mm. Without the correlation, a simple threshold on the noisy echo would be off by centimetres.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Somebody calls the robot. Its two microphones are 18 cm apart. The cross-correlation at 48,000 samples per second peaks at 10 samples, 0.208 ms, so one path is \\(343\cdot0.000208=7.1\\) cm longer. The angle follows from \\(\sin\alpha=7.1/18\\): \\(\alpha=23°\\). The robot turns its head, as you would.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Periodic signals survive in the ACF at large lags, noise does not.
- The peak of the CCF marks the delay. Delay gives distance and direction.
- A sharp peak needs bandwidth; a reliable one needs a long recording.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Two microphones 1 m apart, 8000 samples per second. What is the largest possible delay in samples, and how many different directions can you tell apart without interpolation? (\\(1/343\cdot8000=23.3\\) samples, so lags −23 to 23: 47.)
</div>
