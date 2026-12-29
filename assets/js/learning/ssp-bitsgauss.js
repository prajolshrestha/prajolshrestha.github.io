/*
 * SSP 2.6.3: a digital filter as a normal-maker. The input is a coin flip per
 * sample (+1 or -1); Y[k] = a Y[k-1] + sqrt(1 - a^2) X[k] adds up about
 * 1/(1 - a) of them, and the output histogram turns normal as a grows.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-bitsgauss");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var SHOW = 90, MAX = 6000;

  LA.create({
    el: host,
    fps: 12,
    height: function (p, w) { return w < 520 ? 470 : 300; },
    params: [{ id: "a", label: "filter memory a", min: 0, max: 0.95, step: 0.05, value: 0.9 }],
    init: function (p) {
      var s = { r: S.rng(3), x: [], y: [], h: [], n: 0, v: 0 };
      for (var i = 0; i < 80; i++) s.v = p.a * s.v + Math.sqrt(1 - p.a * p.a) * (s.r() < 0.5 ? -1 : 1);
      return s;
    },
    done: function (s) { return s.n >= MAX; },
    step: function (s, p) {
      var add = s.n < 60 ? 1 : Math.min(120, 2 + Math.floor(s.n / 40));
      for (var i = 0; i < add; i++) {
        var x = s.r() < 0.5 ? -1 : 1;
        s.v = p.a * s.v + Math.sqrt(1 - p.a * p.a) * x;
        s.x.push(x); s.y.push(s.v); s.h.push(s.v); s.n++;
      }
      s.x = s.x.slice(-SHOW); s.y = s.y.slice(-SHOW);
    },
    label: function (s) { return s.n + " samples"; },
    detail: function (s, p) {
      var k4 = 0, k2 = 0;
      s.h.forEach(function (v) { k2 += v * v; k4 += v * v * v * v; });
      var n = Math.max(1, s.n), a2 = p.a * p.a;
      return "variance " + (k2 / n).toFixed(2) + "     normalised kurtosis: measured " + S.f(s.n > 50 ? (k4 / n) / ((k2 / n) * (k2 / n)) - 3 : 0, 2) + ", theory " + S.f((-2 * (1 - a2)) / (1 + a2), 2) + ", normal 0";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, w1 = narrow ? d.w - 46 : d.w * 0.56 - 30;
      var P = S.plot(ctx, { x: 32, y: 30, w: w1, h: 80 }, [0, SHOW, -1.4, 1.4], C, { title: "input X[k]: coin flips", zero: true, yt: [-1, 1] });
      S.stems(ctx, P, null, s.x, C.orange, 1.6);
      var Q = S.plot(ctx, { x: 32, y: 150, w: w1, h: 120 }, [0, SHOW, -3.4, 3.4], C, { title: "output Y[k] of the filter", zero: true, yt: [-2, 2] });
      S.line(ctx, Q, null, s.y, C.blue, 1.8);
      var bx = narrow ? 32 : w1 + 74, by = narrow ? 322 : 30, bw = d.w - bx - 12, bh = narrow ? 110 : 238;
      var H = S.plot(ctx, { x: bx, y: by, w: bw, h: bh }, [-4, 4, 0, 0.75], C, { title: "histogram of Y", xt: [-3, 0, 3], yt: [0.2, 0.4, 0.6] });
      S.bars(ctx, H, -4, 0.2, S.hist(s.h, -4, 4, 40), C.blue, 0.5);
      S.fn(ctx, H, function (x) { return S.npdf(x, 0, 1); }, C.green, 2.2);
    },
  });
})();
