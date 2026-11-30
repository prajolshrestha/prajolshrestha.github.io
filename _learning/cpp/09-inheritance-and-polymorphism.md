---
layout: learning_lesson
course: cpp
course_title: C++ from scratch
order: 9
title: Inheritance and polymorphism
description: Reusing a base class, then calling the right override through a base reference — what virtual really costs, and the diamond problem.
source: cpp_from_scratch/basics/25virtual_functions.cpp
objectives:
  - Derive a class and call the base constructor from it
  - Explain static versus dynamic dispatch, and the vtable behind virtual
  - Recognise the diamond problem and how virtual inheritance solves it
---

`24inheritance.cpp` derives one struct from another:

```cpp
struct Derived1 : Base {
    int z;
    Derived1(int new_x, int new_y, int new_z) : Base(new_x, new_y), z(new_z) {}
};
```

A `Derived1` *is a* `Base` with an extra member: it has `x`, `y` and `z`, can
call `print_x_y()`, and its constructor hands `x` and `y` to the base
constructor in the initialiser list.

## Calling through a base reference

The point of inheritance is usually to treat different types the same way.
`25polymorphism.cpp` has a `Dog` and a `Cat` that both derive from `Animal` and
both define `speak()`:

```cpp
Dog d;  d.speak();          // Woof!
Cat c;  c.speak();          // Meow!
Animal &a1 = d;  a1.speak();   // Default speak function!
Animal &a2 = c;  a2.speak();   // Default speak function!
```

Through an `Animal&`, both print the base version. Without `virtual`, the call is
resolved at compile time from the **static type** of the expression — `Animal` —
whatever object it really refers to.

`25virtual_functions.cpp` adds one keyword, `virtual void speak()`, and the last
two lines become `Woof!` and `Meow!`. Now the call is resolved at run time from
the **dynamic type** of the object.

{% include learning_anim.liquid id="cpp-vtable" script="cpp-vtable"
   caption="The four calls in main. Without virtual, a1.speak() goes straight to Animal::speak. With virtual, each object carries a hidden vptr; the call loads it, indexes the class's vtable, and jumps to Dog::speak or Cat::speak." %}

## What virtual costs

Each object of a class with virtual functions carries a hidden pointer, the
**vptr**, to its class's **vtable** — a table of function addresses. With g++ 13
on x86-64, `sizeof(Animal)` is 1 byte without `virtual` (an empty struct) and 8
with it. A virtual call is one extra load and an indirect jump, and the compiler
can no longer inline it. For a `speak()` that prints, irrelevant; for a function
called a billion times in an inner loop, worth knowing.

Two keywords make this safer:

- **`override`** (as on `Dog::speak`) asks the compiler to check that the function
  really overrides a virtual one. A typo such as `speek()` then becomes an error
  instead of a silent new function. `Cat::speak` omits it and still works, but gets
  no such check.
- **`= 0`** makes a function *pure virtual*, as in `26abstract_class.cpp`.
  `Animal` then becomes abstract: it cannot be instantiated, only derived from.

One rule the snake game follows and these examples do not need yet: a base class
used polymorphically should have a `virtual` destructor (`State.hpp` declares
`virtual ~State()`), so that deleting a derived object through a base pointer runs
the derived destructor.

## The diamond

`29virtual_inheritance.cpp` builds `D` from `B` and `C`, which both derive from
`A`:

{% include diagram.liquid name="cpp-virtual-inheritance" alt="Two inheritance diagrams. Left: B and C each derive from their own A, so D contains two A sub-objects and converting D to A is ambiguous. Right: B and C derive virtually from A, so they share a single A, and constructing D prints A, B, C, D." caption="Without virtual inheritance a D contains two As. With it, B and C share one, and the most-derived class constructs it first." %}

With plain inheritance, a `D` contains two separate `A` sub-objects, and
`A &a = d;` does not compile: g++ reports that `'A' is an ambiguous base of 'D'`
(and the constructors print A, B, A, C, D). Declaring `B : virtual A` and
`C : virtual A` makes them share one `A`; the program compiles and prints
`Constructing A!`, `B!`, `C!`, `D!` — the shared base is built exactly once, before
everything else.

<div class="lrn-box try" markdown="1">
**Try it yourself.** Store a `Dog` and a `Cat` in
`std::vector<std::unique_ptr<Animal>>` and call `speak()` in a loop. Then remove
`virtual` and predict the output before running. Finally print `sizeof(Dog)` with
and without `virtual`.
</div>
