---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2301
number: "2.6.1"
chapter: "2 Fundamentals of stochastic processes"
section: "2.6 Discrete-time stochastic processes"
title: "Processes, distributions and densities"
description: "A random variable at every time step: how to read a process, and how to describe it with densities."
objectives:
  - "Read X[η, k] in four ways"
  - "Write first-order, second-order and N-th order densities of a process"
  - "State independence for processes"
---

Now time enters. A random process attaches a whole signal to each outcome ([2.1 Random experiments, variables and processes](/learning/statistical-signal-processing/2-1-random-experiments/)). It is a function of two arguments, and most confusion disappears once you ask which of the two is fixed.

## Four ways to read X[η, k]

| \\(\eta\\) | \\(k\\) | what you have |
|---|---|---|
| fixed | runs | one **sample function** \\(x\_i[k]\\), an ordinary signal |
| runs | fixed | one **random variable** \\(X[k\_0]\\) |
| runs | runs | the whole **process** (the ensemble) |
| fixed | fixed | one **number** \\(x\_i[k\_0]\\) |

What you record in the lab is a sample function. What the formulas describe is the ensemble. The bridge between the two is the topic of [2.6.6 Ergodicity](/learning/statistical-signal-processing/2-6-6-ergodicity/).

{% include learning_anim.liquid id="ssp-odometry" script="ssp-odometry" extra="ssp-core"
   caption="A process you can watch: 300 unicycles start at the same point with the same command, and each one slips in its own way. One path is a sample function. The cloud at one moment is a random variable (here a vector). Both curves below are statistics of the cloud, and both depend on k." %}

## Densities that depend on time

At a fixed \\(k\\) the process is a random variable, so it has a distribution and a density. They may be different at every \\(k\\):

$$
F_X(x,k) = P(X[k]\le x), \qquad f_X(x,k) = \frac{\partial F_X(x,k)}{\partial x} .
$$

One such density for every \\(k\\) is not a full description. It does not say whether neighbouring values belong together. For that we need the joint density of two time instants,

$$
F_{XX}(x_1,x_2;k_1,k_2) = P\big(X[k_1]\le x_1 \text{ and } X[k_2]\le x_2\big),
$$

and in general of any \\(N\\) instants: stack \\(X[k\_1],\dots,X[k\_N]\\) into a vector and use everything from [2.2.3 Several variables at once](/learning/statistical-signal-processing/2-2-3-joint-distributions/). A process is **completely** described only if all these densities are known, for every \\(N\\) and every choice of times. Nobody ever writes them all down. The rest of the chapter is about good reasons to need fewer.

**Independence.** Two time instants are independent if their joint density is the product, \\(f(x\_1,x\_2;k\_1,k\_2)\\) \\(=f\_X(x\_1,k\_1)f\_X(x\_2,k\_2)\\). The same definition is used for two different processes \\(X[k\_1]\\) and \\(Y[k\_2]\\).

**Worked example: a random slope.** Let \\(X[k]=B\cdot k\\) with one normal variable \\(B\sim\mathcal N(0,1)\\) per outcome. All sample functions are straight lines through 0. At time \\(k\\) the density is normal with standard deviation \\(k\\). Given \\(X[1]=0.3\\), we know \\(X[2]=0.6\\) and everything after, exactly: total dependence over time.

**Worked example: random walk.** Let \\(X[k]=X[k-1]+W[k]\\), starting from 0, with independent \\(W[k]\sim\mathcal N(0,1)\\). At time \\(k\\) the density is normal with standard deviation \\(\sqrt k\\). Here the past helps, but the future stays uncertain.

A process can be complex, \\(X[k]=X\_R[k]+jX\_I[k]\\) (then use joint densities of both parts), and it can take only separate values, like a bit stream (then the densities are rows of Dirac impulses).

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
In the animation \\(\sigma=0.3\\) m/s speed noise and 0.2 rad/s yaw-rate noise act at every step of 0.1 s. After 100 steps (10 s, 5 m) theory predicts 0.30 m forward and 0.58 m sideways. Forward spread grows like \\(\sqrt k\\), a random walk. Sideways spread grows like \\(k^{1.5}\\), because the heading is a random walk itself and the position adds it up once more.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Let \\(X[k]\\) be the ankle angle at time \\(k\\) after a push, and every outcome a different push. Before the push all sample functions nearly coincide, so \\(f\_X(x,k)\\) is a narrow spike. Right after it the density spreads out, and as balance returns it narrows again. A single density for all times would hide the whole story.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Fix \\(\eta\\): a signal. Fix \\(k\\): a random variable. Fix both: a number.
- Densities of a process depend on time, and you need joint densities to know how samples are linked.
- A complete description needs joint densities of every order.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X[k]=A\cos(\pi k/2)\\) with \\(A\\) uniform on \\([0,1]\\). Describe \\(f\_X(x,k)\\) for \\(k=0,1,2\\). (Uniform on \\([0,1]\\); an impulse at 0; uniform on \\([-1,0]\\).)
</div>
