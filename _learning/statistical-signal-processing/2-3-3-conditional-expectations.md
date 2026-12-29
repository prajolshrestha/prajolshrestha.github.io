---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2153
number: "2.3.3"
chapter: "2 Fundamentals of stochastic processes"
section: "2.3 Expected values"
title: "Conditional expectation"
description: "The average of X when Y is already known: the best guess, and a way to split hard averages into easy ones."
objectives:
  - "Compute the conditional mean and variance"
  - "Split an average with the law of total expectation"
  - "Split a variance into \"within\" and \"between\""
---

The conditional density ([2.2.4 Conditional densities](/learning/statistical-signal-processing/2-2-4-conditional-distributions/)) is a density like any other, so it has a mean and a variance.

## Definitions

$$
\mathcal{E}\{X \mid Y=y\} = \int_{-\infty}^{\infty} x\, f_{X\mid Y}(x\mid y)\,\mathrm dx, \qquad
\sigma^2_{X\mid y} = \int_{-\infty}^{\infty} \big(x-\mathcal{E}\{X\mid y\}\big)^2 f_{X\mid Y}(x\mid y)\,\mathrm dx .
$$

The result depends on \\(y\\). As \\(y\\) moves, the conditional mean traces a curve through the joint
density, called the **regression curve**.

{% include learning_anim.liquid id="ssp-condmean" script="ssp-slice" extra="ssp-core"
   caption="A crescent-shaped joint density. The green curve joins the conditional means E{X" %}

The conditional mean is the **best guess**: among all functions \\(g(Y)\\), none has a smaller mean square
error \\(\mathcal{E}\\{(X-g(Y))^2\\}\\) than \\(g(y)=\mathcal{E}\\{X\mid y\\}\\). The reason is that for each fixed \\(y\\) the
number that minimises the mean squared distance is the mean. We meet it again as the
MMSE estimator in [3.3.2 Bayesian MMSE estimation](/learning/statistical-signal-processing/3-3-2-bayesian-mmse/).

## Averages in two stages

First average with \\(Y\\) fixed, then average the results over \\(Y\\):

$$
\mathcal{E}\{X\} = \mathcal{E}_Y\big\{\,\mathcal{E}\{X\mid Y\}\,\big\} .
$$

This **law of total expectation** follows by writing \\(f\_{XY}=f\_{X\mid Y}f\_Y\\) in the double integral. It is a
real work saver: pick a \\(Y\\) that makes the inner average easy.

The variance splits too, into two parts:

$$
\sigma_X^2 = \underbrace{\mathcal{E}_Y\big\{\sigma^2_{X\mid Y}\big\}}_{\text{average spread within}} + \underbrace{\operatorname{var}_Y\big(\mathcal{E}\{X\mid Y\}\big)}_{\text{spread between the means}} .
$$

**Worked example.** The crescent above was built as: \\(Y\\) normal \\((0,1)\\), and \\(X\\) given \\(y\\) normal with mean
\\(0.55y^2-1\\) and standard deviation \\(0.28+0.16\lvert y\rvert\\). With \\(\mathcal{E}\\{Y^2\\}=1\\),

$$
\mathcal{E}\{X\} = 0.55\,\mathcal{E}\{Y^2\} - 1 = -0.45 .
$$

No double integral needed. The spread between the means is \\(0.55^2\operatorname{var}(Y^2)\\) \\(=0.55^2\cdot2\\) \\(=0.605\\). The average
spread within is 0.176, so knowing \\(Y\\) removes about 78 % of the variance of \\(X\\).

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Slip depends on the floor. On tiles (60 % of the way) the wheel delivers 0.99 of the commanded distance with \\(\sigma=0.01\\), on carpet 0.95 with
\\(\sigma=0.02\\). Overall mean: \\(0.6\cdot0.99+0.4\cdot0.95\\) \\(=0.974\\). Variance within: 0.00022; between: 0.00038.
Most of the uncertainty comes from *not knowing the floor*. A camera that recognises carpet helps more than a better wheel.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Load on the left foot: 589 N while it carries the robot alone (40 % of the time), half of that with both feet down (20 %), 0 in the air (40 %).
The mean is 294.5 N by symmetry, and the standard deviation 263 N, all of it *between* gait phases. Conditioned on the phase, the
load is almost certain. That is why controllers first estimate the phase.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(\mathcal{E}\\{X\mid y\\}\\) is the mean of the conditional density, and the best guess for \\(X\\) in the mean-square sense.
- Total expectation: average within each case, then average the cases.
- Variance = average variance within the cases + variance between their means.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
You flip a fair coin. Heads: roll one die. Tails: roll two dice and add them. What is the expected
result? (\\(\frac12\cdot3.5+\frac12\cdot7\\) \\(=5.25\\).)
</div>
