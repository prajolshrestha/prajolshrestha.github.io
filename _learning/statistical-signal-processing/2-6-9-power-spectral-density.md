---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2309
number: "2.6.9"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Power density spectrum of WSS processes"
description: "How the power of a random signal is spread over frequency: the Fourier transform of the ACF."
objectives:
  - "Define the power spectral density (PSD) and read power from it"
  - "Use its symmetry and positivity"
  - "Define cross-spectrum and coherence"
---

The spectrum of a noise recording is itself random; repeat the experiment and it looks different. What stays the same is how much **power** falls into each frequency band.

## Definition

For a (at least) WSS process the **power density spectrum**, or power spectral density (PSD), is the discrete-time Fourier transform of its autocorrelation:

$$
S_{XX}(e^{j\Omega}) = \sum_{\kappa=-\infty}^{\infty} R_{XX}[\kappa]\,e^{-j\Omega\kappa}, \qquad R_{XX}[\kappa] = \frac{1}{2\pi}\int_{-\pi}^{\pi} S_{XX}(e^{j\Omega})\,e^{j\Omega\kappa}\,\mathrm d\Omega .
$$

Set \\(\kappa=0\\) in the second formula and see why it deserves the name:

$$
\mathcal{E}\{\lvert X[k]\rvert^2\} = R_{XX}[0] = \frac{1}{2\pi}\int_{-\pi}^{\pi} S_{XX}(e^{j\Omega})\,\mathrm d\Omega .
$$

The area under the PSD, divided by \\(2\pi\\), is the total power.

{% include learning_anim.liquid id="ssp-acfpsd" script="ssp-acfpsd" extra="ssp-core"
   caption="One process, three views. The angle of the pole sets the rhythm: peaks in the ACF at every period, a hump in the PSD at that frequency. The radius sets the memory: close to 1, the ACF decays slowly and the hump is narrow and high." %}

A slow decay of the ACF means a narrow spectrum, a fast one a wide spectrum. Memory and bandwidth are two sides of one coin.

## Properties

- **Real**, because the ACF is conjugate symmetric. For real processes also **even**.
- **Never negative** (proof in [2.7 LTI systems and WSS processes](/learning/statistical-signal-processing/2-7-lti-systems/)). A function with negative values in its transform cannot be an ACF.
- **White noise** has \\(R[\kappa]\\) \\(=\sigma^2\delta[\kappa]\\), so \\(S=\sigma^2\\), constant. All frequencies equally strong, like white light. This says nothing about the density: coin flips and Gaussian noise have the same flat PSD.
- A **mean** \\(m\_X\\) adds \\(\lvert m\_X\rvert^2\\) to every ACF value, and so a line at \\(\Omega=0\\) to the PSD.
- For **cyclostationary** processes take the ACF averaged over one period and transform that.

**Worked example.** \\(X[k]=W[k]+0.5W[k-1]\\) with \\(R[0]=1.25\\) and \\(R[\pm1]=0.5\\):

$$
S_{XX}(e^{j\Omega}) = 1.25 + 0.5e^{-j\Omega} + 0.5e^{j\Omega} = 1.25+\cos\Omega .
$$

It falls from 2.25 at \\(\Omega=0\\) to 0.25 at \\(\Omega=\pi\\): a gentle low-pass. Its average over all frequencies is 1.25, the power.

## Two processes

The **cross-power density spectrum** \\(S\_{XY}\\) is the transform of \\(R\_{XY}[\kappa]\\). It is complex in general, with \\(S\_{YX}=S\_{XY}^\ast \\); its phase tells which process runs ahead at each frequency. It is 0 for orthogonal processes. Normalised, it becomes the **coherence**:

$$
\Gamma_{XY}(e^{j\Omega}) = \frac{S_{XY}(e^{j\Omega})}{\sqrt{S_{XX}(e^{j\Omega})\,S_{YY}(e^{j\Omega})}}, \qquad 0 \le \lvert\Gamma_{XY}\rvert^2 \le 1 .
$$

\\(\lvert\Gamma\_{XY}\rvert^2\\) is a squared correlation coefficient **per frequency**: 1 if \\(Y\\) follows from \\(X\\) through a linear filter, 0 if they have nothing in common there. For \\(Y=X+N\\) with independent noise,

$$
\lvert\Gamma_{XY}\rvert^2 = \frac{S_{XX}}{S_{XX}+S_{NN}} ,
$$

which is 0.75 at frequencies where the signal is three times stronger than the noise.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
A wheel with 0.5 m circumference at 0.5 m/s turns once per second. If it is slightly out of round, the speed signal has a peak at 1 Hz. Sampled at 10 Hz, that is \\(\Omega=2\pi\cdot1/10=0.2\pi\\). The slip noise is spread over all frequencies. One look at the PSD separates a mechanical fault from noise, and the fault frequency names the guilty part: wheel, gear or motor.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The hip acceleration sampled at 100 Hz shows peaks at 2 Hz (\\(\Omega=0.04\pi\\), the step rate), 4 Hz, 6 Hz and so on. Compute the coherence between motor current and joint motion: close to 1 at low frequencies, where the motor moves the joint; close to 0 above the bandwidth of the drive, where only noise is left. There is no point in controlling anything beyond.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- PSD = Fourier transform of the ACF. Its area over \\(2\pi\\) is the power.
- It is real and never negative. White means flat.
- Coherence is a correlation coefficient for each frequency.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(R\_{XX}[\kappa]\\) \\(=a^{\lvert\kappa\rvert}\\) with \\(a=0.5\\). Compute the PSD at \\(\Omega=0\\) and \\(\pi\\). (Geometric series: \\(S\\) \\(=\frac{1-a^2}{1-2a\cos\Omega+a^2}\\), so \\(\frac{0.75}{0.25}=3\\) and \\(\frac{0.75}{2.25}=\frac13\\).)
</div>
