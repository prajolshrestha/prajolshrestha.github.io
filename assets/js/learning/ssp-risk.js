/*
 * SSP 3.3: one posterior, three ways of paying for mistakes. The candidate
 * estimate sweeps across; its expected cost is the risk. The hit-or-miss cost
 * picks the mode, the absolute cost the median, the squared cost the mean.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-risk");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var H = 0.02, XS = [], F = [], t = 0, X1 = 8;
  for (var x = H / 2; x < X1; x += H) { var v = x * x * Math.exp(-1.6 * x); XS.push(x); F.push(v); t += v * H; }
  F = F.map(function (v) { return v / t; });
  var K = {
    sq: { label: "squared error \u2192 mean", c: function (e) { return e * e; }, max: 4, name: "the mean" },
    ab: { label: "absolute error \u2192 median", c: function (e) { return Math.abs(e); }, max: 3, name: "the median" },
    hm: { label: "hit or miss \u2192 mode", c: function (e) { return Math.abs(e) < 0.12 ? 0 : 1; }, max: 1.15, name: "close to the mode" },
  };
  function risk(c, a) { var r = 0; for (var i = 0; i < XS.length; i++) r += c(a - XS[i]) * F[i] * H; return r; }

  LA.create({
    el: host,
    fps: 16,
    height: function () { return 390; },
    params: [{ id: "k", label: "cost of a mistake", value: "sq", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) }],
    init: function (p) {
      var r = [], b = 0;
      for (var a = 0.1; a <= 5; a += 0.05) { r.push([a, risk(K[p.k].c, a)]); if (r[r.length - 1][1] < r[b][1]) b = r.length - 1; }
      return { r: r, b: b, i: 0 };
    },
    done: function (s) { return s.i >= s.r.length - 1; },
    step: function (s) { s.i++; },
    label: function (s, p) { return s.i >= s.r.length - 1 ? "smallest risk at " + s.r[s.b][0].toFixed(2) + ": " + K[p.k].name : "trying the estimate " + s.r[s.i][0].toFixed(2); },
    detail: function (s) { return "risk of this estimate = " + s.r[s.i][1].toFixed(2) + "     mode 1.25, median " + med().toFixed(2) + ", mean 1.87"; },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 50, k = K[p.k], a = s.r[s.i][0];
      var P = S.plot(ctx, { x: 38, y: 34, w: w, h: 150 }, [0, 5, 0, 0.55], C, { xt: [0, 1, 2, 3, 4, 5], yt: [0.2, 0.4] });
      S.legend(ctx, [["posterior density", C.blue], ["cost for this estimate", C.orange, [5, 4]]], 38, 14, C);
      function f(x) { return 2.048 * x * x * Math.exp(-1.6 * x); }
      S.area(ctx, P, f, 0.02, 5, C.blueFill, 1);
      S.fn(ctx, P, f, C.blue, 2.2, null, 240);
      S.fn(ctx, P, function (x) { return (k.c(a - x) / k.max) * 0.5; }, C.orange, 1.8, [5, 4], 500);
      S.vline(ctx, P, a, C.orange, 2.4);
      var top = Math.min(k.max * 1.6, Math.max.apply(null, s.r.map(function (q) { return q[1]; }))) * 1.05, lo = p.k === "hm" ? 0.7 : 0;
      var Q = S.plot(ctx, { x: 38, y: 244, w: w, h: 110 }, [0, 5, lo, top], C, { title: "risk of each estimate", xt: [0, 1, 2, 3, 4, 5], yt: p.k === "hm" ? [0.8, 1] : [1, 2, 4].filter(function (v) { return v < top; }) });
      S.line(ctx, Q, s.r.slice(0, s.i + 1).map(function (q) { return q[0]; }), s.r.slice(0, s.i + 1).map(function (q) { return q[1]; }), C.violet, 2.4);
      if (s.i >= s.b) {
        S.vline(ctx, Q, s.r[s.b][0], C.green, 1.6, [4, 3]);
        S.dot(ctx, Q.X(s.r[s.b][0]), Q.Y(s.r[s.b][1]), 5, C.green);
        S.vline(ctx, P, s.r[s.b][0], C.green, 1.6, [4, 3]);
      }
    },
  });
  function med() { var c = 0; for (var i = 0; i < F.length; i++) { c += F[i] * H; if (c >= 0.5) return XS[i]; } return 0; }
})();
