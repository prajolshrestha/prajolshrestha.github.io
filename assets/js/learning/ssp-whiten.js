/*
 * SSP 2.8.1: three ways of removing correlation from a two-channel vector.
 *   orthonormal: centre, then rotate onto the eigenvectors
 *   isotropic:   the same, then divide each axis by its standard deviation
 *   triangular:  keep X1, subtract from X2 what X1 already predicts (LDU)
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-whiten");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var R = 4.4, M0 = [1.4, 1.1], CV = [2.2, 1.35, 1.3];

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.35,
    height: function (p, w) { return Math.min(w - 10, 420); },
    params: [{ id: "way", label: "method", value: "iso", choices: [
      { value: "pca", label: "orthonormal (PCA)" }, { value: "iso", label: "isotropic (rotate and scale)" }, { value: "ldu", label: "triangular (LDU)" } ] }],
    init: function () {
      var r = S.rng(12), x = [], a = Math.sqrt(CV[0]), b = CV[1] / a, c = Math.sqrt(CV[2] - b * b);
      for (var i = 0; i < 360; i++) { var u = S.gauss(r), v = S.gauss(r); x.push([a * u, b * u + c * v]); }
      return { t: 0, x: x, e: S.eig2(CV[0], CV[1], CV[2]) };
    },
    label: function (s, p) {
      var q = stage(s.t, p.way);
      return ["the data X", "step 1: subtract the mean", p.way === "ldu" ? "step 2: X\u2082 minus its prediction from X\u2081" : "step 2: rotate onto the eigenvectors", "step 3: divide by \u221a\u03bb\u2081 and \u221a\u03bb\u2082", p.way === "iso" ? "white: covariance = I" : "uncorrelated: covariance is diagonal"][q.k];
    },
    detail: function (s, p) {
      var B = map(s, stage(s.t, p.way), p.way), c = cov(B);
      return "covariance now = [" + S.f(c[0], 2) + ", " + S.f(c[1], 2) + " ; " + S.f(c[1], 2) + ", " + S.f(c[2], 2) + "]     determinant " + (c[0] * c[2] - c[1] * c[1]).toFixed(2);
    },
    draw: function (ctx, s, p, C, d) {
      var side = d.h - 44, q = stage(s.t, p.way), B = map(s, q, p.way), c = cov(B), m = [M0[0] * (1 - q.c), M0[1] * (1 - q.c)];
      var P = S.plot(ctx, { x: (d.w - side) / 2 + 8, y: 14, w: side, h: side }, [-R, R, -R, R], C, { xt: [-4, -2, 0, 2, 4], yt: [-4, -2, 0, 2, 4] });
      S.clip(ctx, P, function () {
        S.vline(ctx, P, 0, C.grid);
        s.x.forEach(function (x) { S.dot(ctx, P.X(m[0] + B[0] * x[0] + B[1] * x[1]), P.Y(m[1] + B[2] * x[0] + B[3] * x[1]), 2.4, C.blue, 0.45); });
        [0, 1].forEach(function (i) {
          var g = s.e.t + (i * Math.PI) / 2, L = Math.sqrt(s.e.l[i]), v = [L * Math.cos(g), L * Math.sin(g)];
          S.arrow(ctx, P.X(m[0]), P.Y(m[1]), P.X(m[0] + B[0] * v[0] + B[1] * v[1]), P.Y(m[1] + B[2] * v[0] + B[3] * v[1]), i ? C.violet : C.orange, 3);
        });
      });
      S.ellipse(ctx, P, m, c, 1, C.green, 2);
      S.ellipse(ctx, P, m, c, 2, C.green, 1.6);
    },
  });
  function ez(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function stage(t, way) {
    var c = t % (way === "iso" ? 10 : 8), a = ez((c - 1) / 1.2), b = ez((c - 2.8) / 1.6), e = way === "iso" ? ez((c - 5) / 1.6) : 0;
    return { c: a, r: b, s: e, k: c < 1 ? 0 : b === 0 ? 1 : b < 1 ? 2 : way === "iso" ? (e < 1 ? 3 : 4) : 4 };
  }
  // The linear part of the transform at this stage, acting on centred data.
  function map(s, q, way) {
    if (way === "ldu") return [1, 0, (-CV[1] / CV[0]) * q.r, 1];
    var g = -s.e.t * q.r, c = Math.cos(g), n = Math.sin(g), k = [1 + q.s * (1 / Math.sqrt(s.e.l[0]) - 1), 1 + q.s * (1 / Math.sqrt(s.e.l[1]) - 1)];
    return [k[0] * c, -k[0] * n, k[1] * n, k[1] * c];
  }
  function cov(B) {
    function q(a, b, c, e) { return a * c * CV[0] + (a * e + b * c) * CV[1] + b * e * CV[2]; }
    return [q(B[0], B[1], B[0], B[1]), q(B[0], B[1], B[2], B[3]), q(B[2], B[3], B[2], B[3])];
  }
})();
