/* Sum reduction: the same tree, with scattered vs contiguous active threads. */
(function () {
  "use strict";
  var host = document.getElementById("anim-reduction");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 16;
  var WARP = 4; // scaled-down stand-in for a real 32-thread warp

  LA.create({
    el: host,
    height: function () {
      return 212;
    },
    fps: 0.8,
    params: [
      {
        id: "mode",
        label: "kernel",
        value: "diverged",
        choices: [
          { value: "diverged", label: "v1 diverged (tid % 2s == 0)" },
          { value: "contiguous", label: "v4 contiguous (tid < s)" },
        ],
      },
    ],
    init: function (p) {
      var vals = [];
      for (var i = 0; i < N; i++) vals.push(i + 1);
      return {
        vals: vals,
        s: p.mode === "diverged" ? 1 : N / 2,
        rounds: 0,
        active: [],
        lastPairs: [],
      };
    },
    done: function (s, p) {
      return p.mode === "diverged" ? s.s >= N : s.s < 1;
    },
    step: function (s, p) {
      var active = [];
      var pairs = [];
      var i;
      if (p.mode === "diverged") {
        for (i = 0; i < N; i++) {
          if (i % (s.s * 2) === 0 && i + s.s < N) {
            active.push(i);
            pairs.push([i, i + s.s]);
          }
        }
      } else {
        for (i = 0; i < s.s; i++) {
          active.push(i);
          pairs.push([i, i + s.s]);
        }
      }
      pairs.forEach(function (pr) {
        s.vals[pr[0]] = s.vals[pr[0]] + s.vals[pr[1]];
      });
      s.active = active;
      s.lastPairs = pairs;
      s.rounds++;
      s.s = p.mode === "diverged" ? s.s * 2 : Math.floor(s.s / 2);
    },
    label: function (s, p) {
      if (!s.rounds) return "16 values, log2(16) = 4 rounds either way — press Play";
      var warps = {};
      s.active.forEach(function (i) {
        warps[Math.floor(i / WARP)] = true;
      });
      var busy = Object.keys(warps).length;
      return (
        "round " + s.rounds + ": " + s.active.length + " threads working, spread over " +
        busy + " of " + N / WARP + " warps" +
        (p.mode === "diverged" ? "  — every warp pays full price" : "  — idle warps retire")
      );
    },
    detail: function (s) {
      if (!s.lastPairs.length) return "partial_sum[] = 1 2 3 \u2026 16";
      return s.lastPairs
        .map(function (pr) {
          return "partial[" + pr[0] + "] += partial[" + pr[1] + "]  \u2192  " + s.vals[pr[0]];
        })
        .join("   ");
    },
    draw: function (ctx, s, p, C, d) {
      var pad = 10;
      var gap = 4;
      var cw = Math.min(40, (d.w - 2 * pad - (N - 1) * gap) / N);
      var y = 96;
      var ch = 34;

      LA.text(ctx, "shared memory (partial sums)", pad, 22, C.muted, "12px sans-serif");

      // Warp bands behind the cells
      for (var w = 0; w < N / WARP; w++) {
        var wx = pad + w * WARP * (cw + gap) - 2;
        var ww = WARP * (cw + gap) - gap + 4;
        var busy = s.active.some(function (i) {
          return Math.floor(i / WARP) === w;
        });
        ctx.fillStyle = busy ? C.orangeFill : C.idle;
        ctx.globalAlpha = 0.55;
        LA.roundRect(ctx, wx, y - 16, ww, ch + 32, 4);
        ctx.fill();
        ctx.globalAlpha = 1;
        LA.text(ctx, "warp " + w, wx + ww / 2, y - 24, busy ? C.orange : C.muted, "10px sans-serif", "center");
      }

      for (var i = 0; i < N; i++) {
        var x = pad + i * (cw + gap);
        var isActive = s.active.indexOf(i) >= 0;
        var isPartner = s.lastPairs.some(function (pr) {
          return pr[1] === i;
        });
        var fill = isActive ? C.greenFill : isPartner ? C.violetFill : C.idle;
        var stroke = isActive ? C.green : isPartner ? C.violet : C.grid;
        LA.cell(ctx, x, y, cw, ch, fill, stroke, s.vals[i], C.ink, "11px sans-serif");
        LA.text(ctx, String(i), x + cw / 2, y + ch + 12, C.muted, "9px sans-serif", "center");
      }

      // Arrows from partner into accumulator
      ctx.strokeStyle = C.violet;
      ctx.lineWidth = 1.4;
      s.lastPairs.forEach(function (pr) {
        var x1 = pad + pr[1] * (cw + gap) + cw / 2;
        var x2 = pad + pr[0] * (cw + gap) + cw / 2;
        var ay = y - 6;
        ctx.beginPath();
        ctx.moveTo(x1, ay);
        ctx.quadraticCurveTo((x1 + x2) / 2, ay - 22, x2, ay);
        ctx.stroke();
      });

      var footY = y + ch + 40;
      LA.text(ctx, "orange band = a warp with at least one active thread", pad, footY, C.muted, "11px sans-serif");
      LA.text(
        ctx,
        "(warps are 32 threads on real hardware; shown as " + WARP + " here)",
        pad, footY + 16, C.muted, "10px sans-serif"
      );
    },
  });
})();
