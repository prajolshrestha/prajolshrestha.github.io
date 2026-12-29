---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2401
number: "2.8.1"
chapter: "2 Fundamentals of stochastic processes"
section: "2.8 Correlation matrices for random processes"
title: "Innovations representations"
description: "Three ways to turn a correlated vector into an uncorrelated one, and what each of them is good for."
objectives:
  - "Decorrelate a vector with its eigenvectors"
  - "Whiten it completely (isotropic transform)"
  - "Decorrelate with a triangular matrix and read it as prediction"
---

Correlated samples repeat themselves. If \\(X\_2\\) is mostly predictable from \\(X\_1\\), sending both is wasteful. We look for a matrix \\(\mathbf{A}\\) such that the elements of \\(\mathbf{W}=\mathbf{A}\mathbf{X}\\) are uncorrelated. Each \\(W\_i\\) then carries only something new, an **innovation**.

There is not one solution but many. Our running example (zero mean; otherwise subtract it first):

$$
\mathbf{C} = \begin{pmatrix} 2.2 & 1.35 \\ 1.35 & 1.3 \end{pmatrix}, \qquad \det\mathbf{C} = 1.0375 .
$$

{% include learning_anim.liquid id="ssp-whiten" script="ssp-whiten" extra="ssp-core"
   caption="One correlated cloud, three ways to remove the correlation. Watch the moving axes. Turning alone (PCA) gives two different spreads. Turning and scaling gives a circle. The triangular way keeps the first coordinate and shears the second." %}

## 1. Turn: orthonormal eigenanalysis (PCA)

Use the eigenvectors from [2.3.7 Properties of correlation matrices](/learning/statistical-signal-processing/2-3-7-correlation-matrix-properties/): \\(\mathbf{W}=\mathbf{Q}^H\mathbf{X}\\). Then \\(\mathbf{C}\_{\mathbf{WW}}\\) \\(=\mathbf{Q}^H\mathbf{C}\mathbf{Q}\\) \\(=\boldsymbol{\Lambda}\\), diagonal.

- The variances of the \\(W\_i\\) are the eigenvalues, here 3.173 and 0.327. The new axes are turned by 35.8°.
- It is a pure rotation: lengths, angles, total power and determinant (\\(3.173\cdot0.327=1.0375\\)) stay the same. So does the Mahalanobis distance, now simply \\(\sum\_i\lvert w\_i\rvert^2/\lambda\_i\\).
- Normal in, normal out, and then the \\(W\_i\\) are even independent.

This is **principal component analysis**: \\(W\_1\\) is the direction with the most power.

## 2. Turn and scale: the isotropic transform

Divide each \\(W\_i\\) by its standard deviation as well: \\(\mathbf{Y}\\) \\(=\boldsymbol{\Lambda}^{-1/2}\mathbf{Q}^H\mathbf{X}\\). Then

$$
\mathbf{C}_{\mathbf{YY}} = \boldsymbol{\Lambda}^{-1/2}\boldsymbol{\Lambda}\boldsymbol{\Lambda}^{-1/2} = \mathbf{I} .
$$

- The cloud is round, all variances are 1: like a piece of stationary white noise. The operation is called **whitening**.
- The ordinary distance from the origin is now what the Mahalanobis distance was before.
- It is not unique: any further rotation of a round cloud leaves it round.

## 3. Predict and subtract: triangular decompositions

Every positive definite matrix can be written as \\(\mathbf{C}=\mathbf{L}\mathbf{D}\mathbf{L}^H\\) (**LDU**), with ones on the diagonal of the lower triangular \\(\mathbf{L}\\) and a diagonal \\(\mathbf{D}\\). Then \\(\mathbf{W}=\mathbf{L}^{-1}\mathbf{X}\\) has covariance \\(\mathbf{D}\\). Here

$$
\mathbf{L} = \begin{pmatrix} 1 & 0 \\ 0.614 & 1 \end{pmatrix}, \quad \mathbf{D} = \begin{pmatrix} 2.2 & 0 \\ 0 & 0.472 \end{pmatrix}, \quad
\begin{aligned} W_1 &= X_1 \\ W_2 &= X_2 - 0.614\,X_1 \end{aligned}
$$

Look at the last line. \\(0.614=1.35/2.2\\) is the slope of the best straight-line prediction of \\(X\_2\\) from \\(X\_1\\). So \\(W\_2\\) is the **prediction error**: what \\(X\_2\\) brings that \\(X\_1\\) did not already tell. If the elements are samples in the order of time, \\(W\_i\\) needs only \\(X\_1\\) to \\(X\_i\\), the present and the past: a **causal filter**.

The mirror image, \\(\mathbf{C}=\mathbf{U}\mathbf{D}\mathbf{U}^H\\) (**UDL**) with an upper triangular \\(\mathbf{U}\\), predicts from the later elements instead: an anticausal filter.

- \\(\det\mathbf{C}=\prod\_id\_i\\), here \\(2.2\cdot0.472=1.0375\\) again.
- The new axes are not at right angles, and the \\(W\_i\\) depend on the order of the elements.

## Which one?

| Method | variances | good for |
|---|---|---|
| orthonormal (PCA) | \\(\lambda\_i\\) | compression, seeing structure ([2.8.3 Discrete Karhunen-Loève transform](/learning/statistical-signal-processing/2-8-3-dklt/)) |
| isotropic | all 1 | normalising inputs, comparing distances |
| triangular (LDU) | prediction errors | real-time filters, linear prediction, Kalman filters |

**Rows are filters.** Each row of \\(\mathbf{A}\\) is a short filter applied to the signal, and the \\(N\\) rows together form a filter bank. For a stationary process it does not change over time.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Wheel speed errors with correlation \\(0.8^{\lvert\kappa\rvert}\\). For three samples in the order of time, \\(W\_1=X\_1\\), \\(W\_2=X\_2-0.8X\_1\\), \\(W\_3=X\_3-0.8X\_2\\): only the previous value matters. The variances are 1, 0.36, 0.36. So 64 % of the next error can be predicted and compensated. A Kalman filter does the same with every new measurement and calls \\(W\\) the innovation too.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
When squatting, hip, knee and ankle angles rise and fall together. The first principal component of the three might hold 95 % of the variance: "how deep is the squat". The other two are small corrections. PCA finds this coordinate by itself, and a robot that monitors the *small* components notices early when the joints no longer move as a team.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Many matrices remove correlation: rotation (PCA), rotation and scaling (whitening), triangular (prediction).
- \\(\det\mathbf{C}\\) = product of the new variances for PCA and LDU.
- LDU gives \\(W\_i\\) = what is new in \\(X\_i\\), given all earlier elements.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Do all three for \\(\mathbf{C}=\begin{pmatrix}1&0.8\\\\0.8&1\end{pmatrix}\\). (PCA: 1.8 and 0.2 along the two diagonals. Isotropic: divide by \\(\sqrt{1.8}\\) and \\(\sqrt{0.2}\\). LDU: \\(l=0.8\\), \\(\mathbf{D}\\) \\(=\operatorname{diag}(1,\,0.36)\\). Check: \\(1.8\cdot0.2=0.36\\).)
</div>
