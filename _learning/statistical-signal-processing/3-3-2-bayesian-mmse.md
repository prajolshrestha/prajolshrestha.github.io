---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3152
number: "3.3.2"
chapter: "3 Introduction to estimation theory"
section: "3.3 Bayesian parameter estimation"
title: "Bayesian MMSE estimation"
description: "The mean of the posterior: the estimator with the smallest squared error, and the seed of the Kalman filter."
objectives:
  - "Show that the posterior mean minimises the mean square error"
  - "Combine a normal prior with normal measurements"
  - "State the Bayesian Cramér-Rao bound"
---

If small mistakes are fine and large ones are terrible, use squared cost. The best answer is then the **centre of gravity** of the posterior.

## The conditional mean

Minimise the risk for given data \\(\mathbf{x}\\),

$$
R(\hat{\boldsymbol{\phi}}\mid\mathbf{x}) = \int\lVert\hat{\boldsymbol{\phi}}-\boldsymbol{\phi}\rVert^2\,f_{\boldsymbol{\Phi}\mid\mathbf{X}}(\boldsymbol{\phi}\mid\mathbf{x})\,\mathrm d\boldsymbol{\phi} .
$$

Set the gradient to zero: \\(2\int(\hat{\boldsymbol{\phi}}-\boldsymbol{\phi})\,f\_{\boldsymbol{\Phi}\mid\mathbf{X}}\,\mathrm d\boldsymbol{\phi}\\) \\(=\mathbf{0}\\). The first term is \\(\hat{\boldsymbol{\phi}}\\) times area 1, so

$$
\hat{\boldsymbol{\phi}}_{\text{MMSE}} = \int\boldsymbol{\phi}\,f_{\boldsymbol{\Phi}\mid\mathbf{X}}(\boldsymbol{\phi}\mid\mathbf{x})\,\mathrm d\boldsymbol{\phi} = \mathcal{E}\{\boldsymbol{\Phi}\mid\mathbf{x}\} .
$$

The promise of [2.3.3 Conditional expectation](/learning/statistical-signal-processing/2-3-3-conditional-expectations/) is kept: the conditional mean is the best guess. Remember the classical case in [3.2.1 How good is an estimator?](/learning/statistical-signal-processing/3-2-1-performance-criteria/), where the MMSE estimator depended on the unknown parameter and could not be built. Here it needs only the prior and the likelihood. The price is that you must have a prior.

## Normal prior, normal noise

Belief before: \\(\Phi\sim\mathcal N(m\_p,\sigma\_p^2)\\). Then \\(N\\) independent measurements with noise variance \\(\sigma^2\\) and average \\(\bar x\\). Multiply prior and likelihood; the exponents are parabolas, and a sum of parabolas is a parabola. The posterior is normal with

$$
\hat\phi = m_p + w\,(\bar x-m_p), \qquad w = \frac{\sigma_p^2}{\sigma_p^2+\sigma^2/N}, \qquad \frac{1}{\sigma_{\text{post}}^2} = \frac{1}{\sigma_p^2}+\frac{N}{\sigma^2} .
$$

Read it slowly, it is worth it:

- The new estimate is the old belief plus a **correction**, proportional to the surprise \\(\bar x-m\_p\\).
- The weight \\(w\\) asks who is more trustworthy. A vague prior or many data: \\(w\to1\\), believe the data. A sharp prior or bad sensors: \\(w\to0\\), keep the belief.
- **Certainties add.** The inverse variances of prior and data are simply summed, so the posterior is always sharper than both.

{% include learning_anim.liquid id="ssp-belief" script="ssp-belief" extra="ssp-core"
   caption="The unicycle believes from its wheel turns that the wall is 2 m away (dashed prior). Pings tell another story (orange). The blue posterior starts at the prior, moves towards the data with every ping, and gets narrower all the time." %}

**Worked example.** Prior 2.00 m with \\(\sigma\_p=0.4\\) m; ping noise \\(\sigma=0.8\\) m. After one ping: \\(w=\frac{0.16}{0.16+0.64}=0.2\\). After four: \\(w=\frac{0.16}{0.16+0.16}=0.5\\), and \\(\sigma\_{\text{post}}\\) \\(=\sqrt{0.16\cdot0.5}\\) \\(=0.28\\) m, better than the prior (0.40) and better than the four pings alone (\\(0.8/\sqrt4=0.40\\)).

Here the posterior is symmetric, so mean, median and mode are equal and MAP gives the same answer. For the bit of [3.3.1 Maximum a posteriori (MAP)](/learning/statistical-signal-processing/3-3-1-map-estimation/) they differ: the conditional mean is \\(P(\Phi=1\mid x)\\), a number like 0.8. It is no valid bit, but it is a useful measure of how sure we are, a "soft bit".

## The Bayesian Cramér-Rao bound

Prior knowledge is information too. In the Fisher information the likelihood is replaced by the joint density \\(f\_{\mathbf{X}\mid\Phi}\cdot f\_\Phi\\), and the logarithm turns the product into a sum of two contributions:

$$
\mathcal{E}\{(\hat\Phi-\Phi)^2\} \ge \frac{1}{J_{\text{data}}+J_{\text{prior}}}, \qquad J_{\text{prior}} = \mathcal{E}\Big\{\Big(\frac{\partial\ln f_\Phi(\Phi)}{\partial\phi}\Big)^2\Big\} \ge 0 .
$$

The bound can never be higher than the classical one. In the normal case it is \\(1/(N/\sigma^2+1/\sigma\_p^2)\\), exactly \\(\sigma\_{\text{post}}^2\\): the conditional mean reaches it.

## Where this leads

Let the posterior be the prior of the next time step, after moving a little and adding some uncertainty for the motion ([2.4.3 Expectations of transformed vectors](/learning/statistical-signal-processing/2-4-3-moments-of-transformed-vectors/)). Predict, correct, predict, correct: that is the **Kalman filter**. You now have all its parts.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Between two pings the robot drives on: the mean moves by the distance driven and the variance grows by the slip. Then a ping comes: the formulas above pull the mean to the data and shrink the variance. The uncertainty breathes in and out, but never runs away. Wheels alone drift, pings alone are noisy; together they are better than either.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
How far does the torso lean? The gyroscope, summed up, predicts 2.0° with \\(\sigma=0.5°\\). The accelerometer, reading the direction of gravity, says 3.0° with \\(\sigma=1.0°\\) (it is disturbed by every step). Weight \\(w=\frac{0.25}{0.25+1}=0.2\\): the best estimate is 2.2°, with \\(\sigma\\) \\(=\sqrt{0.25\cdot0.8}\\) \\(=0.45°\\). This fusion runs a few hundred times per second in every walking robot.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Squared cost: the best estimate is the posterior mean \\(\mathcal{E}\\{\boldsymbol{\Phi}\mid\mathbf{x}\\}\\).
- Normal case: belief + weight × surprise, and inverse variances add.
- Prior information can only lower the Cramér-Rao bound. Repeating the step over time gives the Kalman filter.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Prior \\(\mathcal N(20,\,2^2)\\) for a room temperature, one thermometer reading 23 with \\(\sigma=1\\). Estimate and uncertainty? (\\(w=4/5\\): 22.4, \\(\sigma\\) \\(=\sqrt{4\cdot\frac15}\\) \\(=0.89\\).)
</div>
