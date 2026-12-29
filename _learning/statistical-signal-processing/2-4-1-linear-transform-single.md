---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2201
number: "2.4.1"
chapter: "2 Fundamentals of stochastic processes"
section: "2.4 Linear transforms of random variables"
title: "Linear transform of one variable"
description: "Scale and shift a random variable: the density stretches, moves, and keeps its area."
objectives:
  - "Derive the density of Y = aX + b from the density of X"
  - "Compute mean, variance and higher moments of Y directly"
  - "Standardise a random variable, and handle an invertible or non-invertible curve"
---

A sensor gives volts, you want metres. A motor turns at some rate, you want the speed over ground. Almost every measured quantity passes through \\(Y=aX+b\\). What happens to its randomness?

## Probability is conserved

Suppose \\(a\gt 0\\). If \\(X\\) falls into the thin strip \\([x\_0,\,x\_0+\mathrm dx]\\), then \\(Y\\) falls into \\([y\_0,\,y\_0+\mathrm dy]\\) with \\(y\_0=ax\_0+b\\) and \\(\mathrm dy=a\,\mathrm dx\\). It is the same event,
so it has the same probability:

$$
f_Y(y_0)\,\mathrm dy = f_X(x_0)\,\mathrm dx .
$$

The strip got wider by the factor \\(a\\), so the density must get lower by the same factor. For \\(a\lt 0\\) the axis is mirrored, and only the size of \\(a\\) counts for the width. Together:

$$
f_Y(y) = \frac{1}{\lvert a\rvert}\; f_X\!\left(\frac{y-b}{a}\right) .
$$

{% include learning_anim.liquid id="ssp-stretch" script="ssp-stretch" extra="ssp-core"
   caption="Drag a and b. The coloured strips show where the same probability goes. A large a makes the density wide and low, a small one narrow and high, a negative one mirrors it. The area is always 1." %}

**Worked example.** \\(X\\) is exponential, \\(f\_X(x)=e^{-x}\\) for \\(x\ge0\\), and \\(Y=-2X+3\\). Then \\(x=(y-3)/(-2)=(3-y)/2\\), and

$$
f_Y(y) = \tfrac12\, e^{-(3-y)/2} \quad \text{for } y \le 3 .
$$

The tail that ran to the right now runs to the left, twice as long, starting at 3.

## Moments without the density

Linearity of \\(\mathcal{E}\\{\cdot\\}\\) gives them at once:

$$
m_Y = a\,m_X + b, \qquad \sigma_Y^2 = \mathcal{E}\{(aX+b-am_X-b)^2\} = a^2\sigma_X^2, \qquad \mu_Y^{(n)} = a^n\mu_X^{(n)} .
$$

The shift \\(b\\) moves the mean and nothing else. The variance scales with the *square* of \\(a\\), the standard deviation with \\(\lvert a\rvert\\). The kurtosis scales with \\(a^4\\), but its sign stays: **a linear transform never turns one
type of density into another**. Uniform stays uniform, normal stays normal.

**Standardising.** With \\(a=1/\sigma\_X\\) and \\(b=-m\_X/\sigma\_X\\) the result \\(Y=(X-m\_X)/\sigma\_X\\) has mean 0 and variance 1. This is how one table serves all normal variables.

## When the curve is not a line

For an invertible curve \\(y=g(x)\\) the same argument holds in every tiny strip, with the slope \\(g^{\prime}(x)\\) in the role of \\(a\\). If several \\(x\\) lead to the same \\(y\\), add their contributions:

$$
f_Y(y) = \sum_{i} \frac{f_X(x_i)}{\lvert g'(x_i)\rvert}, \qquad \text{over all } x_i \text{ with } g(x_i)=y .
$$

Example: \\(X\\) uniform on \\([-1,1]\\) and \\(Y=X^2\\). Both \\(+\sqrt y\\) and \\(-\sqrt y\\) contribute \\(\frac{1/2}{2\sqrt y}\\), so \\(f\_Y(y)=\frac{1}{2\sqrt y}\\) on \\((0,1]\\). A curve, unlike a line, does change the type of density.

A complex variable \\(aZ+b\\) is a linear map of two real variables, the topic of the next page.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The wheel has radius \\(r=0.08\\) m, so speed is \\(v=r\,\omega\\). If the wheel rate is \\(\omega=6.25\\) rad/s with \\(\sigma=0.5\\) rad/s, then \\(v\\) has mean 0.5 m/s and \\(\sigma=0.04\\) m/s. If the motor is mounted the other way round, \\(a=-0.08\\): the mean changes sign, the standard deviation is
still 0.04 m/s.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
A knee motor drives the joint through a 100:1 gear. The encoder on the motor side rounds to 0.1°, a uniform error with \\(\sigma=0.029°\\). On the joint side \\(a=1/100\\): the error is uniform again, 100 times narrower, its density 100 times higher, \\(\sigma=0.00029°\\).
Gears make cheap encoders look excellent. (Play in the gear is not part of \\(Y=aX+b\\) and is the real limit.)
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(f\_Y(y)\\) \\(=\frac{1}{\lvert a\rvert}f\_X\big(\frac{y-b}{a}\big)\\): stretch by \\(a\\), shift by \\(b\\), lower by \\(\lvert a\rvert\\) to keep the area 1.
- Mean \\(am\_X+b\\), variance \\(a^2\sigma\_X^2\\). The offset never touches the spread.
- Lines keep the type of density; curves change it.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X\\) is uniform on \\([0,1]\\). Which \\(a\\) and \\(b\\) give a variable with mean 0 and variance 1? What is its density? (\\(a=\sqrt{12}\\), \\(b=-\sqrt3\\); uniform on \\([-\sqrt3,\sqrt3]\\) with height \\(1/\sqrt{12}=0.289\\).)
</div>
