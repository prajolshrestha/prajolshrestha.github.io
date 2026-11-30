---
layout: learning_course
title: C++ from scratch
slug: cpp
description: From the first main() to move semantics, virtual dispatch, threads and the build toolchain — ending with a snake game you can play right here.
repo_path: cpp_from_scratch
---

C++ gives you two things at once: abstractions as high-level as Python's, and
control over every byte as tight as C's. Most of the difficulty — and most of the
bugs — live where the two meet: who owns a piece of memory, when a value is
copied and when it is merely moved, and what the compiler is actually allowed to
assume.

This course follows the repository's forty small programs in order, grouped into
lessons, then turns to the tools around the language — the compiler, make, CMake
and the debuggers — and finishes with the SFML snake game, ported to run live in
the browser with its original textures.

Every program was compiled and run with g++ 13 while writing these notes. Two of
them do not do what their comments say, and one does not compile; the lessons
point these out, because each one teaches something real.

### Prerequisites

- Comfort with any programming language: variables, loops, functions.
- A terminal. The [C course](/learning/c/) helps for the memory lessons but is not required.

### Running the code

Most programs are a single file. A few use C++20 features, so pass the standard
explicitly:

```bash
cd cpp_from_scratch/basics
g++ -std=c++20 -Wall 12references.cpp -o references
./references
```

The snake game needs [SFML](https://www.sfml-dev.org/) 2.x and builds with its
Makefile:

```bash
sudo apt install libsfml-dev
cd cpp_from_scratch/snake_game
make && ./bin/main
```
