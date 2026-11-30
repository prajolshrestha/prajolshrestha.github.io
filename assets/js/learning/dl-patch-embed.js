/*
 * Patch embedding, as in a Vision Transformer: cut the image into P x P
 * patches, flatten each one, and project it with one shared linear layer to a
 * D-dimensional token. A Conv2d with kernel = stride = P does all of it at once.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-patch");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  // A small synthetic "image": smooth colour bands so patches look different.
  function pixel(x, y, n) {
    var u = x / n, v = y / n;
    return [
      Math.round(255 * (0.35 + 0.55 * u)),
      Math.round(255 * (0.25 + 0.5 * Math.sin(3 * v + 1) * 0.5 + 0.25)),
      Math.round(255 * (0.75 - 0.5 * u * v)),
    ];
  }

  LA.create({
    el: host,
    fps: 2.5,
    height: function (p, w) {
      return w < 520 ? 380 : 300;
    },
    params: [{ id: "P", label: "patch size P", min: 2, max: 4, step: 1, value: 3 }],
    init: function (p) {
      var n = 12, per = Math.floor(n / p.P);
      return { i: -1, per: per, n: n };
    },
    done: function (s) {
      return s.i >= s.per * s.per - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s, p) {
      var np = s.per * s.per;
      return "12×12 image → " + np + " patches of " + p.P + "×" + p.P + "×3 = " + p.P * p.P * 3 + " numbers each → " + np + " tokens";
    },
    detail: function (s, p) {
      if (s.i < 0) return "ViT-Base does exactly this at scale: 224×224 image, P = 16 → 196 tokens, each 16·16·3 = 768 numbers → 768-d embedding";
      var r = Math.floor(s.i / s.per), c = s.i % s.per;
      return "patch (" + r + ", " + c + "): flatten " + p.P + "×" + p.P + "×3 → " + p.P * p.P * 3 + " values → shared Linear → token " + (s.i + 1) +
        "\nnn.Conv2d(3, D, kernel_size=" + p.P + ", stride=" + p.P + ") computes every token in one call";
    },
    draw: function (ctx, s, p, C, d) {
      var stacked = d.w < 520;
      var px = Math.min(16, (stacked ? d.w - 40 : d.w * 0.4) / s.n);
      var ix = 20, iy = 28, gap = 3;
      LA.text(ctx, "image", ix, iy - 12, C.muted, "11px sans-serif");
      var cur = s.i;
      for (var y = 0; y < s.n; y++) {
        for (var x = 0; x < s.n; x++) {
          var pr = Math.floor(y / p.P), pc = Math.floor(x / p.P);
          if (pr >= s.per || pc >= s.per) continue;
          var col = pixel(x, y, s.n);
          var idx = pr * s.per + pc;
          ctx.globalAlpha = idx <= cur ? 0.35 : 1;
          ctx.fillStyle = "rgb(" + col.join(",") + ")";
          ctx.fillRect(ix + x * px + pc * gap, iy + y * px + pr * gap, px, px);
        }
      }
      ctx.globalAlpha = 1;
      // Outline the current patch.
      if (cur >= 0) {
        var r = Math.floor(cur / s.per), c = cur % s.per;
        ctx.strokeStyle = C.orange;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(ix + c * p.P * px + c * gap - 1, iy + r * p.P * px + r * gap - 1, p.P * px + 2, p.P * px + 2);
      }
      // Token sequence: one bar per patch, filled as each is embedded.
      var tx = stacked ? 20 : ix + s.n * px + s.per * gap + 50;
      var ty = stacked ? iy + s.n * px + s.per * gap + 36 : iy;
      var np = s.per * s.per;
      var tw = Math.min(26, ((stacked ? d.w - 40 : d.w - tx - 20)) / np);
      var th = stacked ? 90 : d.h - ty - 40;
      LA.text(ctx, "token sequence (" + np + " tokens)", tx, ty - 12, C.muted, "11px sans-serif");
      for (var k = 0; k < np; k++) {
        var done = k <= cur;
        // a token's vector drawn as a column of small cells
        for (var e = 0; e < 8; e++) {
          var shade = done ? (Math.sin(k * 1.7 + e * 0.9) + 1) / 2 : 0;
          ctx.fillStyle = done ? (shade > 0.5 ? C.blue : C.blueFill) : C.idle;
          ctx.fillRect(tx + k * tw + 1, ty + e * (th / 8) + 1, tw - 3, th / 8 - 2);
        }
        if (k === cur) {
          ctx.strokeStyle = C.orange;
          ctx.lineWidth = 2;
          ctx.strokeRect(tx + k * tw, ty, tw - 1, th);
        }
      }
      LA.text(ctx, "← each column: one D-dimensional embedding", tx, ty + th + 14, C.muted, "10px sans-serif");
    },
  });
})();
