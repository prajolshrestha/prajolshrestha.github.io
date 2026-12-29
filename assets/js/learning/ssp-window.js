/*
 * SSP 2.3.8: a window of four samples slides over a signal. Every position adds
 * one outer product x x^T; the running average becomes the correlation matrix.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-window");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var N = 4;

  LA.create({
    el: host,
    fps: 7,
    height: function (p, w) { return w < 520 ? 140 + (w - 36) : 385; },
    params: [{ id: "h", label: "echo strength", min: -1, max: 1, step: 0.25, value: 0.5 }],
    init: function (p) {
      var r = S.rng(23), w = [], x = [];
      for (var i = 0; i < 4004; i++) w.push(S.gauss(r));
      for (i = 1; i < w.length; i++) x.push(w[i] + p.h * w[i - 1]);
      return { x: x, k: N - 1, n: 0, R: new Array(N * N).fill(0) };
    },
    done: function (s) { return s.k >= 3990; },
    step: function (s) {
      var q = s.n < 25 ? 1 : s.n < 200 ? 5 : 40;
      while (q-- && s.k < 3990) {
        s.k++; s.n++;
        for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) s.R[i * N + j] += s.x[s.k - i] * s.x[s.k - j];
      }
    },
    label: function (s) { return "average over " + s.n + (s.n === 1 ? " window position" : " window positions"); },
    detail: function (s, p) { return "theory: diagonal " + (1 + p.h * p.h).toFixed(2) + ", next to it " + S.f(p.h, 2) + ", elsewhere 0"; },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, L = narrow ? 24 : 40, k0 = Math.max(0, s.k - L + 6);
      var P = S.plot(ctx, { x: 22, y: 28, w: d.w - 38, h: 62 }, [k0 - 0.7, k0 + L, -3.6, 3.6], C, { zero: true, title: "signal x[k] and the window of four samples" });
      ctx.fillStyle = C.orange; ctx.globalAlpha = 0.16;
      ctx.fillRect(P.X(s.k - 3.5), P.b.y, P.X(4) - P.X(0), P.b.h); ctx.globalAlpha = 1;
      for (var i = k0; i < k0 + L; i++) S.stems(ctx, P, [i], [s.x[i]], i <= s.k && i > s.k - N ? C.orange : C.blue, 2.6);
      function mat(x, y, c, get, title) {
        S.text(ctx, title, x, y - 11, C.ink, 11, "left", true);
        for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
          var v = get(i, j);
          ctx.fillStyle = v < 0 ? C.orange : C.blue;
          ctx.globalAlpha = Math.min(0.75, Math.abs(v) * 0.42);
          ctx.fillRect(x + j * c + 1, y + i * c * 0.88 + 1, c - 2, c * 0.88 - 2);
          ctx.globalAlpha = 1;
          S.text(ctx, S.f(v, c < 45 ? 1 : 2), x + (j + 0.5) * c, y + (i + 0.5) * c * 0.88, C.ink, c < 45 ? 10 : 12, "center");
        }
      }
      var one = function (i, j) { return s.x[s.k - i] * s.x[s.k - j]; }, avg = function (i, j) { return s.n ? s.R[i * N + j] / s.n : 0; };
      if (narrow) mat(18, 132, (d.w - 36) / N, avg, "average of x x\u1d40 so far");
      else {
        var c = Math.min(66, (d.w - 90) / (2 * N));
        mat(22, 132, c, one, "this window: x x\u1d40");
        mat(d.w - 18 - c * N, 132, c, avg, "average so far");
        S.arrow(ctx, 22 + c * N + 10, 132 + c * 1.76, d.w - 28 - c * N, 132 + c * 1.76, C.muted, 2);
      }
    },
  });
})();
