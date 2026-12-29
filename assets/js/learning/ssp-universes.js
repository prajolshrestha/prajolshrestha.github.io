/*
 * SSP 2.1: one random experiment, two ways of reading it. Each row is one
 * outcome: one drive of the unicycle over the same floor, bump included. The
 * random variable keeps a single number per drive, the hardest jolt; the random
 * process keeps the whole acceleration signal.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ssp-universes");
  if (!host || !window.LearningAnim || !window.SSP || host.__sspInit) return;
  host.__sspInit = true;
  var LA = window.LearningAnim, S = window.SSP;
  var N = 90, ROWS = 6, MAX = 3.6;

  LA.create({
    el: host,
    fps: 24,
    height: function () { return 390; },
    params: [
      { id: "seed", label: "which drives", min: 1, max: 20, step: 1, value: 3 },
    ],
    init: function (p) {
      var r = S.rng(100 + p.seed), rows = [];
      for (var i = 0; i < ROWS; i++) {
        var x = [], v = 0, amp = 0.45 + 0.9 * r(), t0 = 18 + Math.floor(50 * r());
        for (var k = 0; k < N; k++) {
          v = 0.6 * v + 0.35 * amp * S.gauss(r);
          var q = k - t0;
          x.push(v + (q >= 0 && q < 16 ? 1.5 * Math.sin(q * 1.1) * Math.exp(-q / 7) : 0));
        }
        var m = 0, at = 0;
        x.forEach(function (u, k) { if (Math.abs(u) > m) { m = Math.abs(u); at = k; } });
        rows.push({ x: x, m: m, at: at });
      }
      return { rows: rows, k: 0 };
    },
    done: function (s) { return s.k >= ROWS * N; },
    step: function (s) { s.k = Math.min(ROWS * N, s.k + 5); },
    label: function (s) {
      var i = Math.min(ROWS - 1, Math.floor(s.k / N));
      return s.k >= ROWS * N ? "six outcomes: six numbers, and six complete signals" : "running the experiment: outcome \u03b7" + (i + 1);
    },
    detail: function (s) {
      var n = Math.floor(s.k / N);
      return "X(\u03b7) = " + s.rows.slice(0, n).map(function (r) { return r.m.toFixed(2); }).join(",  ");
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, lx = narrow ? 30 : 48, sigX = lx + 6, numW = narrow ? 92 : 170;
      var sigW = d.w - sigX - numW - 26, numX = d.w - numW - 4, top = 40, rh = 50;
      S.text(ctx, narrow ? "process X[\u03b7, k]" : "process X[\u03b7, k]: one signal per outcome", sigX, 14, C.blue, 11, "left", true);
      S.text(ctx, narrow ? "variable X(\u03b7)" : "variable X(\u03b7): one number", numX, 14, C.orange, 11, "left", true);
      var P2 = { X: function (v) { return numX + (v / MAX) * numW; } };
      for (var i = 0; i < ROWS; i++) {
        var y = top + i * rh, n = Math.max(0, Math.min(N, s.k - i * N)), row = s.rows[i];
        S.text(ctx, "\u03b7" + (i + 1), 8, y + rh / 2 - 4, n ? C.ink : C.muted, 12, "left", true);
        ctx.strokeStyle = C.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sigX, y + rh / 2 - 4);
        ctx.lineTo(sigX + sigW, y + rh / 2 - 4);
        ctx.moveTo(numX, y + rh / 2 - 4);
        ctx.lineTo(numX + numW, y + rh / 2 - 4);
        ctx.stroke();
        if (!n) continue;
        var P = { b: { x: sigX, y: y - 6, w: sigW, h: rh + 4 }, X: function (k) { return sigX + (k / (N - 1)) * sigW; }, Y: function (v) { return y + rh / 2 - 4 - v * 13; } };
        S.line(ctx, P, null, row.x.slice(0, n), C.blue, 1.5);
        if (n === N) {
          S.dot(ctx, P.X(row.at), P.Y(row.x[row.at]), 4, C.orange);
          S.dot(ctx, P2.X(row.m), y + rh / 2 - 4, 5, C.orange);
          S.text(ctx, row.m.toFixed(2), P2.X(row.m), y + rh / 2 - 17, C.ink, 10.5, "center");
        }
      }
      var yb = top + ROWS * rh + 4;
      ctx.strokeStyle = C.muted;
      ctx.beginPath();
      ctx.moveTo(numX, yb);
      ctx.lineTo(numX + numW, yb);
      ctx.stroke();
      s.rows.forEach(function (row, i) { if (s.k >= (i + 1) * N) S.dot(ctx, P2.X(row.m), yb, 4, C.orange, 0.75); });
      [0, 1, 2, 3].forEach(function (v) { S.text(ctx, String(v), P2.X(v), yb + 14, C.muted, 10, "center"); });
      S.text(ctx, "time k \u2192", sigX + sigW, yb + 14, C.muted, 10, "right");
    },
  });
})();
