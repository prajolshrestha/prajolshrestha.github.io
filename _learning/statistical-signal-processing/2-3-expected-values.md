---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2150
number: "2.3"
chapter: "2 Fundamentals of stochastic processes"
section: "2.3 Expected values"
title: "The expectation operator"
description: "The average over all outcomes, and why its linearity is the most useful fact in the course."
objectives:
  - "Compute expected values from a density"
  - "Use linearity to exchange expectation with sums, filters and transforms"
  - "Avoid the mistake of swapping expectation with a nonlinear function"
---

A density is a whole curve. Often a few numbers are enough: where is it, how wide is it? Such
numbers are averages, and all averages come from one operator.

## Definition

The **expected value** weights every value with its probability density:

$$
\mathcal{E}\{X\} = \int_{-\infty}^{\infty} x\, f_X(x)\,\mathrm dx .
$$

For a discrete variable the Dirac impulses turn this into a sum,
\\(\mathcal{E}\\{X\\}=\sum\_i x\_i P(X=x\_i)\\). For a die it is \\((1+2+\dots+6)/6=3.5\\). You will
never roll 3.5. It is the value the *average* approaches when you roll many times.

{% include learning_plot.liquid id="ssp_die_average" caption="The average of the first n rolls, in three independent runs. The runs start differently and end together." %}

More generally, for any function \\(g\\),

$$
\mathcal{E}\{g(X)\} = \int_{-\infty}^{\infty} g(x)\, f_X(x)\,\mathrm dx ,
$$

and you do not need the density of \\(g(X)\\) to compute it. For the die, \\(\mathcal{E}\\{X^2\\}\\) \\(=(1+4+\dots+36)/6\\) \\(=15.17\\).

## Linearity

For constants \\(a\_i\\) and random variables \\(X\_i\\),

$$
\mathcal{E}\Big\{\sum_i a_i X_i\Big\} = \sum_i a_i\, \mathcal{E}\{X_i\} .
$$

The proof is one line, because an integral of a sum is the sum of the integrals:

$$
\iint (a_1x_1+a_2x_2) f(x_1,x_2)\,\mathrm dx_1\mathrm dx_2 = a_1\!\int\! x_1 f_{X_1}(x_1)\,\mathrm dx_1 + a_2\!\int\! x_2 f_{X_2}(x_2)\,\mathrm dx_2 .
$$

(In each term one variable integrates away and leaves a marginal.) Look at what was **not**
needed: independence. Linearity holds for all random variables, however they are linked.

The practical form: expectation **changes places with every other linear operation**, such as
sums, filtering, matrix multiplication, the Fourier transform. We will do this on almost
every page from now on.

## Not for nonlinear functions

In general \\(\mathcal{E}\\{g(X)\\} \ne g(\mathcal{E}\\{X\\})\\). For the die, \\(\mathcal{E}\\{X^2\\}=15.17\\) but
\\(\mathcal{E}\\{X\\}^2=12.25\\). The gap, 2.92, is not an error; it has a name, the
**variance**, and it is the topic of the next page.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The heading error \\(\Theta\\) is normal with mean 0 and \\(\sigma=0.2\\) rad. Is the average progress
per metre \\(\cos(\mathcal{E}\\{\Theta\\})=\cos 0=1\\) m? No: \\(\mathcal{E}\\{\cos\Theta\\}\\) \\(=e^{-\sigma^2/2}\\) \\(=0.980\\) m. The robot
always overestimates how far it got, by 2 % here, even though its heading error is zero on
average. Cosine is not linear.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The forces under both feet are strongly dependent. Still
\\(\mathcal{E}\\{F\_L\\}+\mathcal{E}\\{F\_R\\}\\) \\(=\mathcal{E}\\{F\_L+F\_R\\}\\) \\(=589\\) N, without knowing anything about how the robot shifts its
weight. If the two average readings do not add up to the weight, a sensor is
wrong. Linearity gives you a free self-test.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(\mathcal{E}\\{g(X)\\}\\) \\(=\int g(x)f\_X(x)\,\mathrm dx\\): a probability-weighted average over all outcomes.
- \\(\mathcal{E}\\{\cdot\\}\\) is linear, always, even for dependent variables. It swaps with sums, filters and transforms.
- It does not swap with nonlinear functions such as squares or cosines.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X\\) is uniform on \\([0,2]\\). Compute \\(\mathcal{E}\\{X\\}\\), \\(\mathcal{E}\\{X^2\\}\\) and \\(\mathcal{E}\\{3X-1\\}\\). (\\(1\\); \\(4/3\\); by linearity \\(2\\).)
</div>
