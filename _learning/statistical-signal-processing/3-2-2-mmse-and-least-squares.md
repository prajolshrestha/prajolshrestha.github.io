---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3102
number: "3.2.2"
chapter: "3 Introduction to estimation theory"
section: "3.2 Classical parameter estimation"
title: "MMSE and least squares"
description: "Choose the parameters so that the model's output matches what you see, with or without known statistics."
objectives:
  - "Derive the best linear combination from correlations (MMSE)"
  - "Solve the same problem from raw data (least squares)"
  - "Know the normal equations, the pseudoinverse and regularisation"
---

On the last page the error was measured against the true *parameter*, which nobody can see. That made the best estimator impossible to build. Now measure the error where you **can** see it: at the output. We observe \\(Y\\), the model says \\(\hat Y=g(\mathbf{X},\boldsymbol{\phi})\\), and we choose \\(\boldsymbol{\phi}\\) to make the two agree.

## With known statistics: MMSE

Minimise the *mean* square error. For a linear model \\(\hat Y=\mathbf{a}^T\mathbf{X}\\) (real signals, \\(K\\) inputs):

$$
J(\mathbf{a}) = \mathcal{E}\{(Y-\mathbf{a}^T\mathbf{X})^2\} = \mathcal{E}\{Y^2\} - 2\mathbf{a}^T\mathbf{r}_{\mathbf{X}Y} + \mathbf{a}^T\mathbf{R}_{\mathbf{XX}}\mathbf{a}, \qquad \mathbf{r}_{\mathbf{X}Y} = \mathcal{E}\{\mathbf{X}Y\} .
$$

It is a bowl in \\(\mathbf{a}\\). At the lowest point the gradient \\(-2\mathbf{r}\_{\mathbf{X}Y}+2\mathbf{R}\_{\mathbf{XX}}\mathbf{a}\\) is zero:

$$
\mathbf{a}_{\text{MMSE}} = \mathbf{R}_{\mathbf{XX}}^{-1}\,\mathbf{r}_{\mathbf{X}Y}, \qquad J_{\min} = \mathcal{E}\{Y^2\} - \mathbf{r}_{\mathbf{X}Y}^T\,\mathbf{R}_{\mathbf{XX}}^{-1}\,\mathbf{r}_{\mathbf{X}Y} .
$$

Another way to read \\(\mathbf{R}\mathbf{a}=\mathbf{r}\\): \\(\mathcal{E}\\{\mathbf{X}(Y-\mathbf{a}^T\mathbf{X})\\}\\) \\(=\mathbf{0}\\). The remaining error is **orthogonal** to all inputs. If it were not, there would still be something left to exploit. To include a constant, add an input that is always 1.

**Worked example: prediction.** Predict \\(Y=X[k+1]\\) from \\(\mathbf{X}=(X[k],\,X[k-1])^T\\) for \\(R[\kappa]\\) \\(=0.9^{\lvert\kappa\rvert}\\):

$$
\begin{pmatrix} 1 & 0.9 \\ 0.9 & 1 \end{pmatrix}\mathbf{a} = \begin{pmatrix} 0.9 \\ 0.81 \end{pmatrix} \;\Rightarrow\; \mathbf{a} = \begin{pmatrix} 0.9 \\ 0 \end{pmatrix}, \qquad J_{\min} = 1-0.81 = 0.19 .
$$

The older sample is useless once the newer one is known. This little system is the start of all optimum filtering.

## Without statistics: least squares

You do not know \\(\mathbf{R}\\) and \\(\mathbf{r}\\), but you have \\(N\ge K\\) pairs \\(\mathbf{x}[i],\,y[i]\\). Replace the expectation by the sum over the data:

$$
J_{\text{LS}}(\mathbf{a}) = \sum_{i=1}^N\big(y[i]-\mathbf{a}^T\mathbf{x}[i]\big)^2 = \lVert\mathbf{y}-\mathbf{X}^T\mathbf{a}\rVert^2 ,
$$

where the columns of the matrix \\(\mathbf{X}\\) are the observation vectors \\(\mathbf{x}[i]\\). Setting the gradient to zero gives the **normal equations** and their solution,

$$
\mathbf{X}\mathbf{X}^T\,\mathbf{a} = \mathbf{X}\mathbf{y} \quad\Rightarrow\quad \mathbf{a}_{\text{LS}} = (\mathbf{X}\mathbf{X}^T)^{-1}\mathbf{X}\,\mathbf{y} .
$$

\\((\mathbf{X}\mathbf{X}^T)^{-1}\mathbf{X}\\) is the **pseudoinverse** of \\(\mathbf{X}^T\\). Compare with MMSE: \\(\frac1N\mathbf{X}\mathbf{X}^T\\) is the measured \\(\mathbf{R}\_{\mathbf{XX}}\\), and \\(\frac1N\mathbf{X}\mathbf{y}\\) the measured \\(\mathbf{r}\_{\mathbf{X}Y}\\). For ergodic processes and large \\(N\\) both give the same.

{% include learning_anim.liquid id="ssp-springs" script="ssp-springs" extra="ssp-core"
   caption="Every data point pulls on the line with a spring, and the energy of the spring is the drawn square. The line swings and settles where the total area is smallest: the least squares line. One bad point pulls with a very long spring; squares take outliers seriously. The regularisation holds the slope towards zero." %}

**Worked example.** \\(x=(1,2,3)\\), \\(y=(1.1,\,1.9,\,3.2)\\). A line through the origin: \\(a\\) \\(=\frac{\sum x\_iy\_i}{\sum x\_i^2}\\) \\(=\frac{14.5}{14}\\) \\(=1.036\\). With a constant: slope 1.05 and intercept −0.033.

## When the matrix cannot be inverted

If two inputs are nearly copies of each other, or \\(N\lt K\\), then \\(\mathbf{X}\mathbf{X}^T\\) is (almost) singular and the solution explodes. **Regularise** by adding a small number to the diagonal:

$$
\mathbf{a} = (\mathbf{X}\mathbf{X}^T+\alpha\mathbf{I})^{-1}\,\mathbf{X}\,\mathbf{y}, \qquad \alpha>0 .
$$

This minimises \\(J\_{\text{LS}}+\alpha\lVert\mathbf{a}\rVert^2\\): among solutions that fit about equally well, prefer the small one. It is known as Tikhonov regularisation, diagonal loading or ridge regression. It adds some bias and removes a lot of variance, the trade of [3.2.1 How good is an estimator?](/learning/statistical-signal-processing/3-2-1-performance-criteria/). In [3.3.1 Maximum a posteriori (MAP)](/learning/statistical-signal-processing/3-3-1-map-estimation/) it turns up again, as prior knowledge.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Calibrating the wheel radius. The encoder says the wheel turned by 10, 20 and 30 rad; the tape measure says 0.79, 1.62 and 2.39 m. Model \\(y=r\,x\\):

$$
\hat r = \frac{10\cdot0.79+20\cdot1.62+30\cdot2.39}{10^2+20^2+30^2} = \frac{112}{1400} = 0.080 \text{ m} .
$$

The long drive counts most, as it should.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
How heavy is the box, and where is its centre of mass? Each arm pose gives an equation: torque = known geometry times unknown (mass, mass times position). With 50 different poses, least squares finds all of them. If all 50 poses look alike, the equations are nearly the same, \\(\mathbf{X}\mathbf{X}^T\\) is almost singular, and the answer is absurd. Vary the poses, or use \\(\alpha\\).
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- MMSE: \\(\mathbf{a}\\) \\(=\mathbf{R}\_{\mathbf{XX}}^{-1}\mathbf{r}\_{\mathbf{X}Y}\\) from known correlations. LS: the same with sums over data.
- At the optimum the error is orthogonal to the inputs.
- Add \\(\alpha\mathbf{I}\\) when the matrix is nearly singular. Outliers weigh heavily, because errors are squared.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Fit a constant, \\(\hat y=a\\), to the data \\(y\_1,\dots,y\_N\\) by least squares. What do you get? What if you minimise the sum of *absolute* errors? (The average. The median.)
</div>
