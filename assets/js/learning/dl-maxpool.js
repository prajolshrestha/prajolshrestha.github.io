/*
 * Max pooling as written in 02_CNN's Pooling layer: forward keeps the largest
 * value of each window and remembers where it was; backward sends each
 * incoming gradient back to exactly that position and gives the rest zero.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-maxpool");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var IN = [
    [1, 3, 2, 0, 1, 4],
    [5, 6, 1, 2, 0, 2],
    [7, 2, 3, 8, 3, 1],
    [1, 0, 4, 2, 6, 5],
    [2, 9, 1, 0, 2, 3],
    [3, 1, 5, 4, 7, 0],
  ];
  var N = 6;
  var GRAD = [0.3, -0.5, 0.2, 0.9, -0.1, 0.4, 0.6, -0.7, 0.8];

  function geometry(p) {
    var out = Math.floor((N - p.k) / p.s) + 1;
    return { out: out, total: out * out };
  }
  function argmax(p, oi, oj) {
    var best = -Infinity, bi = 0, bj = 0;
    for (var a = 0; a < p.k; a++) {
      for (var b = 0; b < p.k; b++) {
        var v = IN[oi * p.s + a][oj * p.s + b];
        if (v > best) {
          best = v;
          bi = oi * p.s + a;
          bj = oj * p.s + b;
        }
      }
    }
    return { v: best, i: bi, j: bj };
  }

  LA.create({
    el: host,
    fps: 1.6,
    height: function (p, w) {
      return w < 560 ? 26 + 6 * Math.min(34, (w - 40) / 6) + 36 + 5 * Math.min(34, (w - 70) / 10) + 16 : 26 + 6 * 34 + 20;
    },
    params: [
      { id: "k", label: "window", min: 2, max: 3, step: 1, value: 2 },
      { id: "s", label: "stride", min: 1, max: 3, step: 1, value: 2 },
    ],
    init: function () {
      return { i: -1 };
    },
    done: function (s, p) {
      return s.i >= 2 * geometry(p).total - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s, p) {
      var g = geometry(p);
      return (s.i < g.total ? "forward" : "backward") + ":  6×6 → " + g.out + "×" + g.out + "  (⌊(6 − " + p.k + ") / " + p.s + "⌋ + 1 = " + g.out + ")";
    },
    detail: function (s, p) {
      var g = geometry(p);
      if (s.i < 0) return "each output keeps the largest value in its window; the layer stores where that value was (x_s, y_s in Pooling.py)";
      if (s.i < g.total) {
        var oi = Math.floor(s.i / g.out), oj = s.i % g.out, m = argmax(p, oi, oj);
        return "out[" + oi + "][" + oj + "] = max of window = " + m.v + ", found at input (" + m.i + ", " + m.j + ")";
      }
      var q = s.i - g.total, qi = Math.floor(q / g.out), qj = q % g.out, mm = argmax(p, qi, qj);
      return "gradient " + GRAD[q % GRAD.length] + " for out[" + qi + "][" + qj + "] goes only to input (" + mm.i + ", " + mm.j + ")" +
        (p.s < p.k ? "\noverlapping windows (stride < window): one input can win twice, so gradients add (+=)" : "\nevery other input in the window receives 0 - it did not affect the output");
    },
    draw: function (ctx, s, p, C, d) {
      var g = geometry(p), narrow = d.w < 560;
      var cw = Math.min(34, narrow ? Math.min((d.w - 40) / N, (d.w - 70) / (2 * g.out)) : (d.w - 130) / (N + 2 * g.out));
      var ix = 14, iy = 26;
      var ox = narrow ? ix : ix + N * cw + 50, oy = narrow ? iy + N * cw + 36 : iy;
      var gx = narrow ? ix + g.out * cw + 40 : ox + g.out * cw + 50, gy = oy;
      var backward = s.i >= g.total;
      var cur = backward ? s.i - g.total : s.i;
      var ci = Math.floor(cur / g.out), cj = cur % g.out;
      // Gradient accumulated into the input so far.
      var gin = {};
      if (backward) {
        for (var q = 0; q <= s.i - g.total; q++) {
          var m = argmax(p, Math.floor(q / g.out), q % g.out);
          var key = m.i + "," + m.j;
          gin[key] = (gin[key] || 0) + GRAD[q % GRAD.length];
        }
      }
      LA.text(ctx, backward ? "gradient into the input" : "input", ix, iy - 12, C.muted, "11px sans-serif");
      var win = s.i >= 0 ? { i0: ci * p.s, j0: cj * p.s } : null;
      var best = s.i >= 0 ? argmax(p, ci, cj) : null;
      for (var i = 0; i < N; i++) {
        for (var j = 0; j < N; j++) {
          var inWin = win && i >= win.i0 && i < win.i0 + p.k && j >= win.j0 && j < win.j0 + p.k;
          var isMax = best && i === best.i && j === best.j;
          var label = backward ? (gin[i + "," + j] != null ? gin[i + "," + j].toFixed(1) : "0") : IN[i][j];
          var fill = isMax ? C.orangeFill : inWin ? C.blueFill : backward && gin[i + "," + j] != null ? C.greenFill : C.idle;
          var stroke = isMax ? C.orange : inWin ? C.blue : backward && gin[i + "," + j] != null ? C.green : C.grid;
          LA.cell(ctx, ix + j * cw, iy + i * cw, cw - 2, cw - 2, fill, stroke, label, backward && gin[i + "," + j] == null ? C.muted : C.ink, "11px sans-serif");
        }
      }
      LA.text(ctx, "pooled output", ox, oy - 12, C.muted, "11px sans-serif");
      for (var a = 0; a < g.out; a++) {
        for (var b = 0; b < g.out; b++) {
          var k = a * g.out + b;
          var have = backward || k <= s.i;
          LA.cell(ctx, ox + b * cw, oy + a * cw, cw - 2, cw - 2, k === cur && s.i >= 0 ? C.orangeFill : have ? C.blueFill : C.idle,
            k === cur && s.i >= 0 ? C.orange : have ? C.blue : C.grid, have ? argmax(p, a, b).v : "", C.ink, "11px sans-serif");
        }
      }
      if (backward) {
        LA.text(ctx, "incoming gradient", gx, gy - 12, C.muted, "11px sans-serif");
        for (a = 0; a < g.out; a++) {
          for (b = 0; b < g.out; b++) {
            k = a * g.out + b;
            LA.cell(ctx, gx + b * cw, gy + a * cw, cw - 2, cw - 2, k === cur ? C.orangeFill : C.violetFill, k === cur ? C.orange : C.violet, GRAD[k % GRAD.length], C.ink, "10px sans-serif");
          }
        }
      }
    },
  });
})();
