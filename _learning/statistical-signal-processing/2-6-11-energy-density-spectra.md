---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2311
number: "2.6.11"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Energy density spectra"
description: "Pulses have energy instead of power. Their spectrum explains why codes and chirps make good measuring signals."
objectives:
  - "Define the energy density spectrum of a finite-energy signal"
  - "Move between autocorrelation and spectrum of a pulse"
  - "Explain why a wide spectrum gives a sharp correlation peak"
---

A click, a radar pulse, the bang of a foot on the floor: over in a moment. Their average power is 0, so we use the energy correlation \\(r\_{xx}[\kappa]\\) \\(=\sum\_k x[k+\kappa]x^\ast [k]\\) from [2.6.7 Time averages and deterministic signals](/learning/statistical-signal-processing/2-6-7-time-averages/).

## Definition

A finite-energy signal always has a Fourier transform, \\(X(e^{j\Omega})\\) \\(=\sum\_kx[k]e^{-j\Omega k}\\). The correlation is a convolution of \\(x[k]\\) with \\(x^\ast [-k]\\), so in the frequency domain it is a product:

$$
S_{xx}^{(E)}(e^{j\Omega}) = \sum_\kappa r_{xx}[\kappa]\,e^{-j\Omega\kappa} = X(e^{j\Omega})\,X^*(e^{j\Omega}) = \lvert X(e^{j\Omega})\rvert^2 .
$$

This is the **energy density spectrum**. No limits and no expectations are needed, one transform and a magnitude. Its area gives the energy:

$$
r_{xx}[0] = \sum_k\lvert x[k]\rvert^2 = \frac{1}{2\pi}\int_{-\pi}^{\pi}\lvert X(e^{j\Omega})\rvert^2\,\mathrm d\Omega .
$$

For two signals, \\(r\_{xy}[\kappa]\\) has the **cross-energy density spectrum** \\(X(e^{j\Omega})\,Y^\ast (e^{j\Omega})\\). This is also the fast way to compute correlations: transform both, multiply, transform back.

**Worked example.** \\(x[k]=0.5^k\\), \\(k\ge0\\): \\(X\\) \\(=\frac{1}{1-0.5e^{-j\Omega}}\\), so \\(\lvert X\rvert^2\\) \\(=\frac{1}{1.25-\cos\Omega}\\), from 4 at \\(\Omega=0\\) down to 0.44 at \\(\pi\\). The energy from [2.6.7 Time averages and deterministic signals](/learning/statistical-signal-processing/2-6-7-time-averages/) is \\(r\_{xx}[0]=4/3\\).

## Designing a good pulse

To measure a delay you want a pulse whose autocorrelation is a sharp spike. But a very short pulse carries little energy, since the transmitter has a limited amplitude. The way out: a **long pulse with a wide spectrum**.

{% include learning_plot.liquid id="ssp_barker_acf" caption="Both pulses last 13 samples and have energy 13. The plain pulse has a broad triangle as its autocorrelation. The coded pulse flips the sign of some samples in a clever pattern: the same peak of 13, one sample wide, and nothing else larger than 1." %}

{% include learning_plot.liquid id="ssp_barker_spectrum" caption="The reason, in the frequency domain. The plain pulse puts nearly all its energy at low frequencies. The code spreads it over the band, almost flat. A flat spectrum is the transform of a spike." %}

The chirp of the bat in [2.6.8 Applications of correlation functions](/learning/statistical-signal-processing/2-6-8-correlation-applications/) uses the same trick, and so do radar, GPS and mobile phones.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The sonar can only drive its transducer with a limited voltage. A single short ping has energy 1; the coded ping of 13 parts has energy 13. After correlation both have a peak one sample wide, but the coded one stands 13 times higher in energy, 11 dB above the same noise. It hears walls more than three times fainter in amplitude.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
A stiff foot hits the floor for 5 ms, a soft sole stretches the same impact to 20 ms. A pulse of length \\(T\\) has its energy mainly below \\(1/T\\): 200 Hz against 50 Hz. If the leg has a resonance at 80 Hz, the stiff foot rings it like a bell at every step, the soft one hardly does. Rubber soles are filters.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Energy density spectrum = \\(\lvert X(e^{j\Omega})\rvert^2\\) = transform of \\(r\_{xx}[\kappa]\\). Area over \\(2\pi\\) = energy.
- Cross version: \\(X\,Y^\ast \\), the fast way to correlate.
- Wide spectrum ⇔ sharp autocorrelation. Codes and chirps combine it with high energy.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Compute \\(r\_{xx}[\kappa]\\) for \\(x=(1,1,-1)\\). (Energy 3; \\(r[\pm1]=1\cdot1+(-1)\cdot1=0\\); \\(r[\pm2]=-1\\). It is the Barker code of length 3.)
</div>
