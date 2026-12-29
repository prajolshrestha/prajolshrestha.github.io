/*
 * SSP 2.6.8: a sinusoid of power 0.5 under white noise of power 10 (-13 dB).
 * It is invisible in the recording, but the noise only reaches lag 0 of the
 * autocorrelation, so a long enough average uncovers the periodic part.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-tone");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var LAGS = 100, PER = 25;

  LA.create({
    el: host,
    fps: 6,
    height: function () { return 360; },
    params: [{ id: "sn", label: "noise variance", min: 0, max: 16, step: 1, value: 10 }],
    init: function (p) {
      var s = { r: S.rng(99), y: [], a: new Array(LAGS + 1).fill(0), n: 0 };
      grow(s, p, 200);
      return s;
    },
    done: function (s) { return s.n >= 200000; },
    step: function (s, p) { grow(s, p, Math.min(12000, Math.round(s.n * 0.16))); },
    label: function (s) { return "averaged over M = " + (s.n - LAGS).toLocaleString("en-US") + " samples"; },
    detail: function (s, p) {
      var R = s.a.map(function (v) { return v / (s.n - LAGS); });
      return "R[0] = " + R[0].toFixed(2) + " (signal 0.5 + noise " + p.sn + ")     R[" + PER + "] = " + S.f(R[PER], 2) + " (theory 0.50)     R[" + 3 * PER + "] = " + S.f(R[3 * PER], 2) + " (theory 0.50)";
    },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 46, first = s.y0, R = s.a.map(function (v) { return v / (s.n - LAGS); });
      var P = S.plot(ctx, { x: 32, y: 30, w: w, h: 110 }, [0, 200, -13, 13], C, { title: "200 samples of the recording, with the hidden tone", xt: [0, 50, 100, 150, 200], yt: [-10, 0, 10] });
      S.line(ctx, P, null, first, C.muted, 1);
      S.line(ctx, P, null, first.map(function (_, k) { return Math.cos((2 * Math.PI * k) / PER + 0.7); }), C.orange, 2.2);
      var Q = S.plot(ctx, { x: 32, y: 196, w: w, h: 130 }, [0, LAGS, -1.5, 1.5], C, { title: "measured autocorrelation (lag 0 runs off the top)", zero: true, xt: [0, 25, 50, 75, 100], yt: [-1, 1], xl: "lag \u03ba" });
      var th = R.map(function (_, q) { return 0.5 * Math.cos((2 * Math.PI * q) / PER); });
      S.line(ctx, Q, null, th, C.orange, 1.8, [5, 4]);
      S.line(ctx, Q, null, R, C.blue, 2);
    },
  });

  function grow(s, p, add) {
    var sd = Math.sqrt(p.sn), k0 = s.n;
    for (var i = 0; i < add; i++) { var k = k0 + i; s.y.push(Math.cos((2 * Math.PI * k) / PER + 0.7) + sd * S.gauss(s.r)); }
    s.n += add;
    if (!s.y0) s.y0 = s.y.slice(0, 200);
    // s.y keeps only the tail that later lags still need; off is its first index.
    var off = s.n - s.y.length;
    for (var j = Math.max(LAGS, k0); j < s.n; j++) { var v = s.y[j - off]; for (var q = 0; q <= LAGS; q++) s.a[q] += v * s.y[j - off - q]; }
    s.y = s.y.slice(-LAGS);
  }
})();
