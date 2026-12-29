/*
 * SSP 2.3.7: project a random vector onto a rotating unit direction a. The
 * variance of the shadow is the quadratic form a'Ra. It is never negative, and
 * it is largest and smallest exactly at the eigenvectors of R.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ssp-spotlight");
  if (!host || !window.LearningAnim || !window.SSP || host.__sspInit) return;
  host.__sspInit = true;
  var LA = window.LearningAnim, S = window.SSP, R = 4;

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.5,
    height: function (p, w) { return w < 520 ? w + 190 : 350; },
    params: [
      { id: "v2", label: "variance of X\u2082 (X\u2081 has 2)", min: 0.2, max: 3, step: 0.1, value: 1 },
      { id: "rho", label: "correlation \u03c1", min: -0.95, max: 0.95, step: 0.05, value: 0.7 },
    ],
    init: function (p) {
      var c = p.rho * Math.sqrt(2 * p.v2), r = S.rng(9), pts = [], a = Math.SQRT2, b = Math.sqrt(p.v2);
      for (var i = 0; i < 220; i++) { var u = S.gauss(r), v = S.gauss(r); pts.push([a * u, b * (p.rho * u + Math.sqrt(1 - p.rho * p.rho) * v)]); }
      return { t: 0, c: c, pts: pts, e: S.eig2(2, c, p.v2) };
    },
    label: function (s) {
      var th = (s.t * 0.55) % Math.PI;
      return "direction a at " + ((th * 180) / Math.PI).toFixed(0) + "\u00b0";
    },
    detail: function (s, p) {
      var th = s.t * 0.55, c = Math.cos(th), q = Math.sin(th);
      return "a\u1d40Ra = " + (2 * c * c + 2 * s.c * c * q + p.v2 * q * q).toFixed(2) + "     eigenvalues " + s.e.l[0].toFixed(2) + " and " + s.e.l[1].toFixed(2) + "     sum " + (2 + p.v2).toFixed(2) + " = trace";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, side = narrow ? d.w - 60 : 280, th = s.t * 0.55, a = [Math.cos(th), Math.sin(th)];
      function V(t) { var c = Math.cos(t), q = Math.sin(t); return 2 * c * c + 2 * s.c * c * q + p.v2 * q * q; }
      var P = S.plot(ctx, { x: 30, y: 30, w: side, h: side }, [-R, R, -R, R], C, { title: "samples and their shadow on a", xt: [-2, 0, 2], yt: [-2, 0, 2] });
      S.clip(ctx, P, function () {
        s.pts.forEach(function (q) { S.dot(ctx, P.X(q[0]), P.Y(q[1]), 2.2, C.blue, 0.4); });
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(P.X(-6 * a[0]), P.Y(-6 * a[1]));
        ctx.lineTo(P.X(6 * a[0]), P.Y(6 * a[1]));
        ctx.stroke();
        s.pts.forEach(function (q) { var h = q[0] * a[0] + q[1] * a[1]; S.dot(ctx, P.X(h * a[0]), P.Y(h * a[1]), 2.4, C.orange, 0.55); });
        [0, 1].forEach(function (i) {
          var g = s.e.t + (i * Math.PI) / 2, L = Math.sqrt(Math.max(0, s.e.l[i]));
          S.arrow(ctx, P.X(0), P.Y(0), P.X(L * Math.cos(g)), P.Y(L * Math.sin(g)), C.green, 2.6);
        });
      });
      var bx = narrow ? 34 : side + 78, by = narrow ? side + 82 : 50, bw = d.w - bx - 14, bh = narrow ? 100 : 230, ym = Math.max(3, s.e.l[0] * 1.12);
      var Q = S.plot(ctx, { x: bx, y: by, w: bw, h: bh }, [0, 180, 0, ym], C, { title: "variance of the shadow, a\u1d40Ra", xt: [0, 45, 90, 135, 180], xf: function (v) { return v + "\u00b0"; }, yt: [1, 2, 3, 4].filter(function (v) { return v <= ym; }) });
      S.hline(ctx, Q, s.e.l[0], C.green, 1.4, [5, 4]);
      S.hline(ctx, Q, s.e.l[1], C.green, 1.4, [5, 4]);
      S.fn(ctx, Q, function (x) { return V((x * Math.PI) / 180); }, C.orange, 2.2);
      var x = ((th % Math.PI) * 180) / Math.PI;
      S.dot(ctx, Q.X(x), Q.Y(V(th)), 5, C.orange);
      S.text(ctx, "\u03bb\u2081", bx + bw - 2, Q.Y(s.e.l[0]) - 8, C.green, 11, "right", true);
      S.text(ctx, "\u03bb\u2082", bx + bw - 2, Q.Y(s.e.l[1]) - 8, C.green, 11, "right", true);
    },
  });
})();
