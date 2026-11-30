/* Vector addition: how threads and blocks tile an array, and who gets skipped. */
(function () {
  "use strict";
  var host = document.getElementById("anim-vector-add");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  LA.create({
    el: host,
    height: function () {
      return 170;
    },
    fps: 1.6,
    params: [
      { id: "n", label: "N (elements)", min: 8, max: 40, step: 1, value: 26 },
      { id: "tpb", label: "threads / block", min: 2, max: 10, step: 1, value: 8 },
    ],
    init: function (p) {
      var blocks = Math.ceil(p.n / p.tpb);
      return { block: -1, blocks: blocks };
    },
    done: function (s) {
      return s.block >= s.blocks - 1;
    },
    step: function (s) {
      if (s.block < s.blocks - 1) s.block++;
    },
    label: function (s, p) {
      var blocks = Math.ceil(p.n / p.tpb);
      var launched = blocks * p.tpb;
      return (
        "NUM_BLOCKS = (" + p.n + " + " + p.tpb + " - 1) / " + p.tpb + " = " + blocks +
        "   →   " + launched + " threads launched for " + p.n + " elements"
      );
    },
    draw: function (ctx, s, p, C, d) {
      var blocks = Math.ceil(p.n / p.tpb);
      var total = blocks * p.tpb;
      var pad = 10;
      var gap = 3;
      var cw = Math.min(34, (d.w - 2 * pad - (total - 1) * gap) / total);
      var startX = pad;
      var y = 64;
      var ch = 30;

      LA.text(ctx, "one thread per element", pad, 20, C.muted, "12px sans-serif");

      for (var t = 0; t < total; t++) {
        var x = startX + t * (cw + gap);
        var blk = Math.floor(t / p.tpb);
        var inRange = t < p.n;
        var doneBlk = blk <= s.block;
        var fill = C.idle;
        var stroke = C.grid;
        var txt = C.muted;

        if (!inRange) {
          fill = C.idle;
          stroke = C.orange;
          txt = C.orange;
        } else if (doneBlk) {
          fill = C.greenFill;
          stroke = C.green;
          txt = C.ink;
        } else if (blk === s.block + 1) {
          fill = C.blueFill;
          stroke = C.blue;
          txt = C.ink;
        }

        LA.cell(ctx, x, y, cw, ch, fill, stroke, cw > 18 ? t : "", txt, "10px sans-serif");

        // Threads past the end of the array are the ones `if (tid < N)` stops.
        if (!inRange) {
          ctx.save();
          ctx.strokeStyle = C.orange;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + 4, y + 4);
          ctx.lineTo(x + cw - 4, y + ch - 4);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Block brackets underneath
      for (var b = 0; b < blocks; b++) {
        var bx = startX + b * p.tpb * (cw + gap);
        var bw = p.tpb * (cw + gap) - gap;
        var active = b <= s.block;
        ctx.strokeStyle = active ? C.green : C.grid;
        ctx.lineWidth = active ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(bx, y + ch + 7);
        ctx.lineTo(bx, y + ch + 12);
        ctx.lineTo(bx + bw, y + ch + 12);
        ctx.lineTo(bx + bw, y + ch + 7);
        ctx.stroke();
        if (bw > 34) {
          LA.text(ctx, "block " + b, bx + bw / 2, y + ch + 24, active ? C.green : C.muted, "10px sans-serif", "center");
        }
      }

      var legendY = y + ch + 48;
      LA.text(ctx, "computed", pad + 12, legendY, C.muted, "11px sans-serif");
      LA.cell(ctx, pad, legendY - 6, 10, 12, C.greenFill, C.green, "", C.ink);
      LA.text(ctx, "next block", pad + 100, legendY, C.muted, "11px sans-serif");
      LA.cell(ctx, pad + 88, legendY - 6, 10, 12, C.blueFill, C.blue, "", C.ink);
      LA.text(ctx, "tid >= N, skipped by the boundary check", pad + 190, legendY, C.orange, "11px sans-serif");
      LA.cell(ctx, pad + 178, legendY - 6, 10, 12, C.idle, C.orange, "", C.ink);
    },
  });
})();
