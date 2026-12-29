/*
 * SSP 3.2.2: least squares as springs. Every observation pulls on the line with
 * a force proportional to its error, and the energy is the drawn square. The
 * line comes to rest where the total area of the squares is smallest.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-springs");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var N = 12;

  LA.create({
    el: host,
    fps: 24,
    height: function (p, w) { return Math.min(w - 10, 400); },
    params: [
      { id: "data", label: "data", value: "clean", choices: [{ value: "clean", label: "12 noisy observations" }, { value: "outlier", label: "the same, one gone wrong" }] },
      { id: "al", label: "regularisation \u03b1", min: 0, max: 100, step: 5, value: 0 },
    ],
    init: function (p) {
      var r = S.rng(41), x = [], y = [], i;
      for (i = 0; i < N; i++) { x.push(-2.6 + (5.2 * i) / (N - 1) + 0.15 * S.gauss(r)); y.push(0.4 + 0.75 * x[i] + 0.45 * S.gauss(r)); }
      if (p.data === "outlier") y[10] = -2.4;
      var a = N + p.al, b = 0, c = p.al, d = 0, e = 0;
      for (i = 0; i < N; i++) { b += x[i]; c += x[i] * x[i]; d += y[i]; e += x[i] * y[i]; }
      var D = a * c - b * b;
      return { x: x, y: y, a: [2.2, -0.9], v: [0, 0], best: [(c * d - b * e) / D, (a * e - b * d) / D], k: 0 };
    },
    done: function (s) { return s.k > 60 && Math.abs(s.v[0]) + Math.abs(s.v[1]) < 2e-4; },
    step: function (s, p) {
      // Damped motion under the forces -dJ/da, with separate "masses".
      for (var q = 0; q < 3; q++) {
        var f0 = -p.al * s.a[0], f1 = -p.al * s.a[1];
        for (var i = 0; i < N; i++) { var e = s.y[i] - s.a[0] - s.a[1] * s.x[i]; f0 += e; f1 += e * s.x[i]; }
        s.v[0] = 0.9 * s.v[0] + (0.0012 * f0) / (1 + p.al / N);
        s.v[1] = 0.9 * s.v[1] + (0.0005 * f1) / (1 + p.al / 30);
        s.a[0] += s.v[0]; s.a[1] += s.v[1];
      }
      s.k++;
    },
    label: function (s) { return "sum of squares J = " + J(s, s.a).toFixed(2) + "  (smallest possible " + J(s, ls(s)).toFixed(2) + ")"; },
    detail: function (s, p) { return "line: y = " + S.f(s.a[0], 2) + " + " + S.f(s.a[1], 2) + " x     resting place " + S.f(s.best[0], 2) + " + " + S.f(s.best[1], 2) + " x" + (p.al ? "  (pulled to zero by \u03b1)" : ""); },
    draw: function (ctx, s, p, C, d) {
      var side = d.h - 40, P = S.plot(ctx, { x: (d.w - side) / 2 + 8, y: 10, w: side, h: side }, [-3.4, 3.4, -3.4, 3.4], C, { xt: [-2, 0, 2], yt: [-2, 0, 2] });
      S.clip(ctx, P, function () {
        for (var i = 0; i < N; i++) {
          var yh = s.a[0] + s.a[1] * s.x[i], a = P.Y(s.y[i]), b = P.Y(yh), q = Math.abs(a - b), x = P.X(s.x[i]);
          ctx.fillStyle = C.orange;
          ctx.globalAlpha = 0.16;
          ctx.fillRect(s.x[i] > 0 ? x - q : x, Math.min(a, b), q, q);
          ctx.globalAlpha = 1;
          // A zigzag spring from the point to the line.
          ctx.strokeStyle = C.orange;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x, a);
          for (var j = 1; j < 10; j++) ctx.lineTo(x + (j % 2 ? 4 : -4), a + ((b - a) * j) / 10);
          ctx.lineTo(x, b);
          ctx.stroke();
        }
      });
      S.line(ctx, P, [-4, 4], [s.a[0] - 4 * s.a[1], s.a[0] + 4 * s.a[1]], C.blue, 3);
      for (var i = 0; i < N; i++) S.dot(ctx, P.X(s.x[i]), P.Y(s.y[i]), 4.5, C.ink);
    },
  });
  function J(s, a) { var t = 0; for (var i = 0; i < N; i++) t += Math.pow(s.y[i] - a[0] - a[1] * s.x[i], 2); return t; }
  function ls(s) {
    var b = 0, c = 0, d = 0, e = 0;
    for (var i = 0; i < N; i++) { b += s.x[i]; c += s.x[i] * s.x[i]; d += s.y[i]; e += s.x[i] * s.y[i]; }
    var D = N * c - b * b;
    return [(c * d - b * e) / D, (N * e - b * d) / D];
  }
})();
