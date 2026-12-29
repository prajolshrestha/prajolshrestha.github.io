---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2104
number: "2.2.4"
chapter: "2 Fundamentals of stochastic processes"
section: "2.2 Random variables"
title: "Conditional densities"
description: "What you know about X once you have seen Y: cut the joint density and rescale."
objectives:
  - "Compute a conditional density from a joint density"
  - "Turn a condition around with Bayes' rule"
  - "Predict what a jointly normal pair tells about each other"
---

Measuring one thing changes what you should believe about another. The conditional density is
the updated belief.

## Conditioning on an event

For an event \\(A\\) with \\(P(A)\gt 0\\),

$$
F_{X\mid A}(x) = \frac{P(X \le x \ \text{ and } A)}{P(A)}, \qquad f_{X\mid A}(x) = \frac{\mathrm dF_{X\mid A}(x)}{\mathrm dx}.
$$

You keep only the outcomes in \\(A\\) and rescale so that the total is 1 again.

## Conditioning on a value

Now let the event be "\\(Y\\) came out as \\(y\\)". Cut the joint landscape along the line \\(Y=y\\).
The profile of the cut has the right shape, but its area is \\(f\_Y(y)\\), not 1. Divide:

$$
f_{X\mid Y}(x \mid y) = \frac{f_{XY}(x,y)}{f_Y(y)} .
$$

{% include learning_anim.liquid id="ssp-slice" script="ssp-slice" extra="ssp-core"
   caption="The orange beam is the observed value of Y. The profile of the joint density along the beam, rescaled to area 1, is the conditional density of X (orange). It moves with y and is narrower than the marginal (dashed): observing Y taught us something about X. Set ρ = 0 and the two curves coincide." %}

If \\(X\\) and \\(Y\\) are independent, the profile looks the same at every \\(y\\), and
\\(f\_{X\mid Y}(x\mid y)=f\_X(x)\\): the observation changes nothing.

## Bayes' rule

The joint density can be cut in both directions,
\\(f\_{XY}(x,y)\\) \\(=f\_{X\mid Y}(x\mid y)f\_Y(y)\\) \\(=f\_{Y\mid X}(y\mid x)f\_X(x)\\). Setting the two equal gives

$$
f_{X\mid Y}(x \mid y) = \frac{f_{Y\mid X}(y\mid x)\, f_X(x)}{f_Y(y)} .
$$

This turns "how likely is this reading if the wall is at \\(x\\)?", which a sensor data sheet
tells you, into "where is the wall, given this reading?", which you want. All of
[Bayesian estimation](/learning/statistical-signal-processing/3-3-bayesian-estimation/) grows from this line.

## The normal case

Let \\(X\\) and \\(Y\\) have zero mean, unit variance and correlation \\(\rho\\). Their joint density
is proportional to \\(\exp\big(-\frac{x^2-2\rho xy+y^2}{2(1-\rho^2)}\big)\\). Fix \\(y\\) and complete the square in \\(x\\):

$$
x^2 - 2\rho x y + y^2 = (x-\rho y)^2 + (1-\rho^2)\,y^2 .
$$

The last term does not contain \\(x\\); it goes into the scaling. What is left is a normal density with

$$
\text{mean } \rho\,y, \qquad \text{variance } 1-\rho^2 .
$$

With general means and variances:

$$
\mathcal{E}\{X\mid y\} = m_X + \rho\,\frac{\sigma_X}{\sigma_Y}\,(y-m_Y), \qquad \sigma^2_{X\mid y} = \sigma_X^2\,(1-\rho^2).
$$

The variance does not depend on *which* \\(y\\) you saw. Remember this pair of formulas:
it is the heart of Wiener and Kalman filters.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Driving blind, the robot turns a little by chance at every step. After a while its sideways error
\\(Y\\) and its heading error \\(\Theta\\) are linked: whoever drifted left is mostly also pointing
left. For steady random turning the correlation is \\(\rho=\sqrt3/2=0.87\\). After 10 s let
\\(\sigma\_Y=0.58\\) m. If a compass now measures the heading, the variance of the *position*
drops to \\(1-\rho^2=25\,\%\\): \\(\sigma\\) falls from 0.58 m to 0.29 m, although nobody measured the position.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The force under a foot has two very different conditional densities: normal around
589 N with \\(\sigma=100\\) N given "this foot carries the robot", and normal around 0 N with \\(\sigma=5\\) N given "in the
air". With contact 60 % of the time the overall density is
\\(0.6\,f(F\mid\text{contact})+0.4\,f(F\mid\text{air})\\), two separate humps. Bayes' rule reads it
backwards: a reading of 300 N is 2.9 standard deviations from the first hump but 60 from the second, so it means contact, almost certainly.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Conditioning = cut the joint density at the observed value and rescale to area 1.
- Bayes' rule swaps the condition: from "reading given state" to "state given reading".
- For normal pairs the new mean moves linearly with \\(y\\) and the variance shrinks by the factor \\(1-\rho^2\\).
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
For \\(f\_{XY}=x+y\\) on the unit square find \\(f\_{X\mid Y}(x\mid y)\\) and evaluate it at \\(y=0\\) and \\(y=1\\).
(\\(\frac{x+y}{y+1/2}\\); it is \\(2x\\) at \\(y=0\\) and \\(\frac{2}{3}(x+1)\\) at \\(y=1\\).)
</div>
