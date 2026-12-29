---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2102
number: "2.2.2"
chapter: "2 Fundamentals of stochastic processes"
section: "2.2 Random variables"
title: "Basic distributions"
description: "The uniform and the normal distribution, and why the bell curve turns up everywhere."
objectives:
  - "Write down the uniform and normal densities and know what their parameters do"
  - "Compute normal probabilities with the error function"
  - "Explain with a Galton board why sums tend to be normal"
---

Two densities cover a surprising share of engineering: the one that knows only
the limits, and the one that appears when many small effects add up.

## Uniform

All values between \\(a\\) and \\(b\\) are equally likely:

$$
f_X(x) = \frac{1}{b-a} \ \text{ for } a \le x \le b, \qquad F_X(x) = \frac{x-a}{b-a} \ \text{ in between.}
$$

It is the model for a phase you know nothing about, and for rounding errors. If
an instrument rounds to steps of size \\(\Delta\\), the error is close to uniform on
\\([-\Delta/2,\Delta/2]\\), with variance \\(\Delta^2/12\\) (derived in [2.3.1 Moments of one random variable](/learning/statistical-signal-processing/2-3-1-moments/)). A discrete
uniform variable, like a die, takes \\(M\\) values with probability \\(1/M\\) each.

## Normal (Gaussian)

$$
f_X(x) = \frac{1}{\sqrt{2\pi}\,\sigma_X}\, \exp\!\left(-\frac{(x-m_X)^2}{2\sigma_X^2}\right)
$$

Two numbers say everything: \\(m\_X\\) is the position of the peak and \\(\sigma\_X\\) its width.
The integral has no closed form, so the distribution is written with the error function:

$$
F_X(x) = \frac12\left[1 + \operatorname{erf}\!\left(\frac{x-m_X}{\sqrt2\,\sigma_X}\right)\right].
$$

Because only the distance from \\(m\_X\\) in units of \\(\sigma\_X\\) matters, one table is enough for
all normal variables:

| \\(k\\) | \\(P(\lvert X-m\_X\rvert \gt  k\sigma\_X)\\) | in words |
|---|---|---|
| 1 | 0.317 | about 1 in 3 |
| 2 | 0.0455 | about 1 in 22 |
| 3 | 0.0027 | about 1 in 370 |
| 6 | \\(2.0\cdot10^{-9}\\) | about 1 in 500 million |

## Why normal?

Drop a ball through rows of pegs. At every peg it goes left or right by chance. The bin
it lands in counts how often it went right: a **sum of many small independent
effects**.

{% include learning_anim.liquid id="ssp-galton" script="ssp-galton" extra="ssp-core"
   caption="Every ball makes twelve independent left/right choices. The bins fill up to the binomial distribution (orange), and a normal density with the same mean and variance (green) already fits it closely. Move the slider: unequal chances shift the pile but keep the bell." %}

The exact distribution of the bin is binomial. With 12 rows and fair pegs the
middle bin has probability 0.2256, and the normal density at that point is 0.2303, only 2 %
off after just 12 terms. The **central limit theorem** ([2.4.3 Expectations of transformed vectors](/learning/statistical-signal-processing/2-4-3-moments-of-transformed-vectors/)) says that
this is no accident: sums of many independent variables tend to the normal
distribution almost no matter what each one looks like. Thermal noise in a resistor,
the sum of countless electron motions, is the classic case.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
An encoder with 360 ticks per turn sits on a wheel with a circumference of 0.5 m. One tick
is \\(\Delta=1.39\\) mm, so each position reading has a uniform rounding error
with \\(\sigma=\Delta/\sqrt{12}=0.40\\) mm. The slip over a whole drive, in contrast, is the sum of
hundreds of small slips, and is well described by a normal variable.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The controller checks 28 joint sensors 500 times a second and raises an alarm
when an error exceeds \\(3\sigma\\). With normal noise that is
\\(28\cdot 500\cdot 0.0027\approx 38\\) false alarms **per second**. At \\(6\sigma\\) it is one false
alarm in about ten hours. "Three sigma is safe" is only true if you ask rarely.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Uniform: only the limits are known. Rounding to steps \\(\Delta\\) gives variance \\(\Delta^2/12\\).
- Normal: fixed by mean and standard deviation; count distances in units of \\(\sigma\\).
- Sums of many small independent effects tend to be normal. That is why it is everywhere.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Normal noise with \\(\sigma=0.2\\) V sits on a signal of 0 V. A comparator switches at 0.5 V. How
often does noise alone switch it? (0.5 V is \\(2.5\sigma\\), one side only:
\\(P=0.0062\\), about 6 in 1000 looks.)
</div>
