/*
 * SSP 3.1.1: probability looks from the model to the data (the grey funnel is
 * known in advance), statistics looks from the data back to the model.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-coin");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var N = 500;

  LA.create({
    el: host,
    fps: 18,
    height: function () { return 330; },
    params: [{ id: "p", label: "true chance of heads", min: 0.1, max: 0.9, step: 0.05, value: 0.6 }],
    init: function () { return { r: S.rng(41), n: 0, h: 0, e: [], last: [] }; },
    done: function (s) { return s.n >= N; },
    step: function (s, p) {
      for (var i = 0; i < (s.n < 40 ? 1 : 3); i++) {
        var v = s.r() < p.p; s.n++; s.h += v; s.e.push(s.h / s.n); s.last.push(v);
      }
    },
    label: function (s) { return s.n + (s.n === 1 ? " flip, " : " flips, ") + s.h + " heads: estimate " + (s.n ? (s.h / s.n).toFixed(3) : "\u2013"); },
    detail: function (s, p) {
      if (!s.n) return "";
      var q = s.h / s.n, e = 2 * Math.sqrt(Math.max(q * (1 - q), 1e-9) / s.n);
      return s.n < 20 ? "too few flips to say much" : "from the data alone: the chance is about " + q.toFixed(2) + " \u00b1 " + e.toFixed(2) + (Math.abs(q - 0.5) > e ? ", so the coin does not look fair" : ", so a fair coin is still possible");
    },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 52, m = Math.floor(w / 15);
      s.last.slice(-m).forEach(function (v, i) {
        var x = 34 + 7 + i * 15;
        S.dot(ctx, x, 22, 6, v ? C.orange : C.muted, v ? 1 : 0.45);
        S.text(ctx, v ? "H" : "T", x, 22, C.bg || "#fff", 8, "center", true);
      });
      var P = S.plot(ctx, { x: 36, y: 74, w: w, h: 212 }, [0, N, 0, 1], C, { yt: [0, 0.25, 0.5, 0.75, 1], yf: function (v) { return v.toFixed(2); }, xt: [0, 100, 200, 300, 400, 500], xl: "number of flips" });
      S.legend(ctx, d.w < 520 ? [["share of heads", C.blue], ["model: \u00b12\u03c3", C.muted]] : [["share of heads (data)", C.blue], ["what the model predicts: \u00b12\u03c3 funnel", C.muted]], 36, 52, C);
      var g = function (n) { return 2 * Math.sqrt(p.p * (1 - p.p) / Math.max(n, 1)); };
      S.clip(ctx, P, function () {
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.18; ctx.beginPath();
        for (var n = 1; n <= N; n += 3) ctx.lineTo(P.X(n), P.Y(Math.min(1, p.p + g(n))));
        for (n = N; n >= 1; n -= 3) ctx.lineTo(P.X(n), P.Y(Math.max(0, p.p - g(n))));
        ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      });
      S.hline(ctx, P, 0.5, C.violet, 1, [2, 3]);
      S.line(ctx, P, s.e.map(function (_, i) { return i + 1; }), s.e, C.blue, 2.2);
      if (s.n) S.dot(ctx, P.X(s.n), P.Y(s.h / s.n), 4.5, C.blue);
    },
  });
})();
