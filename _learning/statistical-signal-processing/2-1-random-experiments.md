---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2050
number: "2.1"
chapter: "2 Fundamentals of stochastic processes"
section: "2.1 Random experiments"
title: "Random experiments, variables and processes"
description: "Outcomes, events and probabilities from zero, then the step from outcomes to numbers and to signals."
objectives:
  - "Say what a random experiment, a sample space, an event and a probability are"
  - "Calculate with conditional probability, independence and Bayes' rule for events"
  - "See a random variable as a rule that gives numbers and a random process as a rule that gives signals"
---

Send a robot down the same corridor ten times with the same command. It ends up
in ten slightly different places. Nothing in the program changed; the wheel
slipped differently each time. Before we can calculate with such things we need
words for the parts.

## The building blocks

- A **random experiment** is anything whose result you cannot predict but could
  repeat: roll a die, drive the corridor once.
- The **sample space** \\(H\\) is the set of all possible outcomes \\(\eta\\). For a die,
  \\(H=\\{1,2,3,4,5,6\\}\\). For the corridor, \\(H\\) is every way the drive could go.
- An **event** is a set of outcomes, a part of \\(H\\): "the number is even",
  "the robot stops within 10 cm of the mark".
- The **field of events** \\(\mathcal A\\) is the collection of all events we allow
  ourselves to ask about. If \\(A\\) is in it, so is "not \\(A\\)", and so are unions of
  events, so that every question built from "and", "or" and "not" has an answer.

## Probability

Repeat the experiment \\(n\\) times and count how often \\(A\\) happened. The share
\\(n\_A/n\\) is the **relative frequency**. It jumps around at first and then settles. The number it settles on is what
**probability** \\(P(A)\\) describes. Whatever happens, relative frequencies obey three rules, so we demand the same of
probabilities:

$$
P(A) \ge 0, \qquad P(H) = 1, \qquad P(A \cup B) = P(A) + P(B) \ \text{ if } A \text{ and } B \text{ cannot both happen.}
$$

Everything else follows from these axioms. For a fair die the event "even" is \\(\\{2,4,6\\}\\), three
outcomes that exclude each other, so \\(P = 1/6+1/6+1/6 = 1/2\\). "Not \\(A\\)" has probability \\(1-P(A)\\). And if \\(A\\) and \\(B\\) can
happen together, \\(P(A)+P(B)\\) counts the overlap twice, so

$$
P(A\cup B) = P(A) + P(B) - P(A\cap B) .
$$

## Conditional probability

What if you already know that \\(B\\) happened? Then only the outcomes inside \\(B\\) are left. Among those, how large is the share of \\(A\\)?

$$
P(A \mid B) = \frac{P(A\cap B)}{P(B)}
$$

Die example: \\(A\\) = "at least 5", \\(B\\) = "even". \\(P(A)=1/3\\). Given that the number is even, the options are 2, 4, 6, and one of them is at
least 5, so \\(P(A\mid B)=1/3\\) again. Learning "even" did not help. Such events are **independent**:

$$
P(A\mid B) = P(A) \quad\Longleftrightarrow\quad P(A\cap B) = P(A)\,P(B) .
$$

With \\(B\\) = "odd and at most 3", \\(P(A\mid B)=0\\): knowing \\(B\\) settles the matter. Those two are as dependent as it gets.

{% include learning_anim.liquid id="ssp-events" script="ssp-events" extra="ssp-core"
   caption="Every drop is one outcome; events are areas. The blue curve is the share of all drops that hit A. The green curve looks only at the drops inside B. Slide B until both curves settle at the same height: at 0.33 the events are independent, although they overlap. At 0.45 they exclude each other, which is not independence at all." %}

## Bayes' rule for events

Write the overlap in two ways, \\(P(A\cap B)\\) \\(=P(A\mid B)P(B)\\) \\(=P(B\mid A)P(A)\\), and solve:

$$
P(A\mid B) = \frac{P(B\mid A)\,P(A)}{P(B)}, \qquad P(B) = P(B\mid A)P(A) + P(B\mid \bar A)P(\bar A) .
$$

This little formula turns the question around: from "how likely is the alarm if there is a fault" to "how likely is a fault, now that the alarm rings".
Say 1 % of the drives have a wheel fault, the alarm catches 95 % of the faults and rings falsely in 5 % of the good drives. Then

$$
P(\text{fault}\mid\text{alarm}) = \frac{0.95\cdot0.01}{0.95\cdot0.01+0.05\cdot0.99} = 0.16 .
$$

Five of six alarms are false, because faults are rare. All of chapter 3's Bayesian estimation is this rule with densities in place of probabilities.

## From outcomes to numbers, and to signals

Outcomes are not numbers: "the wheel slipped at the door" is not something you
can average. So we attach numbers to them.

A **random variable** \\(X(\eta)\\) is a rule that gives every outcome one number.
The name is misleading. The rule itself is fixed, nothing about it is random. What is
random is which \\(\eta\\) the experiment picks.

A **random process** \\(X[\eta,k]\\) is a rule that gives every outcome a whole
signal, a sequence over time \\(k\\).

{% include learning_anim.liquid id="ssp-universes" script="ssp-universes" extra="ssp-core"
   caption="Six outcomes of the same experiment: the unicycle drives over the same floor six times. The process keeps the complete acceleration signal of each drive. The random variable keeps one number per drive, here the hardest jolt (orange dot)." %}

Both views describe the same experiment. You choose how much of each outcome to
keep. The argument \\(\eta\\) is usually left out, so you will see \\(X\\) and \\(X[k]\\);
capital letters are the rules, small letters \\(x\\) and \\(x[k]\\) are the values that
actually came out. The second argument does not have to be time. It can be a position (the height of
a floor along a corridor) or several things at once.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Outcome \\(\eta\\): one drive of 5 m. Event: "it stops less than 10 cm from the mark".
Random variable: the final position error in metres, one number. Random process:
the position error at every step \\(k\\), a signal of 100 values if the robot updates
ten times a second for 10 s.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Outcome \\(\eta\\): one push against the shoulder. Event: "it falls". Random variable:
the largest ankle torque needed to stay up. Random process: the ankle torque
signal after the push. The controller designer needs the first (is the motor strong
enough?) and the second (how fast must it react?).
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- An experiment picks an outcome; an event is a set of outcomes; a probability is the long-run share of an event.
- \\(P(A\mid B)\\) is the share of \\(A\\) inside \\(B\\). Independent means that knowing \\(B\\) changes nothing.
- A random variable turns each outcome into a number, a random process turns it into a signal. The rules are fixed; only the choice of the outcome is random.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
Roll two dice. Let \\(A\\) be "the sum is 7" and \\(B\\) "the first die shows 3". Find \\(P(A)\\), \\(P(A\mid B)\\) and say whether they are
independent. Then do the same with "the sum is 8". (7: \\(1/6\\) and \\(1/6\\), independent. 8: \\(5/36\\) and \\(1/6\\), dependent.)
</div>
