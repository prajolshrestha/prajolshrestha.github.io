---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3100
number: "3.2"
chapter: "3 Introduction to estimation theory"
section: "3.2 Classical parameter estimation"
title: "Classical parameter estimation"
description: "The parameter is a fixed unknown number, and only the data may speak. An overview of what follows."
objectives:
  - "State the setting of classical estimation"
  - "See an estimate as a number and as a random variable"
  - "Know the two main methods of this section"
---

You repeat an experiment \\(N\\) times and get \\(x\_1,\dots,x\_N\\). The model behind the data has a known *form*, say normal, but unknown parameters, say \\(\boldsymbol{\phi}=(m,\sigma^2)\\). They are fixed. Nobody claims to know anything about them beforehand. What do you do?

## Two views of the same rule

**Using it.** Put in the numbers, get a number: \\(\hat\phi\\) \\(=\Theta(x\_1,\dots,x\_N)\\). This is what runs in the robot.

**Judging it.** Put in the random variables, get a random variable: \\(\hat\Phi\\) \\(=\Theta(X\_1,\dots,X\_N)\\). This is how the designer thinks: over all data that could have come, how are the results spread around the truth?

Note what is random and what is not: the *parameter* is fixed, the *estimate* is random. In [3.3 Bayesian parameter estimation](/learning/statistical-signal-processing/3-3-bayesian-estimation/) both will be random.

{% include learning_anim.liquid id="ssp-pings" script="ssp-pings" extra="ssp-core"
   caption="The setting in one picture. The unicycle pings a wall at a fixed but unknown distance. Every ping is a random observation. The average is an estimate; it changes with every new ping and becomes more and more reliable, but it is never the truth itself." %}

**Worked example.** Three rules for estimating a mean from \\(N\\) observations with variance \\(\sigma^2\\):

| Rule | on average | variance |
|---|---|---|
| the average of all | right | \\(\sigma^2/N\\) |
| just the first value | right | \\(\sigma^2\\) |
| always say 3 | wrong, except when the truth is 3 | 0 |

All three are estimators; nothing in the definition says that a rule must be sensible. The third shows that a small variance alone means nothing, the second that being right on average is not enough.

## What comes next

1. [3.2.1 How good is an estimator?](/learning/statistical-signal-processing/3-2-1-performance-criteria/): how to measure the quality of a rule, and the limit that no rule can beat.
2. [3.2.2 MMSE and least squares](/learning/statistical-signal-processing/3-2-2-mmse-and-least-squares/): find parameters so that a model's *output* fits observed data. Needs no densities.
3. [3.2.3 Maximum likelihood](/learning/statistical-signal-processing/3-2-3-maximum-likelihood/): find the parameters that make the observed data most probable. Needs a density.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Fixed unknown numbers of this robot: the wheel radius, the offset of the gyroscope, the delay of the sonar. They do not change from drive to drive. Measure, estimate once, store the values.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Fixed unknown numbers here: 28 joint offsets, the masses of the limbs, the position of the camera in the head. They are found by moving through many poses and estimating all of them together, a big classical estimation problem called calibration.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Classical: the parameter is a fixed unknown, and only the data are used.
- An estimate is a number when you use the rule, and a random variable when you judge it.
- Good rules are right on average *and* have a small spread.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
For IID data with mean \\(m\\), is \\(\hat m=\frac{1}{2}(x\_1+x\_N)\\) right on average? Its variance? When would you use it? (Yes; \\(\sigma^2/2\\); only if storing all values is impossible and \\(N\\) is small.)
</div>
