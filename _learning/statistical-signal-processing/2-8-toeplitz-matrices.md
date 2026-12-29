---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2400
number: "2.8"
chapter: "2 Fundamentals of stochastic processes"
section: "2.8 Correlation matrices for random processes"
title: "Correlation matrices of WSS processes"
description: "Stationarity turns the correlation matrix into a Toeplitz matrix, and its eigenvalues lie between the extremes of the PSD."
objectives:
  - "Write the correlation matrix of a WSS process from its ACF"
  - "Relate the eigenvalues to the power spectral density"
  - "Judge the condition of the matrix"
---

In [2.3.8 Correlation matrix of a process](/learning/statistical-signal-processing/2-3-8-correlation-matrix-of-process/) we cut windows of \\(N\\) samples out of a signal and built correlation matrices. If the process is stationary, two good things happen.

## Toeplitz structure

The matrix no longer depends on \\(k\\), and its entry \\((i,j)\\) depends only on \\(j-i\\):

$$
\mathbf{R}_{\mathbf{XX}} = \begin{pmatrix}
R[0] & R[1] & R[2] & \cdots & R[N-1] \\
R[1]^* & R[0] & R[1] & \cdots & R[N-2] \\
R[2]^* & R[1]^* & R[0] & \cdots & R[N-3] \\
\vdots & & & \ddots & \vdots \\
R[N-1]^* & R[N-2]^* & \cdots & & R[0]
\end{pmatrix}
$$

Equal values along every diagonal: a **Toeplitz** matrix. \\(N\\) numbers instead of \\(N^2\\). There are fast algorithms (Levinson-Durbin) that solve equations with such matrices in about \\(N^2\\) instead of \\(N^3\\) steps.

## Eigenvalues and spectrum

Take a unit eigenvector \\(\mathbf{q}\_i\\) and use it as the coefficients of a filter with frequency response \\(Q\_i(e^{j\Omega})\\). The output power is \\(\mathbf{q}\_i^H\mathbf{R}\mathbf{q}\_i\\) \\(=\lambda\_i\\) on the one hand, and an integral over the PSD ([2.7 LTI systems and WSS processes](/learning/statistical-signal-processing/2-7-lti-systems/)) on the other:

$$
\lambda_i = \frac{1}{2\pi}\int_{-\pi}^{\pi} S_{XX}(e^{j\Omega})\,\lvert Q_i(e^{j\Omega})\rvert^2\,\mathrm d\Omega, \qquad \frac{1}{2\pi}\int_{-\pi}^{\pi}\lvert Q_i\rvert^2\,\mathrm d\Omega = 1 .
$$

So \\(\lambda\_i\\) is a **weighted average of the PSD**. An average lies between the smallest and the largest value:

$$
\min_\Omega S_{XX}(e^{j\Omega}) \;\le\; \lambda_i \;\le\; \max_\Omega S_{XX}(e^{j\Omega}) .
$$

{% include learning_anim.liquid id="ssp-eigpsd" script="ssp-eigpsd" extra="ssp-core"
   caption="Left: the PSD of a process with correlation a between neighbours. Right: the eigenvalues of its N × N matrix, one column of dots per N. They always stay between the two dashed lines, and with growing N they fill the whole range." %}

## Eigenvalue spread

The **condition number** \\(\chi\\) \\(=\lambda\_{\max}/\lambda\_{\min}\\) tells how much errors are magnified when you solve equations with \\(\mathbf{R}\\). From the bounds,

$$
\chi = \frac{\lambda_{\max}}{\lambda_{\min}} \;\le\; \frac{\max S_{XX}}{\min S_{XX}} .
$$

White noise has \\(\chi=1\\), the best possible. The more "coloured" the process, the worse.

**Worked example.** \\(R[\kappa]\\) \\(=a^{\lvert\kappa\rvert}\\) has the PSD \\(\frac{1-a^2}{1-2a\cos\Omega+a^2}\\) between \\(\frac{1-a}{1+a}\\) and \\(\frac{1+a}{1-a}\\). The bound on the spread is \\(\big(\frac{1+a}{1-a}\big)^2\\): 32 for \\(a=0.7\\) and 361 for \\(a=0.9\\). For \\(a=0.7\\) and \\(N=30\\) the actual spread is 30, close to the limit.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The robot learns to cancel motor noise with an adaptive filter, using the simplest method (LMS). The time to learn grows with the eigenvalue spread of the input. With white test noise (\\(\chi=1\\)) it learns in seconds. With the real hum of the motor, concentrated at a few frequencies, \\(\chi\\) may be several hundred, and it seems to never finish.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
To predict the hip motion from the last 30 samples at 1000 Hz you need \\(\mathbf{R}^{-1}\\). Neighbouring samples are almost equal, the PSD at high frequencies is almost 0, and so is the smallest eigenvalue: the inverse blows up small measurement errors. Sampling at 100 Hz, or adding a small constant to the diagonal ([3.2.2 MMSE and least squares](/learning/statistical-signal-processing/3-2-2-mmse-and-least-squares/)), cures it.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- WSS: the correlation matrix is Toeplitz and does not depend on time.
- Every eigenvalue is a weighted average of the PSD, so it lies between its minimum and maximum.
- Flat spectrum: good condition. Peaky spectrum: bad condition.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
For \\(R[0]=1.25\\), \\(R[\pm1]=0.5\\) compute the eigenvalues for \\(N=2\\) and compare with the range of the PSD \\(1.25+\cos\Omega\\). (1.75 and 0.75, inside \\([0.25,\,2.25]\\). For \\(N=4\\): 2.06, 1.56, 0.94, 0.44.)
</div>
