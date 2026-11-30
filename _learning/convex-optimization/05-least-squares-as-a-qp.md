---
layout: learning_lesson
course: convex-optimization
course_title: Convex optimization from scratch
order: 5
title: Least squares as a quadratic program
description: The same least-squares problem as in linear algebra — until you add realistic constraints and it becomes a QP.
source: convex_optimization_from_scratch/basics/QP/least_squares/color_mixing_least_squares.py
objectives:
  - Write least squares as a convex optimization problem
  - Add constraints and recognise the result as a quadratic program
  - Read a solution where constraints are active
---

The [least-squares lesson](/learning/linear-algebra/08-least-squares/) solved

$$
\min_{\mathbf{x}} \; \|A\mathbf{x} - \mathbf{b}\|_2^2
$$

with the normal equations. Geometrically, it projects \\(\mathbf{b}\\) onto the
column space of \\(A\\) — `least_squares.py` says exactly this in its
docstring, and draws it:

{% include figure.liquid loading="lazy" path="assets/img/learning/convex-optimization/least-squares-projection-2d.png" class="img-fluid rounded z-depth-1" alt="Least squares as projection in two dimensions: a target vector, its projection onto the span of the columns, and the perpendicular residual." caption="From least_squares.py: the residual Ax − b meets the column space at a right angle." %}

The objective is a convex quadratic — its Hessian \\(2A^{\mathsf{T}}A\\) is positive
semidefinite — so least squares is already a convex problem. It just happens to
have a closed-form answer.

## Mixing paint

The colour-mixing script gives the problem a body. Each column of \\(A\\) is a base
paint colour, \\(\mathbf{b}\\) is the colour you want, and \\(\mathbf{x}\\) is how much
of each paint to use. In CVXPY it reads almost like the maths:

```python
x = cp.Variable(num_base_colors)
cost = cp.sum_squares(A @ x - b)

constraints = [
    x >= 0,              # non-negative amounts of paint
    cp.sum(x) <= 1,      # total paint at most 1
    x <= 0.5,            # no more than 0.5 of any colour
]
prob = cp.Problem(cp.Minimize(cost), constraints)
prob.solve()
```

With the constraints, this is a **quadratic program (QP)**: a convex quadratic
objective over a set cut out by linear inequalities. There is no closed form any
more, but QPs are among the fastest problems to solve reliably.

## What the constraints cost

Running the script (seed 42) is instructive:

| | Mixing amounts \\(\mathbf{x}\\) | Colour error \\(\|A\mathbf{x} - \mathbf{b}\|\\) |
| --- | --- | --- |
| Unconstrained | \\((0.21,\; 5.17,\; -5.85)\\) | essentially 0 |
| Constrained | \\((0,\; 0.5,\; 0.5)\\) | 0.303 |

With three base colours in a three-dimensional colour space, \\(A\\) is square and
invertible, so the unconstrained problem has an *exact* solution — that needs 5.2
units of one paint and *minus* 5.9 of another. Mathematically perfect, physically
absurd.

The constrained answer is worse by 0.303 but real. Read it closely: two paints sit
exactly at their 0.5 cap, the first is at its floor of 0, and the total is exactly
1. Several constraints are **active** — the solution is pressed against the walls
of the feasible region. That is typical of constrained optimization, and it is
exactly what will happen to the car's acceleration limit in the MPC lessons.

<div class="lrn-box try" markdown="1">
**Try it yourself.** Remove only the `x <= 0.5` constraint and re-solve: which
constraints are active now, and does the error improve? Then add a fourth base
colour, making \\(A\\) a 3×4 matrix — the unconstrained problem now has infinitely
many exact solutions. Which one does `np.linalg.lstsq` return?
</div>
