---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2157
number: "2.3.7"
chapter: "2 Fundamentals of stochastic processes"
section: "2.3 Expected values"
title: "Properties of correlation matrices"
description: "Hermitian, never negative, with real eigenvalues that share out the power."
objectives:
  - "Prove that a correlation matrix is Hermitian and positive semidefinite"
  - "Interpret its eigenvalues and eigenvectors as directions and powers"
  - "Use trace, determinant and the spectral theorem"
---

Not every matrix can be a correlation matrix. Because it comes from \\(\mathbf{R}=\mathcal{E}\\{\mathbf{X}\mathbf{X}^H\\}\\), it has a very regular structure, and almost every algorithm later on uses it.

## The one picture to remember

Take a direction \\(\mathbf{a}\\) and look only at the shadow of \\(\mathbf{X}\\) on it, the number \\(W=\mathbf{a}^H\mathbf{X}\\). Its power is

$$
\mathcal{E}\{\lvert W\rvert^2\} = \mathcal{E}\{\mathbf{a}^H\mathbf{X}\,\mathbf{X}^H\mathbf{a}\} = \mathbf{a}^H\mathbf{R}\,\mathbf{a} \ \ge 0 .
$$

It is an average of squares, so it cannot be negative. This is what **positive semidefinite** means. And as \\(\mathbf{a}\\) turns, the power goes up and down between two limits:

{% include learning_anim.liquid id="ssp-spotlight" script="ssp-spotlight" extra="ssp-core"
   caption="A unit vector a turns. Its shadow (orange) has the variance aᵀRa, plotted on the right. The largest and smallest values are the eigenvalues, reached when a points along the eigenvectors (green arrows). It never goes below zero." %}

## The list

Let \\(\mathbf{q}\_i\\) be the unit eigenvectors, \\(\mathbf{R}\mathbf{q}\_i\\) \\(=\lambda\_i\mathbf{q}\_i\\).

1. **Hermitian**: \\(\mathbf{R}^H=\mathbf{R}\\), since \\((\mathbf{X}\mathbf{X}^H)^H\\) \\(=\mathbf{X}\mathbf{X}^H\\). Real case: symmetric.
2. **Positive semidefinite**: \\(\mathbf{a}^H\mathbf{R}\mathbf{a}\ge0\\). Almost always even *definite* (\\(\gt 0\\)); it is singular only if some combination of the elements is always exactly zero.
3. **Eigenvalues are real and non-negative.** Choose \\(\mathbf{a}=\mathbf{q}\_i\\): then \\(\lambda\_i\\) \\(=\mathbf{q}\_i^H\mathbf{R}\mathbf{q}\_i\\) is the power in direction \\(\mathbf{q}\_i\\).
4. **Eigenvectors are orthogonal** for different eigenvalues, because \\(\lambda\_j\mathbf{q}\_i^H\mathbf{q}\_j\\) \\(=\mathbf{q}\_i^H\mathbf{R}\mathbf{q}\_j\\) \\(=\lambda\_i\mathbf{q}\_i^H\mathbf{q}\_j\\), and with \\(\lambda\_i\ne\lambda\_j\\) that forces \\(\mathbf{q}\_i^H\mathbf{q}\_j=0\\). For equal ones they can be chosen orthogonal.
5. **Diagonalisation**: with \\(\mathbf{Q}\\) \\(=(\mathbf{q}\_1,\dots,\mathbf{q}\_N)\\), \\(\mathbf{Q}^H\mathbf{R}\mathbf{Q}\\) \\(=\boldsymbol{\Lambda}\\), a diagonal matrix, and \\(\mathbf{Q}^{-1}=\mathbf{Q}^H\\).
6. **Spectral theorem**: \\(\mathbf{R}\\) \\(=\sum\_i\lambda\_i\mathbf{q}\_i\mathbf{q}\_i^H\\) is a sum of simple rank-one pieces, and so is its inverse, \\(\mathbf{R}^{-1}\\) \\(=\sum\_i\frac{1}{\lambda\_i}\mathbf{q}\_i\mathbf{q}\_i^H\\).
7. **Best approximation**: keep only the \\(K\\) largest terms and you have the best rank-\\(K\\) approximation of \\(\mathbf{R}\\).
8. **Trace**: \\(\sum\_i\lambda\_i\\) \\(=\sum\_i[\mathbf{R}]\_{ii}\\) = total power. Turning the axes shares the power out differently but does not change the sum.
9. **Determinant**: \\(\det\mathbf{R}=\prod\_i\lambda\_i\\).
10. **With a mean**: \\(\det\mathbf{R}\\) \\(=\det\mathbf{C}\cdot(1+\mathbf{m}^H\mathbf{C}^{-1}\mathbf{m})\\), because \\(\mathbf{R}=\mathbf{C}+\mathbf{m}\mathbf{m}^H\\).

**Worked example.** \\(\mathbf{R}=\begin{pmatrix}5&2\\\\2&2\end{pmatrix}\\). From trace 7 and determinant 6 the eigenvalues are 6 and 1, with
\\(\mathbf{q}\_1\\) \\(=\frac{1}{\sqrt5}(2,1)^T\\) and \\(\mathbf{q}\_2\\) \\(=\frac{1}{\sqrt5}(-1,2)^T\\). The first piece alone is

$$
6\,\mathbf{q}_1\mathbf{q}_1^T = \begin{pmatrix} 4.8 & 2.4 \\ 2.4 & 1.2 \end{pmatrix},
$$

already close to \\(\mathbf{R}\\), because it carries \\(6/7=86\,\%\\) of the power. The new coordinate along \\(\mathbf{q}\_1\\) is a principal component; [2.8.3 Discrete Karhunen-Loève transform](/learning/statistical-signal-processing/2-8-3-dklt/) uses this for compression.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Take the sideways and heading part of the error covariance, \\(\begin{pmatrix}0.33&0.10\\\\0.10&0.04\end{pmatrix}\\). Its eigenvalues are 0.361 and 0.009: a long thin ellipse. One combination of errors is large, the other one is almost known. A single good measurement along the long axis fixes most of the problem.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Three signals: left force, right force, and total force from a separate sensor, with \\(F=F\_L+F\_R\\). The combination \\(F\_L+F\_R-F\\) is always 0, so the \\(3\times3\\) matrix has the eigenvalue 0 with eigenvector \\((1,1,-1)/\sqrt3\\) and cannot be inverted. A zero eigenvalue is not a numerical accident. It says: one of these signals is redundant.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(\mathbf{a}^H\mathbf{R}\mathbf{a}\\) is the power of the shadow on \\(\mathbf{a}\\), so it is never negative.
- Eigenvectors are orthogonal directions, eigenvalues are the powers along them; their sum is the total power.
- \\(\mathbf{R}\\) \\(=\sum\lambda\_i\mathbf{q}\_i\mathbf{q}\_i^H\\); an eigenvalue of 0 means a redundant signal.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Can \\(\begin{pmatrix}1&2\\\\2&1\end{pmatrix}\\) be a correlation matrix? (No: the eigenvalues are 3 and −1. It would need \\(\rho=2\\).)
</div>
