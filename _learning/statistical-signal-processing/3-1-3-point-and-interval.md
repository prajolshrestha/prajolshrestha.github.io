---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 3053
number: "3.1.3"
chapter: "3 Introduction to estimation theory"
section: "3.1 Estimation theory within statistics"
title: "Point and interval estimation"
description: "One best number, or a range that you can trust."
objectives:
  - "Distinguish point estimates and interval estimates"
  - "Compute a confidence interval for a mean"
  - "Say correctly what a confidence of 95 % means"
---

"The wall is 3.02 m away." How sure are you? A single number does not say. "Between 2.96 and 3.08 m, with 95 % confidence" does.

## Point estimation

The estimator returns **one** value (or one vector), the best one according to some criterion: smallest squared error, highest likelihood. Different criteria often lead to the same estimator, and one estimator can be the best in several ways at once. Most of this chapter is about point estimates.

## Interval estimation

Here we return two limits. For a random variable \\(X\\) find \\(c\_1\\) and \\(c\_2\\) with

$$
P(c_1 \le X \le c_2) = \gamma .
$$

\\(\gamma\\) is the **confidence coefficient**, typically 0.9, 0.95 or 0.99, and \\(\delta=1-\gamma\\) is the remaining risk. A larger \\(\gamma\\) needs a wider interval. For a given \\(\gamma\\) we want the interval as short as possible.

**The mean of normal data.** Take \\(N\\) independent observations with unknown mean \\(m\\) and known \\(\sigma\\). The average \\(\bar X\\) is normal with standard deviation \\(\sigma/\sqrt N\\), so with probability \\(\gamma\\) it is within \\(z\_\gamma\,\sigma/\sqrt N\\) of \\(m\\). If \\(\bar X\\) is that close to \\(m\\), then \\(m\\) is that close to \\(\bar X\\):

$$
P\Big(\bar X - z_\gamma\frac{\sigma}{\sqrt N} \;\le\; m \;\le\; \bar X + z_\gamma\frac{\sigma}{\sqrt N}\Big) = \gamma .
$$

| \\(\gamma\\) | 0.80 | 0.90 | 0.95 | 0.98 |
|---|---|---|---|---|
| \\(z\_\gamma\\) | 1.28 | 1.64 | 1.96 | 2.33 |

Half the width costs four times the data.

{% include learning_anim.liquid id="ssp-ringtoss" script="ssp-ringtoss" extra="ssp-core"
   caption="Every horizontal bar is one complete experiment with its own confidence interval. The true mean (vertical line) stands still; the rings are thrown at it. Orange ones miss. In the long run the share of hits is γ, no more and no less." %}

## What it means, and what it does not

The true mean does not move. The **interval** is random. "95 %" describes the method: it catches the truth in 95 of 100 experiments. Once you have computed "4.83 to 5.17" the truth is either in it or not, and this one interval has no probability any more, at least in the classical view. (In the Bayesian view of [3.3 Bayesian parameter estimation](/learning/statistical-signal-processing/3-3-bayesian-estimation/) the parameter has a density, and then "\\(\phi\\) lies in this range with 95 %" is a proper statement.)

**When σ is unknown** too, replace it by the estimate \\(s\\) (with \\(N-1\\)). The extra uncertainty makes the interval wider; the factor comes from Student's t distribution. For \\(N=8\\) it is 2.36 instead of 1.96.

**Worked example.** The eight stops of [2.0 Basic statistics: describing data](/learning/statistical-signal-processing/2-0-basic-statistics/): \\(\bar x=5.0\\) m, \\(s=0.20\\) m. Interval for \\(\gamma=0.95\\): \\(5.0\pm2.36\cdot0.20/\sqrt8\\) \\(=5.0\pm0.17\\) m. A true mean of 5.1 m is still possible, 5.3 m is hard to believe.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
The robot averages \\(N=16\\) sonar pings with \\(\sigma=0.2\\) m: ±0.098 m at 95 %. Is that good enough for a doorway with 5 cm of clearance? No. To reach ±0.05 m it needs \\(16\cdot(0.098/0.05)^2=62\\) pings. A point estimate would never have told you.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The foot lands at a height of 0 ± 1 cm (95 %). A cautious controller does not plan for the point estimate 0. It lowers the foot gently through the whole interval and expects contact anywhere from +1 to −1 cm. The interval is directly a design number.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Point estimate: one number. Interval estimate: a range with a stated confidence \\(\gamma\\).
- For the mean: \\(\bar x\pm z\_\gamma\,\sigma/\sqrt N\\). Half the width needs four times the data.
- The interval is the random part. The confidence belongs to the method, not to a single result.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
25 measurements with \\(\sigma=1\\) have the average 10. Give the 90 % and the 95 % interval. How many measurements for ±0.1 at 95 %? (\\(10\pm0.33\\); \\(10\pm0.39\\); \\((1.96/0.1)^2=385\\).)
</div>
