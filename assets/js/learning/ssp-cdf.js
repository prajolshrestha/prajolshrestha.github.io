/*
 * SSP 2.2.1: samples arrive one by one. The histogram settles onto the pdf and
 * the staircase of the empirical distribution climbs onto the cdf.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ssp-cdf");
  if (!host || !window.LearningAnim || !window.SSP || host.__sspInit) return;
  host.__sspInit = true;
  var LA = window.LearningAnim, S = window.SSP;
  var D = {
    normal: { r: [-4, 4], ymax: 0.55, xt: [-4, -2, 0, 2, 4], draw: S.gauss, pdf: function (x) { return S.npdf(x, 0, 1); }, cdf: S.ncdf },
    uniform: { r: [-1, 3], ymax: 0.75, xt: [-1, 0, 1, 2, 3], draw: function (r) { return 2 * r(); }, pdf: function (x) { return x >= 0 && x <= 2 ? 0.5 : 0; }, cdf: function (x) { return Math.max(0, Math.min(1, x / 2)); } },
    expo: { nb: 33, r: [-0.6, 6], ymax: 1.15, xt: [0, 2, 4, 6], draw: function (r) { return -Math.log(1 - r()); }, pdf: function (x) { return x >= 0 ? Math.exp(-x) : 0; }, cdf: function (x) { return x > 0 ? 1 - Math.exp(-x) : 0; } },
    die: { r: [0, 7], ymax: 0.3, xt: [1, 2, 3, 4, 5, 6], draw: function (r) { return 1 + Math.floor(6 * r()); }, cdf: function (x) { return Math.max(0, Math.min(1, Math.floor(x) / 6)); } },
  };

  LA.create({
    el: host,
    fps: 8,
    height: function (p, w) { return w < 520 ? 430 : 270; },
    params: [
      { id: "kind", label: "distribution", value: "normal", choices: [
        { value: "normal", label: "normal (0, 1)" }, { value: "uniform", label: "uniform on [0, 2]" },
        { value: "expo", label: "exponential" }, { value: "die", label: "a fair die (discrete)" } ] },
    ],
    init: function () { return { r: S.rng(7), x: [], n: 0 }; },
    done: function (s) { return s.x.length >= 2000; },
    step: function (s, p) {
      var add = s.x.length < 12 ? 1 : Math.max(2, Math.round(s.x.length * 0.09));
      for (var i = 0; i < add && s.x.length < 2000; i++) s.x.push(D[p.kind].draw(s.r));
    },
    label: function (s) { return s.x.length + " samples"; },
    detail: function (s, p) {
      if (!s.x.length) return "";
      var a = p.kind === "die" ? 3 : p.kind === "normal" ? 1 : 1, c = s.x.filter(function (v) { return v <= a; }).length;
      return "share of samples \u2264 " + a + ":  " + c + " / " + s.x.length + " = " + (c / s.x.length).toFixed(3) + "     F(" + a + ") = " + D[p.kind].cdf(a).toFixed(3);
    },
    draw: function (ctx, s, p, C, d) {
      var K = D[p.kind], narrow = d.w < 520, gw = narrow ? d.w - 50 : (d.w - 90) / 2, gh = narrow ? 150 : 190;
      var die = p.kind === "die";
      var P = S.plot(ctx, { x: 38, y: 34, w: gw, h: gh }, [K.r[0], K.r[1], 0, K.ymax], C, { title: die ? "probability of each value" : "histogram \u2192 density f(x)", xt: K.xt, yt: die ? [0.1, 0.2, 0.3] : p.kind === "expo" ? [0.5, 1] : [0.2, 0.4] });
      if (die) {
        for (var v = 1; v <= 6; v++) {
          var share = s.x.length ? s.x.filter(function (u) { return u === v; }).length / s.x.length : 0;
          S.bars(ctx, P, v - 0.3, 0.6, [share], C.blue, 0.45);
          S.stems(ctx, P, [v], [1 / 6], C.orange, 4);
        }
      } else {
        var nb = K.nb || 32;
        S.bars(ctx, P, K.r[0], (K.r[1] - K.r[0]) / nb, S.hist(s.x, K.r[0], K.r[1], nb), C.blue, 0.45);
        S.fn(ctx, P, K.pdf, C.orange, 2.2, null, 400);
      }
      if (s.x.length < 40) s.x.forEach(function (u) { S.dot(ctx, P.X(u), P.Y(0) - 3, 2.5, C.blue); });
      var bx = narrow ? 38 : 38 + gw + 42, by = narrow ? 34 + gh + 60 : 34;
      var Q = S.plot(ctx, { x: bx, y: by, w: gw, h: gh }, [K.r[0], K.r[1], 0, 1.05], C, { title: "staircase \u2192 distribution F(x)", xt: K.xt, yt: [0.5, 1] });
      S.fn(ctx, Q, K.cdf, C.orange, 2.2, null, 700);
      if (s.x.length) {
        var q = s.x.slice().sort(function (a, b) { return a - b; }), xs = [K.r[0]], ys = [0], n = q.length;
        q.forEach(function (u, i) { xs.push(u, u); ys.push(i / n, (i + 1) / n); });
        xs.push(K.r[1]); ys.push(1);
        S.line(ctx, Q, xs, ys, C.blue, 1.6);
      }
    },
  });
})();
