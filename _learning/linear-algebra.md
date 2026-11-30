---
layout: learning_course
title: Linear algebra from scratch
slug: linear-algebra
description: Vectors and matrices built up from geometry rather than formulas, with live transformations you can bend yourself.
repo_path: linear_algebra_from_scratch
---

Most linear algebra courses start with rules for pushing numbers around a grid.
That works for passing exams and badly for intuition. This one starts from the
other end: **a matrix is a transformation of space**, and almost every result —
determinants, rank, eigenvectors, SVD — is a statement about what that
transformation does to the grid.

The animations here are live. Drag the sliders and the geometry answers back, so
you can ask "what if this entry were negative?" and watch rather than compute.

### Prerequisites

None beyond school algebra. Familiarity with Python helps if you want to run the
notebooks alongside.

### Running the notebooks

The source is a series of Jupyter notebooks worked through in order:

```bash
cd linear_algebra_from_scratch
jupyter notebook
```

They use NumPy, SciPy and Matplotlib, and two data files (`real_matrices.mat`
and `EEG_RT_data.mat`) for the applied sections.
