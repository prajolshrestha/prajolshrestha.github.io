/*
 * indexing.py's triple loop on its own 5x5 matrix (0..24): mul[i, j] is built
 * one multiply-add at a time from row i and column j. The strip at the bottom
 * shows where m[i, k] and m[k, j] sit in row-major memory: flat index
 * i*5 + k walks along, k*5 + j jumps by 5.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ds-matmul");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;
  var N = 5;
  var MONO_S = "11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

  function m(i, j) {
    return i * N + j; // np.linspace(0, 24, 25).reshape(5, 5)
  }

  LA.create({
    el: host,
    fps: 3,
    height: function (p, w) {
      var cw = Math.min(30, (w - 60) / 16);
      return w < 560 ? 70 + 2 * N * cw + 70 + 60 : 64 + N * cw + 76;
    },
    params: [{ id: "skip", label: "jump to cell (i·5 + j)", min: 0, max: 24, step: 1, value: 0 }],
    init: function (p) {
      var st = { t: p.skip * N - 1, mul: [] };
      for (var c = 0; c < N * N; c++) st.mul.push(null);
      // Cells before the chosen one are already complete.
      for (var q = 0; q < p.skip; q++) {
        var i = Math.floor(q / N), j = q % N, sum = 0;
        for (var k = 0; k < N; k++) sum += m(i, k) * m(k, j);
        st.mul[q] = sum;
      }
      return st;
    },
    done: function (s) {
      return s.t >= N * N * N - 1;
    },
    step: function (s) {
      if (s.t >= N * N * N - 1) return;
      s.t++;
      var cell = Math.floor(s.t / N), k = s.t % N;
      var i = Math.floor(cell / N), j = cell % N;
      s.mul[cell] = (k === 0 ? 0 : s.mul[cell]) + m(i, k) * m(k, j);
    },
    label: function (s) {
      if (s.t < 0) return "mul = np.zeros((5, 5)); then for i, for j, for k: mul[i, j] += m[i, k] * m[k, j]";
      var cell = Math.floor(s.t / N), k = s.t % N;
      return "i = " + Math.floor(cell / N) + ", j = " + (cell % N) + ", k = " + k + "   (" + (s.t + 1) + " of 125 multiply-adds)";
    },
    detail: function (s) {
      if (s.t < 0) return "125 multiply-adds for a 5×5 product: n³ grows fast";
      var cell = Math.floor(s.t / N), k = s.t % N, i = Math.floor(cell / N), j = cell % N;
      var before = s.mul[cell] - m(i, k) * m(k, j);
      return "mul[" + i + ", " + j + "] += m[" + i + ", " + k + "] * m[" + k + ", " + j + "] = " + before + " + " + m(i, k) + "·" + m(k, j) + " = " + s.mul[cell] +
        "\nflat indices: m[" + i + ", " + k + "] is element " + (i * N + k) + ", m[" + k + ", " + j + "] is element " + (k * N + j);
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var cw = Math.min(30, (d.w - 60) / 16);
      var cell = s.t >= 0 ? Math.floor(s.t / N) : -1, k = s.t >= 0 ? s.t % N : -1;
      var I = cell >= 0 ? Math.floor(cell / N) : -1, J = cell >= 0 ? cell % N : -1;
      var font = cw < 24 ? "9px sans-serif" : "11px sans-serif";
      function grid(x, y, title, val, color) {
        LA.text(ctx, title, x, y - 10, C.muted, MONO_S);
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            var st = color(r, c);
            LA.cell(ctx, x + c * cw, y + r * cw, cw - 2, cw - 2, st[0], st[1], val(r, c), C.ink, font);
          }
        }
      }
      var y0 = 30;
      var gx1 = 10, gx2 = narrow ? 10 + N * cw + 20 : 10 + N * cw + 30;
      var gx3 = narrow ? 10 : gx2 + N * cw + 40, gy3 = narrow ? y0 + N * cw + 30 : y0;
      grid(gx1, y0, "m (row i)", function (r, c) { return m(r, c); }, function (r, c) {
        if (r === I && c === k) return [C.orangeFill, C.orange];
        return r === I ? [C.blueFill, C.blue] : [C.idle, C.grid];
      });
      grid(gx2, y0, "m (column j)", function (r, c) { return m(r, c); }, function (r, c) {
        if (r === k && c === J) return [C.orangeFill, C.orange];
        return c === J ? [C.greenFill, C.green] : [C.idle, C.grid];
      });
      grid(gx3, gy3, "mul", function (r, c) {
        var v = s.mul[r * N + c];
        return v == null ? "" : v;
      }, function (r, c) {
        var q = r * N + c;
        if (q === cell) return [C.orangeFill, C.orange];
        return s.mul[q] != null ? [C.violetFill, C.violet] : [C.idle, C.grid];
      });
      // Row-major memory strip of m.
      var sy = (narrow ? gy3 + N * cw : y0 + N * cw) + 26;
      var sw = Math.min(cw, (d.w - 20) / 25);
      LA.text(ctx, "m in memory (row-major): element i·5 + k", 10, sy - 8, C.muted, MONO_S);
      for (var e = 0; e < 25; e++) {
        var isA = I >= 0 && e === I * N + k, isB = I >= 0 && e === k * N + J;
        LA.cell(ctx, 10 + e * sw, sy, sw - 1, 20, isA ? C.blueFill : isB ? C.greenFill : C.idle, isA ? C.blue : isB ? C.green : C.grid, sw > 15 ? e : "", C.ink, "9px sans-serif");
      }
    },
  });
})();
