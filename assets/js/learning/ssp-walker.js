/*
 * SSP 2.6.5: a walking humanoid makes cyclostationary signals. The vertical
 * acceleration at the hip has a different mean and spread at every phase of the
 * step, and the same ones again one step later. Folding the recording by the
 * step period shows both.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-walker");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var FS = 100, PER = 50, SHOW = 300; // 100 Hz, two steps per second

  // Mean and spread of the acceleration (m/s^2) at phase u of a step.
  function mean(u) { return -2.2 * Math.cos(2 * Math.PI * (u - 0.45)) + 6 * Math.exp(-Math.pow((u - 0.06) / 0.035, 2)); }
  function sd(u) { return 0.35 + 1.9 * Math.exp(-Math.pow((u - 0.08) / 0.06, 2)); }

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.25,
    height: function (p, w) { return w < 520 ? 480 : 410; },
    params: [{ id: "f", label: "fold the recording every \u2026 samples", min: 30, max: 70, step: 1, value: 50 }],
    init: function () { return { t: 0, r: S.rng(52), x: [], n: 0 }; },
    frame: function (s) {
      var want = Math.floor(s.t * FS * 0.7);
      while (s.n < want) { var u = (s.n % PER) / PER; s.x.push(mean(u) + sd(u) * S.gauss(s.r)); s.n++; }
      if (s.x.length > 6000) { s.x = s.x.slice(-6000); }
    },
    label: function (s, p) { return p.f === PER ? "folded by the step period: every phase has its own mean and spread" : "folded by the wrong period: the pattern smears out"; },
    detail: function (s, p) {
      var g = fold(s, p.f), b = 0;
      g.forEach(function (q, i) { if (q.sd > g[b].sd) b = i; });
      return s.n > 3 * p.f ? "largest spread at phase " + b + " of " + p.f + ": " + g[b].sd.toFixed(2) + " m/s\u00b2     two steps per second = " + PER + " samples per step at 100 Hz" : "recording at 100 Hz";
    },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 50, u = s.n / PER;
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4, 106.5);
      ctx.lineTo(d.w - 4, 106.5);
      ctx.stroke();
      // Ground marks move at walking speed: 22 units of the figure per step.
      for (var i = 0; i < 12; i++) { var gx = d.w - ((u * 22 * 1.25 + i * 70) % (12 * 70)); if (gx > 4) { ctx.beginPath(); ctx.moveTo(gx, 107); ctx.lineTo(gx - 6, 113); ctx.stroke(); } }
      S.humanoid(ctx, d.w / 2, 105, 1.25, u, C);
      var P = S.plot(ctx, { x: 36, y: 142, w: w, h: 90 }, [0, SHOW, -6, 9], C, { title: d.w < 520 ? "vertical hip acceleration (m/s\u00b2)" : "vertical acceleration at the hip, gravity removed (m/s\u00b2)", zero: true, yt: [-5, 5] });
      S.line(ctx, P, null, s.x.slice(-SHOW), C.blue, 1.4);
      var g = fold(s, p.f), Q = S.plot(ctx, { x: 36, y: 280, w: w, h: d.h - 280 - 38 }, [0, p.f, -6, 9], C, { title: "the same recording, folded: mean and \u00b1 one \u03c3", zero: true, xt: [0, 10, 20, 30, 40, 50, 60].filter(function (v) { return v < p.f; }), yt: [-5, 5], xl: "phase within the fold" });
      if (s.n < p.f) return;
      S.clip(ctx, Q, function () {
        ctx.fillStyle = C.orange;
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        g.forEach(function (q, i) { ctx.lineTo(Q.X(i), Q.Y(q.m + q.sd)); });
        g.slice().reverse().forEach(function (q, i) { ctx.lineTo(Q.X(p.f - 1 - i), Q.Y(q.m - q.sd)); });
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      S.line(ctx, Q, null, g.map(function (q) { return q.m; }), C.orange, 2.4);
    },
  });
  function fold(s, f) {
    var g = [], o = s.n - s.x.length, i;
    for (i = 0; i < f; i++) g.push({ n: 0, a: 0, b: 0 });
    s.x.forEach(function (v, k) { var q = g[(k + o) % f]; q.n++; q.a += v; q.b += v * v; });
    g.forEach(function (q) { q.m = q.n ? q.a / q.n : 0; q.sd = q.n > 1 ? Math.sqrt(Math.max(0, q.b / q.n - q.m * q.m)) : 0; });
    return g;
  }
})();
