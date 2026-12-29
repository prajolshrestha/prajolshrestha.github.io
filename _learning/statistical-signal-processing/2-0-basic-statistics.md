---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2000
number: "2.0"
chapter: "2 Fundamentals of stochastic processes"
section: "2.0 Before we start: basic statistics"
title: "Basic statistics: describing data"
description: "Start here. Mean, median, variance and histogram, worked out by hand on eight numbers."
objectives:
  - "Compute mean, median, variance and standard deviation of a small data set by hand"
  - "Know when to divide by n and when by n − 1"
  - "Read a histogram and see how data words connect to probability words"
---

This page needs nothing but addition and square roots. It is a warm-up that comes before the lecture's chapter 2: the
words you use to describe **data you already have**. The rest of the chapter builds the matching words for **data you do not have yet**.

## Eight numbers

A small unicycle robot is told to drive 5 m and stop. We measure where it really stops, eight times:

$$
4.8,\quad 5.1,\quad 4.9,\quad 5.3,\quad 5.0,\quad 4.7,\quad 5.2,\quad 5.0 \ \text{ metres}
$$

These are \\(n=8\\) **observations**, \\(x\_1\\) to \\(x\_8\\). Together they are a **sample**.

## Where is the middle?

**Mean**: add everything and divide by the number of values.

$$
\bar x = \frac1n\sum_{i=1}^{n} x_i = \frac{40.0}{8} = 5.0 \text{ m}
$$

**Median**: sort the values and take the one in the middle. Sorted: 4.7, 4.8, 4.9, 5.0, 5.0, 5.1, 5.2, 5.3. With an even number there are two in
the middle, so take their average: \\((5.0+5.0)/2=5.0\\) m.

**Mode**: the value that occurs most often, here 5.0 m.

All three agree here. They do not have to. Suppose the last measurement fails and reads 9.0 instead of 5.0. The mean jumps to
\\(44/8=5.5\\) m, larger than every good measurement. The median only moves to 5.05 m. The mean listens to every value, the
median only to the order.

## How far do they scatter?

"About 5 m" is only half of the answer. Look at the **deviations** from the mean, \\(x\_i-\bar x\\):

| \\(x\_i\\) | 4.8 | 5.1 | 4.9 | 5.3 | 5.0 | 4.7 | 5.2 | 5.0 | sum |
|---|---|---|---|---|---|---|---|---|---|
| \\(x\_i-\bar x\\) | −0.2 | 0.1 | −0.1 | 0.3 | 0 | −0.3 | 0.2 | 0 | **0** |
| \\((x\_i-\bar x)^2\\) | 0.04 | 0.01 | 0.01 | 0.09 | 0 | 0.09 | 0.04 | 0 | **0.28** |

The deviations always add up to 0, so their average says nothing. Square them first, then average. That is the **variance**:

$$
s^2 = \frac1n\sum_{i=1}^n (x_i-\bar x)^2 = \frac{0.28}{8} = 0.035 \text{ m}^2 .
$$

Squared metres are hard to picture, so take the root. The **standard deviation** is \\(s=\sqrt{0.035}=0.19\\) m. It is the typical distance from the mean.

{% include learning_anim.liquid id="ssp-basics" script="ssp-basics" extra="ssp-core"
   caption="One stop after the other. Each blue square has the deviation as its side, so its area is the squared deviation. The green square is the average of the areas (the variance), and its side is the standard deviation. Switch to the failed sensor: one large square dominates everything, while the median (dashed) hardly moves." %}

## Divide by n or by n − 1?

Your calculator offers both. The difference: do you want to describe these eight numbers, or to use them to guess the scatter of **all possible drives**?

The mean \\(\bar x\\) was computed from the same eight numbers, so it sits as close to them as possible, a little closer than the true (unknown) mean. The squared
deviations therefore come out slightly too small. Dividing by \\(n-1=7\\) corrects this exactly on average:

$$
\frac{0.28}{7} = 0.04 \text{ m}^2, \qquad \sqrt{0.04} = 0.20 \text{ m} .
$$

For \\(n=8\\) it matters a little, for \\(n=1000\\) not at all. The proof comes in [3.2.3 Maximum likelihood](/learning/statistical-signal-processing/3-2-3-maximum-likelihood/).

## Histogram

Cut the axis into bins and count how many values fall into each. For our data, with bins of 0.2 m starting at 4.6 m (left edge included):

| bin | 4.6 to 4.8 | 4.8 to 5.0 | 5.0 to 5.2 | 5.2 to 5.4 |
|---|---|---|---|---|
| count | 1 | 2 | 3 | 2 |
| share | 0.125 | 0.25 | 0.375 | 0.25 |

The shares add up to 1. With thousands of drives and thinner bins the histogram turns into a smooth curve. That curve is the *probability density* of [2.2.1 Distribution and density](/learning/statistical-signal-processing/2-2-1-distribution-and-density/).

## Two worlds, two sets of words

Everything in chapter 2 has a partner on this page. On the left you calculate with numbers you have; on the right with a model of all numbers that could come.

| Data (sample) | Model (probability) | Page |
|---|---|---|
| share of an event | probability \\(P(A)\\) | [2.1 Random experiments, variables and processes](/learning/statistical-signal-processing/2-1-random-experiments/) |
| histogram | density \\(f\_X(x)\\) | [2.2.1 Distribution and density](/learning/statistical-signal-processing/2-2-1-distribution-and-density/) |
| mean \\(\bar x\\) | expected value \\(\mathcal{E}\\{X\\}\\) | [2.3 The expectation operator](/learning/statistical-signal-processing/2-3-expected-values/) |
| variance \\(s^2\\) | variance \\(\sigma\_X^2\\) | [2.3.1 Moments of one random variable](/learning/statistical-signal-processing/2-3-1-moments/) |
| scatter plot | joint density \\(f\_{XY}(x,y)\\) | [2.2.3 Several variables at once](/learning/statistical-signal-processing/2-2-3-joint-distributions/) |

Chapter 2 develops the right column. Chapter 3 goes from left to right: given the data, what is the model?

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The eight stops say: on average the robot is right (mean 5.0 m, no systematic error), but one single drive is typically 0.2 m off. These are two different problems. A wrong mean is fixed by
calibrating the wheel radius. The scatter comes from slip and needs a sensor that watches the way.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
A humanoid takes ten steps. The step times in seconds: 0.50, 0.52, 0.49, 0.51, 0.50, 0.48, 0.50, 0.53, 0.47, 0.50. Mean: 0.50 s, so two steps per second. Squared deviations sum to 0.0028, so the
standard deviation is \\(\sqrt{0.0028/9}=0.018\\) s. A steady walker has a small number here; before a stumble it usually grows, while the mean still looks perfect.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Mean = sum divided by count. Median = the middle one; it resists outliers.
- Variance = average squared deviation, standard deviation = its root, in the unit of the data.
- Use \\(n-1\\) when the sample stands for something larger. A histogram of shares is a density in the making.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Compute mean, median and standard deviation (with \\(n-1\\)) of 2, 4, 4, 6, 9. (Mean 5, median 4, squared deviations \\(9+1+1+1+16=28\\), so \\(\sqrt{28/4}=2.65\\).)
</div>
