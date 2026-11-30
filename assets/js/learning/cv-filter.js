/*
 * A 3x3 kernel sliding over an 8x8 grey patch: a vertical step edge with two
 * "salt" pixels. Pick the kernel from 08_image_filtering.py / 11_edge_detection.py
 * and watch each output pixel's weighted sum (or, for the median, the sorted
 * neighbourhood) being formed. Borders use replicate padding.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cv-filter");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 8;
  var IMG = [];
  for (var y = 0; y < N; y++) {
    IMG.push([]);
    for (var x = 0; x < N; x++) IMG[y].push(x < 4 ? 40 : 200);
  }
  IMG[2][1] = 255; // salt
  IMG[5][6] = 0; // pepper

  var K = {
    box: { name: "box 3x3 (1/9)", w: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], s: 1 / 9 },
    gauss: { name: "Gaussian 3x3 (1/16)", w: [[1, 2, 1], [2, 4, 2], [1, 2, 1]], s: 1 / 16 },
    sharpen: { name: "sharpen", w: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]], s: 1 },
    sobelx: { name: "Sobel x", w: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], s: 1 },
    sobely: { name: "Sobel y", w: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], s: 1 },
    median: { name: "median 3x3", w: null, s: 1 },
  };

  function px(y, x) {
    y = Math.max(0, Math.min(N - 1, y));
    x = Math.max(0, Math.min(N - 1, x));
    return IMG[y][x];
  }
  function apply(k, y, x) {
    var vals = [], sum = 0;
    for (var a = -1; a <= 1; a++) {
      for (var b = -1; b <= 1; b++) {
        var v = px(y + a, x + b);
        vals.push(v);
        if (k.w) sum += v * k.w[a + 1][b + 1];
      }
    }
    if (!k.w) {
      vals.sort(function (p, q) {
        return p - q;
      });
      return { out: vals[4], vals: vals };
    }
    return { out: sum * k.s, vals: vals };
  }

  LA.create({
    el: host,
    fps: 3,
    height: function (p, w) {
      var stacked = w < 560;
      var cw = Math.min(34, stacked ? (w - 30) / N : (w - 60) / (2 * N));
      return stacked ? 2 * N * cw + 70 : N * cw + 50;
    },
    params: [
      {
        id: "k",
        label: "kernel",
        value: "gauss",
        choices: Object.keys(K).map(function (k) {
          return { value: k, label: K[k].name };
        }),
      },
    ],
    init: function () {
      return { i: -1 };
    },
    done: function (s) {
      return s.i >= N * N - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s, p) {
      return K[p.k].name + (s.i < 0 ? ": press Play" : ": output pixel " + (s.i + 1) + " of " + N * N);
    },
    detail: function (s, p) {
      var k = K[p.k];
      if (s.i < 0) {
        if (p.k === "median") return "median: sort the 9 neighbours and take the middle one - isolated salt and pepper vanish";
        if (p.k === "sobelx" || p.k === "sobely") return "Sobel weights sum to 0: flat regions give 0, the step edge gives a large response (signed)";
        return "weights sum to " + (k.s * k.w.flat().reduce(function (a, b) { return a + b; }, 0)).toFixed(0) + ", so flat regions keep their brightness";
      }
      var y = Math.floor(s.i / N), x = s.i % N, r = apply(k, y, x);
      if (!k.w) return "out[" + y + "][" + x + "] = median(" + r.vals.join(", ") + ") = " + r.out;
      var terms = [];
      for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) if (k.w[a][b] !== 0) terms.push(k.w[a][b] + "·" + r.vals[a * 3 + b]);
      var pre = k.s === 1 ? "" : (k.s === 1 / 9 ? "1/9 · (" : "1/16 · (");
      return "out[" + y + "][" + x + "] = " + pre + terms.join(" + ").replace(/\+ -/g, "− ") + (pre ? ")" : "") + " = " + (Math.round(r.out * 10) / 10);
    },
    draw: function (ctx, s, p, C, d) {
      var k = K[p.k], stacked = d.w < 560;
      var cw = Math.min(34, stacked ? (d.w - 30) / N : (d.w - 60) / (2 * N));
      var ix = 12, iy = 26, ox = stacked ? 12 : ix + N * cw + 30, oy = stacked ? iy + N * cw + 34 : iy;
      var font = cw > 28 ? "11px sans-serif" : "9px sans-serif";
      var cy = s.i >= 0 ? Math.floor(s.i / N) : -9, cx = s.i >= 0 ? s.i % N : -9;
      LA.text(ctx, "input (8×8, grey levels)", ix, iy - 12, C.muted, "11px sans-serif");
      LA.text(ctx, "output", ox, oy - 12, C.muted, "11px sans-serif");
      var signed = p.k === "sobelx" || p.k === "sobely";
      for (var y = 0; y < N; y++) {
        for (var x = 0; x < N; x++) {
          var v = IMG[y][x], g = Math.round(v * 0.85 + 20);
          var inWin = Math.abs(y - cy) <= 1 && Math.abs(x - cx) <= 1;
          LA.cell(ctx, ix + x * cw, iy + y * cw, cw - 2, cw - 2, "rgb(" + g + "," + g + "," + g + ")", inWin ? C.orange : C.grid, v, v > 120 ? "#222" : "#eee", font);
          if (inWin) {
            ctx.strokeStyle = C.orange;
            ctx.lineWidth = 2;
            ctx.strokeRect(ix + x * cw, iy + y * cw, cw - 2, cw - 2);
          }
          var q = y * N + x;
          if (q <= s.i) {
            var o = apply(k, y, x).out, ov = Math.round(o);
            var shade = signed ? Math.max(0, Math.min(255, 128 + o / 8)) : Math.max(0, Math.min(255, o));
            var gg = Math.round(shade * 0.85 + 20);
            LA.cell(ctx, ox + x * cw, oy + y * cw, cw - 2, cw - 2, "rgb(" + gg + "," + gg + "," + gg + ")", q === s.i ? C.orange : C.grid, ov, gg > 120 ? "#222" : "#eee", font);
          } else {
            LA.cell(ctx, ox + x * cw, oy + y * cw, cw - 2, cw - 2, C.idle, C.grid, "", C.ink);
          }
        }
      }
    },
  });
})();
