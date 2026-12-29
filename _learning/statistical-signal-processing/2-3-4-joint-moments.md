---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2154
number: "2.3.4"
chapter: "2 Fundamentals of stochastic processes"
section: "2.3 Expected values"
title: "Correlation and covariance"
description: "One number for how two variables move together, and what that number does not tell you."
objectives:
  - "Compute correlation, covariance and the correlation coefficient"
  - "Separate three words: independent, uncorrelated, orthogonal"
  - "Give an example of dependent but uncorrelated variables"
---

When one variable is above its mean, is the other one too? The covariance measures exactly this.

## Definitions

A joint moment of two real variables is \\(\mathcal{E}\\{X^nY^m\\}\\). The one with \\(n=m=1\\) is so important that it has its own name:

$$
\text{correlation: } \mathcal{E}\{XY\}, \qquad \text{covariance: } C_{XY} = \mathcal{E}\{(X-m_X)(Y-m_Y)\} = \mathcal{E}\{XY\} - m_Xm_Y .
$$

In the covariance, a pair with both values above their means counts positive, and so does a pair with both below. One above and one below
counts negative. Dividing by both standard deviations removes the units and gives the **correlation coefficient**

$$
\rho_{XY} = \frac{C_{XY}}{\sigma_X\sigma_Y}, \qquad -1 \le \rho_{XY} \le 1 .
$$

Why can it not exceed 1? For every number \\(a\\) the variance of \\(X-aY\\) is non-negative:
\\(\sigma\_X^2-2aC\_{XY}+a^2\sigma\_Y^2\ge0\\). Put in \\(a=C\_{XY}/\sigma\_Y^2\\) and you get \\(C\_{XY}^2\le\sigma\_X^2\sigma\_Y^2\\). The limit \\(\pm1\\) is
reached exactly when \\(X-aY\\) is constant, that is, when \\(X\\) is a straight-line function of \\(Y\\).

## Three words that are easy to mix up

{% include diagram.liquid name="ssp-dependence" alt="Independence implies uncorrelated; the reverse holds only for jointly normal variables; uncorrelated and orthogonal are the same if one mean is zero" caption="Independence is the strong statement about the whole density. The other two are statements about a single average." %}

- **Independent**: the joint density factors. Nothing about \\(Y\\) helps with \\(X\\).
- **Uncorrelated**: \\(C\_{XY}=0\\). No *linear* rule based on \\(Y\\) helps with \\(X\\).
- **Orthogonal**: \\(\mathcal{E}\\{XY\\}=0\\). The word fits because \\(\mathcal{E}\\{XY\\}\\) behaves like a scalar product.

Independent variables are uncorrelated, since then \\(\mathcal{E}\\{XY\\}=\mathcal{E}\\{X\\}\mathcal{E}\\{Y\\}\\). The reverse is false:

{% include learning_anim.liquid id="ssp-uncorr" script="ssp-joint" extra="ssp-core"
   caption="On the ring and the parabola the correlation settles at 0, although X clearly tells you something about Y. The correlation coefficient only sees straight lines." %}

And a warning in the other direction: a strong correlation does not show that one variable *causes* the other. Both may follow a third.

**Worked example: two sensors, one source.** Two microphones pick up the same signal \\(S\\) (variance 1) plus their own independent noise (variance 0.25):
\\(X=S+N\_1\\), \\(Y=S+N\_2\\), all with zero mean. Then

$$
C_{XY} = \mathcal{E}\{S^2\} + \mathcal{E}\{SN_2\} + \mathcal{E}\{N_1S\} + \mathcal{E}\{N_1N_2\} = 1, \qquad \rho_{XY} = \frac{1}{\sqrt{1.25}\sqrt{1.25}} = 0.8 .
$$

Only the common part survives the averaging. Correlation is a tool for **finding what two noisy signals share**, and [2.6.8 Applications of correlation functions](/learning/statistical-signal-processing/2-6-8-correlation-applications/) builds on it.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The sideways error and the heading error of a robot that drives blind grow together: \\(\rho=0.87\\). The forward error has
\\(\rho\approx0\\) with both. So a compass helps against sideways drift and does nothing against a wrong forward distance;
for that you need something that is correlated with it, such as a range sensor.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
While the robot sways, weight moves from one foot to the other: what \\(F\_L\\) gains, \\(F\_R\\) loses. With a sway of \\(\sigma=60\\) N and sensor noise of 5 N,
the covariance is \\(-3600\\) N² and \\(\rho=-3600/3625=-0.99\\). If this number suddenly moves towards 0 during quiet standing, a force
sensor is failing or something else is touching the robot.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Covariance: do the two variables deviate from their means together? \\(\rho\\) is its unit-free version, between −1 and 1.
- Independent ⇒ uncorrelated. The reverse is wrong in general, true for jointly normal variables.
- Correlation sees only straight-line relations and says nothing about causes.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X\\) is \\(-1\\), \\(0\\) or \\(1\\), each with probability \\(1/3\\), and \\(Y=X^2\\). Compute \\(C\_{XY}\\). Are they independent? (\\(\mathcal{E}\\{XY\\}=\mathcal{E}\\{X^3\\}=0\\) and \\(m\_X=0\\), so \\(C\_{XY}=0\\). Not independent: \\(X=0\\) forces \\(Y=0\\).)
</div>
