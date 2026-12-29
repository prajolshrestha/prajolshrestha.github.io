/*
 * SSP 2.7: white noise through an unknown filter. The input-output correlation
 * settles on the impulse response, and the averaged periodogram of the output
 * settles on |H|^2. The filter is identified from noise alone.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-lti");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var B = 64, LAGS = 20, SHOW = 90;
  function seq(n, f) { var o = []; for (var i = 0; i < n; i++) o.push(f(i)); return o; }
  function unit(h) { var e = Math.sqrt(h.reduce(function (a, v) { return a + v * v; }, 0)); return h.map(function (v) { return v / e; }); }
  var K = {
    room: { label: "room: a direct path and two echoes", h: unit(seq(15, function (i) { return i === 0 ? 1 : i === 6 ? 0.65 : i === 13 ? -0.45 : 0; })) },
    avg: { label: "moving average", h: unit(seq(7, function () { return 1; })) },
    ring: { label: "resonator", h: unit(seq(20, function (i) { return Math.pow(0.88, i) * Math.cos(0.3 * Math.PI * i); })) },
  };

  LA.create({
    el: host,
    fps: 8,
    height: function (p, w) { return w < 520 ? 540 : 360; },
    params: [
      { id: "kind", label: "hidden filter", value: "room", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) },
      { id: "n", label: "extra noise at the output", min: 0, max: 2, step: 0.25, value: 0 },
    ],
    init: function () { return { r: S.rng(61), x: seq(40, function () { return 0; }), y: [], c: new Array(LAGS + 1).fill(0), S: new Array(B / 2 + 1).fill(0), n: 0, b: 0 }; },
    done: function (s) { return s.b >= 400; },
    step: function (s, p) {
      var h = K[p.kind].h, times = s.b < 6 ? 1 : Math.ceil(s.b / 8);
      for (var q = 0; q < times && s.b < 400; q++) {
        var seg = [];
        for (var i = 0; i < B; i++) {
          s.x.push(S.gauss(s.r));
          var n = s.x.length - 1, y = 0;
          for (var j = 0; j < h.length; j++) y += h[j] * s.x[n - j];
          y += p.n * S.gauss(s.r);
          for (var l = 0; l <= LAGS; l++) s.c[l] += y * s.x[n - l];
          s.n++;
          seg.push(y);
        }
        for (var f = 0; f <= B / 2; f++) {
          var re = 0, im = 0, w = (2 * Math.PI * f) / B;
          for (i = 0; i < B; i++) { re += seg[i] * Math.cos(w * i); im += seg[i] * Math.sin(w * i); }
          s.S[f] += (re * re + im * im) / B;
        }
        s.y = seg;
        s.b++;
        s.x = s.x.slice(-B - 40);
      }
    },
    label: function (s) { return s.b + (s.b === 1 ? " block" : " blocks") + " of 64 samples"; },
    detail: function (s, p) { return s.n ? "R_YX[0] = " + S.f(s.c[0] / s.n, 2) + " against h[0] = " + S.f(K[p.kind].h[0], 2) + (p.n ? "     the extra noise lifts the output PSD by " + (p.n * p.n).toFixed(2) + ", R_YX is unaffected" : "     nothing about the filter was assumed") : ""; },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, w = d.w - 46, hw = narrow ? w : (w - 50) / 2, h = K[p.kind].h;
      var P = S.plot(ctx, { x: 32, y: 30, w: hw, h: 80 }, [0, B - 1, -3.6, 3.6], C, { title: "in: white noise x[k]", zero: true });
      S.line(ctx, P, null, s.x.slice(-B), C.blue, 1.5);
      var Q = S.plot(ctx, { x: narrow ? 32 : 82 + hw, y: narrow ? 146 : 30, w: hw, h: 80 }, [0, B - 1, -3.6, 3.6], C, { title: "out: y[k]", zero: true });
      if (s.y.length) S.line(ctx, Q, null, s.y, C.green, 1.5);
      var y2 = narrow ? 268 : 172, R = S.plot(ctx, { x: 32, y: y2, w: hw, h: narrow ? 90 : 150 }, [-0.7, LAGS + 0.7, -0.75, 1.15], C, { title: "R_YX[\u03ba] (stems) and the true h[\u03ba] (rings)", zero: true, xt: [0, 5, 10, 15, 20], yt: [-0.5, 0.5, 1] });
      if (s.n) S.stems(ctx, R, null, s.c.map(function (v) { return v / s.n; }), C.violet, 2.6);
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 1.8;
      for (var l = 0; l <= LAGS; l++) { ctx.beginPath(); ctx.arc(R.X(l), R.Y(h[l] || 0), 5, 0, 2 * Math.PI); ctx.stroke(); }
      function H2(x) { var re = 0, im = 0; h.forEach(function (v, i) { re += v * Math.cos(Math.PI * x * i); im += v * Math.sin(Math.PI * x * i); }); return re * re + im * im + p.n * p.n; }
      var top = 0;
      for (var i = 0; i <= 100; i++) top = Math.max(top, H2(i / 100));
      top *= 1.25;
      var T = S.plot(ctx, { x: narrow ? 32 : 82 + hw, y: narrow ? 414 : y2, w: hw, h: narrow ? 90 : 150 }, [0, 1, 0, top], C, { title: p.n ? "output PSD and |H|\u00b2 + noise" : "output PSD and |H(\u03a9)|\u00b2", xt: [0, 0.5, 1], xf: S.pi, yt: [Math.max(1, Math.round(top / 2))] });
      if (s.b) S.line(ctx, T, s.S.map(function (_, f) { return f / (B / 2); }), s.S.map(function (v) { return v / s.b; }), C.violet, 2);
      S.fn(ctx, T, H2, C.orange, 2, [5, 4]);
    },
  });
})();
