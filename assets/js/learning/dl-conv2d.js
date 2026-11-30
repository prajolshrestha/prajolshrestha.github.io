/*
 * 2D convolution: a kernel slides over a padded image and each position's
 * weighted sum becomes one pixel of the feature map. Kernel size, stride and
 * padding set the output size: out = floor((in + 2p - k) / s) + 1.
 * The input is conv.ipynb's 4x4 checkerboard.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-conv");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var IMG = [
    [1, 0, 1, 0, 1, 0],
    [0, 1, 0, 1, 0, 1],
    [1, 0, 1, 0, 1, 0],
    [0, 1, 0, 1, 0, 1],
    [1, 0, 1, 0, 1, 0],
    [0, 1, 0, 1, 0, 1],
  ];
  var KERNELS = {
    2: [[1, -1], [-1, 1]],
    3: [[1, 0, -1], [2, 0, -2], [1, 0, -1]],
  };

  function outSize(n, p) {
    return Math.floor((n + 2 * p.pad - p.k) / p.stride) + 1;
  }

  LA.create({
    el: host,
    fps: 2,
    height: function (p, w) {
      var o = outSize(p.n, p), N = p.n + 2 * p.pad, stacked = w < 520;
      var cw = Math.min(30, stacked ? (w - 64) / (N + p.k) : (w - 140) / (N + o + p.k));
      return stacked ? 30 + N * cw + 40 + o * cw + 16 : 30 + Math.max(N, o) * cw + 20;
    },
    params: [
      { id: "n", label: "image size", min: 4, max: 6, step: 1, value: 4 },
      { id: "k", label: "kernel size", min: 2, max: 3, step: 1, value: 2 },
      { id: "stride", label: "stride", min: 1, max: 2, step: 1, value: 1 },
      { id: "pad", label: "padding", min: 0, max: 1, step: 1, value: 1 },
    ],
    init: function (p) {
      var o = outSize(p.n, p);
      return { i: -1, total: o * o, out: [] };
    },
    done: function (s) {
      return s.i >= s.total - 1;
    },
    step: function (s, p) {
      if (s.i >= s.total - 1) return;
      s.i++;
      var o = outSize(p.n, p);
      var r = Math.floor(s.i / o), c = s.i % o, K = KERNELS[p.k], sum = 0;
      for (var a = 0; a < p.k; a++) {
        for (var b = 0; b < p.k; b++) {
          var y = r * p.stride + a - p.pad, x = c * p.stride + b - p.pad;
          var v = y >= 0 && y < p.n && x >= 0 && x < p.n ? IMG[y][x] : 0;
          sum += v * K[a][b];
        }
      }
      s.out.push(sum);
    },
    label: function (s, p) {
      var o = outSize(p.n, p);
      return "output = ⌊(" + p.n + " + 2·" + p.pad + " − " + p.k + ") / " + p.stride + "⌋ + 1 = " + o + "   →   feature map " + o + "×" + o;
    },
    detail: function (s, p) {
      if (s.i < 0) return "each output pixel = sum of (image patch × kernel), element by element";
      var o = outSize(p.n, p);
      var r = Math.floor(s.i / o), c = s.i % o, K = KERNELS[p.k], terms = [];
      for (var a = 0; a < p.k; a++) {
        for (var b = 0; b < p.k; b++) {
          var y = r * p.stride + a - p.pad, x = c * p.stride + b - p.pad;
          var v = y >= 0 && y < p.n && x >= 0 && x < p.n ? IMG[y][x] : 0;
          terms.push(v + "·" + K[a][b]);
        }
      }
      return "out[" + r + "][" + c + "] = " + terms.join(" + ") + " = " + s.out[s.i];
    },
    draw: function (ctx, s, p, C, d) {
      var o = outSize(p.n, p);
      var N = p.n + 2 * p.pad;
      var stacked = d.w < 520;
      var cw = Math.min(30, stacked ? (d.w - 64) / (N + p.k) : (d.w - 140) / (N + o + p.k));
      var ix = 20, iy = 30;
      var kx = stacked ? ix : ix + N * cw + 40, ky = iy;
      var ox = stacked ? ix : kx + p.k * cw + 40, oy = stacked ? iy + N * cw + 40 : iy;
      if (stacked) { kx = ix + N * cw + 24; }
      LA.text(ctx, "input (padded)", ix, iy - 12, C.muted, "11px sans-serif");
      var r = s.i >= 0 ? Math.floor(s.i / o) : -1, c = s.i >= 0 ? s.i % o : -1;
      for (var y = 0; y < N; y++) {
        for (var x = 0; x < N; x++) {
          var yy = y - p.pad, xx = x - p.pad;
          var isPad = yy < 0 || yy >= p.n || xx < 0 || xx >= p.n;
          var inWin = r >= 0 && y >= r * p.stride && y < r * p.stride + p.k && x >= c * p.stride && x < c * p.stride + p.k;
          var v = isPad ? 0 : IMG[yy][xx];
          LA.cell(ctx, ix + x * cw, iy + y * cw, cw - 2, cw - 2,
            inWin ? C.orangeFill : isPad ? C.face : C.idle,
            inWin ? C.orange : isPad ? C.grid : C.grid, v, isPad ? C.muted : C.ink, "11px sans-serif");
        }
      }
      LA.text(ctx, "kernel", kx, ky - 12, C.muted, "11px sans-serif");
      var K = KERNELS[p.k];
      for (var a = 0; a < p.k; a++) {
        for (var b = 0; b < p.k; b++) {
          LA.cell(ctx, kx + b * cw, ky + a * cw, cw - 2, cw - 2, C.violetFill, C.violet, K[a][b], C.ink, "11px sans-serif");
        }
      }
      LA.text(ctx, "feature map " + o + "×" + o, ox, oy - 12, C.muted, "11px sans-serif");
      for (var q = 0; q < o * o; q++) {
        var rr = Math.floor(q / o), cc = q % o, have = q <= s.i;
        LA.cell(ctx, ox + cc * cw, oy + rr * cw, cw - 2, cw - 2,
          q === s.i ? C.orangeFill : have ? C.greenFill : C.idle,
          q === s.i ? C.orange : have ? C.green : C.grid, have ? s.out[q] : "", C.ink, "11px sans-serif");
      }
    },
  });
})();
