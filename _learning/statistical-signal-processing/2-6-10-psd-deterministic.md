---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2310
number: "2.6.10"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Power spectra of deterministic signals"
description: "Periodic signals put all their power into separate lines."
objectives:
  - "Apply the PSD to deterministic power signals"
  - "Compute the line powers of a periodic signal"
  - "See what the PSD keeps and what it forgets"
---

A sine or a square wave is not random at all, but it has average power, and we want to know at which frequencies. No new theory is needed: take the ACF from [2.6.7 Time averages and deterministic signals](/learning/statistical-signal-processing/2-6-7-time-averages/), computed as a time average, and transform it.

$$
S_{xx}(e^{j\Omega}) = \sum_\kappa R_{xx}[\kappa]\,e^{-j\Omega\kappa}, \qquad R_{xx}[\kappa] = \overline{x[k+\kappa]\,x^*[k]} .
$$

The same works for two power signals \\(x\\) and \\(y\\) with \\(R\_{xy}\\), giving the cross-power density spectrum.

## Periodic signals: lines

A signal with period \\(N\\) is a sum of \\(N\\) exponentials (its discrete Fourier series):

$$
x[k] = \sum_{\nu=0}^{N-1} c_\nu\,e^{j2\pi\nu k/N}, \qquad c_\nu = \frac1N\sum_{k=0}^{N-1} x[k]\,e^{-j2\pi\nu k/N} .
$$

Put this into the time average. Products of two *different* exponentials average to 0 over a period, so only equal ones survive:

$$
R_{xx}[\kappa] = \sum_{\nu=0}^{N-1}\lvert c_\nu\rvert^2\,e^{j2\pi\nu\kappa/N} .
$$

The ACF has the same period and the same frequencies, with coefficients \\(\lvert c\_\nu\rvert^2\\). In the PSD each term is a Dirac impulse of weight \\(2\pi\lvert c\_\nu\rvert^2\\) at \\(\Omega=2\pi\nu/N\\): a **line spectrum**. At \\(\kappa=0\\) this gives **Parseval's theorem**: the average power is the sum of the line powers, \\(\sum\_\nu\lvert c\_\nu\rvert^2\\).

**Sine.** \\(x[k]\\) \\(=A\cos(\Omega\_0k+\varphi)\\) has two lines at \\(\pm\Omega\_0\\) with power \\(A^2/4\\) each, together \\(A^2/2\\). The phase \\(\varphi\\) is gone. Compare with [2.6.5 Cyclostationary processes](/learning/statistical-signal-processing/2-6-5-cyclostationary/): it is exactly the spectrum of the sine with *random* phase.

**Square wave.** One period: \\(1,1,1,1,-1,-1,-1,-1\\).

{% include learning_plot.liquid id="ssp_square_lines" caption="Line powers of the square wave with period 8. The even lines are empty because the second half of the period is the negative of the first. Lines 5 and 7 are the mirror images of 3 and 1 (negative frequencies)." %}

Lines 1 and 7 (the fundamental) hold 85 % of the power, lines 3 and 5 the remaining 15 %.

## What is lost

All signals with the same \\(\lvert c\_\nu\rvert\\) have the same PSD, whatever their phases. A square wave and a strange wiggle can share one spectrum. The PSD tells how much power is where. It does not tell the shape.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The motor is driven by a pulsed voltage with period \\(T\\). Averaging shows the mean voltage (line at 0), which moves the wheel. All other lines are at multiples of \\(1/T\\) and only heat the motor and whistle. Choose \\(1/T\\) above 20 kHz, and nobody hears them.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The vertical foot force in steady walking is almost periodic. Its mean plus the first few lines of the step rate describe it to within a few percent of the power. So a gait can be stored as a handful of numbers per joint. But the *phases* between the joints must be stored as well: with the right line powers and wrong phases, the robot falls.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Take the ACF as a time average and transform it: the PSD of a deterministic power signal.
- Periodic signals have lines at multiples of \\(2\pi/N\\) with powers \\(\lvert c\_\nu\rvert^2\\), which add up to the total power.
- The phases, and with them the shape, are lost.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(x[k]\\) repeats 1, 0. Find \\(c\_0\\), \\(c\_1\\), the line powers, and check Parseval. (\\(c\_0=c\_1=\frac12\\), powers \\(\frac14\\) and \\(\frac14\\), sum \\(\frac12\\) = average of 1 and 0.)
</div>
