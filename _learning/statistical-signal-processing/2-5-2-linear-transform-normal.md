---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2252
number: "2.5.2"
chapter: "2 Fundamentals of stochastic processes"
section: "2.5 Normal random vectors"
title: "Linear transforms of normal vectors"
description: "Normal in, normal out. The reason why so much of engineering stays with bell curves."
objectives:
  - "Show that a linear map of a normal vector is normal"
  - "Write down the result without any integral"
  - "See what a nonlinear map does instead"
---

Uniform variables stop being uniform as soon as you add two of them. Normal vectors are different: no matrix can push them out of their family.

## Normal in, normal out

Let \\(\mathbf{X}\\) be normal with mean \\(\mathbf{m}\\) and covariance \\(\mathbf{C}\\), written \\(\mathcal N(\mathbf{m},\mathbf{C})\\), and \\(\mathbf{Y}=\mathbf{A}\mathbf{X}+\mathbf{b}\\). By definition we must check that every combination \\(\mathbf{a}^T\mathbf{Y}\\) is normal. But

$$
\mathbf{a}^T\mathbf{Y} = (\mathbf{A}^T\mathbf{a})^T\mathbf{X} + \mathbf{a}^T\mathbf{b}
$$

is just another linear combination of \\(\mathbf{X}\\), plus a constant. It is normal. Done. And we already know the mean and the covariance:

$$
\mathbf{Y} \sim \mathcal N\big(\mathbf{A}\mathbf{m}+\mathbf{b},\ \mathbf{A}\mathbf{C}\mathbf{A}^T\big) .
$$

For an invertible \\(\mathbf{A}\\) you can also check it with the density formula of [2.4.2 Linear transform of random vectors](/learning/statistical-signal-processing/2-4-2-linear-transform-vectors/): put \\(\mathbf{x}=\mathbf{A}^{-1}\mathbf{y}\\) into the exponent, and \\(\mathbf{A}^{-T}\mathbf{C}^{-1}\mathbf{A}^{-1}\\) \\(=(\mathbf{A}\mathbf{C}\mathbf{A}^T)^{-1}\\) appears by itself, while \\(\det(\mathbf{A}\mathbf{C}\mathbf{A}^T)\\) \\(=\det\mathbf{C}\cdot(\det\mathbf{A})^2\\) takes care of the factor in front.

{% include learning_anim.liquid id="ssp-gaussmap" script="ssp-linmap" extra="ssp-core"
   caption="A normal cloud goes through a matrix. The circle becomes an ellipse, and the cloud is described exactly by A C Aᵀ. Try the square cloud as well: it becomes a parallelogram, and its two outputs are no longer uniform." %}

## What follows

- **Parts of a normal vector are normal.** Choose an \\(\mathbf{A}\\) that picks some rows.
- **Sums of jointly normal variables are normal**, correlated or not.
- **Any normal vector can be made from independent standard ones.** Take \\(\mathbf{W}\sim\mathcal N(\mathbf{0},\mathbf{I})\\) and any \\(\mathbf{A}\\) with \\(\mathbf{A}\mathbf{A}^T=\mathbf{C}\\); then \\(\mathbf{A}\mathbf{W}+\mathbf{m}\\) has the wanted statistics. [2.8.2 Generating processes with given statistics](/learning/statistical-signal-processing/2-8-2-generation/) turns this into a recipe.
- **Any normal vector can be made independent.** Turn it onto its eigenvectors, see [2.8.1 Innovations representations](/learning/statistical-signal-processing/2-8-1-innovations/).

**Worked example.** \\(\mathbf{X}\sim\mathcal N(\mathbf{0},\mathbf{I})\\) and the leaking channels \\(\mathbf{A}=\begin{pmatrix}1.4&0.6\\\\0.5&1.1\end{pmatrix}\\). Without any integral:
\\(\mathbf{Y}\sim\mathcal N\Big(\mathbf{0},\begin{pmatrix}2.32&1.36\\\\1.36&1.46\end{pmatrix}\Big)\\). Using [2.2.4 Conditional densities](/learning/statistical-signal-processing/2-2-4-conditional-distributions/) we can also say what \\(Y\_1\\) tells about \\(Y\_2\\): the conditional mean is \\(\frac{1.36}{2.32}y\_1\\) \\(=0.59\,y\_1\\) and the conditional variance \\(1.46-\frac{1.36^2}{2.32}\\) \\(=0.66\\).

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
One time step is almost linear, so a normal position error stays normal for a while. But driving uses \\(\cos\theta\\) and \\(\sin\theta\\). When the heading error grows beyond about 0.5 rad, the cloud of possible positions bends into a **banana**, which no ellipse describes. You can watch it in [2.6.1 Processes, distributions and densities](/learning/statistical-signal-processing/2-6-1-processes-and-densities/) with high yaw-rate noise. This is where simple Kalman filters
fail and particle filters begin.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The height of the head depends on ankle, knee, hip and spine angles. For errors of about 0.01 rad the map is as good as linear, so normal joint errors give a normal head error. For an outstretched leg the first derivative of the height is 0 and the *quadratic* term rules: the height error is then always negative and far from normal.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- A linear map keeps a normal vector normal: \\(\mathcal N(\mathbf{m},\mathbf{C})\to\mathcal N(\mathbf{A}\mathbf{m}+\mathbf{b},\mathbf{A}\mathbf{C}\mathbf{A}^T)\\).
- So parts, sums and rotations of normal vectors are normal.
- Curves break it. The larger the spread compared with the bend, the more.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X\_1,X\_2\\) are independent, \\(\mathcal N(0,1)\\). Show that \\(Y\_1=X\_1+X\_2\\) and \\(Y\_2=X\_1-X\_2\\) are independent. (\\(C\_{Y\_1Y\_2}=1-1=0\\) and jointly normal. For two *uniform* variables the same outputs are uncorrelated but dependent.)
</div>
