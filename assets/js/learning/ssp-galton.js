/*
 * SSP 2.2.2: a Galton board. Every peg is a coin flip, every bin counts heads,
 * and the pile approaches the binomial distribution, which the normal density
 * already fits closely with 12 rows.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ssp-galton");
  if (!host || !window.LearningAnim || !window.SSP || host.__sspInit) return;
  host.__sspInit = true;
  var LA = window.LearningAnim, S = window.SSP;
  var ROWS = 12, TOTAL = 600;

  function binom(p) {
    var out = [], c = 1;
    for (var k = 0; k <= ROWS; k++) {
      out.push(c * Math.pow(p, k) * Math.pow(1 - p, ROWS - k));
      c = (c * (ROWS - k)) / (k + 1);
    }
    return out;
  }

  LA.create({
    el: host,
    fps: 30,
    height: function () { return 400; },
    params: [{ id: "p", label: "chance of going right", min: 0.2, max: 0.8, step: 0.05, value: 0.5 }],
    init: function () { return { r: S.rng(21), balls: [], bins: new Array(ROWS + 1).fill(0), n: 0, sent: 0, k: 0 }; },
    done: function (s) { return s.n >= TOTAL; },
    step: function (s, p) {
      s.k++;
      var rate = s.sent < 12 ? (s.k % 5 === 0 ? 1 : 0) : 1 + Math.floor(s.sent / 90);
      for (var i = 0; i < rate && s.sent < TOTAL; i++) { s.balls.push({ row: -0.6 * i / Math.max(1, rate), h: 0, from: 0, r: -1 }); s.sent++; }
      s.balls.forEach(function (b) {
        b.row += 0.4;
        while (Math.floor(b.row) > b.r && b.r < ROWS - 1) {
          b.r++;
          b.from = b.h;
          if (s.r() < p.p) b.h++;
        }
        if (b.row >= ROWS + 0.5) { s.bins[b.h]++; s.n++; b.out = true; }
      });
      s.balls = s.balls.filter(function (b) { return !b.out; });
    },
    label: function (s) { return s.n + " of " + TOTAL + " balls landed"; },
    detail: function (s, p) {
      var m = 0, v = 0;
      s.bins.forEach(function (c, k) { m += c * k; });
      m = s.n ? m / s.n : 0;
      s.bins.forEach(function (c, k) { v += c * (k - m) * (k - m); });
      return "measured mean " + m.toFixed(2) + ", variance " + (s.n ? v / s.n : 0).toFixed(2) + "     theory  np = " + (ROWS * p.p).toFixed(2) + ",  np(1 \u2212 p) = " + (ROWS * p.p * (1 - p.p)).toFixed(2);
    },
    draw: function (ctx, s, p, C, d) {
      var W = Math.min(d.w - 30, 520), dx = W / (ROWS + 1), cx = d.w / 2, top = 20, dy = 14.5, y0 = top + ROWS * dy + 14;
      var H = d.h - y0 - 24;
      for (var i = 0; i < ROWS; i++) for (var j = 0; j <= i; j++) S.dot(ctx, cx + (j - i / 2) * dx, top + i * dy, 2.4, C.muted);
      s.balls.forEach(function (b) {
        if (b.r < 0) { S.dot(ctx, cx, top - 10 + 10 * Math.max(0, b.row), 3.6, C.blue); return; }
        var u = Math.min(1, b.row - b.r), a = (b.from - b.r / 2) * dx, c = (b.h - (b.r + 1) / 2) * dx;
        S.dot(ctx, cx + a + (c - a) * u, top + b.r * dy + dy * u - 5 * Math.sin(Math.PI * u) - 4, 3.6, C.blue);
      });
      var pr = binom(p.p), peak = Math.max.apply(null, pr) * 1.18, m = ROWS * p.p, sd = Math.sqrt(m * (1 - p.p));
      var P = { b: { x: cx - W / 2, y: y0, w: W, h: H }, r: [-0.5, ROWS + 0.5, 0, peak], X: function (k) { return cx - W / 2 + (k + 0.5) * dx; }, Y: function (v) { return y0 + H - (v / peak) * H; } };
      S.bars(ctx, P, -0.5, 1, s.bins.map(function (c) { return s.n ? c / s.n : 0; }), C.blue, 0.5);
      pr.forEach(function (v, k) { S.dot(ctx, P.X(k), P.Y(v), 4, C.orange); });
      S.fn(ctx, P, function (x) { return S.npdf(x, m, sd); }, C.green, 2);
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - W / 2, y0 + H);
      ctx.lineTo(cx + W / 2, y0 + H);
      ctx.stroke();
      for (var k = 0; k <= ROWS; k += 2) S.text(ctx, String(k), P.X(k), y0 + H + 12, C.muted, 10, "center");
      S.legend(ctx, [["balls", C.blue], ["binomial", C.orange], ["normal", C.green]], 8, 12, C, 10);
    },
  });
})();
