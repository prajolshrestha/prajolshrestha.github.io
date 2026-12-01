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
here”, and it never reaches zero. Learning happens only at night; meetings are
only for imagining. The rest of the lesson tells the same story in the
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
- the **probability of collision**: the fraction of particles that touch the
  obstacle at any point in the horizon.

That fraction gives a **scenario chance constraint**,
\\(\Pr(\text{collision}) \le \delta\\), enforced as a large penalty:

```python
cost, p_viol = self.evaluate(obs, seqs)        # averages over the particles
cost = cost + 1e3 * (p_viol > self.delta) + 10.0 * p_viol
elite = seqs[np.argsort(cost)[: self.ne]]
```

{% include learning_anim.liquid id="wm-score" script="wm-score" extra="wm-planner"
   caption="Scoring one candidate, slowed down. Its 20 actions go to all five neural networks; particle p is pinned to network p mod 5, so each network rolls out two particles. Each particle's cost and collision come from the known formulas; the mean cost and the collision fraction p_viol give the score. With 10 particles a single collision makes p_viol = 0.1, already above δ = 0.05. The rollouts are computed live; in the browser the networks are stand-ins (see below)." %}

<div class="lrn-box" markdown="1">
**A bug worth knowing about.** The first version of the planner built its
particle batch candidate by candidate — all 10 particles of candidate 0, then
all 10 of candidate 1 — and then cut the batch into 5 contiguous blocks, one
per network. So every particle of a candidate went to the *same* network:
candidates 0–39 to network 0, 40–79 to network 1, and so on. Network
disagreement never reached the expected cost or the chance constraint, and CEM
could favour candidates that happened to be scored by an optimistic network.
The plots looked fine, because plotting scores a single candidate, whose 10
particles do split two per network. The fix is a particle-major layout:
particle \\(p\\) of *every* candidate goes to network \\(p \bmod 5\\). With it, the
pendulum finishes upright from the third planned episode instead of the
fifth, and its 30-step error falls from 0.008 to 0.003; the unicycle results barely move, within what one seed can resolve.
The lesson: when particles are pinned to networks, test the assignment
directly, not through a plot.
</div>

Each CEM iteration rolls out 200 sequences × 10 particles × 20 steps, so one
control step imagines about 160,000 transitions.

{% include learning_anim.liquid id="wm-planner" script="wm-planner"
   caption="The planner running live. Orange: the 10 imagined futures of the plan it has just chosen; blue: what the real robot did. With the textbook model, every particle agrees, the plan grazes the obstacle, and the steering bias pushes the real robot into it. With a learned residual, the particles spread, the chance constraint keeps them clear, and the robot passes. Try δ = 1, which switches off the hard constraint. (In the browser the neural networks are stand-ins, not trained networks: each is the true robot with perturbed sand and bias parameters, perturbed more with little data.)" %}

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
runs 8 planned episodes of 7 s, refitting the model before each one (seed 0):

| Planner's model | Episodes reaching the goal | Episodes with a collision | 1-step error | 30-step error |
|---|---|---|---|---|
| textbook model, no learning | 8/8 | **5/8** | 0.035 | **1.23** |
| pure learned ensemble | 6/8 | 3/8 (the first three) | 0.0036 | 0.043 |
| hybrid: textbook + learned residual | 7/8 | **0/8** | 0.0038 | **0.038** |

The textbook planner plans a path *around* the obstacle every time and then
drives *through* it, because it does not know about the bias. All five of its
"networks" are the same model, so its particles never spread: it sees a
collision probability of exactly 0 or 1, and nothing in between to be careful
about. The pure ensemble collides in its first three planned episodes, while its
data is still thin, then stops. The hybrid never collides. It misses the goal only in the first planned
episode, after three random ones.

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/learning/world-models/unicycle-nominal.png" class="img-fluid rounded z-depth-1" alt="Three panels for the textbook-model planner: an episode cost that falls and rises again; the last episode's path, which takes the low route past the sand patch and runs through the red obstacle disc while the single imagined trajectory runs straight; and a 30-step prediction error rising to about 1.2, far above the dotted noise floor." caption="Textbook model only. Middle: the last episode takes the low route past the sand and drives through the obstacle." %}
  </div>
</div>
<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/learning/world-models/unicycle-hybrid.png" class="img-fluid rounded z-depth-1" alt="Three panels for the hybrid planner: an episode cost between 156 and 163; the last episode's path curving up and around the far side of the obstacle from the sand, with a narrow bundle of imagined particles at the start; and, on a log scale, the real prediction error and the total predicted spread rising together to about 0.03–0.04, with the network disagreement alone well below and a dotted true-noise floor." caption="Textbook model plus learned residual. Middle: the last episode goes around the side of the obstacle away from the sand. Right: the total predicted spread (green) tracks the real error (blue); the networks' disagreement alone (orange) is far below it." %}
  </div>
</div>

The pendulum has no textbook model at all. After three random episodes and
two planned ones — 500 transitions, 25 s of experience — the third planned
episode already swings up, and from then on the pendulum finishes every
episode upright: 6 of the 8 planned episodes.

{% include figure.liquid loading="lazy" path="assets/img/learning/world-models/pendulum-pe.png" class="img-fluid rounded z-depth-1" alt="Three panels for the pendulum: episode cost dropping from about 620 to about 365 by iteration 2, with one lower episode at iteration 3; the last episode's angle from upright, which pumps through two swings and settles at zero after about 4 s; and, on a log scale, the total predicted spread lying well above the real prediction error at every horizon." caption="Pendulum swing-up learned from scratch. Middle: two pumping swings, then balance at the top from about 4 s. Right: the predicted spread (green) is several times the real error." %}

## Errors compound

A model that is wrong by a little at every step is wrong by a lot after many.
Run each model open loop for \\(H\\) steps on fresh trajectories and compare
with what really happened:

{% include learning_plot.liquid id="wm_compounding_error" caption="Open-loop prediction error against horizon on the unicycle. The textbook model's error grows almost linearly; the learned models' errors are about 30× smaller at 30 steps." %}

Almost all of the textbook model's error is heading. The bias turns the robot
0.035 rad per step without the model knowing, so after 30 steps the predicted
heading is off by 1.05 rad (60°). On the unit circle that is a chord of 1.0 in
\\((\cos\theta, \sin\theta)\\) alone, and the position error is added on top.

The learned models' 1-step errors, 0.0036 and 0.0038, are as small as they can
get. The real robot's position noise is 0.003 per axis, which gives an
expected error of \\(0.003\sqrt{\pi/2} \approx 0.0038\\) for a perfect
model. Over the 20-step planning horizon, both learned models stay within
0.025.

## Can you trust the uncertainty?

A chance constraint is only as good as the probabilities it is given. If the
particles spread less than reality, \\(\delta = 0.05\\) is a promise the
planner cannot keep. So compare the ensemble's predicted spread with its
actual error, horizon by horizon:

{% include learning_plot.liquid id="wm_spread_ratio" caption="Spread divided by real error. Counting both kinds of uncertainty, the unicycle hybrid stays within 0.76–1.10 at every horizon. The networks' disagreement alone would read as 2–8× overconfident. The noise-free pendulum's ensemble is 3–6.5× too cautious." %}

The spread has to be measured the way the planner uses it: roll out
*sampled* particles, each following its network and drawing from that network's
\(\sigma\_e\), and compare their spread with the real error. Two lessons come
out of it:

- **Count both kinds of uncertainty.** Measured as the disagreement between
  the networks' *mean* predictions alone — epistemic uncertainty only — the
  hybrid's spread is 0.13–0.58 of its real error, which reads as badly
  overconfident. But the real error also contains the robot's noise, which
  builds up like a random walk (the dotted noise floor in the figures above).
  With the networks' learned noise included, the ratio is 0.76–1.10 at every
  horizon for the hybrid — slightly overconfident beyond about 22 steps — and
  0.87–1.51 for the pure ensemble, which is somewhat cautious at medium
  horizons: both close to calibrated. The learned \(\sigma\_e\) has found the true noise level.
- **The pendulum's ensemble is too cautious.** Its simulator has no noise at
  all, yet each network learned some, and the networks also disagree more than
  they are wrong. Together the predicted spread is 3.1–6.5 times the real
  error. A cautious model makes a chance-constrained planner timid, and since
  the ratio changes with the horizon, no single scale factor fixes it exactly.

The rule: before a chance constraint can be trusted, measure the
calibration on held-out data, and correct it if needed. One simple
correction is to scale the spread by a factor \\(c\\), chosen so that 90 % of
real errors fall inside \\(c\\) times the spread (split conformal prediction).

## Why the uncertainty changes the plan

The [stochastic MPC lesson](/learning/convex-optimization/10-stochastic-mpc/)
proves an uncomfortable result. With linear dynamics, additive noise, a
quadratic cost and a shared input plan, averaging over scenarios *cannot*
change the optimal input: the spread adds a constant that no input can affect.

Here, two of those assumptions break:

- **The spread depends on the actions.** Each neural network responds
  differently to different actions, most of all in regions they were not
  trained on, so some plans make the particles fan out and others keep them
  tight. A plan through well-explored states has low epistemic uncertainty,
  and the planner can tell.
- **There is a chance constraint.** A penalty on the fraction of particles
  that collide depends on the whole distribution, not just its mean.

Both let the risk term change the decision. In the last episodes shown above,
the hybrid goes around the side of the obstacle away from the sand, while the
textbook planner, which never doubts itself, takes the low route past the sand
and collides.

## In stochastic MPC terms

| Classical stochastic MPC | This lesson |
|---|---|
| nominal model + learned residual | `--model hybrid`: textbook unicycle + ensemble residual |
| covariance propagation along the horizon | 10 particles, each pinned to one neural network |
| expected cost, e.g. \\(\bar{x}^\top Q \bar{x} + \operatorname{tr}(Q P)\\) | average of the particles' costs |
| chance constraint via a tightened bound (\\(\gamma = 1.645\\) for 95 %) | fraction of colliding particles \\(\le \delta\\) |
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

<div class="lrn-box try" markdown="1">
**Try it yourself.**

- **Mean versus samples.** Plan with mean predictions only (`--mean_only`) and
  count collisions. What does ignoring the uncertainty cost?
- **Choose δ.** Compare `--no_cc`, `--delta 0.01` and `--delta 0.2`: how do
  path length and collisions trade off? The live animation above lets you try
  this in the browser first.
- **Ensemble size.** Run `--ensemble 1 --particles 10` against the default 5.
  What happens to the spread curve when there is no one to disagree with?
- **Calibrate.** For the pendulum, find the scale \\(c\\) that puts 90 % of
  held-out errors inside \\(c\\) times the total spread, plan with the
  calibrated spread, and see whether the swing-up gets faster. Why did the
  networks learn noise that the simulator does not have?
- **Dead time.** Delay the unicycle's actions by 3 steps (0.3 s) and watch the
  model fail. Then feed the last 3 actions in as extra inputs. Lesson 3,
  PlaNet, learns a recurrent state that handles this by itself.
</div>
