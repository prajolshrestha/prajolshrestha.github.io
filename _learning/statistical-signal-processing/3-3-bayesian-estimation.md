---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3150
number: "3.3"
chapter: "3 Introduction to estimation theory"
section: "3.3 Bayesian parameter estimation"
title: "Bayesian parameter estimation"
description: "Start with a belief, let the data correct it, and choose the answer that costs least."
objectives:
  - "Combine prior and likelihood into the posterior"
  - "Define cost function and risk"
  - "See that mean, median and mode are the best answers to three different costs"
---

Three heads in three flips. Maximum likelihood says: this coin always shows heads. You say: nonsense, I have seen coins before. You use **prior knowledge**, and Bayesian estimation shows how to do it properly.

## Prior, likelihood, posterior

Now the parameter itself is a random variable \\(\boldsymbol{\Phi}\\).

- **Prior** \\(f\_{\boldsymbol{\Phi}}(\boldsymbol{\phi})\\): what you believe before the measurement.
- **Likelihood** \\(f\_{\mathbf{X}\mid\boldsymbol{\Phi}}(\mathbf{x}\mid\boldsymbol{\phi})\\): how probable the data are for each parameter value.
- **Posterior** \\(f\_{\boldsymbol{\Phi}\mid\mathbf{X}}(\boldsymbol{\phi}\mid\mathbf{x})\\): what you should believe afterwards.

Bayes' rule ([2.2.4 Conditional densities](/learning/statistical-signal-processing/2-2-4-conditional-distributions/)) connects them:

$$
f_{\boldsymbol{\Phi}\mid\mathbf{X}}(\boldsymbol{\phi}\mid\mathbf{x}) = \frac{f_{\mathbf{X}\mid\boldsymbol{\Phi}}(\mathbf{x}\mid\boldsymbol{\phi})\;f_{\boldsymbol{\Phi}}(\boldsymbol{\phi})}{\int f_{\mathbf{X}\mid\boldsymbol{\Phi}}(\mathbf{x}\mid\boldsymbol{\phi}')\,f_{\boldsymbol{\Phi}}(\boldsymbol{\phi}')\,\mathrm d\boldsymbol{\phi}'}
$$

The denominator is one number that makes the area 1. In short: **posterior ∝ likelihood × prior**. If a second, independent measurement arrives, today's posterior is tomorrow's prior.

**Worked example.** A detector reports a door. Doors are at 10 % of the places (prior), the detector finds 90 % of them and gives a false report at 20 % of the walls. The posterior is

$$
\frac{0.9\cdot0.1}{0.9\cdot0.1+0.2\cdot0.9} = \frac13 .
$$

Still more likely a wall! A second independent report lifts it to \\(\frac{0.9\cdot\frac13}{0.9\cdot\frac13+0.2\cdot\frac23}\\) \\(=0.69\\).

## From belief to answer: cost and risk

The posterior is a whole curve. If you must give *one* number, which? It depends on what a mistake costs. Choose a **cost function** \\(C(\hat{\boldsymbol{\phi}},\boldsymbol{\phi})\\). The **risk** is the average cost, and for given data it is

$$
R(\hat{\boldsymbol{\phi}}\mid\mathbf{x}) = \int C(\hat{\boldsymbol{\phi}},\boldsymbol{\phi})\;f_{\boldsymbol{\Phi}\mid\mathbf{X}}(\boldsymbol{\phi}\mid\mathbf{x})\,\mathrm d\boldsymbol{\phi} .
$$

The Bayesian estimate is the \\(\hat{\boldsymbol{\phi}}\\) with the smallest risk. Minimising it for every \\(\mathbf{x}\\) separately also minimises the total risk, averaged over all data.

{% include learning_anim.liquid id="ssp-risk" script="ssp-risk" extra="ssp-core"
   caption="The posterior (top) stays the same. The cost of a mistake decides which answer is best: the risk curve (bottom) has its minimum at the mean for squared costs, at the median for absolute costs, and at the peak for &quot;hit or miss&quot;." %}

| Cost of a mistake | Best answer | Name |
|---|---|---|
| \\((\hat\phi-\phi)^2\\) | mean of the posterior | MMSE, [3.3.2 Bayesian MMSE estimation](/learning/statistical-signal-processing/3-3-2-bayesian-mmse/) |
| \\(\lvert\hat\phi-\phi\rvert\\) | median of the posterior | |
| 0 if close, 1 otherwise | peak (mode) of the posterior | MAP, [3.3.1 Maximum a posteriori (MAP)](/learning/statistical-signal-processing/3-3-1-map-estimation/) |

For the skewed posterior in the figure the three answers are 1.88, 1.67 and 1.25. For a symmetric posterior with one peak they are all the same, and the discussion is over.

The advantage over [3.2.1 How good is an estimator?](/learning/statistical-signal-processing/3-2-1-performance-criteria/): the risk is an average over the *belief* about \\(\boldsymbol{\phi}\\), not over the unknown truth. So the best estimator does not depend on the unknown parameter, and you can really build it.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The robot wants to pass through what it takes for a door with probability 0.69. If wrong, it hits a wall (cost 10). If it hesitates in front of a real door it loses time (cost 1). Risk of driving: \\(0.31\cdot10=3.1\\). Risk of waiting: \\(0.69\\). So wait and look again. The probability said "door", the risk says "not yet".
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Shift weight onto the left foot? Falling because there was no contact costs 100, waiting for no reason costs 1. Shifting is right only if \\(100(1-p)\lt p\\), that is if the contact probability \\(p\\) is above 0.99. The prior helps: at this phase of the step the foot is on the ground 97 % of the time, so one clear force reading is enough.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Posterior ∝ likelihood × prior. Yesterday's posterior is today's prior.
- The best single answer minimises the average cost under the posterior.
- Squared cost → mean, absolute cost → median, hit or miss → mode.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Repeat the door example with a prior of 50 %. What does the classical (likelihood only) view correspond to? (\\(0.45/0.55=0.82\\). A flat prior: all options equally likely beforehand.)
</div>
