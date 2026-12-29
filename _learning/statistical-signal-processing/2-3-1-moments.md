---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2151
number: "2.3.1"
chapter: "2 Fundamentals of stochastic processes"
section: "2.3 Expected values"
title: "Moments of one random variable"
description: "Mean, variance, skewness and kurtosis: position, width, lopsidedness and tails."
objectives:
  - "Compute moments and central moments of a density"
  - "Read mean, variance, skewness and kurtosis as shape properties"
  - "Tell sub-Gaussian from super-Gaussian variables"
---

Moments describe a density the way you would describe an object to someone on the phone:
where it is, how big, whether it leans, whether it has long arms.

## Definitions

The \\(n\\)-th **moment** and the \\(n\\)-th **central moment** of a real variable are

$$
m_X^{(n)} = \mathcal{E}\{X^n\}, \qquad \mu_X^{(n)} = \mathcal{E}\{(X-m_X)^n\} .
$$

Central moments are measured from the mean, so they do not change when you shift the density.
If the density is symmetric around its mean, all odd central moments are 0:
left and right cancel.

**Mean** \\(m\_X=\mathcal{E}\\{X\\}\\): the centre of gravity. Cut the density out of plywood and it
balances exactly there.

{% include learning_anim.liquid id="ssp-balance" script="ssp-balance" extra="ssp-core"
   caption="The pivot searches for the balance point and finds it at the mean, not at the peak. Try the triangle with the long tail: the mean lies well to the right of the peak. The green arrows mark one standard deviation to each side." %}

**Quadratic mean** \\(m\_X^{(2)}=\mathcal{E}\\{X^2\\}\\): the average power of a signal.

**Variance** \\(\sigma\_X^2=\mu\_X^{(2)}\\): the average squared distance from the mean. By linearity,

$$
\sigma_X^2 = \mathcal{E}\{X^2 - 2m_XX + m_X^2\} = \mathcal{E}\{X^2\} - m_X^2 .
$$

In signal terms: AC power = total power − DC power. Its root \\(\sigma\_X\\), the **standard
deviation**, has the same unit as \\(X\\).

**Skewness** \\(\mu\_X^{(3)}\\): positive if the long tail is on the right.

**Kurtosis**, here in the unnormalised form used in this lecture,

$$
\operatorname{kurt}(X) = \mu_X^{(4)} - 3\sigma_X^4 .
$$

The \\(3\sigma^4\\) is the fourth central moment of a normal variable, so kurtosis is **0 for a
normal** density. Positive means *super-Gaussian*: sharp peak, heavy tails, large outliers. Negative
means *sub-Gaussian*: flat, with hardly any tail. (Many books and all common software divide by \\(\sigma\_X^4\\);
check which one you have.)

## Three densities with the same variance

For a uniform variable on \\([-A,A]\\):

$$
\sigma^2 = \int_{-A}^{A} \frac{x^2}{2A}\,\mathrm dx = \frac{A^2}{3}, \qquad \mu^{(4)} = \frac{A^4}{5}, \qquad \operatorname{kurt} = \frac{A^4}{5} - \frac{A^4}{3} = -\frac{2A^4}{15} = -\frac65\sigma^4 .
$$

| Density | \\(\mu^{(4)}\\) | kurtosis | type |
|---|---|---|---|
| uniform | \\(1.8\,\sigma^4\\) | \\(-1.2\,\sigma^4\\) | sub-Gaussian |
| normal | \\(3\,\sigma^4\\) | \\(0\\) | |
| Laplacian, \\(\frac{1}{\sqrt2\sigma}e^{-\sqrt2\lvert x\rvert/\sigma}\\) | \\(6\,\sigma^4\\) | \\(+3\,\sigma^4\\) | super-Gaussian |

Speech samples are close to Laplacian: mostly near zero, sometimes very loud. That is a
practical way to tell a voice from background noise.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Now and then the sonar pulse bounces off a side wall and arrives late. Model: 90 % of the errors
are normal with \\(\sigma=2\\) cm, 10 % are 30 cm too long. Then the mean error is 3 cm, the
standard deviation 9.2 cm (not 2 cm!) and the skewness is clearly positive (normalised: 2.5).
Skewness is a warning light: errors that only go one way have a physical cause.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Accelerometer noise at the hip: 95 % of the samples have \\(\sigma=1\\), but in the 5 % around
foot impacts \\(\sigma=5\\). The total variance is \\(0.95+0.05\cdot25=2.2\\), and the
normalised kurtosis is about 17. An alarm at \\(3\sigma\\) designed for a normal variable will go
off at almost every step. The variance alone hides this; the kurtosis shows it.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Mean = balance point, variance = mean squared distance from it, \\(\sigma\_X^2=\mathcal{E}\\{X^2\\}-m\_X^2\\).
- Skewness tells which side has the long tail; symmetric densities have none.
- Kurtosis compares the tails with a normal density: 0 normal, positive heavy tails, negative flat.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
For the exponential density \\(f\_X(x)=e^{-x}\\), \\(x\ge0\\), use \\(\mathcal{E}\\{X^n\\}=n!\\) to find mean, variance,
third central moment and kurtosis. (\\(1\\), \\(1\\), \\(2\\), \\(6\\).)
</div>
