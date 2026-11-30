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
      return w < 520 ? 300 : 330;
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
      var L = LEVELS.length, narrow = d.w < 520;
      var top = 40, bottom = d.h - 16;
      var dy = (bottom - top) / L;
      var left = 10, right = d.w - (narrow ? 50 : 70);
      var boxW = Math.min(118, Math.max(56, d.w * 0.16)), boxH = Math.min(34, dy * 0.66);
      var stepX = ((right - left) / 2 - boxW / 2) / (L - 1);
      var font = narrow ? "10px sans-serif" : "11px sans-serif";
      function box(lv, side) {
        var x = side === "enc" ? left + lv * stepX : right - boxW - lv * stepX;
        var y = top + lv * dy + (dy - boxH) / 2;
        return { x: x, y: y, w: boxW, h: boxH, cx: x + boxW / 2, cy: y + boxH / 2 };
      }
      function stageIndex(side, lv) {
        for (var i = 0; i < STAGES.length; i++) if (STAGES[i].side === side && STAGES[i].lv === lv) return i;
        return -1;
      }
      function arrow(x1, y1, x2, y2, col, dash) {
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = 1.6;
        ctx.setLineDash(dash || []);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 7 * Math.cos(ang - 0.4), y2 - 7 * Math.sin(ang - 0.4));
        ctx.lineTo(x2 - 7 * Math.cos(ang + 0.4), y2 - 7 * Math.sin(ang + 0.4));
        ctx.closePath();
        ctx.fill();
      }
      LA.text(ctx, "encoder: \u2193 pool, channels \u00d72", left, 16, C.blue, font);
      LA.text(ctx, "decoder: \u2191 up-conv, concat skip", right, 16, C.green, font, "right");
      // Skips and vertical flow arrows first, boxes on top.
      for (var lv = 0; lv < L - 1; lv++) {
        var ea = box(lv, "enc"), eb = box(lv + 1, lv + 1 === L - 1 ? "enc" : "enc");
        var da = box(lv, "dec"), db = box(lv + 1, "dec");
        if (lv + 1 === L - 1) { db = box(L - 1, "enc"); db.x = (left + right) / 2 - boxW / 2; db.cx = (left + right) / 2; eb = db; }
        var downOn = s.i >= stageIndex("enc", lv + 1);
        arrow(ea.cx - boxW * 0.2, ea.y + ea.h, eb.cx - boxW * 0.2, eb.y, downOn ? C.blue : C.grid);
        var upOn = s.i >= stageIndex("dec", lv);
        arrow(db.cx + boxW * 0.2, db.y, da.cx + boxW * 0.2, da.y + da.h, upOn ? C.green : C.grid);
        var lit = s.i >= stageIndex("dec", lv);
        arrow(ea.x + ea.w + 2, ea.cy, da.x - 3, da.cy, lit ? C.violet : C.grid, [5, 4]);
      }
      for (var k = 0; k < L; k++) {
        ["enc", "dec"].forEach(function (side) {
          if (k === L - 1 && side === "dec") return;
          var bx = box(k, side);
          if (k === L - 1) { bx.x = (left + right) / 2 - boxW / 2; }
          var idx = stageIndex(side, k);
          var on = s.i >= idx, cur = s.i === idx;
          var fill = cur ? C.orangeFill : on ? (side === "enc" ? C.blueFill : C.greenFill) : C.idle;
          var stroke = cur ? C.orange : on ? (side === "enc" ? C.blue : C.green) : C.grid;
          LA.cell(ctx, bx.x, bx.y, bx.w, bx.h, fill, stroke, LEVELS[k].ch + " \u00d7 " + LEVELS[k].hw + "\u00b2", on ? C.ink : C.muted, font);
        });
      }
      // Head: 1x1 conv to two class maps.
      var last = box(0, "dec");
      var headOn = s.i >= STAGES.length - 1;
      var hx = last.x + last.w + 14, hw = d.w - hx - 6;
      arrow(last.x + last.w + 1, last.cy, hx - 2, last.cy, headOn ? C.orange : C.grid);
      LA.cell(ctx, hx, last.y, hw, last.h, headOn ? C.orangeFill : C.idle, headOn ? C.orange : C.grid, narrow ? "2 cls" : "2 \u00d7 224\u00b2", headOn ? C.ink : C.muted, font);
    },
  });
})();
