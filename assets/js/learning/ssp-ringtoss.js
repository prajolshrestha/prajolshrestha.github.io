/*
 * SSP 3.1.3: confidence intervals as a ring toss. The peg (the true mean) never
 * moves; each experiment throws one interval. In the long run a share gamma of
 * the rings lands on the peg.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-ringtoss");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var ROWS = 24, Z = { "0.9": 1.6449, "0.95": 1.96, "0.99": 2.5758 };

  LA.create({
    el: host,
    fps: 5,
    height: function () { return 380; },
    params: [
      { id: "g", label: "confidence coefficient \u03b3", value: "0.9", choices: [{ value: "0.9", label: "0.90" }, { value: "0.95", label: "0.95" }, { value: "0.99", label: "0.99" }] },
      { id: "n", label: "samples per experiment N", min: 4, max: 64, step: 4, value: 12 },
    ],
    init: function () { return { r: S.rng(33), rows: [], n: 0, hit: 0 }; },
    done: function (s) { return s.n >= 1000; },
    step: function (s, p) {
      var k = s.n < ROWS ? 1 : Math.ceil(s.n / 20);
      for (var i = 0; i < k && s.n < 1000; i++) {
        var a = 0, h = Z[p.g] / Math.sqrt(p.n);
        for (var j = 0; j < p.n; j++) a += S.gauss(s.r) / p.n;
        s.rows.push([a, h]);
        s.n++;
        if (Math.abs(a) < h) s.hit++;
      }
      s.rows = s.rows.slice(-ROWS);
    },
    label: function (s) { return s.hit + " of " + s.n + " intervals contain the true mean" + (s.n ? ": " + ((s.hit / s.n) * 100).toFixed(1) + " %" : ""); },
    detail: function (s, p) { return "half width = " + Z[p.g].toFixed(2) + " \u00b7 \u03c3 / \u221aN = " + (Z[p.g] / Math.sqrt(p.n)).toFixed(3) + "  (\u03c3 = 1 known)"; },
    draw: function (ctx, s, p, C, d) {
      var P = S.plot(ctx, { x: 16, y: 34, w: d.w - 32, h: 312 }, [-1.6, 1.6, 0, ROWS], C, { xt: [-1, 0, 1], xl: "" });
      S.legend(ctx, [["contains the mean", C.blue], ["misses it", C.orange], ["true mean", C.green]], 16, 14, C);
      S.vline(ctx, P, 0, C.green, 4);
      s.rows.forEach(function (r, i) {
        var y = P.Y(ROWS - i - 0.5), ok = Math.abs(r[0]) < r[1], c = ok ? C.blue : C.orange;
        ctx.strokeStyle = c;
        ctx.lineWidth = ok ? 2 : 3;
        ctx.beginPath();
        ctx.moveTo(P.X(r[0] - r[1]), y);
        ctx.lineTo(P.X(r[0] + r[1]), y);
        [r[0] - r[1], r[0] + r[1]].forEach(function (x) { ctx.moveTo(P.X(x), y - 4); ctx.lineTo(P.X(x), y + 4); });
        ctx.stroke();
        S.dot(ctx, P.X(r[0]), y, 3, c);
      });
    },
  });
})();
