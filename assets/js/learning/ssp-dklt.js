/*
 * SSP 2.8.3: rebuilding a correlated vector from its K strongest KLT
 * coefficients. The mean square error is the sum of the discarded eigenvalues;
 * keeping K raw samples instead (and zeros elsewhere) is far worse.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-dklt");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var N = 24;

  LA.create({
    el: host,
    fps: 1.5,
    height: function (p, w) { return w < 520 ? 500 : 340; },
    params: [
      { id: "a", label: "correlation of neighbours", min: 0, max: 0.98, step: 0.02, value: 0.94 },
      { id: "seed", label: "which signal", min: 1, max: 12, step: 1, value: 4 },
    ],
    init: function (p) {
      var A = [], r = S.rng(500 + p.seed), x = [S.gauss(r)], i, j;
      for (i = 0; i < N; i++) { A.push([]); for (j = 0; j < N; j++) A[i].push(i === j ? 1 : Math.pow(p.a, Math.abs(i - j))); }
      for (i = 1; i < N; i++) x.push(p.a * x[i - 1] + Math.sqrt(1 - p.a * p.a) * S.gauss(r));
      var e = S.eigSym(A);
      return { x: x, e: e, w: e.vectors.map(function (q) { return q.reduce(function (t, v, i) { return t + v * x[i]; }, 0); }), k: 1 };
    },
    done: function (s) { return s.k >= N; },
    step: function (s) { s.k++; },
    label: function (s) { return "keeping K = " + s.k + " of " + N + " coefficients"; },
    detail: function (s) {
      var tail = s.e.values.slice(s.k).reduce(function (a, v) { return a + v; }, 0);
      return "expected error: discarded eigenvalues / N = " + (tail / N * 100).toFixed(1) + " % of the power     K raw samples instead: " + ((1 - s.k / N) * 100).toFixed(1) + " %";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, w1 = narrow ? d.w - 46 : d.w * 0.56 - 30, mx = 0.5;
      s.x.forEach(function (v) { mx = Math.max(mx, Math.abs(v) * 1.2); });
      var xh = s.x.map(function (_, i) { var t = 0; for (var q = 0; q < s.k; q++) t += s.w[q] * s.e.vectors[q][i]; return t; });
      var P = S.plot(ctx, { x: 32, y: 44, w: w1, h: 150 }, [-0.7, N - 0.3, -mx, mx], C, { zero: true, xt: [0, 6, 12, 18], yt: [-1, 1].filter(function (v) { return Math.abs(v) < mx; }) });
      S.legend(ctx, [["original x", C.blue], ["rebuilt from K terms", C.orange]], 32, 18, C);
      S.stems(ctx, P, null, s.x, C.blue, 3);
      S.line(ctx, P, null, xh, C.orange, 2.4);
      var Q = S.plot(ctx, { x: 32, y: 240, w: w1, h: 70 }, [-0.7, N - 0.3, -0.5, 0.5], C, { title: "basis vector q" + s.k + " (just added)", zero: true });
      S.line(ctx, Q, null, s.e.vectors[s.k - 1], C.violet, 2);
      var bx = narrow ? 32 : w1 + 76, by = narrow ? 356 : 44, top = s.e.values[0] * 1.1;
      var T = S.plot(ctx, { x: bx, y: by, w: d.w - bx - 12, h: narrow ? 110 : 266 }, [0.4, N + 0.6, 0, top], C, { title: "eigenvalues = coefficient powers", xt: [1, 8, 16, 24], yt: [Math.max(1, Math.round(top / 2))] });
      S.bars(ctx, T, 0.5, 1, s.e.values.map(function (v, i) { return i < s.k ? v : 0; }), C.orange, 1);
      S.bars(ctx, T, 0.5, 1, s.e.values.map(function (v, i) { return i < s.k ? 0 : v; }), C.muted, 0.6);
    },
  });
})();
