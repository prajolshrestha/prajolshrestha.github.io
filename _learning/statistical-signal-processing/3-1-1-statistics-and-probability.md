---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3051
number: "3.1.1"
chapter: "3 Introduction to estimation theory"
section: "3.1 Estimation theory within statistics"
title: "Statistics and probability"
description: "Probability goes from the model to the data. Statistics goes back."
objectives:
  - "Tell a probability question from a statistics question"
  - "Use the words population, sample, observation and statistic"
  - "See the two branches of statistics: analysis and design"
---

Until now we always *knew* the density, the mean, the correlation. In real life nobody hands you these. You have data. Chapter 3 is about getting from the data back to the model.

## Two directions

**Probability theory** starts with a model and derives what the data will look like: "The coin is fair. How likely are 60 heads in 100 flips?" There is one correct answer, 2.8 % for 60 or more, by pure calculation.

**Statistics** starts with the data and draws conclusions about the model: "I saw 60 heads in 100 flips. Is the coin fair?" The answer is never certain. But with probability theory we can say how sure we may be.

{% include diagram.liquid name="ssp-inference" alt="Probability theory leads from the model to the data, statistics from the data to the model, as an estimate of a number or as a decision between options" caption="Both directions need the same model. Statistics uses probability theory as its tool." %}

{% include learning_anim.liquid id="ssp-coin" script="ssp-coin" extra="ssp-core"
   caption="The grey funnel is probability: known before the first flip, it says where the share of heads will be found (with about 95 % chance). The blue curve is what the data show. The line below the figure is statistics: what can be said about the coin from the flips alone." %}

## The basic words

- **Population**: everything the conclusion is about. All flips this coin will ever make.
- **Observations**, the **sample**: the data you have, \\(x\_1,\dots,x\_N\\). We model them as random variables \\(X\_1,\dots,X\_N\\), because another day would have given other numbers.
- **IID**: the usual assumption that observations are independent and come from the same density.
- **Parameter** \\(\phi\\): the unknown number in the model that we want, such as a mean.
- **Statistic**: any function of the observations, such as the average, the maximum or the median. It is a random variable too: another sample, another value.

**Worked example.** 60 heads in 100 flips. If the coin were fair, the share of heads would have mean 0.5 and standard deviation \\(\sqrt{0.5\cdot0.5/100}=0.05\\). We are 2 standard deviations away. Suspicious, but 1 of 20 fair coins looks at least that odd (counting both sides). With 600 heads in 1000 flips it would be 6.3 standard deviations: case closed. **The same share, more data, a much stronger conclusion.**

## Analysis and design

*Mathematical statistics* (analysis) assumes a well-defined model and derives conclusions with known reliability. The rest of this chapter belongs here. *Applied statistics* (design) asks how to collect data in the first place: which experiment, how many repetitions, what to keep constant. No formula repairs a badly designed experiment.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Probability: "The speed noise is 0.3 m/s per step. How far off will the robot be after 10 s?" Answer: 0.30 m, no robot needed. Statistics: "In ten drives the errors at the end had a spread of 0.42 m. How large is the speed noise really?" Design: "Should I do ten drives of 10 s or one of 100 s?"
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Probability: "Each step fails with probability 0.001. How likely is a walk of 1000 steps without a fall?" \\(0.999^{1000}=37\,\%\\). Statistics: "It walked 1000 steps without a fall. How reliable is it?" Not perfect! A robot that fails once in 1000 steps would pass this test in 37 % of the cases. To claim a failure rate below 0.001 with 95 % confidence, you need about 3000 steps without a fall.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Probability: model → data, calculation. Statistics: data → model, inference.
- A statistic is a function of the observations and therefore random itself.
- The strength of a conclusion depends on the amount of data, not only on the numbers you see.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Probability or statistics? (a) A sensor has 1 % outliers; how many in 500 readings? (b) 9 outliers in 500 readings; does the data sheet's 1 % hold? (a: probability, about 5. b: statistics. Expected 5, standard deviation 2.2, so 9 is 1.8 standard deviations off: possible.)
</div>
