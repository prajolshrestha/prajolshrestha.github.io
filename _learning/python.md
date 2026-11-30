---
layout: learning_course
title: Python from scratch
slug: python
description: From data types and iterators to decorators, metaclasses and asyncio — then NumPy, Bézier curves and the GPU.
repo_path: python_from_scratch
---

Python is easy to start and surprisingly deep. This course follows the
repository from the basics — what a name, a list and a loop really are — through
the features that make Python feel like Python: dunder methods, properties,
decorators, metaclasses and coroutines. It finishes with numerical work: rotating
images with NumPy, fitting Bézier curves with a Bernstein matrix, and a first
CUDA kernel written in Python with Numba.

Running each script is part of the lesson. Several of them print something
unexpected — a stray `None`, a literal `{self.__name__}`, an empty row in a
rotated image — and each surprise is explained where it happens.

### Prerequisites

None for the first half. The numerical lessons use NumPy and a little of the
[linear algebra course](/learning/linear-algebra/).

### Running the code

```bash
cd python_from_scratch
python3 -m venv .venv && source .venv/bin/activate
pip install numpy scipy matplotlib
python3 Python_basics_and_intermidiate/d_deepcopy.py
```

The `Python Basics/` folder also holds two notebooks — an introduction to NumPy
arrays from an image-processing course and a "zero to hero" practice notebook —
that pair well with the first lessons. The asyncio example needs
`pip install aiohttp`, and the GPU lesson needs an NVIDIA GPU with `numba` and
`cupy` installed.
