---
layout: learning_lesson
course: rust
course_title: Rust from scratch
order: 1
title: Hello, world and Cargo
description: Compiling a single file with rustc, then letting Cargo manage the project, the build and the binary.
source: rust_from_scratch/basics/hello_cargo/src/main.rs
objectives:
  - Compile and run a single Rust file with rustc
  - Create, build and run a project with Cargo
  - Know what Cargo.toml, Cargo.lock and target/ are for
---

The smallest Rust program is the same in both folders:

```rust
fn main() {
    println!("Hello, world!");
}
```

Execution starts at `fn main`. `println!` ends in `!` because it is a **macro**,
not a function: it checks the format string against its arguments at compile
time, so a missing argument is a compile error rather than garbage at run time.

## Two ways to build it

`basics/hello_world/` uses the compiler directly:

```bash
rustc hello.rs
./hello
```

That is fine for one file. Real projects use **Cargo**, Rust's build system and
package manager, which is what every other folder in `basics/` is:

```bash
cargo new hello_cargo     # Cargo.toml, src/main.rs, and a git repository
cd hello_cargo
cargo build               # compiles to target/debug/hello_cargo
cargo run                 # builds if anything changed, then runs
cargo build --release     # optimised build in target/release/
```

{% include diagram.liquid name="rust-cargo-flow" alt="cargo new creates hello_cargo with Cargo.toml and src/main.rs. cargo build passes it to rustc, which type-checks and borrow-checks it and emits a native binary in target/debug. cargo run rebuilds if anything changed and then runs the binary, which prints Hello, world. A note shows the single-file alternative: rustc hello.rs and ./hello." caption="Cargo wraps the compiler: it knows the project layout, rebuilds only what changed, and puts every output under target/." %}

`Cargo.toml` describes the package — name, version, and the **edition**, here
`2021`, which pins the language rules the crate is compiled with. Dependencies
go under `[dependencies]`; Cargo downloads and builds them, and records the exact
versions it chose in `Cargo.lock`, so every later build uses the same ones.

One housekeeping note: `basics/hello_world/` also contains `hello`, the compiled
binary. Build outputs are usually left out of version control — Cargo's own
`.gitignore` excludes `target/` for exactly this reason — so the binary can be
deleted and rebuilt at any time.

<div class="lrn-box try" markdown="1">
**Try it yourself.** In `hello_cargo`, run `cargo build` twice and compare the
timings, then `cargo build --release` and compare the binary sizes in
`target/debug/` and `target/release/`. Add `rand = "0.8"` under
`[dependencies]` and watch what `cargo build` does — and what appears in
`Cargo.lock`.
</div>
