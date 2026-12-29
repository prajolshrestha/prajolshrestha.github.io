---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2158
number: "2.3.8"
chapter: "2 Fundamentals of stochastic processes"
section: "2.3 Expected values"
title: "Correlation matrix of a process"
description: "Cut N neighbouring samples out of a signal, stack them, and all the matrix tools apply."
objectives:
  - "Form a random vector from the last N samples of a process"
  - "Write its correlation matrix with the autocorrelation function"
  - "Know which properties carry over"
---

So far the vector held different quantities. In signal processing it usually holds the **same signal at different times**. A filter with \\(N\\) taps sees exactly this vector.

## The sliding vector

$$
\mathbf{X}[k] = \big(X[k],\,X[k-1],\,\dots,\,X[k-N+1]\big)^T
$$

Its correlation matrix collects all products of two samples in the window:

$$
\mathbf{R}_{\mathbf{XX}}[k] = \mathcal{E}\{\mathbf{X}[k]\mathbf{X}^H[k]\}, \qquad \big[\mathbf{R}_{\mathbf{XX}}[k]\big]_{ij} = \mathcal{E}\{X[k-i]\,X^*[k-j]\} = R_{XX}[k-i,\,k-j],
$$

with \\(i,j=0,\dots,N-1\\). The function \\(R\_{XX}[k\_1,k\_2]\\) is the **autocorrelation**, which [2.6.2 Mean and correlation functions](/learning/statistical-signal-processing/2-6-2-expectations-of-processes/) treats in detail. The matrix may change with \\(k\\), because the statistics of the process may change with time.

It is still a matrix of the form \\(\mathcal{E}\\{\mathbf{X}\mathbf{X}^H\\}\\), so **all ten properties** of [2.3.7 Properties of correlation matrices](/learning/statistical-signal-processing/2-3-7-correlation-matrix-properties/) hold at every \\(k\\): Hermitian, positive semidefinite, real eigenvalues, and so on.

**Worked example.** Let \\(W[k]\\) be uncorrelated noise with power 1 and \\(X[k]=W[k]+0.5\,W[k-1]\\), a small echo. Then

$$
\mathcal{E}\{X[k]X[k]\} = 1+0.25 = 1.25, \qquad \mathcal{E}\{X[k]X[k-1]\} = 0.5\,\mathcal{E}\{W[k-1]^2\} = 0.5,
$$

and samples two or more steps apart share no noise value, so their correlation is 0. For \\(N=4\\):

$$
\mathbf{R}_{\mathbf{XX}} = \begin{pmatrix} 1.25 & 0.5 & 0 & 0 \\ 0.5 & 1.25 & 0.5 & 0 \\ 0 & 0.5 & 1.25 & 0.5 \\ 0 & 0 & 0.5 & 1.25 \end{pmatrix} .
$$

{% include learning_anim.liquid id="ssp-window" script="ssp-window" extra="ssp-core"
   caption="The window slides along the signal. Left: the products of the four samples inside it, different every time. Right: their average, which settles on the matrix above. Set the echo to 0 and only the diagonal remains." %}

The same number repeats along every diagonal, because the statistics here do not depend on time. That special and very common case (a *Toeplitz* matrix) is the topic of [2.8 Correlation matrices of WSS processes](/learning/statistical-signal-processing/2-8-toeplitz-matrices/).

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Suppose the wheel-speed error has a memory: neighbouring samples have correlation 0.8, two steps apart 0.64. For three samples

$$
\mathbf{R} = \sigma^2\begin{pmatrix} 1 & 0.8 & 0.64 \\ 0.8 & 1 & 0.8 \\ 0.64 & 0.8 & 1 \end{pmatrix} .
$$

The distance error is the sum of the three. Its variance is the sum of **all nine** entries, \\(7.48\,\sigma^2\\), not \\(3\sigma^2\\). Errors with a memory add up much faster.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
A filter over the last 64 samples of an acceleration signal needs a \\(64\times64\\) matrix with 4096 entries. If the statistics do not change with time, only 64 of them are different. While walking they do change, with the phase of the step, and one matrix per phase is needed.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Stack \\(N\\) neighbouring samples into a vector; its correlation matrix has the entries \\(R\_{XX}[k-i,k-j]\\).
- All properties of correlation matrices hold at every time \\(k\\).
- In general the matrix depends on \\(k\\). If it does not, it has equal values along its diagonals.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
For \\(X[k]=W[k]-W[k-1]\\) with white \\(W\\) of power 1, write the \\(3\times3\\) matrix. (2 on the diagonal, −1 next to it, 0 in the corners.)
</div>
