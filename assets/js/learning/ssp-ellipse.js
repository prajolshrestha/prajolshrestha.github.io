/*
 * SSP 2.3.5 and 2.5.1: samples of a two-dimensional normal vector, the measured
 * covariance matrix, and the ellipses of constant Mahalanobis distance 1 and 2.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP;
  if (!LA || !S) return;
  function mount(id) {
    var host = document.getElementById("anim-" + id);
    if (!host || host.__sspInit) return;
    host.__sspInit = true;
    var live = id === "ssp-covlive", R = 4.6;
    LA.create({
      el: host,
      fps: 16,
      height: function (p, w) { return w < 520 ? w + 118 : 340; },
      params: [
        { id: "a", label: "\u03c3\u2081", min: 0.3, max: 2, step: 0.1, value: 1.5 },
        { id: "b", label: "\u03c3\u2082", min: 0.3, max: 2, step: 0.1, value: 1 },
        { id: "q", label: "correlation \u03c1", min: -0.95, max: 0.95, step: 0.05, value: 0.6 },
      ],
      init: function () { return { r: S.rng(17), x: [], m: [0, 0], c: [0, 0, 0], k: [0, 0] }; },
      done: function (s) { return s.x.length >= 1200; },
      step: function (s, p) {
        for (var i = 0; i < (s.x.length < 20 ? 1 : 8); i++) {
          var u = S.gauss(s.r), v = S.gauss(s.r), z = p.q * u + Math.sqrt(1 - p.q * p.q) * v, e = [p.a * u, p.b * z];
          s.x.push(e);
          s.m[0] += e[0]; s.m[1] += e[1]; s.c[0] += e[0] * e[0]; s.c[1] += e[0] * e[1]; s.c[2] += e[1] * e[1];
          var d2 = u * u + v * v; s.k[0] += d2 <= 1; s.k[1] += d2 <= 4;
        }
      },
      label: function (s) { var n = s.x.length || 1; return live ? s.x.length + " samples of the vector (X\u2081, X\u2082)" : s.x.length + " samples: " + (100 * s.k[0] / n).toFixed(0) + " % inside distance 1, " + (100 * s.k[1] / n).toFixed(0) + " % inside distance 2"; },
      detail: function (s, p) { return live ? "true covariance \u03c1\u03c3\u2081\u03c3\u2082 = " + S.f(p.q * p.a * p.b, 2) : "theory: 39 % and 86 %, for every choice of \u03c3\u2081, \u03c3\u2082, \u03c1"; },
      draw: function (ctx, s, p, C, d) {
        var narrow = d.w < 520, side = narrow ? d.w - 48 : 288, T = [p.a * p.a, p.q * p.a * p.b, p.b * p.b];
        var P = S.plot(ctx, { x: 32, y: 26, w: side, h: side }, [-R, R, -R, R], C, { xt: [-4, -2, 0, 2, 4], yt: [-4, -2, 0, 2, 4], title: "X\u2082 against X\u2081" });
        S.clip(ctx, P, function () { s.x.forEach(function (e) { S.dot(ctx, P.X(e[0]), P.Y(e[1]), 1.9, C.blue, 0.45); }); });
        S.ellipse(ctx, P, [0, 0], T, 1, C.orange, 2.2);
        S.ellipse(ctx, P, [0, 0], T, 2, C.orange, 1.6, [5, 4]);
        var n = Math.max(1, s.x.length), a = s.m[0] / n, b = s.m[1] / n, M = [s.c[0] / n - a * a, s.c[1] / n - a * b, s.c[2] / n - b * b];
        var bx = narrow ? 32 : side + 66, by = narrow ? side + 78 : 62, cw = Math.min(84, (d.w - bx - 16) / 2), ch = narrow ? 34 : 62;
        S.text(ctx, "measured covariance matrix", bx, by - 14, C.ink, 11, "left", true);
        [[0, 0, M[0]], [0, 1, M[1]], [1, 0, M[1]], [1, 1, M[2]]].forEach(function (q) {
          var x = bx + q[1] * cw, y = by + q[0] * ch;
          ctx.fillStyle = q[2] < 0 ? C.orange : C.blue;
          ctx.globalAlpha = Math.min(0.55, 0.06 + Math.abs(q[2]) / 6);
          ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
          ctx.globalAlpha = 1;
          S.text(ctx, S.f(q[2], 2), x + cw / 2, y + ch / 2, C.ink, 14, "center", true);
        });
        if (!narrow) {
          S.text(ctx, "diagonal: the spread of each one", bx, by + 2 * ch + 22, C.muted, 11);
          S.text(ctx, "off the diagonal: the link", bx, by + 2 * ch + 40, C.muted, 11);
          S.legend(ctx, [["distance 1", C.orange], ["distance 2", C.orange, [5, 4]]], bx, by + 2 * ch + 72, C, 12);
        }
      },
    });
  }
  mount("ssp-covlive");
  mount("ssp-ellipse");
})();
