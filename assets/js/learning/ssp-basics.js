/*
 * SSP 2.0: mean, median, variance and standard deviation of eight measured
 * stopping positions, one at a time. Every squared deviation is drawn as a
 * square, so the variance is the average area and sigma the side of that square.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-basics");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var D = [4.8, 5.1, 4.9, 5.3, 5.0, 4.7, 5.2, 5.0];
  function stat(x) {
    var n = x.length, q = x.slice().sort(function (a, b) { return a - b; });
    var m = x.reduce(function (a, b) { return a + b; }, 0) / n;
    var v = x.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / n;
    return { n: n, m: m, v: v, sd: Math.sqrt(v), med: n % 2 ? q[(n - 1) / 2] : (q[n / 2 - 1] + q[n / 2]) / 2 };
  }

  LA.create({
    el: host,
    fps: 1.1,
    height: function () { return 330; },
    params: [{ id: "kind", label: "data", value: "ok", choices: [{ value: "ok", label: "eight stops" }, { value: "bad", label: "the last wheel sensor fails (9.0 m)" }] }],
    init: function (p) { var x = D.slice(); if (p.kind === "bad") x[7] = 9; return { x: x, n: 1 }; },
    done: function (s) { return s.n >= 8; },
    step: function (s) { s.n++; },
    label: function (s) { var t = stat(s.x.slice(0, s.n)); return s.n + (s.n === 1 ? " stop" : " stops") + ": mean " + t.m.toFixed(2) + " m, median " + t.med.toFixed(2) + " m"; },
    detail: function (s) { var t = stat(s.x.slice(0, s.n)); return "variance = average area = " + t.v.toFixed(3) + " m\u00b2     standard deviation = \u221a" + t.v.toFixed(3) + " = " + t.sd.toFixed(2) + " m"; },
    draw: function (ctx, s, p, C, d) {
      var x = s.x.slice(0, s.n), t = stat(x), bad = p.kind === "bad", w = d.w - 36;
      var P = S.plot(ctx, { x: 18, y: 34, w: w, h: 96 }, bad ? [4, 9.6, 0, 1] : [4.5, 5.5, 0, 1], C, { xt: bad ? [4, 5, 6, 7, 8, 9] : [4.6, 4.8, 5, 5.2, 5.4], title: d.w < 520 ? "where the unicycle stopped (m)" : "where the unicycle stopped, commanded distance 5 m (m)" });
      ctx.fillStyle = C.green; ctx.globalAlpha = 0.14;
      ctx.fillRect(P.X(t.m - t.sd), P.b.y, P.X(t.m + t.sd) - P.X(t.m - t.sd), P.b.h);
      ctx.globalAlpha = 1;
      S.vline(ctx, P, t.m, C.green, 2.4);
      S.vline(ctx, P, t.med, C.violet, 1.6, [4, 3]);
      var seen = {};
      x.forEach(function (v, i) {
        var k = seen[v] = (seen[v] || 0) + 1, X = P.X(v), Y = P.b.y + P.b.h - 8 - (k - 1) * 15;
        S.dot(ctx, X, Y, 5, i === s.n - 1 ? C.orange : C.blue);
      });
      S.uni(ctx, P.X(x[s.n - 1]), P.b.y + 42, 0.6, 0, C, 0);
      S.legend(ctx, d.w < 520 ? [["mean", C.green], ["median", C.violet, [4, 3]]] : [["mean", C.green], ["median", C.violet, [4, 3]]], 18, 164, C);
      // The squared deviations as real squares.
      var top = 196, cell = Math.min(62, (w - 8) / 9.4), mx = 0.0001;
      x.forEach(function (v) { mx = Math.max(mx, Math.abs(v - t.m)); });
      var k = (cell - 5) / Math.max(mx, bad ? 0 : 0.3), base = top + 74;
      S.text(ctx, "squared deviations from the mean", 18, top - 8, C.ink, 11, "left", true);
      x.forEach(function (v, i) {
        var a = Math.abs(v - t.m) * k, cx = 18 + (i + 0.5) * cell;
        ctx.fillStyle = i === s.n - 1 ? C.orange : C.blue; ctx.globalAlpha = 0.55;
        ctx.fillRect(cx - a / 2, base - a, a, a); ctx.globalAlpha = 1;
        S.text(ctx, S.f(v - t.m, d.w < 520 ? 1 : 2), cx, base + 12, C.muted, d.w < 520 ? 9 : 10, "center");
      });
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(18, base + 0.5); ctx.lineTo(18 + 8 * cell, base + 0.5); ctx.stroke();
      var g = t.sd * k, gx = 18 + w - cell / 2 - 4;
      ctx.fillStyle = C.green; ctx.globalAlpha = 0.75; ctx.fillRect(gx - g / 2, base - g, g, g); ctx.globalAlpha = 1;
      S.text(ctx, "average", gx, base + 12, C.ink, 10, "center", true);
      S.text(ctx, "side = \u03c3", gx, base + 26, C.muted, 10, "center");
    },
  });
})();
