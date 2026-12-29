---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2101
number: "2.2.1"
chapter: "2 Fundamentals of stochastic processes"
section: "2.2 Random variables"
title: "Distribution and density"
description: "Two complete descriptions of a random variable: the cdf that climbs from 0 to 1, and its slope, the pdf."
objectives:
  - "Read probabilities from a cumulative distribution function (cdf)"
  - "Turn a cdf into a probability density function (pdf) and back"
  - "Treat discrete values with steps and Dirac impulses, and use quantiles"
---

A random variable can take many values. What do we need to write down so that
*every* question about it can be answered? One function is enough.

## The distribution function

The **cumulative distribution function** (cdf) is the probability of landing at or
below \\(x\\):

$$
F_X(x) = P(X \le x).
$$

Whatever the random variable is, \\(F\_X\\) always

- starts at 0 on the far left and ends at 1 on the far right,
- never goes down, because a larger \\(x\\) only adds outcomes,
- gives the probability of any interval as a difference:

$$
P(x_1 < X \le x_2) = F_X(x_2) - F_X(x_1).
$$

If \\(X\\) can only take separate values (a die), \\(F\_X\\) is a **staircase**. The height of the
step at \\(x\_i\\) is the probability \\(P(X = x\_i)\\).

## The density

The **probability density function** (pdf) is the slope of the cdf:

$$
f_X(x) = \frac{\mathrm d F_X(x)}{\mathrm d x}, \qquad F_X(x) = \int_{-\infty}^{x} f_X(\xi)\,\mathrm d\xi .
$$

So probabilities are **areas** under \\(f\_X\\). The total area is 1, and \\(f\_X\\) is
never negative, because \\(F\_X\\) never goes down.

A density is not a probability. \\(f\_X(x)\\) may be larger than 1; only
\\(f\_X(x)\cdot\Delta x\\), the area of a thin strip, is (about) a probability. For a
continuous variable the probability of hitting any single value exactly is 0.

{% include learning_anim.liquid id="ssp-cdf" script="ssp-cdf" extra="ssp-core"
   caption="Samples arrive one at a time. Left: the histogram, scaled to area 1, settles on the density. Right: the staircase, which steps up by 1/n at every sample, settles on the distribution. Choose the die to see a distribution that is a staircase itself." %}

## Steps become impulses

The slope of a step is infinite, so for a discrete variable the density is a row of
Dirac impulses, each with the weight of its probability:

$$
f_X(x) = \sum_i P(X = x_i)\,\delta(x - x_i).
$$

This looks artificial but it pays off: every formula with an integral over \\(f\_X\\)
now also works for discrete variables, and for mixtures of the two.

## Quantiles

Reading the cdf backwards gives **quantiles**. The \\(u\\)-quantile \\(x\_u\\) is the value
that is not exceeded with probability \\(u\\):

$$
F_X(x_u) = u .
$$

The 0.5-quantile is the **median**: half of the outcomes lie below it.

**Worked example.** Let \\(X\\) be a waiting time with density
\\(f\_X(x)\\) \\(=\lambda e^{-\lambda x}\\) for \\(x\ge 0\\) (the exponential distribution).
Integrating gives \\(F\_X(x)=1-e^{-\lambda x}\\). The median solves
\\(1-e^{-\lambda x}=1/2\\), so \\(x\_{0.5}\\) \\(=\ln 2/\lambda\approx 0.693/\lambda\\). That is less than the
mean \\(1/\lambda\\), because the long tail pulls the mean to the right but not the median.

**Complex variables.** For \\(Z = X + jY\\) the question "is \\(Z\le z\\)?" makes no sense,
because complex numbers have no order. A complex variable is described by the *joint* density of
\\(X\\) and \\(Y\\), see [2.2.3 Several variables at once](/learning/statistical-signal-processing/2-2-3-joint-distributions/).

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
A sonar measures the distance to a wall at 3 m. In 90 % of the pings the reading is
normal around 3 m; in 10 % no echo returns and the sensor reports its maximum, 4 m. The
cdf climbs smoothly around 3 m to 0.9, then jumps by 0.1 at 4 m. The density is a mixture:
\\(f\_X(x)\\) \\(=0.9\,f\_{\mathrm{normal}}(x)+0.1\,\delta(x-4)\\). Averaging blindly would give
\\(0.9\cdot 3+0.1\cdot 4=3.1\\) m, a distance where nothing is.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
While a foot swings forward, its clearance above the floor varies from step to
step: normal with standard deviation 8 mm. How high must the mean be so that only 1 step in
1000 comes closer than 10 mm? That is a quantile question. The 0.001-quantile of a
normal variable lies 3.09 standard deviations below the mean, so the mean must be
\\(10+3.09\cdot 8\approx 35\\) mm.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- The cdf \\(F\_X(x)=P(X\le x)\\) answers every question about \\(X\\); the pdf is its slope.
- Probabilities are areas under the pdf, or differences of the cdf.
- Discrete values are steps in the cdf and Dirac impulses in the pdf; a quantile reads the cdf backwards.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X\\) has the density \\(f\_X(x)=2x\\) for \\(0\le x\le 1\\). Find \\(F\_X\\), \\(P(X\le 0.5)\\) and the
median. (\\(F\_X=x^2\\); \\(0.25\\); \\(\sqrt{0.5}\approx 0.707\\).)
</div>
