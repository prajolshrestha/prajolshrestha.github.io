---
layout: learning_course
title: Statistical signal processing
slug: statistical-signal-processing
description: Statistics from the very beginning, then random variables, random processes and parameter estimation. One page per topic, with live animations, worked numbers and two robots.
---

Measure the same distance twice and you get two different numbers. Statistical
signal processing is about living with that: **describe** the randomness
(chapter 2), then **see through it** to the quantity you want (chapter 3).

{% include learning_anim.liquid id="ssp-pings" script="ssp-pings" extra="ssp-core"
   caption="The whole course in one loop. A unicycle robot pings a wall at 3 m. Every ping gives a different distance: chapter 2 describes how different. The average of many pings settles on the truth: chapter 3 says how fast, and whether something better than an average exists." %}

You start with eight numbers, a mean and a standard deviation, worked out by hand.
Every later idea is built on the ones before it.

- **Chapter 2, fundamentals of stochastic processes.** Probability, densities,
  expected values, correlation and covariance matrices, normal vectors, random
  processes, power spectra, filters driven by noise, and transforms that remove
  correlation.
- **Chapter 3, introduction to estimation theory.** What makes an estimator good,
  least squares, maximum likelihood, and Bayesian estimation up to the doorstep
  of the Kalman filter.

### How each page works

Every topic has its own page: a question, the idea in plain words, the
derivation, an animation you can change, an example with numbers. Then the same
idea **on two robots**, a one-wheeled unicycle that has to find its way and a
humanoid that has to stay on its feet, then a **take away** box and a small
exercise with its solution.

### Prerequisites

- Basic calculus: derivatives and integrals. Lesson 2.0 needs even less.
- Vectors and matrices from section 2.3.5 on; eigenvalues from 2.3.7. The
  [linear algebra course](/learning/linear-algebra/) covers both.
- The Fourier transform and filters from section 2.6.9 on. The
  [signal processing course](/learning/signal-processing/) covers both.

### Source

The order of the topics and the notation follow chapters 2 and 3 of the lecture
*Statistical Signal Processing* by Prof. Walter Kellermann, FAU
Erlangen-Nürnberg (winter term 2020/21), so you can read the pages next to the
lecture notes. Lesson 2.0 is an addition for a gentle start. Explanations,
examples, animations and any mistakes are this site's own.
