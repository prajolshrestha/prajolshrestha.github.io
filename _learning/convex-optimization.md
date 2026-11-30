---
layout: learning_course
title: Convex optimization from scratch
slug: convex-optimization
description: Why convex problems are the ones we can actually solve, how to recognise them, and how they become a controller that drives a car.
repo_path: convex_optimization_from_scratch
---

Almost every engineering decision is an optimization problem: choose the inputs
that make some cost as small as possible, without breaking any rules. Most such
problems are hopeless to solve exactly. **Convex** problems are the great
exception — whatever looks like the bottom *is* the bottom, and fast, reliable
solvers will find it.

This course builds up the vocabulary of convexity — sets, cones, and the standard
problem families — and then spends it on something real: **model predictive
control**, where a car solves a fresh convex problem ten times a second to decide
how hard to accelerate. The MPC lessons run that controller live in your browser.

### Prerequisites

- The [linear algebra course](/learning/linear-algebra/), especially projection,
  least squares and quadratic forms.
- Basic Python and NumPy.

### Running the code

The scripts use [CVXPY](https://www.cvxpy.org/), a modelling layer that lets you
write optimization problems the way you would on paper:

```bash
cd convex_optimization_from_scratch
pip install cvxpy==1.6.4 matplotlib scipy
python 0_big_picture.py
```

Each script is self-contained and plots its own figures. The MPC examples live
under `advanced/` and solve their problems with the OSQP solver that ships with
CVXPY.
