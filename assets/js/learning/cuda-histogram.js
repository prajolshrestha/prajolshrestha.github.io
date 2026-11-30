/* Histogram: atomic contention on shared global bins vs per-block privatisation. */
(function () {
  "use strict";
  var host = document.getElementById("anim-histogram");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var BINS = 7;
  var BLOCKS = 3;
  var PER_BLOCK = 4; // threads drawn per block

  LA.create({
    el: host,
    height: function (p) {
      return p.mode === "shared" ? 320 : 250;
    },
    fps: 1.2,
    params: [
      {
        id: "mode",
        label: "kernel",
        value: "global",
        choices: [
          { value: "global", label: "v1 global atomics" },
          { value: "shared", label: "v2 shared, then merge" },
        ],
      },
    ],
    init: function () {
      var items = [];
      for (var b = 0; b < BLOCKS; b++) {
        for (var t = 0; t < PER_BLOCK; t++) {
          items.push({ block: b, bin: (b * 3 + t * 2 + 1) % BINS });
        }
      }
      return {
        items: items,
        i: -1,
        global: new Array(BINS).fill(0),
        priv: [0, 1, 2].map(function () {
          return new Array(BINS).fill(0);
        }),
        merged: false,
        globalAtomics: 0,
        sharedAtomics: 0,
      };
    },
    done: function (s, p) {
      if (p.mode === "global") return s.i >= s.items.length - 1;
      return s.merged;
    },
    step: function (s, p) {
      if (s.i < s.items.length - 1) {
        s.i++;
        var it = s.items[s.i];
        if (p.mode === "global") {
          s.global[it.bin]++;
          s.globalAtomics++;
        } else {
          s.priv[it.block][it.bin]++;
          s.sharedAtomics++;
        }
        return;
      }
      if (p.mode === "shared" && !s.merged) {
        for (var b = 0; b < BLOCKS; b++) {
          for (var k = 0; k < BINS; k++) {
            s.global[k] += s.priv[b][k];
            if (s.priv[b][k] >= 0) s.globalAtomics++;
          }
        }
        s.merged = true;
      }
    },
    label: function (s, p) {
      if (s.i < 0) return "12 threads across 3 blocks, 7 bins — press Play";
      if (p.mode === "global") {
        return s.globalAtomics + " global atomics, all landing on the same " + BINS + " counters";
      }
      return (
        s.sharedAtomics + " shared-memory atomics" +
        (s.merged ? ", then " + s.globalAtomics + " global atomics to merge" : " — no global traffic yet")
      );
    },
    detail: function (s, p) {
      if (s.i < 0) return "atomicAdd(&result[bin], 1)";
      if (s.merged) {
        return "merge: each block adds its 7 private counts into the global histogram  \u2192  [" + s.global.join(", ") + "]";
      }
      var it = s.items[s.i];
      var arr = p.mode === "shared" ? s.priv[it.block] : s.global;
      var where = p.mode === "shared" ? "s_result" : "result";
      return (
        "block " + it.block + " thread " + (s.i % 4) + " \u2192 bin " + it.bin +
        "   atomicAdd(&" + where + "[" + it.bin + "], 1)  \u2192  " + arr[it.bin] +
        "     global = [" + s.global.join(", ") + "]"
      );
    },
    draw: function (ctx, s, p, C, d) {
      var pad = 10;
      var shared = p.mode === "shared";
      var colW = (d.w - 2 * pad) / BLOCKS;

      LA.text(ctx, "thread blocks", pad, 20, C.muted, "12px sans-serif");

      // Threads, grouped by block
      for (var b = 0; b < BLOCKS; b++) {
        var bx = pad + b * colW;
        ctx.fillStyle = C.idle;
        LA.roundRect(ctx, bx, 30, colW - 10, 46, 5);
        ctx.fill();
        ctx.strokeStyle = C.grid;
        ctx.lineWidth = 1;
        ctx.stroke();
        LA.text(ctx, "block " + b, bx + 6, 42, C.muted, "10px sans-serif");

        for (var t = 0; t < PER_BLOCK; t++) {
          var idx = b * PER_BLOCK + t;
          var it = s.items[idx];
          var done = idx <= s.i;
          var cur = idx === s.i;
          var tw = (colW - 24) / PER_BLOCK;
          LA.cell(
            ctx, bx + 6 + t * tw, 50, tw - 3, 20,
            cur ? C.orangeFill : done ? C.greenFill : C.idle,
            cur ? C.orange : done ? C.green : C.grid,
            it.bin, C.ink, "10px sans-serif"
          );
        }
      }

      // Per-block private histograms only exist in the shared version
      var privY = 92;
      if (shared) {
        LA.text(ctx, "private histogram in shared memory", pad, privY + 10, C.violet, "11px sans-serif");
        for (var pb = 0; pb < BLOCKS; pb++) {
          var px = pad + pb * colW;
          for (var k = 0; k < BINS; k++) {
            var kw = (colW - 24) / BINS;
            LA.cell(
              ctx, px + 6 + k * kw, privY + 20, kw - 2, 20,
              s.priv[pb][k] ? C.violetFill : C.idle,
              s.priv[pb][k] ? C.violet : C.grid,
              s.priv[pb][k] || "", C.ink, "10px sans-serif"
            );
          }
        }
      }

      // Global bins as a bar chart
      var gy = shared ? privY + 70 : privY + 16;
      LA.text(ctx, "global histogram", pad, gy, shared ? C.muted : C.orange, "12px sans-serif");
      var maxV = Math.max(1, Math.max.apply(null, s.global));
      var barW = (d.w - 2 * pad) / BINS;
      var barMax = Math.max(28, d.h - gy - 36);
      for (var g = 0; g < BINS; g++) {
        var h = (s.global[g] / maxV) * barMax;
        var gx2 = pad + g * barW;
        LA.cell(
          ctx, gx2, gy + 10 + (barMax - h), barW - 6, Math.max(2, h),
          C.greenFill, C.green, "", C.ink
        );
        LA.text(ctx, String(s.global[g]), gx2 + (barW - 6) / 2, gy + 20 + barMax, C.muted, "10px sans-serif", "center");
      }

      if (!shared && s.i >= 0) {
        LA.text(
          ctx, "every thread queues on these counters",
          d.w - pad, gy, C.orange, "10px sans-serif", "right"
        );
      }
      if (shared && s.merged) {
        LA.text(ctx, "merged with " + BINS + " atomics per block", d.w - pad, gy, C.violet, "10px sans-serif", "right");
      }
    },
  });
})();
