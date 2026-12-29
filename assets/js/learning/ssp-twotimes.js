/*
 * SSP 2.6.1 and 2.6.2: an ensemble of sample functions cut at two instants.
 * Each cut is a random variable; the scatter plot of the two cuts shows their
 * joint density, and its average product is one value of the autocorrelation.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-twotimes");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var M = 240, N = 60, K1 = 12, LAGS = 40;
  var K = {
    smooth: { label: "smooth noise", make: function (r) { var x = [S.gauss(r)]; for (var k = 1; k < N; k++) x.push(0.9 * x[k - 1] + Math.sqrt(0.19) * S.gauss(r)); return x; }, acf: function (q) { return Math.pow(0.9, q); } },
    white: { label: "white noise", make: function (r) { var x = []; for (var k = 0; k < N; k++) x.push(S.gauss(r)); return x; }, acf: function (q) { return q ? 0 : 1; } },
    sine: { label: "sine, random phase", make: function (r) { var f = 2 * Math.PI * r(), x = []; for (var k = 0; k < N; k++) x.push(Math.SQRT2 * Math.cos((2 * Math.PI * k) / 20 + f)); return x; }, acf: function (q) { return Math.cos((2 * Math.PI * q) / 20); } },
  };

  LA.create({
    el: host,
    fps: 3,
    height: function (p, w) { return w < 520 ? 560 : 400; },
    params: [{ id: "kind", label: "process", value: "smooth", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) }],
    init: function (p) {
      var r = S.rng(17), x = [], R = [];
      for (var i = 0; i < M; i++) x.push(K[p.kind].make(r));
      for (var q = 0; q <= LAGS; q++) R.push(x.reduce(function (a, u) { return a + u[K1] * u[K1 + q]; }, 0) / M);
      return { x: x, q: 0, R: R };
    },
    done: function (s) { return s.q >= LAGS; },
    step: function (s) { s.q++; },
    label: function (s) { return "k\u2081 = " + K1 + ",  k\u2082 = " + (K1 + s.q) + ",  lag \u03ba = " + s.q; },
    detail: function (s, p) { return "average of x[k\u2081]\u00b7x[k\u2082] over " + M + " outcomes = " + S.f(s.R[s.q], 3) + "     theory " + S.f(K[p.kind].acf(s.q), 3); },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, sc = narrow ? 170 : 190, w1 = narrow ? d.w - 44 : d.w - sc - 100;
      var P = S.plot(ctx, { x: 32, y: 30, w: w1, h: 170 }, [0, N - 1, -3.4, 3.4], C, { title: "the ensemble, cut at k\u2081 and k\u2082", xt: [0, 20, 40], yt: [-2, 0, 2] });
      for (var i = 0; i < 40; i++) { ctx.globalAlpha = 0.18; S.line(ctx, P, null, s.x[i], C.blue, 1); }
      ctx.globalAlpha = 1;
      S.line(ctx, P, null, s.x[2], C.blue, 2);
      S.vline(ctx, P, K1, C.orange, 2);
      S.vline(ctx, P, K1 + s.q, C.green, 2);
      S.dot(ctx, P.X(K1), P.Y(s.x[2][K1]), 4, C.orange);
      S.dot(ctx, P.X(K1 + s.q), P.Y(s.x[2][K1 + s.q]), 4, C.green);
      var qx = narrow ? 32 : w1 + 78, qy = narrow ? 246 : 30, qs = narrow ? 140 : 170;
      var Q = S.plot(ctx, { x: qx, y: qy, w: narrow ? 140 : sc, h: qs }, [-3.4, 3.4, -3.4, 3.4], C, { title: narrow ? "" : "one dot per outcome", xt: [-2, 0, 2], yt: [-2, 0, 2] });
      S.text(ctx, "x[k\u2081]", qx + (narrow ? 140 : sc) - 2, qy + qs - 8, C.orange, 10.5, "right", true);
      S.text(ctx, "x[k\u2082]", qx + 4, qy + 8, C.green, 10.5, "left", true);
      s.x.forEach(function (u) { var a = u[K1], b = u[K1 + s.q]; if (Math.abs(a) < 3.4 && Math.abs(b) < 3.4) S.dot(ctx, Q.X(a), Q.Y(b), 2.2, C.blue, 0.5); });
      S.dot(ctx, Q.X(s.x[2][K1]), Q.Y(s.x[2][K1 + s.q]), 4.5, C.violet);
      var ty = narrow ? 436 : 262, T = S.plot(ctx, { x: 32, y: ty, w: d.w - 46, h: 100 }, [-0.7, LAGS + 0.7, -1.15, 1.25], C, { title: "autocorrelation R[k\u2081 + \u03ba, k\u2081]", zero: true, xt: [0, 10, 20, 30, 40], yt: [-1, 1] });
      S.stems(ctx, T, null, s.R.slice(0, s.q + 1), C.violet, 2.6);
      var th = []; for (var q = 0; q <= LAGS; q++) th.push(K[p.kind].acf(q));
      ctx.globalAlpha = 0.6;
      S.line(ctx, T, null, th, C.orange, 1.5, [4, 3]);
      ctx.globalAlpha = 1;
    },
  });
})();
