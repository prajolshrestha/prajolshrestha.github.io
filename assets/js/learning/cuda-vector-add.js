/* Vector addition: how threads and blocks tile an array, and who gets skipped. */
(function () {
  "use strict";
  var host = document.getElementById("anim-vector-add");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  // On a phone, 22 elements would shrink each cell below the size a number
  // can be read at, so start with a smaller problem there.
  var narrow = (host.clientWidth || window.innerWidth) < 560;

  LA.create({
    el: host,
    height: function () {
      return 250;
    },
    fps: 1.3,
    params: [
      { id: "n", label: "N (elements)", min: 6, max: 32, step: 1, value: narrow ? 10 : 22 },
      { id: "tpb", label: "threads / block", min: 2, max: 10, step: 1, value: narrow ? 4 : 8 },
    ],
    init: function (p) {
      var a = [];
      var b = [];
      for (var i = 0; i < p.n; i++) {
        a.push(((i * 13) % 9) + 1);
        b.push(((i * 7) % 8) + 1);
      }
      return { a: a, b: b, c: new Array(p.n).fill(null), block: -1, blocks: Math.ceil(p.n / p.tpb) };
    },
    done: function (s) {
      return s.block >= s.blocks - 1;
    },
    step: function (s, p) {
      if (s.block >= s.blocks - 1) return;
      s.block++;
      for (var t = s.block * p.tpb; t < (s.block + 1) * p.tpb; t++) {
        if (t < p.n) s.c[t] = s.a[t] + s.b[t]; // the boundary check in action
      }
    },
    label: function (s, p) {
      var blocks = Math.ceil(p.n / p.tpb);
      return (
        "NUM_BLOCKS = (" + p.n + " + " + p.tpb + " - 1) / " + p.tpb + " = " + blocks +
        "   →   " + blocks * p.tpb + " threads launched for " + p.n + " elements"
      );
    },
    detail: function (s, p) {
      if (s.block < 0) return "c[tid] = a[tid] + b[tid]";
      var out = [];
      for (var t = s.block * p.tpb; t < (s.block + 1) * p.tpb; t++) {
        if (t < p.n) {
          out.push("c[" + t + "] = " + s.a[t] + " + " + s.b[t] + " = " + s.c[t]);
        } else {
          out.push("tid " + t + " ≥ N, skipped");
        }
      }
      return "block " + s.block + ":  " + out.join("   ");
    },
    draw: function (ctx, s, p, C, d) {
      var blocks = Math.ceil(p.n / p.tpb);
      var total = blocks * p.tpb;
      var pad = 26;
      var gap = 3;
      var cw = Math.min(30, (d.w - 2 * pad - (total - 1) * gap) / total);
      var ch = 24;
      var rowY = [58, 92, 136];
      var names = ["a", "b", "c"];

      LA.text(ctx, "one thread per element", 10, 20, C.muted, "12px sans-serif");

      for (var r = 0; r < 3; r++) {
        LA.text(ctx, names[r], 10, rowY[r] + ch / 2, C.muted, "12px monospace");
        for (var t = 0; t < total; t++) {
          var x = pad + t * (cw + gap);
          var blk = Math.floor(t / p.tpb);
          var inRange = t < p.n;
          var computed = blk <= s.block;
          var nextUp = blk === s.block + 1;

          var fill = C.idle;
          var stroke = C.grid;
          var val = "";

          if (!inRange) {
            stroke = C.orange;
          } else if (r < 2) {
            val = r === 0 ? s.a[t] : s.b[t];
            fill = nextUp ? C.blueFill : C.idle;
            stroke = nextUp ? C.blue : C.grid;
          } else {
            val = s.c[t] == null ? "" : s.c[t];
            fill = computed ? C.greenFill : nextUp ? C.blueFill : C.idle;
            stroke = computed ? C.green : nextUp ? C.blue : C.grid;
          }

          LA.cell(ctx, x, rowY[r], cw, ch, fill, stroke, cw > 14 ? val : "", C.ink, "10px sans-serif");

          if (!inRange) {
            ctx.save();
            ctx.strokeStyle = C.orange;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + 3, rowY[r] + 3);
            ctx.lineTo(x + cw - 3, rowY[r] + ch - 3);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Plus and equals signs between the rows make the arithmetic obvious.
      LA.text(ctx, "+", 13, rowY[1] - 10, C.muted, "12px sans-serif");
      LA.text(ctx, "=", 13, rowY[2] - 10, C.muted, "12px sans-serif");

      // Block brackets under the result row.
      for (var b = 0; b < blocks; b++) {
        var bx = pad + b * p.tpb * (cw + gap);
        var bw = p.tpb * (cw + gap) - gap;
        var active = b <= s.block;
        ctx.strokeStyle = active ? C.green : C.grid;
        ctx.lineWidth = active ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(bx, rowY[2] + ch + 6);
        ctx.lineTo(bx, rowY[2] + ch + 11);
        ctx.lineTo(bx + bw, rowY[2] + ch + 11);
        ctx.lineTo(bx + bw, rowY[2] + ch + 6);
        ctx.stroke();
        if (bw > 30) {
          LA.text(ctx, "block " + b, bx + bw / 2, rowY[2] + ch + 23, active ? C.green : C.muted, "10px sans-serif", "center");
        }
      }

      LA.text(ctx, "crossed cells are threads with tid ≥ N — what if (tid < N) stops", 10, d.h - 10, C.orange, "10px sans-serif");
    },
  });
})();
