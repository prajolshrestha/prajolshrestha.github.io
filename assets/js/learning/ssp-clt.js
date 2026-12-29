/*
 * SSP 2.4.3: the density of a standardised sum of N independent variables,
 * computed by repeated numerical convolution, against the normal density.
 * In the last case one term dominates the variance and the theorem's
 * conditions fail, so the shape does not become normal.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ssp-clt");
  if (!host || !window.LearningAnim || !window.SSP || host.__sspInit) return;
  host.__sspInit = true;
  var LA = window.LearningAnim, S = window.SSP;
  var H = 0.04, NMAX = 12;
  // Each density is sampled on x0 + i H and has a known mean, variance, kurtosis.
  function grid(lo, hi, f) { var o = [], t = 0; for (var x = lo; x <= hi + 1e-9; x += H) { var v = f(x); o.push(v); t += v; } return { lo: lo, y: o.map(function (v) { return v / (t * H); }) }; }
  var K = {
    uniform: { label: "uniform", g: grid(-1, 1, function () { return 1; }) },
    expo: { label: "exponential", g: grid(0, 18, function (x) { return Math.exp(-x); }) },
    split: { label: "two narrow humps", g: grid(-1.6, 1.6, function (x) { return S.npdf(x, -1, 0.14) + S.npdf(x, 1, 0.14); }) },
    loud: { label: "one loud \u00b1 term + small ones (fails)", g: grid(-1.6, 1.6, function (x) { return S.npdf(x, -1, 0.14) + S.npdf(x, 1, 0.14); }), small: grid(-0.2, 0.2, function () { return 1; }) },
  };
  function stats(g) {
    var m = 0, v = 0, k = 0;
    g.y.forEach(function (p, i) { m += (g.lo + i * H) * p * H; });
    g.y.forEach(function (p, i) { var q = g.lo + i * H - m; v += q * q * p * H; k += q * q * q * q * p * H; });
    return { m: m, v: v, k: k / (v * v) - 3 };
  }
  function conv(a, b) {
    var n = a.y.length + b.y.length - 1, o = new Array(n).fill(0);
    for (var i = 0; i < a.y.length; i++) for (var j = 0; j < b.y.length; j++) o[i + j] += a.y[i] * b.y[j] * H;
    return { lo: a.lo + b.lo, y: o };
  }

  LA.create({
    el: host,
    fps: 1.2,
    height: function (p, w) { return w < 520 ? 420 : 290; },
    params: [{ id: "kind", label: "each term X\u1d62", value: "expo", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) }],
    init: function (p) { var g = K[p.kind].g, q = stats(g); return { n: 1, g: g, q: q, k: [q.k] }; },
    done: function (s) { return s.n >= NMAX; },
    step: function (s, p) { s.g = conv(s.g, K[p.kind].small || K[p.kind].g); s.n++; s.q = stats(s.g); s.k.push(s.q.k); },
    label: function (s) { return "sum of N = " + s.n + (s.n === 1 ? " term" : " independent terms"); },
    detail: function (s) { return "normalised kurtosis of the sum = " + S.f(s.q.k, 3) + "   (0 for a normal variable)"; },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, w1 = narrow ? d.w - 50 : d.w * 0.6 - 40;
      var P = S.plot(ctx, { x: 36, y: 34, w: w1, h: 210 }, [-4, 4, 0, 0.9], C, { title: "", xt: [-4, -2, 0, 2, 4], yt: [0.2, 0.4, 0.6, 0.8] });
      S.legend(ctx, [["standardised sum", C.blue], ["normal (0, 1)", C.orange, [5, 3]]], 36, 14, C);
      var sd = Math.sqrt(s.q.v), xs = s.g.y.map(function (_, i) { return (s.g.lo + i * H - s.q.m) / sd; }), ys = s.g.y.map(function (v) { return v * sd; });
      S.line(ctx, P, [xs[0]].concat(xs, [xs[xs.length - 1]]), [0].concat(ys, [0]), C.blue, 2.4);
      S.fn(ctx, P, function (x) { return S.npdf(x, 0, 1); }, C.orange, 2, [5, 3]);
      var bx = narrow ? 42 : w1 + 86, bw = d.w - bx - 14, by = narrow ? 312 : 46, bh = narrow ? 70 : 198;
      var hi = Math.max(0.5, s.k[0]), lo = Math.min(-0.5, s.k[0]);
      var Q = S.plot(ctx, { x: bx, y: by, w: bw, h: bh }, [0.5, NMAX + 0.5, lo * 1.15, hi * 1.15], C, { title: "kurtosis against N", zero: true, xt: [1, 4, 8, 12], yt: [s.k[0] > 1 ? 6 : s.k[0] > -1.3 ? -1 : -1.5] });
      s.k.forEach(function (v, i) { S.dot(ctx, Q.X(i + 1), Q.Y(v), 4, C.green); });
    },
  });
})();
