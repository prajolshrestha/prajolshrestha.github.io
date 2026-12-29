---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2155
number: "2.3.5"
chapter: "2 Fundamentals of stochastic processes"
section: "2.3 Expected values"
title: "Moments of real random vectors"
description: "Mean vectors and the two matrices that hold all second-order information."
objectives:
  - "Collect many random variables into one vector"
  - "Build the correlation matrix and the covariance matrix"
  - "Read every entry of a covariance matrix"
---

With 3 variables there are 3 variances and 3 covariances; with 28 there are 28 and 378. Matrices keep them in order.

## Mean vector

Stack the variables into a column, \\(\mathbf{X}=(X\_1,\dots,X\_N)^T\\). The expectation of a vector is taken element by element:

$$
\mathbf{m}_{\mathbf{X}} = \mathcal{E}\{\mathbf{X}\} = \big(\mathcal{E}\{X_1\},\dots,\mathcal{E}\{X_N\}\big)^T .
$$

Higher moments of the elements, \\(\mathcal{E}\\{X\_i^n\\}\\), can be stacked the same way.

## Correlation and covariance matrix

To catch the links *between* the elements, multiply a column by a row. That gives a matrix of all products:

$$
\mathbf{R}_{\mathbf{XX}} = \mathcal{E}\{\mathbf{X}\mathbf{X}^T\}, \qquad \big[\mathbf{R}_{\mathbf{XX}}\big]_{ij} = \mathcal{E}\{X_iX_j\} .
$$

Subtract the means first and you have the **covariance matrix**:

$$
\mathbf{C}_{\mathbf{XX}} = \mathcal{E}\{(\mathbf{X}-\mathbf{m})(\mathbf{X}-\mathbf{m})^T\} = \mathbf{R}_{\mathbf{XX}} - \mathbf{m}\,\mathbf{m}^T .
$$

How to read it:

$$
\mathbf{C}_{\mathbf{XX}} = \begin{pmatrix} \sigma_1^2 & C_{12} & \cdots \\ C_{12} & \sigma_2^2 & \cdots \\ \vdots & \vdots & \ddots \end{pmatrix}
\qquad \begin{aligned} &\text{diagonal: how much each one varies} \\ &\text{off the diagonal: how pairs vary together} \end{aligned}
$$

A **diagonal** covariance matrix means that all elements are uncorrelated.

{% include learning_anim.liquid id="ssp-covlive" script="ssp-ellipse" extra="ssp-core"
   caption="The measured covariance matrix of a two-dimensional cloud, filling up sample by sample. Change σ₁ and σ₂ and watch the diagonal; change ρ and watch the other two numbers, which are always equal, together with the tilt of the cloud." %}

**Worked example.** The two microphones of [2.3.4 Correlation and covariance](/learning/statistical-signal-processing/2-3-4-joint-moments/) now also have offsets, \\(\mathbf{m}=(1,2)^T\\). Then

$$
\mathbf{C} = \begin{pmatrix} 1.25 & 1 \\ 1 & 1.25 \end{pmatrix}, \quad
\mathbf{m}\mathbf{m}^T = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}, \quad
\mathbf{R} = \mathbf{C}+\mathbf{m}\mathbf{m}^T = \begin{pmatrix} 2.25 & 3 \\ 3 & 5.25 \end{pmatrix} .
$$

The off-diagonal 3 in \\(\mathbf{R}\\) mixes a true link (1) with the product of the offsets (2). To judge how signals are related, look at \\(\mathbf{C}\\).

## Two different vectors

For \\(\mathbf{X}\\) with \\(N\\) elements and \\(\mathbf{Y}\\) with \\(M\\) elements the cross matrices are \\(N\times M\\):

$$
\mathbf{R}_{\mathbf{XY}} = \mathcal{E}\{\mathbf{X}\mathbf{Y}^T\}, \qquad \mathbf{C}_{\mathbf{XY}} = \mathbf{R}_{\mathbf{XY}} - \mathbf{m}_{\mathbf{X}}\,\mathbf{m}_{\mathbf{Y}}^T, \qquad \mathbf{C}_{\mathbf{YX}} = \mathbf{C}_{\mathbf{XY}}^T .
$$

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
After 10 s of blind driving at 0.5 m/s, the state \\((x,y,\theta)\\) has roughly this error covariance (in m², m·rad, rad²):

$$
\mathbf{C} = \begin{pmatrix} 0.09 & 0 & 0 \\ 0 & 0.33 & 0.10 \\ 0 & 0.10 & 0.04 \end{pmatrix}
$$

Read it line by line: 0.30 m forward error, 0.58 m sideways, 0.2 rad (11°) heading; sideways and heading are linked, forward is on its own.
This matrix is exactly what a Kalman filter carries along.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Stack the errors of 28 joint angles into \\(\mathbf{X}\\) and the position error of the hand into \\(\mathbf{Y}\\). \\(\mathbf{C}\_{\mathbf{XX}}\\) is \\(28\times28\\), \\(\mathbf{C}\_{\mathbf{XY}}\\) is
\\(28\times3\\). A row of zeros in \\(\mathbf{C}\_{\mathbf{XY}}\\) (a leg joint, seen from the hand of a hanging robot) says: improving this sensor will not improve the hand.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(\mathbf{R}=\mathcal{E}\\{\mathbf{X}\mathbf{X}^T\\}\\) holds all products, \\(\mathbf{C}=\mathbf{R}-\mathbf{m}\mathbf{m}^T\\) removes the means.
- Diagonal entries are variances, off-diagonal entries are covariances, and the matrix is symmetric.
- A diagonal \\(\mathbf{C}\\) means uncorrelated elements.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(\mathbf{C}=\begin{pmatrix}4&-3\\\\-3&9\end{pmatrix}\\). What are \\(\sigma\_1\\), \\(\sigma\_2\\) and \\(\rho\\)? What is the variance of \\(X\_1+X\_2\\)? (\\(2\\), \\(3\\), \\(-0.5\\); \\(4+9-6=7\\).)
</div>
