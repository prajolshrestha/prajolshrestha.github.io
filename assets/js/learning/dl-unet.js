/*
 * U-Net data flow with tensor shapes, for a 224 x 224 input. The encoder halves
 * the size and doubles the channels; the decoder reverses it, and each level
 * concatenates the matching encoder map via a skip connection. Shapes follow
 * the corrected decoder (up-convolve, then concatenate, then convolve).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-unet");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var LEVELS = [
    { ch: 64, hw: 224 }, { ch: 128, hw: 112 }, { ch: 256, hw: 56 }, { ch: 512, hw: 28 }, { ch: 1024, hw: 14 },
  ];
  // Stage list in execution order: enc1..enc4, bottleneck, dec1..dec4, head.
  var STAGES = [
    { side: "enc", lv: 0, text: "enc1: (3, 224, 224) → (64, 224, 224)" },
    { side: "enc", lv: 1, text: "pool + enc2 → (128, 112, 112)" },
    { side: "enc", lv: 2, text: "pool + enc3 → (256, 56, 56)" },
    { side: "enc", lv: 3, text: "pool + enc4 → (512, 28, 28)" },
    { side: "enc", lv: 4, text: "pool + bottleneck → (1024, 14, 14)" },
    { side: "dec", lv: 3, text: "up 1024→512 (28×28), concat skip 512 → 1024, conv → (512, 28, 28)" },
    { side: "dec", lv: 2, text: "up 512→256 (56×56), concat skip 256 → 512, conv → (256, 56, 56)" },
    { side: "dec", lv: 1, text: "up 256→128 (112×112), concat 128 → 256, conv → (128, 112, 112)" },
    { side: "dec", lv: 0, text: "up 128→64 (224×224), concat 64 → 128, conv → (64, 224, 224)" },
    { side: "head", lv: 0, text: "1×1 conv → (2, 224, 224): a class score for every pixel" },
  ];

  LA.create({
    el: host,
    fps: 1.1,
    height: function (p, w) {
      return w < 520 ? 300 : 320;
    },
    init: function () {
      return { i: -1 };
    },
    done: function (s) {
      return s.i >= STAGES.length - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s) {
      return s.i < 0 ? "press Play: follow a 224×224 image down the encoder and back up" : STAGES[s.i].text;
    },
    detail: function () {
      return "down: resolution ÷2, channels ×2 (what is there)    up: resolution ×2, channels ÷2 (where it is)\nskips hand the decoder the fine detail the bottleneck threw away";
    },
    draw: function (ctx, s, p, C, d) {
      var L = LEVELS.length;
      var top = 26, bottom = d.h - 30;
      var dy = (bottom - top) / (L - 1);
      var colW = Math.min(64, d.w / 11);
      var leftX = 30, rightX = d.w - 30 - colW;
      var stepX = (rightX - leftX) / (2 * (L - 1));
      function box(lv, side) {
        var x = side === "enc" ? leftX + lv * stepX : rightX - lv * stepX;
        if (lv === L - 1) x = (leftX + rightX) / 2;
        var y = top + lv * dy;
        var h = Math.max(10, (dy * 0.62) * (LEVELS[lv].hw / 224) + 10);
        var w = colW * (0.45 + 0.55 * Math.log2(LEVELS[lv].ch / 32) / 5);
        return { x: x + (colW - w) / 2, y: y - h / 2, w: w, h: h, cx: x + colW / 2, cy: y };
      }
      function stageIndex(side, lv) {
        for (var i = 0; i < STAGES.length; i++) if (STAGES[i].side === side && STAGES[i].lv === lv) return i;
        return -1;
      }
      // Skip connections.
      for (var lv = 0; lv < L - 1; lv++) {
        var a = box(lv, "enc"), b = box(lv, "dec");
        var lit = s.i >= stageIndex("dec", lv);
        ctx.strokeStyle = lit ? C.violet : C.grid;
        ctx.lineWidth = lit ? 2 : 1.2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(a.x + a.w, a.cy);
        ctx.lineTo(b.x, b.cy);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // Encoder and decoder blocks.
      for (var k = 0; k < L; k++) {
        ["enc", "dec"].forEach(function (side) {
          if (k === L - 1 && side === "dec") return;
          var bx = box(k, side);
          var idx = stageIndex(k === L - 1 ? "enc" : side, k);
          var on = s.i >= idx, cur = s.i === idx;
          var fill = cur ? C.orangeFill : on ? (side === "enc" ? C.blueFill : C.greenFill) : C.idle;
          var stroke = cur ? C.orange : on ? (side === "enc" ? C.blue : C.green) : C.grid;
          LA.cell(ctx, bx.x, bx.y, bx.w, bx.h, fill, stroke, "", C.ink);
          if (side === "enc" || k === L - 1) {
            LA.text(ctx, LEVELS[k].ch + "@" + LEVELS[k].hw, bx.x - 4, bx.cy, C.muted, "10px sans-serif", "right");
          }
        });
      }
      // Head.
      var last = box(0, "dec");
      var headOn = s.i >= STAGES.length - 1;
      LA.cell(ctx, last.x + last.w + 10, last.cy - 8, 16, 16, headOn ? C.orangeFill : C.idle, headOn ? C.orange : C.grid, "", C.ink);
      LA.text(ctx, "encoder", leftX, top - 14, C.blue, "11px sans-serif");
      LA.text(ctx, "decoder", rightX + colW, top - 14, C.green, "11px sans-serif", "right");
    },
  });
})();
