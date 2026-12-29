/*
 * SSP 3.3.1: a receiver deciding between two symbols. Each received value is
 * compared with the crossing point of the two weighted likelihoods (MAP) and
 * with the midpoint 1/2 (ML); wrong decisions are counted for both.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-mapbit");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;

  LA.create({
    el: host,
    fps: 6,
    height: function () { return 340; },
    params: [
      { id: "p", label: "P(\u03a6 = 0)", min: 0.05, max: 0.95, step: 0.05, value: 0.2 },
      { id: "s", label: "noise \u03c3", min: 0.2, max: 1, step: 0.05, value: 0.5 },
    ],
    init: function (p) { return { r: S.rng(71), n: 0, map: 0, ml: 0, last: [], x0: 0.5 + p.s * p.s * Math.log(p.p / (1 - p.p)) }; },
    done: function (s) { return s.n >= 20000; },
    step: function (s, p) {
      var k = s.n < 20 ? 1 : Math.ceil(s.n * 0.1);
      for (var i = 0; i < k; i++) {
        var b = s.r() < p.p ? 0 : 1, x = b + p.s * S.gauss(s.r);
        s.n++;
        if ((x > s.x0 ? 1 : 0) !== b) s.map++;
        if ((x > 0.5 ? 1 : 0) !== b) s.ml++;
        s.last.push([x, b]);
      }
      s.last = s.last.slice(-60);
    },
    label: function (s) { return s.n + " symbols:  MAP errors " + pc(s.map, s.n) + ",  ML errors " + pc(s.ml, s.n); },
    detail: function (s, p) {
      function err(t) { return p.p * (1 - S.ncdf(t / p.s)) + (1 - p.p) * S.ncdf((t - 1) / p.s); }
      return "threshold x\u2080 = 1/2 + \u03c3\u00b2 ln(P(0)/P(1)) = " + S.f(s.x0, 2) + "     theory: MAP " + (100 * err(s.x0)).toFixed(1) + " %, ML " + (100 * err(0.5)).toFixed(1) + " %";
    },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 46, a = -2, b = 3, m = 0.44 / p.s * Math.max(p.p, 1 - p.p);
      var P = S.plot(ctx, { x: 32, y: 40, w: w, h: 180 }, [a, b, 0, m], C, { xt: [-2, -1, 0, 1, 2, 3], xl: "received value x" });
      function f0(x) { return p.p * S.npdf(x, 0, p.s); }
      function f1(x) { return (1 - p.p) * S.npdf(x, 1, p.s); }
      S.legend(ctx, d.w < 520 ? [["\u03a6 = 0", C.blue], ["\u03a6 = 1", C.orange], ["MAP", C.green], ["ML", C.muted, [4, 3]]] : [["P(0) f(x | 0)", C.blue], ["P(1) f(x | 1)", C.orange], ["MAP threshold", C.green], ["ML threshold", C.muted, [4, 3]]], 32, 16, C, 10);
      var t = Math.max(a, Math.min(b, s.x0));
      S.area(ctx, P, f0, t, b, C.blue, 0.3);
      S.area(ctx, P, f1, a, t, C.orange, 0.3);
      S.fn(ctx, P, f0, C.blue, 2.2);
      S.fn(ctx, P, f1, C.orange, 2.2);
      S.vline(ctx, P, 0.5, C.muted, 1.6, [4, 3]);
      if (s.x0 > a && s.x0 < b) S.vline(ctx, P, s.x0, C.green, 2.6);
      S.text(ctx, "sent 0", 32, 272, C.muted, 10);
      S.text(ctx, "sent 1", 32, 304, C.muted, 10);
      s.last.forEach(function (q, i) {
        if (q[0] < a + 0.4 || q[0] > b) return;
        var wrong = (q[0] > s.x0 ? 1 : 0) !== q[1], y = q[1] ? 304 : 272, x = P.X(q[0]), al = 0.3 + (0.7 * i) / s.last.length;
        if (!wrong) { S.dot(ctx, x, y, 4, q[1] ? C.orange : C.blue, al); return; }
        ctx.globalAlpha = al;
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x - 4, y + 4); ctx.lineTo(x + 4, y - 4);
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
      S.text(ctx, "\u00d7 = decided wrongly by MAP", 32 + w, 330, C.muted, 10, "right");
    },
  });
  function pc(a, n) { return n ? ((100 * a) / n).toFixed(1) + " %" : "\u2013"; }
})();
