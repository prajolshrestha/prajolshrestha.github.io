/*
 * multi-threaded-mat-mul.c gives every element of C its own thread. Here the
 * output matrix fills up under that plan and under a sane one (T threads,
 * one block of rows each). Costs in the readout use timings measured for
 * N = 1000: about 0.44 microseconds to compute one element and about 100
 * microseconds to create and join one thread.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-c-threads");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var G = 12; // grid shown
  var PALETTE = ["blue", "green", "violet", "orange"];

  LA.create({
    el: host,
    fps: 3,
    height: function (p, w) {
      return Math.min(w - 24, 300) * (w < 560 ? 1 : 0.9) + 30;
    },
    params: [
      {
        id: "mode",
        label: "plan",
        value: "each",
        choices: [
          { value: "each", label: "one thread per element (as written)" },
          { value: "rows", label: "T threads, a block of rows each" },
        ],
      },
      { id: "T", label: "threads T", min: 1, max: 6, step: 1, value: 4 },
    ],
    init: function () {
      return { t: 0, done: [] };
    },
    done: function (s, p) {
      return s.done.length >= G * G;
    },
    step: function (s, p) {
      if (p.mode === "each") {
        // The main thread creates threads one after another: one new element per tick.
        s.done.push({ r: Math.floor(s.t / G), c: s.t % G, owner: s.t % 4 });
      } else {
        // Each thread finishes one element of its block per tick, all in parallel.
        for (var th = 0; th < p.T; th++) {
          var r0 = Math.floor((th * G) / p.T), r1 = Math.floor(((th + 1) * G) / p.T);
          var idx = r0 * G + s.t;
          if (idx < r1 * G) s.done.push({ r: Math.floor(idx / G), c: idx % G, owner: th });
        }
      }
      s.t++;
    },
    label: function (s, p) {
      return p.mode === "each"
        ? "threads created: " + s.done.length + " of " + G * G + "   (for N = 1000: 1,000,000)"
        : "time steps: " + s.t + "   threads: " + p.T + "   elements done: " + s.done.length + " of " + G * G;
    },
    detail: function (s, p) {
      if (p.mode === "each") {
        return "N = 1000 needs 10⁶ threads. pthread_t threads[N][N] + Args args[N][N] = 16 MB of local arrays: the default 8 MB stack overflows before the first thread starts.\nEven with room, 10⁶ × ~100 µs to create and join ≈ 100 s, against ≈ 0.44 s to do the whole multiply on one thread.";
      }
      var ideal = 0.44 / p.T;
      return "rows [t·N/T, (t+1)·N/T) go to thread t: no two threads write the same element, so no locks are needed.\nfor N = 1000: one thread ≈ 0.44 s; " + p.T + " threads ≈ " + ideal.toFixed(2) + " s at best, plus " + p.T + " × ~100 µs of thread overhead.";
    },
    draw: function (ctx, s, p, C, d) {
      var size = Math.min(d.w - 24, 300) * (d.w < 560 ? 1 : 0.9);
      var cw = size / G;
      var x0 = (d.w - size) / 2, y0 = 22;
      LA.text(ctx, "C = A × B  (" + G + "×" + G + " shown)", x0, 10, C.muted, "11px sans-serif");
      var map = {};
      s.done.forEach(function (e, k) {
        map[e.r * G + e.c] = { owner: e.owner, fresh: k >= s.done.length - (p.mode === "each" ? 1 : p.T) };
      });
      for (var r = 0; r < G; r++) {
        for (var c = 0; c < G; c++) {
          var m = map[r * G + c];
          var fill = C.idle, stroke = C.grid;
          if (m) {
            var col = p.mode === "each" ? "blue" : PALETTE[m.owner % PALETTE.length];
            fill = m.fresh ? C.orangeFill : C[col + "Fill"];
            stroke = m.fresh ? C.orange : C[col];
          }
          LA.cell(ctx, x0 + c * cw, y0 + r * cw, cw - 2, cw - 2, fill, stroke, "", C.ink);
        }
      }
      if (p.mode === "rows") {
        for (var th = 0; th < p.T; th++) {
          var r0 = Math.floor((th * G) / p.T), r1 = Math.floor(((th + 1) * G) / p.T);
          if (r1 > r0) LA.text(ctx, "t" + th, x0 - 6, y0 + ((r0 + r1) / 2) * cw, C[PALETTE[th % PALETTE.length]], "11px sans-serif", "right");
        }
      }
    },
  });
})();
