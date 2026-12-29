---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2350
number: "2.7"
chapter: "2 Fundamentals of stochastic processes"
section: "2.7 Systems"
title: "LTI systems and WSS processes"
description: "What a filter does to mean, correlation and spectrum, and how noise reveals an unknown system."
objectives:
  - "Compute mean, ACF and PSD at the output of an LTI system"
  - "Use the cross-correlation between input and output"
  - "Identify an unknown system with noise, even when the measurement is disturbed"
---

Clap your hands in a church and you hear its impulse response. There is a more polite way: play soft noise for a minute and correlate. This page explains why that works.

The setting: a WSS process \\(X[k]\\) goes through a linear time-invariant system with impulse response \\(h[k]\\) and frequency response \\(H(e^{j\Omega})\\),

$$
Y[k] = \sum_{m=-\infty}^{\infty} h[m]\,X[k-m] .
$$

Every sample function is filtered in the usual way; the output is again WSS, because the system does not care about absolute time. What about the density? For a Gaussian input it is Gaussian; for strictly white input it tends to Gaussian ([2.6.3 White, Gaussian and unrelated processes](/learning/statistical-signal-processing/2-6-3-properties-of-processes/)); in other cases it is hard to compute. First and second moments are always easy.

## Mean

Exchange expectation and sum:

$$
m_Y = \sum_m h[m]\,\mathcal{E}\{X[k-m]\} = m_X\sum_m h[m] = m_X\,H(e^{j0}) .
$$

The mean is a constant signal, so it is multiplied by the gain at frequency 0.

## Correlations, step by step

Input against output first. Put the convolution into the definition:

$$
R_{YX}[\kappa] = \mathcal{E}\{Y[k+\kappa]X^*[k]\} = \sum_m h[m]\,R_{XX}[\kappa-m] = (h * R_{XX})[\kappa] .
$$

With the output in the second place the filter appears conjugated and mirrored, \\(R\_{XY}[\kappa]\\) \\(=h^\ast [-\kappa]\ast R\_{XX}[\kappa]\\). Apply both and you have the output ACF:

$$
R_{YY}[\kappa] = h[\kappa] * h^*[-\kappa] * R_{XX}[\kappa] .
$$

Convolutions become products of spectra:

$$
S_{YX} = H\,S_{XX}, \qquad S_{XY} = H^*\,S_{XX}, \qquad S_{YY} = \lvert H\rvert^2\,S_{XX} .
$$

{% include diagram.liquid name="ssp-lti-chain" alt="Signals are convolved with h, correlations first with the mirrored and then with the original h, and spectra are multiplied by the conjugate of H and by H" caption="The same system on three levels. The path through the middle (cross-correlation) keeps the phase of H; the complete path loses it." %}

**Power at the output**: \\(R\_{YY}[0]\\) \\(=\frac{1}{2\pi}\int\_{-\pi}^{\pi}\lvert H\rvert^2S\_{XX}\,\mathrm d\Omega\\). For white input of variance \\(\sigma^2\\):

$$
\sigma_Y^2 = \sigma^2\,\frac{1}{2\pi}\int_{-\pi}^{\pi}\lvert H(e^{j\Omega})\rvert^2\mathrm d\Omega = \sigma^2\sum_k\lvert h[k]\rvert^2 .
$$

**Why a PSD is never negative.** Let the filter pass only a very narrow band around some \\(\Omega\_0\\). The output power is \\(S\_{XX}(e^{j\Omega\_0})\\) times the (positive) width. A power cannot be negative, so neither can \\(S\_{XX}(e^{j\Omega\_0})\\). The proof also tells you what a PSD *is*: the power a narrow filter would let through.

**Worked example.** White noise with \\(\sigma^2=1\\) and \\(h=(1,\,0.5)\\). \\(\sigma\_Y^2=1+0.25=1.25\\) and \\(S\_{YY}\\) \\(=\lvert1+0.5e^{-j\Omega}\rvert^2\\) \\(=1.25+\cos\Omega\\). The same numbers as in [2.6.9 Power density spectrum of WSS processes](/learning/statistical-signal-processing/2-6-9-power-spectral-density/), now in one line.

## System identification

Feed the unknown system with white noise of variance 1. Then \\(R\_{XX}=\delta\\) and

$$
R_{YX}[\kappa] = h[\kappa] .
$$

**The cross-correlation is the impulse response.** Moreover, disturbances at the output do not matter in the long run:

{% include diagram.liquid name="ssp-sysid" alt="White noise enters an unknown system, noise N is added to its output, and the correlation of the disturbed output with the input gives the frequency response" caption="Noise N that is uncorrelated with X drops out of the cross-correlation." %}

With \\(Z[k]=Y[k]+N[k]\\) we get \\(R\_{ZX}=R\_{YX}+R\_{NX}=R\_{YX}\\). For an input that is not white, divide the spectra:

$$
H(e^{j\Omega}) = \frac{S_{ZX}(e^{j\Omega})}{S_{XX}(e^{j\Omega})} \qquad \text{wherever } S_{XX} \ne 0 .
$$

The condition makes sense: at a frequency you do not excite, you learn nothing.

{% include learning_anim.liquid id="ssp-lti" script="ssp-lti" extra="ssp-core"
   caption="White noise goes into a hidden filter. The cross-correlation of output and input (stems) grows into the true impulse response (rings). The output PSD takes on the shape of" %}

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
How does the robot respond to a speed command? Do not test with a step that bumps into the wall. Add a small random ±0.05 m/s to the normal commands during the drive, and correlate the measured speed with this known sequence. Out comes the impulse response of motor and wheel, for example a delay of 2 samples and then a decay. Bumps in the floor are uncorrelated with your sequence and average out.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The skull and the spine pass vibrations from the feet to the camera. Sole acceleration \\(X\\), camera acceleration \\(Z\\): \\(S\_{ZX}/S\_{XX}\\) is the frequency response of the body. A peak at 11 Hz shows a resonance. Walking alone excites mainly multiples of 2 Hz; in between \\(S\_{XX}\approx0\\), and the quotient is nonsense there. Check \\(S\_{XX}\\) (or the coherence) before you believe a peak.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(m\_Y=m\_XH(e^{j0})\\), \\(R\_{YX}=h\ast R\_{XX}\\), \\(S\_{YY}\\) \\(=\lvert H\rvert^2S\_{XX}\\).
- White noise in: the cross-correlation is the impulse response, even with noise added at the output.
- The output PSD keeps only \\(\lvert H\rvert\\). For the phase you need the cross-spectrum.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
White noise with variance 4 goes through the moving average \\(h\\) \\(=(\frac14,\frac14,\frac14,\frac14)\\). Find the output variance and \\(R\_{YY}[\kappa]\\). (\\(4\cdot4\cdot\frac1{16}=1\\); a triangle: \\(1,\frac34,\frac12,\frac14,0\\) for \\(\lvert\kappa\rvert=0,\dots,4\\).)
</div>
