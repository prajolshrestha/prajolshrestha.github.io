---
layout: learning_lesson
course: world-models
course_title: World models
order: 1
title: A tiny world model
description: Learn, imagine, plan — an ensemble of five small networks and a sampling-based stochastic MPC that learn a pendulum swing-up and steer a unicycle around an obstacle in a handful of episodes.
objectives:
  - Build the model-based loop — collect, learn, plan, act — and say what each part is for
  - Separate the two kinds of uncertainty a probabilistic ensemble represents
  - Plan with particles, an expected cost and a scenario chance constraint
  - Measure compounding error and check whether a model's uncertainty can be trusted
---

A model-free agent learns *what to do* directly from reward, and usually needs
millions of trials to do it. A model-based agent first learns *how the world
responds* — a function that predicts the next state from the current state and
an action — and then works out what to do by planning with that function. The
planning happens in imagination, so it costs computation instead of real
robot time.

This lesson builds the whole idea in about 400 lines of PyTorch, following
PETS (Chua et al., 2018): a probabilistic ensemble as the world model and a
sampling-based model predictive controller as the planner. Two loops nest
inside each other:

{% include diagram.liquid name="wm-dyna-loop" alt="Four boxes in a loop. Learn the world model (5 Gaussian MLPs trained with NLL on bootstrap resamples) passes the model to Plan in imagination (CEM with 200 plans times 10 particles times 20 steps). Plan sends action a_t to Act on the real robot, which executes the first action only; a dashed arrow returns the new state to Plan, re-planning every 0.1 s. Plan and Act are grouped as one episode of 70 MPC steps. After the episode, 70 new transitions go to the Dataset of transitions, which is used to refit the model once per episode." caption="The inner loop is ordinary receding-horizon MPC, run every 0.1 s with the current model. The outer loop is Dyna (Sutton, 1991): after each real episode, the new transitions are added to the dataset and the model is refitted." %}

## The story version: a robot with five brains

Before the technical version, here is the whole lesson as a story. Every
character is a piece of the code:

| In the story | In the code |
|---|---|
| **the robot**: a unicycle whose wheel always pulls it left, in a room with a sand patch it knows nothing about | `Unicycle`, with its hidden steering bias and sand |
| **the diary**: every real move — where I was, what I did, where I ended up | the dataset of transitions \\((s\_t, a\_t, s\_{t+1})\\) |
| **five brains**: each guesses what a move will do, and how unsure it is | the five neural networks, each predicting a mean and a variance |
| **thoughts**: imagined 20-move futures | particles, rollouts or scenarios |
| **the coach**: writes plans and picks the move | the CEM planner |
| **the rulebook**: distance to the goal, effort, inside the pillar or not | `env.cost` and `env.violation` — formulas, not networks |

The plot:

1. **Wandering around.** Three episodes of smooth random moves fill the diary
   with 210 entries.
2. **Night school.** Each brain studies its own random photocopy of the diary
   (the bootstrap) and learns a best guess, \\(\mu\\), and how unsure it is,
   \\(\sigma^2\\).
3. **The meeting before every move.** The coach writes 200 plans; every brain
   thinks about every plan twice, with fresh dice at each step; the rulebook
   grades each plan from its 10 thoughts; the coach keeps the best 20 and
   refocuses — four rounds. Then the robot makes only the first move.
4. **The real world answers.** The drift, the sand and a little jitter happen,
   and the true result goes in the diary.
5. **Day after day.** Eight cycles of night school and driving; the diary grows
   to 770 entries.
6. **Three robots compared** — the results further down.

{% include learning_anim.liquid id="wm-story" script="wm-story" extra="wm-planner"
   caption="The story, live. The robot drives with the real planner: before every move the coach runs four rounds of plans, and the coloured lines are the ten thoughts, two per brain; a thought that hits the pillar turns orange. Night school is a stand-in — each brain is the true robot with its own guess of the drift and the sand, and the guesses converge as the diary grows — where the real project trains five networks. Use “start at” to jump to a chapter. (Meetings here use 120 plans, and 60 in chapter 5, so the story runs smoothly in a browser.)" %}

The moral: **brains disagreeing** means “we haven't seen this”, and it shrinks
as the diary grows; **a brain's own unsureness** means “the world is noisy
here”, and it never reaches zero. But brains that agree are not proof: where
none of them has been, they can all be wrong together. Learning happens only
at night; meetings are only for imagining. The rest of the lesson tells the same story in the
technical terms.

## Two robots

Each robot has a true simulator that the learner never sees. The learner only
receives transitions \\((s\_t, a\_t, s\_{t+1})\\), and it knows the cost it is
supposed to minimise.

| Robot | Observation, action | Task | What the textbook model misses |
|---|---|---|---|
| Pendulum | \\([\cos\theta, \sin\theta, \dot\theta]\\), torque in \\([-2, 2]\\) | swing up from hanging and balance | everything: no prior, the model is learned from scratch |
| Unicycle | \\([x, y, \cos\theta, \sin\theta]\\), speed \\(v\\) and turn rate \\(\omega\\) | reach \\((2.5, 2.5)\\) without touching an obstacle in the way | a **sand patch** that cuts speed to 45 % and adds sideways slip, and a **steering bias** of 0.35 rad/s, like a miscalibrated wheel |

The pendulum is too weak to lift itself directly — gravity can accelerate it
by up to 14.7 rad/s², the motor by only 6 — so it has to pump energy by
swinging. The unicycle's
textbook model is the standard kinematic one:

$$
x_{t+1} = x_t + v\cos\theta_t\,\Delta t, \qquad
y_{t+1} = y_t + v\sin\theta_t\,\Delta t, \qquad
\theta_{t+1} = \theta_t + \omega\,\Delta t .
$$

It is right almost everywhere — and wrong in exactly the two ways that matter
next to an obstacle.

## The world model: an ensemble of Gaussians

The model does not predict the next state directly but the **change** in
state, and not as a single number but as a Gaussian:

$$
s_{t+1} = s_t + \Delta, \qquad
\Delta \sim \mathcal{N}\big(\mu_e(s_t, a_t),\ \sigma_e^2(s_t, a_t)\big),
\qquad e = 1, \dots, 5 .
$$

Each of the five neural networks \\(e\\) is an MLP with three hidden layers of 128
units and SiLU activations that outputs a mean and a log-variance per state
dimension. All five run as one batched matrix multiply, so the ensemble costs
little more than one network.

Training minimises the Gaussian negative log-likelihood — the squared error
divided by the predicted variance, plus the log of that variance:

$$
\mathcal{L} = \frac{1}{N}\sum_{n}\left[\frac{(\mu_e(s_n, a_n) - \Delta_n)^2}{\sigma_e^2(s_n, a_n)} + \log \sigma_e^2(s_n, a_n)\right].
$$

The first term rewards accuracy where the model claims to be sure; the second
stops it from claiming to be unsure everywhere. In the code it is one line:

```python
mu, logvar = self._forward(O[idx], A[idx])
nll = ((mu - Tn[idx]) ** 2 * torch.exp(-logvar) + logvar).mean()
```

`idx` is the point: every network draws its minibatches from **its own
bootstrap resample** of the data (rows sampled with replacement), so the
networks see slightly different data and start from different random weights.
The log-variance is also soft-clamped between two learned bounds, so the
predicted noise can neither collapse to zero nor blow up.

The result holds two different kinds of uncertainty:

- **Aleatoric** — each network's own \\(\sigma\_e\\): noise the world itself
  adds. More data does not remove it.
- **Epistemic** — how much the five networks disagree: what the model has not
  seen yet. More data, in the right places, does remove it.

{% include learning_anim.liquid id="wm-ensemble" script="wm-ensemble"
   caption="Five models fitted to the same data, each on its own bootstrap resample. Inside the explored region (grey) they agree; outside it they diverge, and the band of disagreement is the model's estimate of what it does not know. Each episode explores a little further. Raise the noise: the band inside the data barely changes, but the estimated noise does. (For speed, the networks here are random-feature regressions, not neural networks.)" %}

### Hybrid: textbook model plus a learned residual

For the unicycle there is a third option. Rather than learning all of the
dynamics, keep the textbook model and learn only what it gets wrong:

$$
s_{t+1} = s_t + f_{\text{textbook}}(s_t, a_t) + \Delta_{\text{residual}} .
$$

Only the training target changes:

```python
def _target(self, O, A, O2):
    d = O2 - O
    return d - self.prior(O, A) if self.prior is not None else d
```

The networks now model a small correction — the sand and the bias — and the
textbook model supplies everything else, including far from the data, where a
pure network would only guess.

## Planning in imagination

The planner is a model predictive controller. It cannot use a QP solver,
because the model is a neural network, so it uses the **cross-entropy method
(CEM)**: sample 200 action sequences of 20 steps from a Gaussian, score them
all with the model, keep the best 20, refit the Gaussian to them, and repeat
four times. Then it executes only the first action and starts again at the
next step, warm-started from the remainder of the old plan.

Scoring a sequence is where the uncertainty comes in. Each sequence is rolled
out by **10 particles**, and particle \\(k\\) is pinned to neural network
\\(k \bmod 5\\) for the whole horizon (PETS calls this TS-∞). The networks
disagree, so the particles fan out: they are 10 scenarios of what might
happen. From them the planner forms:

- the **expected cost**: the average of the particles' costs;
- the **number of colliding particles**: how many of the 10 touch the
  obstacle at any point in the horizon;
- the **expected time in collision**: the average number of steps the
  particles spend inside the obstacle.

The count gives a **scenario chance constraint**,
\\(\Pr(\text{collision}) \le \delta\\), counted in whole particles: at most
\\(\lfloor \delta P \rfloor\\) of the \\(P = 10\\) particles may collide. With 10
particles, \\(\delta\\) only resolves in steps of 0.1, so the default
\\(\delta = 0.05\\) means *no* particle may collide. The constraint becomes a
penalty:

```python
cost, p_viol, steps = self.evaluate(obs, seqs)          # averages over the particles
excess = np.maximum(0.0, np.rint(p_viol * self.P) - self.max_viol)
cost = cost + 1e3 * excess + 10.0 * steps
elite = seqs[np.argsort(cost)[: self.ne]]
```

In practice this ranks the candidates in order: first by the number of
colliding particles above the allowance, then by the expected time in
collision, and only then by the task cost. So when *every* candidate breaks the
constraint, CEM still picks the safest one. And if the robot is already
inside the obstacle, the time term points the way out.

{% include learning_anim.liquid id="wm-score" script="wm-score" extra="wm-planner"
   caption="Scoring one candidate, slowed down. Its 20 actions go to all five neural networks; particle p is pinned to network p mod 5, so each network rolls out two particles. Each particle's cost and collision come from the known formulas; the score adds 1000 for each colliding particle beyond the allowed ⌊δ·10⌋, plus 10 × the expected steps inside the obstacle. With δ = 0.05 the allowance is zero, so a single collision already costs 1000. The rollouts are computed live; in the browser the networks are stand-ins (see below)." %}

<div class="lrn-box" markdown="1">
**Three bugs worth knowing about.** A code review of the project found three
bugs, and none of them made a plot look wrong:

- **Particles on the wrong networks.** The first planner built its particle
  batch candidate by candidate, then cut the batch into 5 contiguous blocks,
  one per network. So all 10 particles of a candidate went to the *same*
  network: candidates 0–39 to network 0, 40–79 to network 1, and so on.
  Network disagreement never reached the score, and CEM could favour
  candidates that happened to be scored by an optimistic network. The plots
  looked fine, because plotting scores one candidate, whose particles do split
  two per network. The fix assigns particle \\(p\\) of *every* candidate to
  network \\(p \bmod 5\\). With it, the pendulum learned to swing up two
  episodes sooner.
- **A flat penalty picks the cheapest crash.** The first chance constraint
  added a flat 1000 to every candidate that broke it. When *every* candidate
  breaks it — say, with the obstacle dead ahead — all of them get the same
  1000, and CEM picks the cheapest plan instead of the safest. Ranking by
  excess collisions, then by time in collision, fixes it.
- **Comparing a spread with the wrong error.** Spreads were compared with the
  *mean* error length \\(\mathbb{E}\lVert e\rVert\\). A spread
  \\(\sqrt{\operatorname{tr}\Sigma}\\) has to be compared with the *RMS* error
  \\(\sqrt{\mathbb{E}\lVert e\rVert^2}\\); against the mean error, even a
  perfectly calibrated 2-D model scores about 1.13 instead of 1. That bias,
  plus a test set that only covered the training region, made the hybrid look
  calibrated everywhere. The section on uncertainty below shows what remained
  after the fix.

The lesson: test the assignment of particles directly, score the infeasible
case on purpose, and compare like with like.
</div>

Each CEM iteration rolls out 200 sequences × 10 particles × 20 steps, so one
control step imagines about 160,000 transitions.

{% include learning_anim.liquid id="wm-planner" script="wm-planner"
   caption="The planner running live. Orange: the 10 imagined futures of the plan it has just chosen; blue: what the real robot did. With the textbook model, every particle agrees, the plan grazes the obstacle, and the steering bias pushes the real robot into it. With a learned residual, the particles spread, the chance constraint keeps them clear, and the robot passes. Try δ = 1: the hard constraint is off, but the time-in-collision term still keeps the particles clear. (In the browser the neural networks are stand-ins, not trained networks: each is the true robot with perturbed sand and bias parameters, perturbed more with little data.)" %}

### The whole loop, with the numbers

Put together, `run.py` does this for the unicycle:

```text
for each iteration (8 total):
    1. TRAIN   model.fit(all real data so far)        ← the only place the networks learn
    2. DRIVE one real episode (70 steps). At every real step:
         for 4 CEM rounds:
           a. sample 200 action sequences (20 steps each)
           b. imagine: 10 particles per sequence, 2 per network,
              the network predicts obs_{t+1} from (obs_t, a_t), 20 times
           c. cost = env.cost(predicted obs, action)    ← a formula, not a network
              collided = env.violation(predicted obs)   ← a formula, not a network
           d. score each sequence (mean cost + penalty)
           e. keep the best 20, move the sampling mean and variance toward them
         execute only the FIRST action on the real robot
         record the real (obs, action, next_obs)
    3. ADD that episode's 70 real transitions to the data, go to 1
```

The animation below runs exactly this loop and shows the matrices as they
change: the sampled sequences with \\(\mu\\) and \\(\sigma\\), the particles of
one sequence, the 200 scores, the elites and the update of \\(\mu\\), the executed
action, and the dataset \\(D\\) growing row by row.

{% include learning_anim.liquid id="wm-loop" script="wm-loop" extra="wm-planner"
   caption="The training loop live, one CEM sub-step at a time (switch to 'every real step' to move faster). The planner is the real algorithm with the lesson's sizes. TRAIN is a stand-in: each of the five neural networks is replaced by the true robot with its own estimates of the sand and the steering bias, which move toward the truth as data accumulates — where the real project fits five networks by maximum likelihood." %}

## Results

Each unicycle run starts with 3 episodes of smooth random actions and then
runs 8 planned episodes of 7 s, refitting the model before each one (seed 0).
Errors are RMS open-loop prediction errors. "Near the start" uses test
trajectories that begin where the training episodes begin; "anywhere" uses
test trajectories that begin anywhere in the arena, so 14 % of their states
are in the sand and 14 % near the obstacle.

| Planner's model | Reached goal | Episodes with a collision | 1-step error | 30-step error, near the start | 30-step error, anywhere |
|---|---|---|---|---|---|
| textbook model, no learning | 8/8 | **6/8** | 0.035 | 1.24 | 1.25 |
| pure learned ensemble | 8/8 | 2/8 (the 1st and 5th) | 0.0058 | 0.064 | 0.63 |
| hybrid: textbook + learned residual | 8/8 | **0/8** | 0.0039 | 0.066 | 0.38 |

The textbook planner plans a path *around* the obstacle and then drives
*through* it in 6 of 8 episodes, because it does not know about the bias. All
five of its "networks" are the same model, so its particles never spread: it
sees a collision probability of exactly 0 or 1, and nothing in between to be
careful about. The pure ensemble collides twice. The hybrid never collides.
Each of these episodes used a model that was still learning; the section on
testing the frozen controller below checks the final models on their own.

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/learning/world-models/unicycle-nominal.png" class="img-fluid rounded z-depth-1" alt="Four panels for the textbook-model planner: an episode cost that is high in the six colliding episodes; the last episode, one of the two without a collision, passing just above the obstacle while the single imagined trajectory runs straight; and two log-scale panels of RMS prediction error, near the start and anywhere, both rising to about 1.2 at 30 steps, far above a dotted noise floor." caption="Textbook model only. Second panel: the last episode, one of only two without a collision; its one imagined future runs straight while the real robot curves left. Right: the error reaches 1.2 by 30 steps, near the start and anywhere alike." %}
  </div>
</div>
<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/learning/world-models/unicycle-hybrid.png" class="img-fluid rounded z-depth-1" alt="Four panels for the hybrid planner: the episode cost of each planned episode; the last episode's path curving around the far side of the obstacle from the sand; near the start, the total predicted spread tracking the RMS error up to about 22 steps, after which the error pulls away; anywhere, the error rising to about 0.38, several times above the predicted spread." caption="Textbook model plus learned residual. Third panel, near the start: the total predicted spread (green) tracks the real error (blue) for about 22 steps. Fourth panel, anywhere in the arena: the error is 3–7 times the spread." %}
  </div>
</div>

The pendulum has no textbook model at all. After three random episodes and
two planned ones — 500 transitions, 25 s of experience — the third planned
episode already swings up, and from then on the pendulum finishes every
episode upright: 6 of the 8 planned episodes.

{% include figure.liquid loading="lazy" path="assets/img/learning/world-models/pendulum-pe.png" class="img-fluid rounded z-depth-1" alt="Four panels for the pendulum: episode cost dropping sharply at iteration 2; the last episode's angle from upright, pumping swings and then balance; near the start, the predicted spread well above the small real error; anywhere, the real error rising to about 0.9 while the spread stays far below it." caption="Pendulum swing-up learned from scratch. Third panel: near its data, the predicted spread is 3–5 times the real error, too cautious. Fourth panel: from arbitrary states the error is up to 8 times the spread, overconfident." %}

## Errors compound

A model that is wrong by a little at every step is wrong by a lot after many.
Run each model open loop for \\(H\\) steps on fresh trajectories and compare
with what really happened:

{% include learning_plot.liquid id="wm_compounding_error" caption="RMS open-loop error on the unicycle. Near the start, where it was trained, the hybrid's 30-step error is 19× smaller than the textbook model's. Anywhere in the arena it is only about 3× smaller." %}

Almost all of the textbook model's error is heading. The bias turns the robot
0.035 rad per step without the model knowing, so after 30 steps the predicted
heading is off by 1.05 rad (60°). On the unit circle that is a chord of 1.0 in
\\((\cos\theta, \sin\theta)\\) alone, and the position error is added on top.

Near the start, the hybrid's 1-step error, 0.0039, is as small as it can get.
The robot's position noise is 0.003 per axis, so even a perfect model has an
RMS error of about \\(0.003\sqrt{2} \approx 0.0042\\). The pure ensemble's is
0.0058. Over the 20-step planning horizon, the hybrid's error stays within
0.021.

### Off the training path

Started anywhere in the arena, the hybrid's 30-step error is 0.38, six times
its error near the start. It has learned the steering bias, which acts
everywhere. It has not learned the sand, because the planner steers around
the sand, so the diary has almost no sand in it. A learned model is only as
good as the data the robot collected, and the robot collects data only where
its own planner sends it.

## Can you trust the uncertainty?

A chance constraint is only as good as the probabilities it is given. If the
particles spread less than reality, \\(\delta\\) is a promise the planner
cannot keep. So compare the predicted spread with the actual error, horizon by
horizon. The spread must be measured the way the planner uses it: roll out
*sampled* particles, each following its network and drawing from that
network's own noise. Then compare the spread
\\(\sqrt{\operatorname{tr}\Sigma}\\) with the RMS error, so that a calibrated
model scores exactly 1:

{% include learning_plot.liquid id="wm_spread_ratio" caption="Total predicted spread divided by RMS error. Near the start, the hybrid is calibrated for about 22 steps (0.89–1.19), then drops to 0.38. Anywhere in the arena, its spread covers only 14–30 % of its error, and the pendulum's as little as 12 %." %}

Three lessons:

- **Near its data, the hybrid is calibrated for about two seconds.** Up to 22
  steps the ratio stays between 0.89 and 1.19, which covers the 20-step
  planning horizon. Beyond that the error grows faster than the spread, and
  the ratio falls to 0.38 at 30 steps. The pure ensemble is overconfident even
  near the start, at 0.54–0.82.
- **Off the training path, every learned model is overconfident.** Anywhere
  in the arena the hybrid's ratio is 0.14–0.30 and the pure ensemble's
  0.52–0.77. The pendulum's falls to 0.12, so its error there is up to 8 times
  its spread. The networks agree with each other, because they extrapolate
  from the same data in the same way, and agreement reads as confidence: the
  ensemble does not know that it does not know. A chance constraint built on
  this spread would be fooled exactly where it matters, in the sand and next
  to the obstacle.
- **A raw ensemble can be wrong in both directions.** Near its data, the
  pendulum's spread is 3.4–5.5 times its error, too cautious, which makes a
  chance-constrained planner timid. Away from its data it is overconfident.
  No single scale factor fixes both.

The remedies are as much about data as about models:

1. **Collect data where the robot will go**, for example by rewarding the
   planner for visiting states where the networks disagree.
2. **Calibrate on the states the planner actually visits.** Scale the spread
   by a factor \\(c\\), chosen so that 90 % of real errors on held-out
   trajectories fall inside \\(c\\) times the spread (split conformal
   prediction), and re-check it as the visited states change.
3. **Check for distribution shift before trusting the spread.** If the
   current state looks unlike the training data, treat the spread as a lower
   bound, not an estimate.

## Did it really learn? Testing the frozen controller

The results table above has a flaw. Each of the 8 training episodes was
planned with a *different* model, one that was still improving. So "2 of 8
episodes with a collision" mixes two questions: how fast does the robot learn,
and how good is it at the end?

To answer the second, save the final model and use it without any more
training. Each run writes a checkpoint, `model.pt`, holding the networks'
weights, the normalisers for their inputs and outputs, the run's settings and
the training data. Reloading it and running the planning loop with
`model.fit` removed is exactly what deploying the controller means. The test
runs 10 fresh episodes from the training start, and 10 from *new* starts the
robot has never driven from. For the unicycle that means anywhere in the arena
except touching the obstacle or at the goal; for the pendulum, any angle and
any speed.

| Run, frozen final model | From the training start | From new starts |
|---|---|---|
| unicycle, textbook model | 10/10 goal, **6/10** with a collision | 10/10 goal, 1/10 with a collision |
| unicycle, pure ensemble | 10/10 goal, 0/10 with a collision | 10/10 goal, 0/10 with a collision |
| unicycle, hybrid | 10/10 goal, 0/10 with a collision | 10/10 goal, **1/10** with a collision |
| pendulum, pure ensemble | 10/10 upright | 10/10 upright |

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/learning/world-models/unicycle-hybrid-test.png" class="img-fluid rounded z-depth-1" alt="Two maps for the frozen hybrid controller. Left, from the training start: ten nearly identical green paths curving left around the obstacle to the goal. Right, from ten new starts spread over the arena: nine green paths reach the goal; one red path starts below the sand at about (1.1, −0.2), drives north through the sand and touches the right edge of the obstacle before reaching the goal." caption="Frozen hybrid controller (green: reached the goal; red: collided). From the training start it never collides. From a new start below the sand, it drives straight through the sand, which its model never learned, and grazes the obstacle." %}
  </div>
</div>
<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/learning/world-models/unicycle-nominal-test.png" class="img-fluid rounded z-depth-1" alt="Two maps for the frozen textbook-model controller. Left, from the training start: four green paths pass above the obstacle, six red paths take a low route through the sand and into the obstacle. Right, from new starts: nine green paths reach the goal and one red path from below the sand at about (1.1, −0.2) drives north through the sand into the obstacle." caption="Frozen textbook-model controller. From the training start, 6 of 10 episodes take the low route through the sand and collide. From new starts it collides once, from the same start below the sand as the hybrid." %}
  </div>
</div>

Three lessons:

- **The training numbers hold up for the final model.** The textbook planner
  still collides in 6 of 10 episodes from the start; the hybrid and the pure
  ensemble never collide. The pure ensemble's two training collisions came
  from its early models.
- **Off the training path, the unknown sand causes a real collision.** The
  hybrid and the textbook planner both collide from the same new start, below
  the sand at about \\((1.1, -0.2)\\). They drive north through the sand, and its
  sideways slip pushes them west into the obstacle. The earlier section showed
  that the hybrid never learned the sand and is overconfident there; here that
  calibration number becomes a crash. (The pure ensemble crossed the sand on a
  different line and got through. That is one start and one seed, so don't
  read much into it.)
- **Feedback forgives model error; constraints do not.** Away from its data,
  the pendulum's spread is as little as 12 % of its error. Yet it swings up
  from all 10 random starts, because re-planning every 0.1 s corrects each
  error before it grows. A wrong prediction about *reaching* a goal costs a
  little time; a wrong prediction about an obstacle costs a collision.

{% include figure.liquid loading="lazy" path="assets/img/learning/world-models/pendulum-test.png" class="img-fluid rounded z-depth-1" alt="Two panels of the pendulum's angle from upright against time for the frozen controller. Left, from the hanging start: every run pumps once or twice and settles at zero by about 4 s. Right, from ten random angles and speeds: every run settles at zero, most within 2 s." caption="Frozen pendulum controller: upright at the end of all 20 test episodes, from the hanging start (left) and from random angles and speeds (right)." %}

### Predict the next episode before training on it

A model also needs a test set, and for a robot the right one is the *next*
episode. After each real episode, before that episode goes into the training
data, the model predicts it step by step. Hold out whole episodes, never
random transitions: neighbouring steps are nearly identical, so a random split
puts near-copies of every test point in the training set and the error looks
better than it is.

The table gives the negative log-likelihood (in normalised units, so it can be
negative; lower is better) and the one-step RMS error:

| Run | Held-out NLL, 1st planned episode | Held-out NLL, last 3 episodes | Training NLL, last 3 episodes | One-step RMS error, 1st → last episode |
|---|---|---|---|---|
| unicycle, textbook model | — | — | — | 0.035 → 0.035 (does not learn) |
| unicycle, pure ensemble | 1799 | −5.7 to −6.3 | −5.8 to −6.2 | 0.049 → 0.0049 |
| unicycle, hybrid | 575 | −4.3 to −4.6 | −4.4 to −4.6 | 0.0054 → 0.0045 |
| pendulum, pure ensemble | 3652 | −7.4 to −9.3 | −8.1 to −9.4 | 0.108 → 0.0006 |

The textbook model has no learned variance, so it has no NLL. What the table
shows:

- **The first planned episode is a distribution shift.** Its NLL is hundreds
  to thousands, against about −4 to −9 on the training data. The warm-up data
  came from random driving, and the planner immediately takes the robot
  somewhere else.
- **NLL sees overconfidence; RMS error cannot.** On that first episode the
  hybrid's one-step error is only 0.0054, barely above the 0.0042 it reaches
  later, so its mean prediction is right. Its NLL of 575 says that its \\(\sigma\\) is far
  too small. The error divided by \\(\sigma\\) is what the NLL punishes.
- **After that, held-out ≈ training.** The networks do not overfit.
- **A spike marks trouble.** The pure ensemble's held-out NLL jumps to 38 in
  the 5th episode, with a one-step error of 0.030, six times its usual value.
  That is exactly the episode in which it spent 16 steps inside the obstacle.

On a real robot the same check, computed one step behind, is a monitor for
deployment: when the latest real transition is far less likely under the
model than its training data was, the robot has left the region where its
model, and the probabilities of its chance constraint, can be trusted.

## Why the uncertainty changes the plan

The [stochastic MPC lesson](/learning/convex-optimization/10-stochastic-mpc/)
proves an uncomfortable result. With linear dynamics, additive noise, a
quadratic cost and a shared input plan, averaging over scenarios *cannot*
change the optimal input: the spread adds a constant that no input can affect.

Here, two of those assumptions break:

- **The spread depends on the actions.** Each neural network responds
  differently to different actions, so some plans make the particles fan out
  and others keep them tight. In principle, a plan through well-explored states
  has lower epistemic uncertainty, and the planner can tell. The section above
  shows the limit: far from the data, the networks can agree and all be wrong.
- **There is a chance constraint.** A penalty on the number of colliding
  particles depends on the whole distribution, not just its mean.

Both let the risk term change the decision. The textbook planner, whose
particles never disagree, collided in 6 of 8 episodes; the hybrid, whose
particles spread where it has learned to be unsure, in none.

## In stochastic MPC terms

| Classical stochastic MPC | This lesson |
|---|---|
| nominal model + learned residual | `--model hybrid`: textbook unicycle + ensemble residual |
| covariance propagation along the horizon | 10 particles, each pinned to one neural network |
| expected cost, e.g. \\(\bar{x}^\top Q \bar{x} + \operatorname{tr}(Q P)\\) | average of the particles' costs |
| chance constraint via a tightened bound (\\(\gamma = 1.645\\) for 95 %) | at most \\(\lfloor \delta P \rfloor\\) colliding particles |
| SQP with real-time iterations, horizon \\(N\\) | CEM, horizon \\(H = 20\\) |

The sampling version is slower and noisier than a well-tuned SQP. But it needs
no gradients and no linearisation, it handles any cost and constraint you can
evaluate, and it works with whatever model you can roll out — including the
far larger learned models in the rest of this course.

## The code

The project's code is not published yet. It is four files:

| File | Contents |
|---|---|
| `envs.py` | the two robots: hidden true dynamics, the cost, the obstacle constraint and the textbook unicycle |
| `model.py` | `ProbEnsemble`: batched Gaussian MLPs, NLL training on bootstrap resamples, optional physics prior |
| `planner.py` | `CEMPlanner`: CEM over action sequences, particle rollouts, expected cost and the chance constraint |
| `run.py` | the Dyna loop, the plots and the compounding-error test |

Typical runs take a few minutes on a CPU:

```bash
python run.py --env pendulum
python run.py --env unicycle --model hybrid    # also: --model pe, --model nominal
```

Each run saves its model to a checkpoint, `model.pt`. Adding `--eval_only`
reloads it and runs only the frozen-controller test, with whatever planner
settings you pass.

<div class="lrn-box try" markdown="1">
**Try it yourself.**

- **Mean versus samples.** Plan with mean predictions only (`--mean_only`) and
  count collisions. What does ignoring the uncertainty cost?
- **Choose δ.** With 10 particles, compare `--delta 0.05` (no particle may
  collide), `--delta 0.1` (one may) and `--delta 0.2` (two may): how do path
  length and collisions trade off? The live animation above lets you try
  this in the browser first.
- **Deploy without the uncertainty.** Reload the hybrid's checkpoint with
  `--eval_only --mean_only`, and again with `--eval_only --no_cc`, and run the
  frozen-controller test. Which new starts now collide?
- **Ensemble size.** Run `--ensemble 1 --particles 10` against the default 5.
  What happens to the spread curve when there is no one to disagree with?
- **Calibrate.** For the hybrid unicycle, find the scale \\(c\\) that puts
  90 % of held-out errors inside \\(c\\) times the total spread, once on
  trajectories near the start and once anywhere in the arena. How different
  are the two scales, and which one should a chance-constrained planner use?
- **Dead time.** Delay the unicycle's actions by 3 steps (0.3 s) and watch the
  model fail. Then feed the last 3 actions in as extra inputs. Lesson 3,
  PlaNet, learns a recurrent state that handles this by itself.
</div>
