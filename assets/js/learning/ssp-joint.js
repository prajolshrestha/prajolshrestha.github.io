/*
 * SSP 2.2.3 and 2.3.4: pairs (X, Y) land in the plane while both marginal
 * histograms and the running covariance build up. Two of the shapes have the
 * correlation 0 but are clearly not independent.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP;
  if (!LA || !S) return;
  var R = 3.2;
  var SHAPES = {
    indep: { label: "independent", f: function (r) { return [S.gauss(r), S.gauss(r)]; }, note: "independent, so uncorrelated too" },
    gauss: { label: "jointly normal", f: function (r, rho) { var u = S.gauss(r), v = S.gauss(r); return [u, rho * u + Math.sqrt(1 - rho * rho) * v]; }, note: "dependent through \u03c1" },
    ring: { label: "ring", f: function (r) { var t = 2 * Math.PI * r(), q = 2 + 0.12 * S.gauss(r); return [q * Math.cos(t), q * Math.sin(t)]; }, note: "uncorrelated, yet X limits Y to two values" },
    bowl: { label: "parabola", f: function (r) { var x = 1.1 * S.gauss(r); return [x, 0.7 * (x * x - 1.21) + 0.15 * S.gauss(r)]; }, note: "uncorrelated, yet Y is almost a function of X" },
  };
  function make(host, kinds, first) {
    if (!host || host.__sspInit) return;
    host.__sspInit = true;
    LA.create({
      el: host,
      fps: 10,
      height: function (p, w) { return Math.min(w - 20, 400); },
      params: [
        { id: "kind", label: "how X and Y are linked", value: first, choices: kinds.map(function (k) { return { value: k, label: SHAPES[k].label }; }) },
        { id: "rho", label: "\u03c1 (jointly normal only)", min: -0.95, max: 0.95, step: 0.05, value: 0.8 },
      ],
      init: function () { return { r: S.rng(11), pts: [], m: null }; },
      done: function (s) { return s.pts.length >= 900; },
      step: function (s, p) {
        var add = s.pts.length < 10 ? 1 : 3 + Math.floor(s.pts.length / 14);
        for (var i = 0; i < add && s.pts.length < 900; i++) s.pts.push(SHAPES[p.kind].f(s.r, p.rho));
        var n = s.pts.length, a = 0, b = 0, xx = 0, yy = 0, xy = 0;
        s.pts.forEach(function (q) { a += q[0]; b += q[1]; });
        a /= n; b /= n;
        s.pts.forEach(function (q) { xx += (q[0] - a) * (q[0] - a); yy += (q[1] - b) * (q[1] - b); xy += (q[0] - a) * (q[1] - b); });
        s.m = { c: xy / n, r: n > 2 ? xy / Math.sqrt(xx * yy) : 0 };
      },
      label: function (s, p) { return s.pts.length + " pairs, " + SHAPES[p.kind].note; },
      detail: function (s) { return s.m ? "covariance = " + S.f(s.m.c, 3) + "     correlation coefficient = " + S.f(s.m.r, 3) : ""; },
      draw: function (ctx, s, p, C, d) {
        var side = d.h - 100, x0 = (d.w - side - 74) / 2 + 12, y0 = 78;
        var P = S.plot(ctx, { x: x0, y: y0, w: side, h: side }, [-R, R, -R, R], C, { xt: [-2, 0, 2], yt: [-2, 0, 2] });
        var last = s.pts.length - 1;
        s.pts.forEach(function (q, i) { if (Math.abs(q[0]) < R && Math.abs(q[1]) < R) S.dot(ctx, P.X(q[0]), P.Y(q[1]), i > last - 6 ? 3.6 : 2.2, i > last - 6 ? C.orange : C.blue, i > last - 6 ? 1 : 0.45); });
        var nb = 26, dx = (2 * R) / nb, hx = S.hist(s.pts.map(function (q) { return q[0]; }), -R, R, nb), hy = S.hist(s.pts.map(function (q) { return q[1]; }), -R, R, nb);
        ctx.fillStyle = C.green;
        ctx.globalAlpha = 0.6;
        hx.forEach(function (v, i) { var h = Math.min(56, v * 95); ctx.fillRect(P.X(-R + i * dx) + 0.5, y0 - 6 - h, side / nb - 1, h); });
        ctx.fillStyle = C.violet;
        hy.forEach(function (v, i) { var h = Math.min(56, v * 95); ctx.fillRect(x0 + side + 6, P.Y(-R + (i + 1) * dx) + 0.5, h, side / nb - 1); });
        ctx.globalAlpha = 1;
        S.text(ctx, "f(x)", x0 - 6, y0 - 16, C.green, 11, "right", true);
        S.text(ctx, "f(y)", x0 + side + 8, y0 + side + 12, C.violet, 11, "left", true);
        S.text(ctx, "x", x0 + side - 4, y0 + side - 9, C.muted, 11, "right");
        S.text(ctx, "y", x0 + 6, y0 + 9, C.muted, 11);
      },
    });
  }
  make(document.getElementById("anim-ssp-joint"), ["gauss", "indep"], "gauss");
  make(document.getElementById("anim-ssp-uncorr"), ["ring", "bowl", "gauss", "indep"], "ring");
})();
