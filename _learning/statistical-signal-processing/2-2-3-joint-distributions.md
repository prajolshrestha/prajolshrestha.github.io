---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2103
number: "2.2.3"
chapter: "2 Fundamentals of stochastic processes"
section: "2.2 Random variables"
title: "Several variables at once"
description: "Joint distributions and densities, marginals, and what independence means."
objectives:
  - "Describe two or more random variables with one joint density"
  - "Recover the density of one variable by integrating the others away"
  - "Test for statistical independence"
---

Knowing the weather statistics of Berlin and of Munich separately does not tell you
how often it rains in both cities on the same day. For that you need the two **together**.

## Joint distribution and density

$$
F_{XY}(x,y) = P(X \le x \ \text{ and } \ Y \le y), \qquad
f_{XY}(x,y) = \frac{\partial^2 F_{XY}(x,y)}{\partial x\,\partial y}.
$$

\\(F\_{XY}\\) is the probability of the quarter-plane to the lower left of \\((x,y)\\). The
density is a landscape over the \\((x,y)\\) plane, and probabilities are now **volumes** under it:

$$
P\big((X,Y) \in A\big) = \iint_A f_{XY}(x,y)\,\mathrm dx\,\mathrm dy, \qquad
\iint f_{XY}\,\mathrm dx\,\mathrm dy = 1 .
$$

For a rectangle you can also work with the distribution. Take the big
quarter-plane, cut off two strips, and add back the corner you removed twice:

$$
P(x_1 < X \le x_2,\ y_1 < Y \le y_2) = F_{XY}(x_2,y_2) - F_{XY}(x_1,y_2) - F_{XY}(x_2,y_1) + F_{XY}(x_1,y_1).
$$

## Marginals: forgetting one variable

If you only care about \\(X\\), add up over every possible \\(y\\):

$$
f_X(x) = \int_{-\infty}^{\infty} f_{XY}(x,y)\,\mathrm dy .
$$

This is the **marginal** density, the shadow that the landscape casts on the
\\(x\\)-axis. Going back is not possible: many different landscapes have the same two shadows.

{% include learning_anim.liquid id="ssp-joint" script="ssp-joint" extra="ssp-core"
   caption="Each dot is one pair (X, Y). The green and violet histograms are the two marginals. Switch between ρ = 0.8 and independent: the marginals stay exactly the same, while the cloud in the middle changes completely." %}

## Independence

\\(X\\) and \\(Y\\) are **statistically independent** if the landscape is the product of
its shadows, everywhere:

$$
f_{XY}(x,y) = f_X(x)\, f_Y(y) \quad \text{for all } x, y .
$$

Then knowing one variable says nothing about the other.

**Worked example.** Let \\(f\_{XY}(x,y) = x+y\\) on the unit square and 0 elsewhere. It is
non-negative and its volume is \\(1/2+1/2=1\\), so it is a valid density. The marginals are

$$
f_X(x) = \int_0^1 (x+y)\,\mathrm dy = x + \tfrac12, \qquad f_Y(y) = y + \tfrac12 .
$$

Their product is \\(xy + \tfrac{x+y}{2} + \tfrac14\\), which is not \\(x+y\\). So \\(X\\) and \\(Y\\) are
dependent, although nothing in the picture looks like a line.

## N variables

The same definitions work for a vector \\(\mathbf{X}=(X\_1,\dots,X\_N)^T\\): one density
\\(f\_{\mathbf{X}}(\mathbf{x})\\) of \\(N\\) arguments. Integrate over the ones you do not need, and multiply
the marginals if all are independent.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The robot aims for the middle of a doorway. Its stopping point has independent normal
errors, \\(\sigma=0.2\\) m in \\(x\\) and in \\(y\\). The chance to stop inside the box
\\(\lvert x\rvert\lt 0.2\\) m, \\(\lvert y\rvert\lt 0.4\\) m is a product, thanks to independence:
\\(0.683\cdot 0.954=0.65\\). With dependent errors you would have to integrate the joint
density over the box.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
A robot of 60 kg weighs 589 N. While it stands and sways, the left foot carries anything
between 0 and 589 N, and so does the right foot. The two marginals look alike. But the
joint density lives on a thin line, because \\(F\_L+F\_R\approx 589\\) N always. If you
multiplied the marginals, your model would allow a robot that weighs nothing, or twice too much.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- The joint density describes the variables together; probabilities are volumes under it.
- A marginal is what remains when you integrate the other variables away. It forgets how they are linked.
- Independent means: joint density = product of the marginals, at every point.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
For \\(f\_{XY}=x+y\\) on the unit square compute \\(P(X\le \tfrac12,\ Y\le\tfrac12)\\) and compare it with
\\(P(X\le\tfrac12)\,P(Y\le\tfrac12)\\). (\\(1/8\\) against \\((3/8)^2=9/64\\): not equal, so again dependent.)
</div>
