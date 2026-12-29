/*
 * SSP 2.5.3: when does the short complex normal formula work? The blue contours
 * are the true joint density of real and imaginary part; the orange circles are
 * what (1/(pi s2)) exp(-|z|^2 / s2) describes with the same power s2. They only
 * agree for equal variances and no correlation.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-circular");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var R = 4;

  LA.create({
    el: host,
    fps: 10,
    height: function (p, w) { return Math.min(w - 10, 390); },
    params: [
      { id: "sx", label: "\u03c3 of the real part", min: 0.3, max: 1.6, step: 0.05, value: 1.4 },
      { id: "sy", label: "\u03c3 of the imaginary part", min: 0.3, max: 1.6, step: 0.05, value: 0.7 },
      { id: "rho", label: "correlation of the two", min: -0.95, max: 0.95, step: 0.05, value: 0.5 },
    ],
    init: function () { return { r: S.rng(15), z: [] }; },
    done: function (s) { return s.z.length >= 600; },
    step: function (s, p) { for (var i = 0; i < 6; i++) { var u = S.gauss(s.r), v = S.gauss(s.r); s.z.push([p.sx * u, p.sy * (p.rho * u + Math.sqrt(1 - p.rho * p.rho) * v)]); } },
    label: function (s, p) { return p.sx === p.sy && p.rho === 0 ? "circular: the complex formula is exact" : "not circular: the complex formula misses the shape"; },
    detail: function (s, p) {
      var a = p.sx * p.sx - p.sy * p.sy, b = 2 * p.rho * p.sx * p.sy;
      return "power E{|Z|\u00b2} = " + (p.sx * p.sx + p.sy * p.sy).toFixed(2) + "     pseudo-variance E{Z\u00b2} = " + S.f(a, 2) + (b < 0 ? " \u2212 j" : " + j") + Math.abs(b).toFixed(2) + "  (must be 0)";
    },
    draw: function (ctx, s, p, C, d) {
      var side = d.h - 54, x0 = (d.w - side) / 2 + 8;
      var P = S.plot(ctx, { x: x0, y: 28, w: side, h: side }, [-R, R, -R, R], C, { xt: [-2, 0, 2], yt: [-2, 0, 2] });
      S.legend(ctx, d.w < 520 ? [["true density", C.blue], ["complex formula", C.orange, [5, 4]]] : [["true joint density", C.blue], ["complex formula, same power", C.orange, [5, 4]]], x0, 12, C);
      s.z.forEach(function (z) { if (Math.abs(z[0]) < R && Math.abs(z[1]) < R) S.dot(ctx, P.X(z[0]), P.Y(z[1]), 2, C.blue, 0.35); });
      var c = p.rho * p.sx * p.sy, h = (p.sx * p.sx + p.sy * p.sy) / 2;
      [1, 2].forEach(function (k) {
        S.ellipse(ctx, P, [0, 0], [p.sx * p.sx, c, p.sy * p.sy], k, C.blue, 2.4);
        S.ellipse(ctx, P, [0, 0], [h, 0, h], k, C.orange, 2, [5, 4]);
      });
      S.text(ctx, "real part", x0 + side - 4, 28 + side - 10, C.muted, 10, "right");
      S.text(ctx, "imaginary part", x0 + 6, 40, C.muted, 10);
    },
  });
})();
