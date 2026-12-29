/*
 * SSP 2.6.9: one process, three views. The poles of an AR(2) process sit at
 * radius r and angle Omega0; the sample path, the autocorrelation and the PSD
 * change together. Everything is scaled to unit power, so the area under the
 * PSD divided by 2 pi stays 1.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-acfpsd");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var N = 160, LAGS = 40;

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.2,
    height: function (p, w) { return w < 520 ? 510 : 340; },
    params: [
      { id: "r", label: "pole radius r (memory)", min: 0, max: 0.97, step: 0.01, value: 0.9 },
      { id: "w", label: "pole angle \u03a9\u2080 / \u03c0", min: 0, max: 1, step: 0.05, value: 0.25 },
    ],
    init: function (p) {
      var a1 = 2 * p.r * Math.cos(Math.PI * p.w), a2 = -p.r * p.r;
      // Yule-Walker for unit power: R[0] = 1, R[1] = a1 / (1 - a2).
      var R = [1, a1 / (1 - a2)];
      for (var q = 2; q <= LAGS; q++) R.push(a1 * R[q - 1] + a2 * R[q - 2]);
      var g = 1 - a1 * R[1] - a2 * R[2], s = { t: 0, a1: a1, a2: a2, R: R, g: g, x: [0, 0], r: S.rng(8), k: 0 };
      for (var k = 0; k < N + 300; k++) push(s);
      s.x = s.x.slice(-N);
      return s;
    },
    frame: function (s) { var want = Math.floor(s.t * 24); while (s.k < want) { push(s); s.k++; } if (s.x.length > N) s.x = s.x.slice(-N); },
    label: function (s, p) { return p.r < 0.05 ? "no memory: white noise, flat spectrum" : p.w === 0 ? "slow wander: low-pass spectrum" : p.w === 1 ? "fast flicker: high-pass spectrum" : "a noisy rhythm: the spectrum peaks near \u03a9\u2080"; },
    detail: function (s) {
      var t = 0, m = 400;
      for (var i = 0; i < m; i++) t += psd(s, (Math.PI * (i + 0.5)) / m) / m;
      return "R[0] = 1 = area under S / 2\u03c0: " + t.toFixed(3) + "     R[1] = " + S.f(s.R[1], 2) + "     largest S = " + mx(s).toFixed(1);
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, w = d.w - 46, hw = narrow ? w : (w - 50) / 2;
      var P = S.plot(ctx, { x: 32, y: 30, w: w, h: 100 }, [0, N - 1, -3.4, 3.4], C, { title: "sample function x[k]", zero: true, yt: [-2, 2] });
      S.line(ctx, P, null, s.x, C.blue, 1.6);
      var Q = S.plot(ctx, { x: 32, y: 186, w: hw, h: 118 }, [-LAGS / 2 - 0.5, LAGS / 2 + 0.5, -1.1, 1.15], C, { title: "autocorrelation R[\u03ba]", zero: true, xt: [-20, -10, 0, 10, 20], yt: [-1, 1] });
      var xs = [], ys = [];
      for (var q = -LAGS / 2; q <= LAGS / 2; q++) { xs.push(q); ys.push(s.R[Math.abs(q)]); }
      S.stems(ctx, Q, xs, ys, C.violet, 2);
      var top = Math.max(2.5, mx(s) * 1.1);
      var T = S.plot(ctx, { x: narrow ? 32 : 32 + hw + 50, y: narrow ? 360 : 186, w: hw, h: 118 }, [-1, 1, 0, top], C, { title: "power spectral density S(\u03a9)", xt: [-1, -0.5, 0, 0.5, 1], xf: S.pi, yt: [1, Math.round(top * 0.75)].filter(function (v, i) { return i === 0 || v > 1; }) });
      function g(x) { return psd(s, Math.PI * x); }
      S.area(ctx, T, g, -1, 1, C.orangeFill, 1);
      S.fn(ctx, T, g, C.orange, 2.2, null, 400);
    },
  });
  function push(s) { var n = s.x.length; s.x.push(s.a1 * s.x[n - 1] + s.a2 * s.x[n - 2] + Math.sqrt(s.g) * S.gauss(s.r)); }
  function psd(s, w) {
    var re = 1 - s.a1 * Math.cos(w) - s.a2 * Math.cos(2 * w), im = s.a1 * Math.sin(w) + s.a2 * Math.sin(2 * w);
    return s.g / (re * re + im * im);
  }
  function mx(s) { var m = 0; for (var i = 0; i <= 400; i++) m = Math.max(m, psd(s, (Math.PI * i) / 400)); return m; }
})();
