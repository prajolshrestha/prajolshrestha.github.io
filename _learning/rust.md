---
layout: learning_course
title: Rust from scratch
slug: rust
description: Cargo, variables and mutability, control flow as expressions, functions and loops — the foundations before ownership.
repo_path: rust_from_scratch
---

Rust promises the speed of C and C++ without their memory bugs, and it keeps
that promise with a strict compiler. The first meeting with that compiler can be
bumpy, so this course takes the basics slowly: how a Rust project is built, why
variables cannot change unless you say so, why `if` produces a value, and why
a missing semicolon can be the difference between a function that compiles and
one that does not.

The repository covers the fundamentals so far — the five small Cargo projects
under `basics/`. Ownership and borrowing, Rust's defining idea, come next.

### Prerequisites

Some programming experience in any language. Comparisons are drawn with C and
[Python](/learning/python/) where they help.

### Running the code

Install the toolchain with [rustup](https://rustup.rs/), then run any of the
projects with Cargo:

```bash
cd rust_from_scratch/basics/loops
cargo run
```
