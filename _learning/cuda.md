---
layout: learning_course
title: CUDA from scratch
slug: cuda
description: Five classic GPU kernels — vector addition, matrix multiplication, reduction, convolution and histogram — each written naively first, then optimised step by step.
repo_path: cuda_from_scratch
---

A GPU is not a faster CPU. It is a machine that does the *same* small operation on
thousands of pieces of data at once, and most of the skill is in feeding it:
getting data into the right kind of memory, and making neighbouring threads touch
neighbouring addresses.

This course works through five problems. Each one starts with the obvious
implementation, then improves it — and the interesting part is always *why* the
faster version is faster, which is almost never about arithmetic.

### Prerequisites

- Comfortable C or C++: pointers, arrays, manual allocation. The [C course](/learning/c/) covers this.
- An NVIDIA GPU with the CUDA toolkit installed. Check with `nvcc --version`.
- No prior GPU experience assumed.

### The environment these were written on

| Component | Version |
| --- | --- |
| OS | Ubuntu 20.04.6 LTS |
| GPU | NVIDIA GTX 2080 Ti |
| CUDA | 11.8.0 |
| cuDNN | 8.8.0.121-11.8 |

Nothing here depends on that exact setup; any reasonably recent toolkit works.

### Building and running

Every lesson is a single self-contained `.cu` file. Compile and run it directly:

```bash
nvcc -o program 01vec_add_baseline.cu
./program
```

Add `-O3` for optimised builds, and `-lcublas` when a lesson uses cuBLAS. Most
programs verify their own output and print `Completed Successfully`, so a silent
assertion failure means the kernel is wrong.

### The five ideas

The lessons are ordered so each one introduces exactly one new part of the memory
hierarchy — global memory, then pinned and unified memory, then shared memory,
then constant memory, then atomics.
