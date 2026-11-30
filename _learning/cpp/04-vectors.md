---
layout: learning_lesson
course: cpp
course_title: C++ from scratch
order: 4
title: std::vector and how it grows
description: Size versus capacity, the doubling strategy, and why push_back is fast on average but occasionally slow.
source: cpp_from_scratch/basics/11vector.cpp
objectives:
  - Distinguish a vector's size from its capacity
  - Explain amortised O(1) push_back and the cost of a reallocation
  - Use reserve to avoid reallocations, and know what they invalidate
---

`std::vector` is the default container in C++: a contiguous array on the heap
that grows on demand.

```cpp
std::vector<int> my_vector = {1, 2, 3, 4, 5};
my_vector.push_back(6);     // 1 2 3 4 5 6
my_vector.pop_back();       // 1 2 3 4 5
```

It tracks two numbers. **Size** is how many elements it holds; **capacity** is how
many fit in the block it has already allocated. While size is below capacity,
`push_back` just writes into the next free slot. When they are equal, the vector
must allocate a bigger block, move every element across and free the old one.

{% include learning_anim.liquid id="cpp-vector" script="cpp-vector-growth"
   caption="Seventeen push_backs into an empty vector. Each reallocation doubles the capacity and moves every element; switch to reserve(32) and there is a single allocation up front. The addresses are illustrative." %}

## Doubling

How much bigger? Printing the capacity after each `push_back` with g++ 13's
libstdc++ gives 1, 2, 4, 4, 8, 8, 8, 8, 16, … — it doubles. That choice is what
makes `push_back` cheap on average: after 40 insertions only 63 elements have
been moved in total, fewer than two per element, however large the vector gets.
This is **amortised constant time**: most calls are trivial and the occasional
expensive one is paid for by all the cheap ones before it.

{% include learning_plot.liquid id="cpp_vector_capacity" caption="Capacity jumps at 1, 2, 3, 5, 9, 17 and 33 elements. The cumulative number of moved elements stays below twice the size." %}

## reserve

When the final size is known, `reserve` allocates once. The second half of
`11vector.cpp` does exactly that:

```cpp
std::vector<int> my_vector1;
my_vector1.reserve(10);
for (int i = 0; i < 10; i++) {
    std::cout << "size: " << my_vector1.size() << '\n';
    std::cout << "Capacity: " << my_vector1.capacity() << '\n';
    my_vector1.push_back(i);
}
```

The output shows size climbing 0 to 9 while capacity stays at 10 throughout:
no reallocation ever happens.

## What a reallocation breaks

Moving to a new block changes every element's address. Any pointer, reference or
iterator into the old block now points at freed memory:

```cpp
std::vector<int> v = {1, 2, 3, 4};   // capacity 4
int &first = v[0];
v.push_back(5);                      // reallocates
std::cout << first;                  // undefined behaviour
```

This is one of the most common C++ bugs, and it is invisible in testing whenever
capacity happens to be large enough. The snake game's `Snake.hpp` mentions this
very reason for using `std::list` (whose nodes never move) for the snake's body.

One small detail in `11vector.cpp`: `print(std::vector<int> vector)` takes its
argument by value, so every call copies the whole vector. Lesson 5 fixes that
with `const std::vector<int>&`.

<div class="lrn-box try" markdown="1">
**Try it yourself.** Push 1,000 integers into an empty vector and print the
capacity every time it changes. How many reallocations happen? Predict the number
from the doubling rule first (\\(\lceil \log_2 1000 \rceil + 1\\)), then check.
Finally, print `v.data()` alongside to watch the block move.
</div>
