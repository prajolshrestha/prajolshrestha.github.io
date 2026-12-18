---
layout: learning_lesson
course: world-models
course_title: World models
order: 2
title: "MBPO: train a policy inside the world model"
description: Use the world model from Lesson 1 to imagine training data for a small, fast policy network, and find out when to trust the model, what the speed costs, and why a penalty is not a constraint.
objectives:
  - Explain how MBPO turns a world model into training data for a model-free learner
  - Say why branched rollouts start from real states and stay short, and read the bound behind that choice
  - Measure a model's trust horizon and use it to choose how far to imagine
  - Compare a learned policy with an online planner on data, speed, precision and safety
---

[Lesson 1](/learning/world-models/01-tiny-world-model/) used its world model at
every control step to **plan**. At every step, the planner imagined 200 candidate
plans, each with 10 particles over 20 steps, and kept the best. That is
deliberate, slow thinking — "System 2" — and on this CPU it takes 163–183 ms
per action.

This lesson uses the *same* world model for something else: to **imagine
training data** for a small policy network. Once trained, the policy picks an
action with one network call in 0.06 ms, about 3,000 times faster. That is
fast, reflexive "System 1". The method is MBPO, model-based policy
optimization (Janner, Fu, Zhang and Levine,
[*When to Trust Your Model*](https://doi.org/10.48550/arXiv.1906.08253),
NeurIPS 2019).

The robots, the world model (five probabilistic neural networks) and the cost
are Lesson 1's, unchanged: a pendulum that must swing up, and a unicycle that
must reach a goal around an obstacle, with sand and a steering bias it does not
know about.

## Two ways to use a world model

A planner and a policy answer the same question, "what should I do now?", in
opposite ways:

| | Planner (Lesson 1) | Policy (this lesson) |
|---|---|---|
| When it thinks | at every control step, online | beforehand, during training |
| What it does per action | 4 rounds × 200 plans × 10 particles × 20 steps = 160,000 network steps | one forward pass of a 2 × 64 network |
| Arithmetic per action | about 5.4 billion (pendulum) or 5.5 billion (unicycle) multiply-adds | 4,416 (pendulum) or 4,608 (unicycle) multiply-adds |
| Time per action on this CPU | 163 ms (pendulum), 183 ms (unicycle) | 0.06 ms |

The race below runs both in slow motion, on the same clock:

{% include learning_anim.liquid id="wm-race" script="wm-race"
   caption="One control step in slow motion. The planner (top) works through its 4 CEM rounds while the policy (bottom) computes one action every 0.06 ms. The dashed line is the control period: the unicycle needs a new action every 100 ms, the pendulum every 50 ms. On this CPU the planner misses that deadline; the policy could answer thousands of times. Times are measured on an idle laptop CPU." %}

The planner does about a million times more arithmetic, but is only about
3,000 times slower, because its work is batched into large matrix multiplies
that a CPU runs efficiently. The policy is small enough for a microcontroller,
where no planner of this size fits.

The price of that speed is the subject of this lesson: a policy has to be
*learned*, and learning a policy usually needs far more data than learning a
model. MBPO gets that data from the model.

## Dyna, scaled up

The loop is Sutton's Dyna again, the same outer loop as Lesson 1, with a
policy learner in place of the planner:

1. **Act** in the real world with the current policy, and store each real
   transition \\((s, a, r, s')\\) in a replay buffer.
2. Every 250 real steps, **retrain the world model** on all real data so far.
3. Right after, **imagine** 25,000 short trajectories with the model and the
   current policy, and store them in a second buffer: 100 imagined rollouts
   per real step.
4. After every real step, make **20 policy updates**, each on a batch of 256
   transitions: 95 % from the imagined buffer, 5 % from the real one.

The policy learner is **soft actor-critic** (SAC; Haarnoja et al., 2018), a
standard model-free method:

- the **actor** is the policy: a network with two hidden layers of 64 units
  that outputs the mean and spread of a Gaussian, squashed by \\(\tanh\\) into
  the action limits;
- two **critics** \\(Q(s, a)\\), each with two hidden layers of 128 units,
  estimate the discounted future reward of taking action \\(a\\) in state
  \\(s\\), so the actor can improve by climbing the critics;
- an **entropy bonus** keeps the actor exploring early on, with a weight
  that is tuned automatically.

Nothing in SAC knows that most of its data is imagined. The whole of MBPO's
change to it is the batch (simplified from `mbpo.py`):

```python
for _ in range(utd):                                   # 20 updates per real step
    o_r, a_r, r_r, o2_r = real.sample(rng, n_real)     # 13 real transitions (5 %)
    o_m, a_m, r_m, o2_m = imagined.sample(rng, batch - n_real)   # 243 imagined
    agent.update(cat(o_r, o_m), cat(a_r, a_m), cat(r_r, r_m), cat(o2_r, o2_m))
```

Twenty updates per real step is a lot. With real data alone it overfits, as
the results will show. With 95 % fresh imagined data, there is always enough
to learn from.

## Branched rollouts

The obvious way to imagine data is to start the model at the beginning of an
episode and run it to the end. Lesson 1 showed why that fails: errors
compound, and after 30 steps even a good model can be far off.

MBPO does something more careful. Each imagined trajectory **branches off a
real state** drawn from the replay buffer and runs for only \\(k\\) steps with the
current policy:

```text
real trajectory (replay buffer):  s0 ── s1 ── s2 ── s3 ── s4 ── s5 ── s6 ── ...
                                        |           |     |
imagined, k = 3 (model + policy):       ŝ ─ ŝ ─ ŝ   ŝ ─ ŝ ─ ŝ   ŝ ─ ŝ ─ ŝ
```

Two things follow:

- **The model is only asked short questions, starting where it has data.**
  Each branch starts at a state the robot really visited, and stops after
  \\(k\\) steps, before compounding error grows.
- **The imagined data follows the current policy.** The real buffer holds
  what *old* policies did; the branches show what the *current* policy would
  do from those states. That is the data the policy needs in order to
  improve.

In code, each step asks all five networks and keeps a randomly chosen one per
rollout. Unlike Lesson 1's planner, which pinned each particle to one network
for the whole horizon, MBPO draws a new network at every step:

```python
@torch.no_grad()
def branch(model, agent, env, starts, k, rng, penalty):
    s = torch.as_tensor(starts)                  # real states from the replay buffer
    E, rows, out = model.E, torch.arange(len(starts)), []
    for _ in range(k):
        a, _ = agent.actor(s)                    # the current, stochastic policy
        nxt = model.step(s.expand(E, -1, -1), a.expand(E, -1, -1), sample=True)
        s2 = nxt[torch.as_tensor(rng.integers(0, E, len(s))), rows]   # one network per row
        out.append((s.numpy(), a.numpy(), reward(env, s2, a, penalty).numpy(), s2.numpy()))
        s = s2
    return [np.concatenate(x) for x in zip(*out)]
```

The reward of an imagined transition is not learned: it is Lesson 1's known
cost, evaluated on the predicted state.

The animation shows branches growing from real states. The dashed line next
to each branch is what the real robot would have done with the same actions.
Increase \\(k\\) and watch the gap at the end of each branch grow:

{% include learning_anim.liquid id="wm-branch" script="wm-branch" extra="wm-planner"
   caption="Branched rollouts on the unicycle. Blue: real trajectories in the replay buffer. Orange: imagined branches, each starting at a random real state, with the policy acting and a randomly chosen neural network predicting each step. Dashed: what the real robot would have done with the same actions. The grid at the side is one training batch: 5 % real, 95 % imagined. As in Lesson 1's animations, the networks are stand-ins, the true robot with perturbed sand and bias parameters, and the policy is a simple steering rule, not a trained SAC actor." %}

## When to trust your model

How long should a branch be? The paper answers with a bound on the true
return \\(\eta[\pi]\\) of a policy, in terms of its return
\\(\eta^{\text{branch}}[\pi]\\) on branched rollouts of length \\(k\\) (Theorem 4.3):

$$
\eta[\pi] \;\ge\; \eta^{\text{branch}}[\pi] \;-\; 2 r_{\max}\left[\frac{\gamma^{k+1}\epsilon_\pi}{(1-\gamma)^2} + \frac{\gamma^{k}\epsilon_\pi}{1-\gamma} + \frac{k\,\epsilon_{m'}}{1-\gamma}\right].
$$

Here \\(r\_{\max}\\) bounds the reward, \\(\gamma\\) is the discount factor,
\\(\epsilon\_\pi\\) measures how far the current policy has moved from the
policies that collected the data, and \\(\epsilon\_{m'}\\) is the model's
one-step error under the current policy. Read it as a trade-off:

- the **first two terms shrink as \\(k\\) grows**: longer branches follow the
  current policy further from the old data;
- the **last term grows with \\(k\\)** times the model error: every imagined step
  adds its error.

So when the model is good where the branches go, a short \\(k > 0\\) is best. In
the paper, even \\(k = 1\\) keeps much of the benefit, and rollouts of 200 or
500 steps hurt.

### The trust horizon

Lesson 1 already measured how far each model can be trusted: the ratio of
its predicted spread to its real RMS error, horizon by horizon. Turn that
into a single number. The **trust horizon** is the largest horizon \\(H\\)
before the predicted spread covers less than 80 % of the real error (a ratio
below 0.8):

| Lesson 1's model | Near its training data | Anywhere in the arena |
|---|---|---|
| pendulum, pure ensemble | ≥ 30 steps (1.5 s) | 2 steps |
| unicycle, pure ensemble | 2 steps | 0 |
| unicycle, hybrid | 24 steps (2.4 s) | 0 |

{% include figure.liquid loading="lazy" path="assets/img/learning/world-models/mbpo-trust-horizon.png" class="img-fluid rounded z-depth-1" alt="Three log-scale panels of predicted spread divided by RMS error against the prediction horizon, for Lesson 1's pendulum, unicycle pure-ensemble and unicycle hybrid models. Each panel has a curve near the training data and a curve anywhere, a solid line at 1 and a dashed line at 0.8. Pendulum: near its data the ratio stays between 3 and 6; anywhere it falls below 0.8 after 2 steps. Unicycle pure ensemble: both curves start near 0.8 and fall below it after 2 steps near the data, immediately anywhere. Unicycle hybrid: near its data the ratio stays near 1 until 24 steps, then drops; anywhere it starts at 0.3." caption="The trust horizon of Lesson 1's three models (labelled 01): the last horizon before the ratio of predicted spread to real error falls below 0.8 (dashed line)." %}

A rule of thumb follows, and it holds for any model-based method, planner or
policy learner: **use the model only as far as you can trust it.** Branched
rollouts are one way to do that. They start where the model has data, which
is where the trust horizon is long.

<div class="lrn-box" markdown="1">
**How the methods were tested.**

- Every method starts from the same 3 random warm-up episodes as Lesson 1, and
  is evaluated after every real episode (3 episodes with the policy's mean
  action). Every setting runs with 3 random seeds.
- **Controller test:** after training, every controller, Lesson 1's planner
  included, gets the *same* 10 starts where training starts, the *same* 10 new
  starts and the same process noise. The planner's numbers therefore differ a
  little from Lesson 1's own test, which used other starts.
- **MBPO:** 25,000 branched rollouts and a model retraining every 250 real
  steps; \\(k = 5\\) unless stated.
- **Unicycle reward for the policy learners:** minus Lesson 1's cost, minus
  20 for every step inside the obstacle. A policy learner needs the obstacle in
  its reward; Lesson 1's planner used the chance constraint instead.
- **"Solved after":** the number of real steps (warm-up included) at the first
  of 3 evaluations in a row in which every episode reaches the goal without a
  collision: within 0.3 rad of upright, or within 0.2 m of the goal.
</div>

## Results

{% include figure.liquid loading="lazy" path="assets/img/learning/world-models/mbpo-sample-efficiency.png" class="img-fluid rounded z-depth-1" alt="Two panels of episode cost against real environment steps on a log axis. Pendulum: Lesson 1's planner falls to about 370 by 600 steps; MBPO falls to about 370 by 3,000 steps; SAC with 20 updates per step on real data only ends near 490; SAC with 1 update per step stays near 950 until 2,000 steps and reaches about 300 to 360 only after 11,000. Unicycle: the planners stay near 160 from the start; MBPO and MBPO with the hybrid model fall to about 170 to 190 by 5,000 steps; SAC with 20 updates per step ends near 260; SAC with 1 update per step reaches about 215 after 50,000 steps." caption="Episode cost of the current controller against the real steps it has used (log scale; median and range over 3 seeds). Lesson 1's planner (green, labelled 01) is the most data-efficient; On the pendulum, MBPO (blue) swings up with 4–6 times fewer real steps than model-free SAC (gray)." %}

**Pendulum** (final error: rad from upright, median (worst)):

| Controller | Real steps used | Solved after | From the training start: upright | From new starts: upright | Final error |
|---|---|---|---|---|---|
| planner (Lesson 1), 1 seed | 1,100 | 600 | 10/10 | 10/10 | 0.01 (0.05) |
| **MBPO** (\\(k = 5\\)) | 3,000 | 1,500 and 2,400 (3rd seed: never 3 in a row) | 30/30 | 30/30 | 0.04 (0.10) |
| **MBPO** (\\(k = 1\\)) | 3,000 | 2,600 (1,800–2,800) | 30/30 | 30/30 | 0.03 (0.07) |
| SAC, 1 update per real step | 30,000 | **11,300** (7,900–11,600) | 30/30 | 30/30 | 0.03 (0.06) |
| SAC, 20 updates per real step, real data only | 3,000 | 2,100 in 1 of 3 seeds | 18/30 | 14/30 | 0.17 (3.11) |

**Unicycle** (goal reached / episodes with a collision; final error: m from the
goal, median (worst)):

| Controller | Real steps used | From the training start | Final error | From new starts | Final error |
|---|---|---|---|---|---|
| planner (Lesson 1), pure ensemble, 1 seed | 770 | 10/10 / 0/10 | 0.05 (0.08) | 10/10 / 1/10 | 0.06 (0.10) |
| planner (Lesson 1), hybrid, 1 seed | 770 | 10/10 / 1/10 | 0.04 (0.07) | 9/10 / 1/10 | 0.04 (1.84) |
| planner (Lesson 1), textbook model, 1 seed | 770 | 10/10 / **7/10** | 0.03 (0.05) | 10/10 / 3/10 | 0.04 (0.06) |
| **MBPO** | 5,000 | 0/30 / 0/30 | 0.51 (1.36) | 1/30 / 5/30 | 0.65 (3.45) |
| **MBPO**, hybrid model | 5,000 | 0/30 / 0/30 | 0.77 (1.48) | 1/30 / 1/30 | 1.02 (2.78) |
| SAC, 1 update per real step | 50,000 | 0/30 / 0/30 | 1.17 (1.38) | 0/30 / **9/30** | 1.17 (1.66) |
| SAC, 20 updates per real step, real data only | 5,000 | 10/30 / 0/30 | 1.38 (2.04) | 4/30 / 1/30 | 1.95 (6.60) |

### The model buys real data

On the pendulum, MBPO swings up after about 1,500–2,600 real steps, depending
on \\(k\\) and the seed. Model-free SAC needs 7,900–11,600: four to six times
more. On the unicycle, MBPO after 5,000 real steps ends at a lower episode
cost (median 169 over its 3 seeds) than SAC after 50,000 (median 214).

### It is the imagined data, not the extra updates

MBPO makes 20 policy updates per real step, SAC only one. Is that the
difference? Give SAC the same 20 updates per step, on real data only: it
swings the pendulum up in only 32 of its 60 test episodes, and solves the task
in 1 of 3 seeds. Many updates on few transitions overfit the critics, which
then mislead the actor. The model's imagined data, 95 % of every batch, is what
makes 20 updates per step work. (There are model-free fixes, such as REDQ and
DroQ, which regularise the critics instead.)

### The planner is still the most data-efficient — but slow

Lesson 1's planner swings up after 600 real steps, and reaches the unicycle
goal from almost every start to within a few centimetres. At every step it
re-optimises 200 candidate plans, each scored on 10 imagined futures. That
costs 163–183 ms per action, against the policy's 0.06 ms. System 2 is
precise; System 1 is fast.

### Fast but imprecise

From the training start, no unicycle policy collided: 0 of 210 test episodes,
across all seven policy-learning settings. But most of them stop 0.5–1.4 m
short of the goal, and only 2 of the 21 trained policies reliably reach the
0.2 m goal circle. Three likely reasons:

- **Near the goal, the cost barely changes.** The cost is the squared
  distance, which is flat near zero, so the differences between good and
  slightly better actions drown in the critic's own error.
- **The robot can only drive forward.** An overshoot is expensive to undo,
  and a policy trained with exploration noise learns that stopping early is
  safer.
- **The planner checks; the policy remembers.** The planner compares
  candidate plans on the true cost at every step. The policy acts on what its
  critic learned, approximately, during training.

### A policy only knows what it practised

{% include figure.liquid loading="lazy" path="assets/img/learning/world-models/mbpo-unicycle-test-paths.png" class="img-fluid rounded z-depth-1" alt="Four maps of the unicycle arena with the same ten new starts. Lesson 1's planner with the hybrid model: nine green paths reach the goal, one red path from below the sand collides. MBPO policy, seed 0: one green path, one red path that turns into the obstacle, and eight gray paths that stop short or barely move. SAC with 20 updates per step: four green, one red and five gray. SAC with 1 update per step: no green, two red paths through the obstacle and eight gray paths that stop short of the goal." caption="The same 10 new starts for every controller (green: goal; red: collision; gray: neither). The planner searches from wherever it is; the policies, trained only from the fixed start, often barely move or head the wrong way. Policies shown for seed 0." %}

The new starts put the robot in places and headings it never saw during
training. The planner does not care: it searches from whatever state it is
in. The policies often barely move, or collide: MBPO in 5 of 30 episodes, SAC
in 9 of 30. A policy is a lookup of what worked in practice, and it was never
practised there.

### A penalty is not a constraint

The policy learners know the obstacle only through the penalty in their
reward. A penalty reshapes the cost landscape, and it can create places to
get stuck: some seeds stop about 1.3 m from the goal, where any move forward
looks expensive. In single-seed pilot runs, SAC without the penalty reached the
goal circle in 4 of 10 test episodes but drove through the obstacle in all 10;
with a penalty of 5 per step it stopped about 1.3 m away.

Lesson 1's chance constraint works differently. It acts *inside* the search,
as a filter on candidate plans, so it never changes what "good" means for the
plans that remain.

### Rollout length barely matters here

{% include figure.liquid loading="lazy" path="assets/img/learning/world-models/mbpo-rollout-length.png" class="img-fluid rounded z-depth-1" alt="Two panels of MBPO episode cost against real steps for rollout lengths k = 1, 5, 20 and 100, median and range over 3 seeds. Pendulum: all four curves fall from about 700 to about 350 by 3,000 steps and overlap. Unicycle: all four curves fall from about 650 to between 170 and 190 and overlap." caption="MBPO with imagined rollouts of k = 1, 5, 20 and 100 steps. The learning curves overlap on both robots." %}

| Robot | \\(k\\) | Solved after | Final error from the training start | From new starts: goal / collisions | Trust horizon of the trained models: near data / anywhere |
|---|---|---|---|---|---|
| pendulum | 1 | 2,600 (1,800–2,800) | 0.03 rad | 30/30 upright | ≥ 30 / 7–30 |
| pendulum | 5 | 1,500 and 2,400 | 0.04 rad | 30/30 upright | ≥ 30 / 8–30 |
| pendulum | 20 | 2,400 (2,300–2,600) | 0.05 rad | 30/30 upright | ≥ 30 / 7–30 |
| pendulum | 100 (a whole episode) | 1,900 (1,600–2,100) | 0.03 rad | 30/30 upright | ≥ 30 / 7–30 |
| unicycle | 1 | not within 5,000 | 0.83 m | 4/30 / **3/30** | ≥ 30 / 0 |
| unicycle | 5 | not within 5,000 | 0.51 m | 1/30 / **5/30** | ≥ 30 / 0–4 |
| unicycle | 20 | 4,340 in 1 of 3 seeds | 0.66 m | 0/30 / **6/30** | 29–30 / 0–2 |
| unicycle | 100 | not within 5,000 | 0.49 m | 2/30 / **8/30** | ≥ 30 / 0 |

The bound says long rollouts hurt where the model is wrong. Here the models
are good where it matters:

- **Pendulum:** \\(k = 1\\), 5, 20 and even 100, a whole episode, all swing up.
  The models MBPO trains stay calibrated for at least 30 steps near their
  data, so the \\(k\\) × model-error term stays small.
- **Unicycle:** the cost curves overlap, but collisions from new starts rise
  with \\(k\\): 3, 5, 6 and 8 of 30. These models are trusted for 29 steps or more
  near their data, but only 0–4 steps elsewhere, and long imagined rollouts
  wander there. With 3 seeds this is a hint, not proof: 3 of 30 against 8 of
  30 is not statistically significant.

There is a second lesson in the last column. Lesson 1's unicycle pure
ensemble, trained on 770 steps of the planner's driving, was trusted for 2
steps near its data. The same model, trained on MBPO's 5,000 steps of
exploring SAC, is trusted for 29 or more. **More, and more varied, data makes
a far more trustworthy model.** Away from the data, it is still 0–4 steps.

## In MPC terms

| MPC | MBPO |
|---|---|
| Solve the optimal control problem online at every step | Learn the policy offline; at run time it is one network call |
| Explicit or approximate MPC: imitate an MPC teacher with a small network | The same kind of small network, trained by RL inside the model, without a teacher |
| Terminal cost: the cost-to-go beyond the horizon | The critic \\(Q(s, a)\\): the whole future, learned |
| Prediction horizon \\(N\\) | Imagined rollout length \\(k\\), used only to *make training data* |
| Chance constraint | A penalty in the reward: soft, no guarantee, and it can create local optima |
| Re-plan from the measured state | The policy also reacts to the measured state, but it cannot search |

## What comes next

System 1 is fast and cheap; System 2 is precise and safer. The rest of the
course keeps returning to that trade-off and to ways of combining the two:

- **Dreamer** (Lesson 4) learns a policy *and* a value function entirely in
  imagination, inside a learned latent space.
- **TD-MPC2** (Lesson 5) plans only a few steps ahead with a learned model,
  uses a learned value as the terminal cost, and starts the search from a
  learned policy's proposal.
- Lesson 6 puts chance constraints back into that planner.

<div class="lrn-box" markdown="1">
**Differences from the paper.**

| | Paper | Here |
|---|---|---|
| Robots | MuJoCo: Hopper, Walker2d, Ant, Humanoid, … | Lesson 1's pendulum and unicycle |
| Reward | learned by the model | known: Lesson 1's cost, plus the obstacle penalty |
| Ensemble | 7 networks, the 5 best on held-out data used, 4 × 200 units | Lesson 1's model unchanged: 5 networks, all used, 3 × 128 |
| Imagined rollouts per real step | 400 | 100 |
| Rollout length \\(k\\) | a schedule, e.g. 1 → 15 on Hopper | constant: 1, 5, 20 or 100 |
| Policy updates per real step | 20–40 | 20 |
| SAC networks | 2 × 256 | actor 2 × 64 (microcontroller-sized), critics 2 × 128 |
| Warm-up | 5,000 random steps | 3 random episodes, as in Lesson 1 |

The rest matches: 5 % real data per batch, a model retraining every 250 real
steps, imagined data kept for the last 1,000 real steps' worth, and a random
network for every step of every rollout.
</div>

## The code

The project's code is not published yet. It adds four files to Lesson 1's:

| File | Contents |
|---|---|
| `mbpo.py` | the MBPO loop (and the SAC baselines), branched rollouts, evaluation and the controller test |
| `sac.py` | soft actor-critic: the tanh-Gaussian actor (2 × 64), twin critics, automatic entropy tuning |
| `testbed.py` | shared plumbing: Lesson 1's robots, model and helpers, the replay buffer, and the identical-start controller test |
| `compare.py` | runs Lesson 1's planner on the same test, times both controllers, and makes the figures and tables |

A run takes about 5 minutes (pendulum, 3,000 steps) to 10 minutes (unicycle,
5,000 steps) on one CPU core:

```bash
python mbpo.py --env pendulum                            # MBPO, k = 5
python mbpo.py --env unicycle --model hybrid --k 1       # Lesson 1's hybrid model, k = 1
python mbpo.py --env pendulum --algo sac --steps 30000   # model-free SAC
```

<div class="lrn-box try" markdown="1">
**Try it yourself.**

- **Penalty versus constraint.** Train the unicycle with `--penalty 0` and
  `--penalty 5`. Where does the policy end up, and does it collide? Compare
  with Lesson 1's chance constraint.
- **Better inputs.** Give the actor and the critics the goal in the robot's
  own frame, as a distance and a bearing. Does the unicycle policy become
  precise?
- **Practise where you will be tested.** Train from random starts instead of
  the fixed one. Do the collisions from new starts disappear?
- **A rollout schedule.** Grow \\(k\\) linearly from 1 to 15 over training, as
  the paper does, and compare with a constant \\(k\\).
- **Learn the reward.** Add a reward output to the model, as in the paper, and
  stop using the known cost on imagined data. What changes on the unicycle,
  whose reward has a sharp edge at the obstacle?
- **Deploy.** Export the 2 × 64 actor to a microcontroller runtime such as
  TensorFlow Lite Micro and time it. How many actions per control period does
  it leave room for?
</div>
