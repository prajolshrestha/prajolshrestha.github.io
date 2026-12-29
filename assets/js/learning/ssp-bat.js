/*
 * SSP 2.6.8: echolocation by cross-correlation. The bat's call travels to the
 * moth and back; the recording hides the echo in noise. Sliding a copy of the
 * call along the recording gives a peak at the travel time.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-bat");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  // 100 kHz sampling; a 1.6 ms sweep from 45 kHz down to 15 kHz.
  var FS = 100, L = 160, N = 1400, C0 = 0.343; // kHz, samples, samples, m per ms
  var call = [];
  for (var i = 0; i < L; i++) {
    var t = i / FS, T = L / FS;
    call.push(Math.sin(2 * Math.PI * (45 * t - (30 / (2 * T)) * t * t)) * Math.sin((Math.PI * i) / L));
  }
  var E = call.reduce(function (a, v) { return a + v * v; }, 0);

  LA.create({
    el: host,
    fps: 30,
    height: function () { return 430; },
    params: [
      { id: "d", label: "distance to the moth (m)", min: 0.5, max: 2, step: 0.05, value: 1.3 },
      { id: "n", label: "noise level", min: 0, max: 1.6, step: 0.1, value: 0.7 },
    ],
    init: function (p) {
      var r = S.rng(77), k0 = Math.round((2 * p.d / C0) * FS), y = [], c = [];
      for (var k = 0; k < N; k++) y.push((k >= k0 && k < k0 + L ? 0.6 * call[k - k0] : 0) + p.n * S.gauss(r));
      for (var q = 0; q <= N - L; q++) { var a = 0; for (var i = 0; i < L; i++) a += y[q + i] * call[i]; c.push(a / E); }
      return { k: 0, y: y, c: c, k0: k0, W: N - L, u: 0 };
    },
    done: function (s) { return s.k >= s.W + 20; },
    step: function (s) { s.k += 8; s.u += 0.5; },
    label: function (s) {
      if (s.k < s.W) return "listening and correlating, lag " + (Math.min(s.k, s.W) / FS).toFixed(1) + " ms";
      var b = s.c.indexOf(Math.max.apply(null, s.c));
      if (Math.abs(b - s.k0) > 3) return "the noise won: the highest peak, at " + (b / FS).toFixed(2) + " ms, is not the echo";
      return "peak at " + (b / FS).toFixed(2) + " ms: the moth is " + ((b / FS) * C0 / 2).toFixed(3) + " m away";
    },
    detail: function (s, p) { return "distance = speed \u00b7 delay / 2 = 343 m/s \u00b7 " + (s.k0 / FS).toFixed(2) + " ms / 2 = " + ((s.k0 / FS) * C0 / 2).toFixed(3) + " m (true delay)"; },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 46, x0 = 34, bx = 44, mx = bx + 60 + ((d.w - 160) * p.d) / 2, y = 52;
      // Wavefront: out to the moth, then back, on the same time axis as the lag.
      var u = Math.min(1, s.k / s.k0), out = u < 0.5, px = out ? bx + (mx - bx) * u * 2 : mx - (mx - bx) * (u - 0.5) * 2;
      S.bat(ctx, bx, y, 1.15, s.u, C, 1);
      ctx.fillStyle = C.muted;
      [-1, 1].forEach(function (q) { ctx.beginPath(); ctx.ellipse(mx + 1, y + q * 5, 6, 4 + Math.sin(s.u * 2), q * 0.6, 0, 2 * Math.PI); ctx.fill(); });
      S.dot(ctx, mx, y, 3, C.ink);
      if (s.k < s.k0) for (var j = 0; j < 4; j++) {
        ctx.strokeStyle = out ? C.blue : C.orange;
        ctx.globalAlpha = 1 - j * 0.22;
        ctx.lineWidth = 2;
        ctx.beginPath();
        var c0 = out ? px - 8 * j : px + 8 * j, a = out ? 0 : Math.PI;
        ctx.arc(c0 - (out ? 26 : -26), y, 26, a - 0.55, a + 0.55);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      S.text(ctx, p.d.toFixed(2) + " m", (bx + mx) / 2, y + 34, C.muted, 11, "center");
      var P = S.plot(ctx, { x: x0, y: 124, w: w, h: 100 }, [0, N / FS, -3, 3], C, { title: "what the ears record, y[k]", xt: [0, 2, 4, 6, 8, 10, 12, 14] });
      var n = Math.min(N, s.k + L), ts = s.y.map(function (_, k) { return k / FS; });
      S.line(ctx, P, ts.slice(0, n), s.y.slice(0, n), C.muted, 0.9);
      if (s.k < s.W) S.line(ctx, P, call.map(function (_, i) { return (s.k + i) / FS; }), call.map(function (v) { return 1.6 * v; }), C.blue, 1.6);
      else S.line(ctx, P, call.map(function (_, i) { return (s.k0 + i) / FS; }), call.map(function (v) { return 0.6 * v; }), C.orange, 1.8);
      var Q = S.plot(ctx, { x: x0, y: 278, w: w, h: 112 }, [0, N / FS, -0.8, 1], C, { title: "correlation with the call", zero: true, xt: [0, 2, 4, 6, 8, 10, 12, 14], yt: [0.5], xl: "lag in ms" });
      var m = Math.min(s.k, s.W);
      S.line(ctx, Q, ts.slice(0, m), s.c.slice(0, m), C.green, 1.4);
      if (s.k >= s.W) {
        var b = s.c.indexOf(Math.max.apply(null, s.c));
        S.dot(ctx, Q.X(b / FS), Q.Y(s.c[b]), 5, C.orange);
        S.text(ctx, "peak", Q.X(b / FS) + 9, Q.Y(s.c[b]) - 2, C.ink, 11, "left", true);
      }
    },
  });
})();
