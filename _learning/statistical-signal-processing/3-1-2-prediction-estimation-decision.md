---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3052
number: "3.1.2"
chapter: "3 Introduction to estimation theory"
section: "3.1 Estimation theory within statistics"
title: "Prediction, estimation and decision"
description: "Three kinds of questions you can ask, what each needs to know, and the two schools of estimation."
objectives:
  - "Tell prediction, parameter estimation and decision apart"
  - "Name the parts of an estimation problem"
  - "Explain the difference between classical and Bayesian estimation"
---

Most problems in signal processing are one of three questions. Naming the right one is half of the solution.

{% include learning_anim.liquid id="ssp-three" script="ssp-three" extra="ssp-core"
   caption="One recording, three questions. Prediction uses a known model to say what comes next, with a margin. Estimation uses the data to find an unknown number. Decision picks one of a few options." %}

## Prediction

*Known*: the model, with its parameters. *Wanted*: observations that are not there yet.

Tomorrow's weather, the next speech sample, where the ball will be in 0.2 s. You do not need the full joint density; often a few expectations are enough. For neighbours with correlation 0.85 and mean \\(m\\) the best straight-line prediction is \\(\hat x[k+1]=m+0.85\,(x[k]-m)\\), the conditional mean of [2.2.4 Conditional densities](/learning/statistical-signal-processing/2-2-4-conditional-distributions/).

## Parameter estimation

*Known*: observations and the *form* of the model. *Wanted*: the values of its parameters. The parts of such a problem always have the same names:

- the **parameter vector** \\(\boldsymbol{\phi}\\), for example a distance, or mean and variance,
- the **observation vector** \\(\mathbf{x}\\), related to the parameters through an unknown or noisy mechanism, often \\(\mathbf{X}=g(\boldsymbol{\phi})+\mathbf{N}\\),
- the **estimator** \\(\Theta\\), a rule that turns observations into a guess,
- the **estimate** \\(\hat{\boldsymbol{\phi}}=\Theta(\mathbf{x})\\), the result.

The *estimator* is the recipe, the *estimate* is the cake. Seen before the experiment, \\(\hat{\boldsymbol{\Phi}}=\Theta(\mathbf{X})\\) is a random vector, because the ingredients are random. This is how we will judge estimators: not by one lucky result but by the spread of all possible ones.

## Decision

Like estimation, but the parameter can only take a few values: bit 0 or 1, contact or no contact, one of ten spoken digits. Also called hypothesis testing. An estimate is never exactly right, only close. A decision is right or wrong.

## Two schools of estimation

| | Classical | Bayesian |
|---|---|---|
| the parameter is | an unknown but **fixed** number \\(\boldsymbol{\phi}\\) | a **random** variable \\(\boldsymbol{\Phi}\\) with a density |
| what goes in | only the data | data and prior knowledge \\(f\_{\boldsymbol{\Phi}}(\boldsymbol{\phi})\\) |
| typical methods | least squares, maximum likelihood | MAP, conditional mean |
| in this course | [3.2 Classical parameter estimation](/learning/statistical-signal-processing/3-2-classical-estimation/) | [3.3 Bayesian parameter estimation](/learning/statistical-signal-processing/3-3-bayesian-estimation/) |

Bayesian estimation can be read as *predicting the parameter* from the observations: the roles of the two are swapped, the mathematics is the same. If you know nothing beforehand, both schools often meet.

Two relatives: **signal estimation** finds the value of a signal at some time (prediction plus parameter estimation; it leads to Wiener and Kalman filters). **Spectrum estimation** finds a whole curve, the PSD.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Prediction: where will I be in one second at this speed? Estimation: how large is my wheel radius, given ten measured drives? Decision: is the thing in front of me a wall or a doorway? A navigating robot answers all three, many times a second.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Prediction: where will my centre of mass be when the foot lands? Estimation: how heavy is the box I just lifted? Decision: is my left foot on the ground? Classical for the box: use only the torque readings. Bayesian: the label says 5 kg, give or take one, and the torque readings correct that.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Prediction: model known, future data wanted. Estimation: data known, a number wanted. Decision: data known, one of a few options wanted.
- The estimator is a rule; the estimate is its result, and it is random before the experiment.
- Classical: the parameter is a fixed unknown. Bayesian: it is random, with a prior.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Sort: (a) guessing the age of a person from a photo, (b) spam filter, (c) stock price tomorrow, (d) delay of an echo. (Estimation, decision, prediction, estimation.)
</div>
