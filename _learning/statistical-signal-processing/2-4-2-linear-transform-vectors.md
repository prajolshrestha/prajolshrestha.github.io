---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2202
number: "2.4.2"
chapter: "2 Fundamentals of stochastic processes"
section: "2.4 Linear transforms of random variables"
title: "Linear transform of random vectors"
description: "A matrix moves the whole cloud. The determinant says how much the density thins out."
objectives:
  - "Transform a joint density with the determinant of the matrix"
  - "Handle matrices that are not square"
  - "Treat complex factors as real two-by-two matrices"
---

Two signals leak into each other, a camera image is rotated, joint angles become a hand position. All of these are \\(\mathbf{Y}=\mathbf{A}\mathbf{X}\\).

## The determinant takes the place of a

For an invertible square matrix the argument of [2.4.1 Linear transform of one variable](/learning/statistical-signal-processing/2-4-1-linear-transform-single/) repeats, with small boxes instead of strips. A box of volume \\(\mathrm d\mathbf{x}\\) is mapped to a slanted box of volume \\(\lvert\det\mathbf{A}\rvert\,\mathrm d\mathbf{x}\\). The probability inside is the same, so

$$
f_{\mathbf{Y}}(\mathbf{y}) = \frac{1}{\lvert\det\mathbf{A}\rvert}\; f_{\mathbf{X}}\big(\mathbf{A}^{-1}\mathbf{y}\big) .
$$

For a general invertible map \\(\mathbf{y}=g(\mathbf{x})\\) replace \\(\mathbf{A}\\) by the matrix of partial derivatives at that point, the **Jacobian** \\(\mathbf{J}(\mathbf{x})\\).

{% include learning_anim.liquid id="ssp-linmap" script="ssp-linmap" extra="ssp-core"
   caption="The cloud goes through the matrix. The orange cell shows what happens to a small box: its area changes by" %}

**Worked example.** Two channels leak into each other:

$$
\mathbf{A} = \begin{pmatrix} 1.4 & 0.6 \\ 0.5 & 1.1 \end{pmatrix}, \qquad \det\mathbf{A} = 1.4\cdot1.1-0.6\cdot0.5 = 1.24 .
$$

If \\(\mathbf{X}\\) is uniform on the unit square (density 1), \\(\mathbf{Y}\\) is uniform on a parallelogram of area 1.24 with density \\(1/1.24=0.81\\). The elements of \\(\mathbf{X}\\) were independent. Those of \\(\mathbf{Y}\\) are not: near a corner of the parallelogram, knowing \\(Y\_1\\) says a lot about \\(Y\_2\\).

## Not square

- **Fewer outputs than inputs**, for example \\(Y=X\_1+X\_2\\). Invent helper outputs until the matrix is square and invertible, say \\(Y\_2=X\_2\\). Transform. Then integrate the helper away. For the sum this gives
  \\(f\_Y(y)\\) \\(=\int f\_{X\_1X\_2}(y-u,\,u)\,\mathrm du\\), which for independent variables is the convolution of [2.3.2 Generating functions](/learning/statistical-signal-processing/2-3-2-generating-functions/).
- **More outputs than inputs**: the extra outputs are fixed combinations of the others. The cloud lies on a plane inside a larger space and has no ordinary density there. Describe as many outputs as there are inputs; the rest follows.

## Complex factors

Multiply \\(X=X\_R+jX\_I\\) by \\(a=a\_R+ja\_I\\) and sort real and imaginary parts:

$$
\begin{pmatrix} Y_R \\ Y_I \end{pmatrix} = \begin{pmatrix} a_R & -a_I \\ a_I & a_R \end{pmatrix}\begin{pmatrix} X_R \\ X_I \end{pmatrix}, \qquad \det = a_R^2+a_I^2 = \lvert a\rvert^2 .
$$

A complex factor turns and stretches the plane, so areas grow with \\(\lvert a\rvert^2\\). In general, a complex \\(N\times N\\) matrix \\(\mathbf{A}\\) has the real Jacobian determinant \\(\lvert\det\mathbf{A}\rvert^2\\), and the density formula becomes \\(f\_{\mathbf{Y}}(\mathbf{y})\\) \\(=f\_{\mathbf{X}}(\mathbf{A}^{-1}\mathbf{y})/\lvert\det\mathbf{A}\rvert^2\\). Forgetting this square is a classic mistake.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The same motion model describes a robot with two side wheels at distance \\(b=0.5\\) m. Forward speed and turn rate come from the wheel speeds:

$$
\begin{pmatrix} v \\ \omega \end{pmatrix} = \begin{pmatrix} 1/2 & 1/2 \\ -1/b & 1/b \end{pmatrix}\begin{pmatrix} v_L \\ v_R \end{pmatrix}, \qquad \det = \frac{1}{b} = 2 .
$$

If both wheel errors are uniform within ±0.02 m/s (density 625), \\((v,\omega)\\) fills a diamond with twice the area and density 312.5. An error at one wheel always shows up in both \\(v\\) *and* \\(\omega\\).
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
An arm with upper arm and forearm of 0.3 m each turns small joint errors into hand errors through its Jacobian, with \\(\det\mathbf{J}\\) \\(=0.3\cdot0.3\cdot\sin q\_{\text{elbow}}\\). With the elbow at 90° the determinant is 0.09. With the arm stretched out it is **0**: every joint error moves the hand sideways, none moves it along the arm. The cloud
collapses to a line. Roboticists call this pose a singularity.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(f\_{\mathbf{Y}}(\mathbf{y})\\) \\(=f\_{\mathbf{X}}(\mathbf{A}^{-1}\mathbf{y})/\lvert\det\mathbf{A}\rvert\\): areas grow by the determinant, density drops by it.
- Fewer outputs: add helpers, transform, integrate them away.
- A complex factor \\(a\\) scales areas by \\(\lvert a\rvert^2\\).
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X\_1,X\_2\\) are independent and uniform on \\([0,1]\\). \\(Y\_1=X\_1+X\_2\\), \\(Y\_2=X\_1-X\_2\\). Find the determinant and the density of \\(\mathbf{Y}\\), and describe its region. (\\(\det=-2\\), density \\(1/2\\) on a square standing on its corner, with corners \\((0,0)\\), \\((1,1)\\), \\((2,0)\\), \\((1,-1)\\).)
</div>
