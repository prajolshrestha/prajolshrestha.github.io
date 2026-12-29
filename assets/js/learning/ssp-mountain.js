/*
 * SSP 3.2.3: the likelihood of a normal model as a mountain over the two
 * unknown parameters. Each observation reshapes it; the summit is the ML
 * estimate, and the mountain narrows around the true pair.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-mountain");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var M = 1, SD = 1.5, G = 44, A = [-2.5, 4.5], B = [0.3, 3.5];

  LA.create({
    el: host,
    fps: 2,
    height: function (p, w) { return w < 520 ? w + 200 : 380; },
    params: [{ id: "seed", label: "which data", min: 1, max: 20, step: 1, value: 5 }],
    init: function (p) { var s = { r: S.rng(300 + p.seed), x: [] }; add(s); add(s); return s; },
    done: function (s) { return s.x.length >= 200; },
    step: function (s) { var k = s.x.length < 10 ? 1 : Math.ceil(s.x.length / 8); while (k--) add(s); },
    label: function (s) { return "N = " + s.x.length + " observations"; },
    detail: function (s) { return "summit: mean " + S.f(s.m, 2) + ", standard deviation " + Math.sqrt(s.v).toFixed(2) + "     truth: 1.00 and 1.50"; },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, side = narrow ? d.w - 50 : 310, n = s.x.length;
      var P = S.plot(ctx, { x: 34, y: 34, w: side, h: side }, [A[0], A[1], B[0], B[1]], C, { title: "likelihood over (mean, \u03c3)", xt: [-2, 0, 2, 4], yt: [1, 2, 3], xl: "mean" });
      function ll(m, sd) { return -n * Math.log(sd) - (n * (s.v + (s.m - m) * (s.m - m))) / (2 * sd * sd); }
      var top = ll(s.m, Math.sqrt(s.v)), q = side / G;
      ctx.fillStyle = C.blue;
      for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) {
        var u = Math.exp(ll(A[0] + ((i + 0.5) / G) * (A[1] - A[0]), B[0] + ((j + 0.5) / G) * (B[1] - B[0])) - top);
        if (u < 0.01) continue;
        ctx.globalAlpha = 0.08 + 0.85 * Math.min(1, u);
        ctx.fillRect(P.b.x + i * q, P.b.y + side - (j + 1) * q, q + 0.4, q + 0.4);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 2.4;
      [[-7, 0, 7, 0], [0, -7, 0, 7]].forEach(function (e) { ctx.beginPath(); ctx.moveTo(P.X(M) + e[0], P.Y(SD) + e[1]); ctx.lineTo(P.X(M) + e[2], P.Y(SD) + e[3]); ctx.stroke(); });
      S.dot(ctx, P.X(s.m), P.Y(Math.max(B[0], Math.sqrt(s.v))), 5, C.orange);
      S.legend(ctx, [["summit (ML)", C.orange], ["truth", C.green]], 34, 34 + side + 24, C);
      var bx = narrow ? 34 : side + 82, by = narrow ? side + 112 : 34;
      var Q = S.plot(ctx, { x: bx, y: by, w: d.w - bx - 12, h: narrow ? 60 : 280 }, [-4, 6, 0, 0.62], C, { title: narrow ? "" : "the observations and the fitted density", xt: [-3, 0, 3, 6], yt: [0.2, 0.4] });
      S.fn(ctx, Q, function (x) { return S.npdf(x, M, SD); }, C.green, 1.8, [5, 4]);
      S.fn(ctx, Q, function (x) { return S.npdf(x, s.m, Math.sqrt(s.v)); }, C.orange, 2.4);
      s.x.forEach(function (x) { if (x > -4 && x < 6) S.dot(ctx, Q.X(x), Q.Y(0) - 4, 3, C.blue, 0.5); });
    },
  });
  function add(s) {
    s.x.push(M + SD * S.gauss(s.r));
    var n = s.x.length;
    s.m = s.x.reduce(function (a, v) { return a + v; }, 0) / n;
    s.v = Math.max(1e-3, s.x.reduce(function (a, v) { return a + (v - s.m) * (v - s.m); }, 0) / n);
  }
})();
