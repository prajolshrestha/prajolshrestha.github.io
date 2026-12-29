/*
 * SSP 3.2.1: estimating a two-dimensional mean. Each dart is one estimate from
 * N noisy observations, scaled by lambda. Shrinking towards the origin trades
 * bias for variance; the best lambda depends on the unknown target itself.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-darts");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var T = [1.2, 0.9], M2 = T[0] * T[0] + T[1] * T[1], R0 = -1.4, R1 = 3.4; // sigma = 2 per component

  function mse(l, n) { return { v: (l * l * 2 * 4) / n, b: (l - 1) * (l - 1) * M2 }; }

  LA.create({
    el: host,
    fps: 14,
    height: function (p, w) { return w < 520 ? w + 190 : 370; },
    params: [
      { id: "l", label: "scaling \u03bb", min: 0, max: 1.4, step: 0.02, value: 1 },
      { id: "n", label: "observations N", min: 1, max: 40, step: 1, value: 6 },
    ],
    init: function () { return { r: S.rng(29), x: [], a: [0, 0], q: 0 }; },
    done: function (s) { return s.x.length >= 600; },
    step: function (s, p) {
      var k = s.x.length < 12 ? 1 : 5;
      for (var i = 0; i < k; i++) {
        var sd = 2 / Math.sqrt(p.n), e = [p.l * (T[0] + sd * S.gauss(s.r)), p.l * (T[1] + sd * S.gauss(s.r))];
        s.x.push(e);
        s.a[0] += e[0]; s.a[1] += e[1];
        s.q += Math.pow(e[0] - T[0], 2) + Math.pow(e[1] - T[1], 2);
      }
    },
    label: function (s) { var n = s.x.length; return n + (n === 1 ? " estimate" : " estimates") + (n > 1 ? ", measured mean square error " + (s.q / n).toFixed(2) : ""); },
    detail: function (s, p) { var m = mse(p.l, p.n); return "theory: variance " + m.v.toFixed(2) + " + bias\u00b2 " + m.b.toFixed(2) + " = " + (m.v + m.b).toFixed(2) + "     best \u03bb = " + (M2 / (M2 + 8 / p.n)).toFixed(2); },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, side = narrow ? d.w - 50 : 310;
      var P = S.plot(ctx, { x: 34, y: 28, w: side, h: side }, [R0, R1, R0, R1], C, { xt: [-1, 0, 1, 2, 3], yt: [-1, 0, 1, 2, 3], title: "estimates around the true value" });
      S.clip(ctx, P, function () {
        [0.5, 1, 1.5, 2].forEach(function (r) { ctx.strokeStyle = C.muted; ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(P.X(T[0]), P.Y(T[1]), P.X(r) - P.X(0), 0, 2 * Math.PI); ctx.stroke(); });
        ctx.globalAlpha = 1;
        s.x.forEach(function (e, i) { S.dot(ctx, P.X(e[0]), P.Y(e[1]), 2.6, C.blue, i > s.x.length - 4 ? 1 : 0.4); });
        S.dot(ctx, P.X(T[0]), P.Y(T[1]), 5, C.green);
        var n = s.x.length;
        if (n > 5) {
          var m = [s.a[0] / n, s.a[1] / n];
          S.arrow(ctx, P.X(T[0]), P.Y(T[1]), P.X(m[0]), P.Y(m[1]), C.orange, 3);
          S.dot(ctx, P.X(m[0]), P.Y(m[1]), 4, C.orange);
        }
      });
      var bx = narrow ? 34 : side + 82, by = narrow ? side + 88 : 58, ym = Math.max(2.8, Math.min(9, 8 / p.n * 1.6));
      var Q = S.plot(ctx, { x: bx, y: by, w: d.w - bx - 12, h: narrow ? 90 : 250 }, [0, 1.4, 0, ym], C, { xt: [0, 0.5, 1], yt: [1, 2, 4, 8].filter(function (v) { return v < ym; }), xl: "\u03bb" });
      S.legend(ctx, narrow ? [["variance", C.blue], ["bias\u00b2", C.orange], ["sum = MSE", C.violet]] : [["variance", C.blue], ["bias\u00b2", C.orange], ["MSE", C.violet]], bx, by - 16, C, 9);
      S.fn(ctx, Q, function (l) { return mse(l, p.n).v; }, C.blue, 1.8);
      S.fn(ctx, Q, function (l) { return mse(l, p.n).b; }, C.orange, 1.8);
      S.fn(ctx, Q, function (l) { var m = mse(l, p.n); return m.v + m.b; }, C.violet, 2.6);
      var m = mse(p.l, p.n);
      S.vline(ctx, Q, p.l, C.muted, 1, [4, 3]);
      if (m.v + m.b < ym) S.dot(ctx, Q.X(p.l), Q.Y(m.v + m.b), 5, C.violet);
    },
  });
})();
