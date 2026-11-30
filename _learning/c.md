---
layout: learning_course
title: C from scratch
slug: c
description: Bytes, addresses, pointers and the heap — then recursion, function pointers and threads, each with the bug a real compiler or a real crash would teach.
repo_path: c_from_scratch
---

C hides almost nothing. A variable is a few bytes at an address, a pointer is
an address you can store, and memory you ask for stays yours until you give it
back. That makes C the clearest place to learn how a program actually sits in
memory — and the easiest place to get it wrong.

This course walks through the programs in the repository one at a time. Each
lesson shows what happens to the bytes, and each ends by compiling and running
the code. That turned up several instructive problems: a missing header that
newer compilers refuse, an integer overflow from 13! onward, a hand-typed π that
limits a numerical integral, and a threaded matrix multiply that crashes before
its first thread starts.

{% include diagram.liquid name="c-memory-layout" alt="The address space of a C process from high to low addresses: the stack, which grows down and holds local variables and one frame per function call; free space; the heap, which grows up and holds malloc and calloc blocks; the .bss and .data segments for globals; and the .text segment holding machine code. Notes place this course's variables: lucky, str and my_person on the stack; the 16 MB of thread arrays that overflow the 8 MB stack; the heap string and Person structs; the 12 MB global matrices in .bss; and the functions in .text." caption="Where everything in this course lives. Most C bugs are a confusion about which of these regions a value is in, and how long it stays there." %}

### Prerequisites

None beyond comfort with a terminal. The final lesson assumes you know what a
matrix product is.

### Running the code

Every program is a single file:

```bash
cd c_from_scratch
gcc -Wall -Wextra -o factorial factorial.c
./factorial
```

Compile with `-Wall -Wextra` every time: three of the bugs below are reported
as warnings that a plain `gcc` build hides. `integral.c` needs `-lm` for the
maths library, and `multi-threaded-mat-mul.c` needs `-lpthread`.
