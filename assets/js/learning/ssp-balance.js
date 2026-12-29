/*
 * SSP 2.3.1: a density as a solid cut-out resting on a pivot. It tips while the
 * pivot is off the mean and balances exactly at the mean. The bracket below is
 * one standard deviation to each side; skewness and kurtosis are the lecture's
 * unnormalised versions, computed numerically from the drawn density.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ssp-balance");
  if (!host || !window.LearningAnim || !window.SSP || host.__sspInit) return;
  host.__sspInit = true;
  var LA = window.LearningAnim, S = window.SSP, R = 4;
  var F = {
    uniform: { label: "uniform on [\u22122, 2]", f: function (x) { return Math.abs(x) <= 2 ? 0.25 : 0; } },
    normal: { label: "normal", f: function (x) { return S.npdf(x, 0, 1); } },
    laplace: { label: "Laplacian", f: function (x) { return Math.exp(-Math.SQRT2 * Math.abs(x)) / Math.SQRT2; } },
    tri: { label: "triangle, long right tail", f: function (x) { var a = -1.5, m = -0.75, b = 3; return x < a || x > b ? 0 : (2 / (b - a)) * (x < m ? (x - a) / (m - a) : (b - x) / (b - m)); } },
    two: { label: "two humps, unequal", f: function (x) { return 0.7 * S.npdf(x, -1.2, 0.45) + 0.3 * S.npdf(x, 1.8, 0.45); } },
  };

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.4,
    height: function () { return 310; },
    params: [{ id: "kind", label: "density", value: "tri", choices: Object.keys(F).map(function (k) { return { value: k, label: F[k].label }; }) }],
    init: function (p) {
      var f = F[p.kind].f, h = 0.002, m = 0, c = [0, 0, 0], i, x;
      for (x = -8; x <= 8; x += h) m += x * f(x) * h;
      for (x = -8; x <= 8; x += h) for (i = 0; i < 3; i++) c[i] += Math.pow(x - m, i + 2) * f(x) * h;
      return { t: 0, m: m, v: c[0], s3: c[1], k4: c[2] - 3 * c[0] * c[0], piv: -2.2, tilt: 0 };
    },
    frame: function (s) {
      // The pivot swings around the mean with shrinking steps, then rests on it.
      s.piv = s.m + (s.t < 7 ? 2.2 * Math.cos(s.t * 1.35) * Math.exp(-s.t * 0.42) * (1 - s.t / 7) : 0);
      s.tilt = Math.max(-0.2, Math.min(0.2, (s.m - s.piv) * 0.14));
    },
    label: function (s) { return Math.abs(s.piv - s.m) < 0.02 ? "balanced: the pivot is at the mean, " + S.f(s.m, 2) : "pivot at " + S.f(s.piv, 2) + ", tips to the " + (s.piv < s.m ? "right" : "left"); },
    detail: function (s) {
      return "mean " + S.f(s.m, 2) + "   variance " + s.v.toFixed(2) + "   \u03c3 " + Math.sqrt(s.v).toFixed(2) + "   skewness " + S.f(s.s3, 2) + "   kurtosis " + S.f(s.k4, 2);
    },
    draw: function (ctx, s, p, C, d) {
      var f = F[p.kind].f, w = d.w - 30, x0 = 15, yb = 210;
      function X(v) { return x0 + ((v + R) / (2 * R)) * w; }
      var px = X(s.piv), k = 330;
      ctx.save();
      ctx.translate(px, yb);
      ctx.rotate(s.tilt);
      ctx.beginPath();
      ctx.moveTo(X(-R) - px, 0);
      for (var i = 0; i <= 260; i++) { var v = -R + (2 * R * i) / 260; ctx.lineTo(X(v) - px, -f(v) * k); }
      ctx.lineTo(X(R) - px, 0);
      ctx.closePath();
      ctx.fillStyle = C.blueFill;
      ctx.fill();
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(X(-R) - px + 4, 1.5);
      ctx.lineTo(X(R) - px - 4, 1.5);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = C.orange;
      ctx.beginPath();
      ctx.moveTo(px, yb + 4);
      ctx.lineTo(px - 11, yb + 24);
      ctx.lineTo(px + 11, yb + 24);
      ctx.closePath();
      ctx.fill();
      var yy = yb + 46, sd = Math.sqrt(s.v);
      S.arrow(ctx, X(s.m), yy, X(s.m - sd), yy, C.green, 2);
      S.arrow(ctx, X(s.m), yy, X(s.m + sd), yy, C.green, 2);
      S.text(ctx, "\u03c3", (X(s.m) + X(s.m + sd)) / 2, yy + 13, C.green, 12, "center", true);
      S.text(ctx, "\u03c3", (X(s.m) + X(s.m - sd)) / 2, yy + 13, C.green, 12, "center", true);
      for (var t = -4; t <= 4; t += 2) S.text(ctx, S.f(t, 0), X(t), yy + 34, C.muted, 10, "center");
    },
  });
})();
