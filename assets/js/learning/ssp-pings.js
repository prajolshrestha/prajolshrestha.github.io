/*
 * Course page: the whole story in one loop. Every ping is one random experiment.
 * The noise makes each measured distance different (chapter 2: describe that),
 * and the estimate built from all of them settles on the wall (chapter 3).
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-pings");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var D = 3, SD = 0.45, PER = 1.1, NMAX = 60;

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: PER,
    height: function () { return 400; },
    init: function () { return { t: 0, r: S.rng(2), x: [], e: [] }; },
    frame: function (s) {
      while (s.x.length < Math.min(NMAX, Math.floor(s.t / PER))) {
        s.x.push(D + SD * S.gauss(s.r));
        s.e.push(s.x.reduce(function (a, v) { return a + v; }, 0) / s.x.length);
      }
      if (s.t > (NMAX + 4) * PER) { s.t = 0; s.x = []; s.e = []; }
    },
    label: function (s) { return s.x.length ? "ping " + s.x.length + " measured " + s.x[s.x.length - 1].toFixed(2) + " m" : "first ping on its way"; },
    detail: function (s) { var n = s.x.length; return n ? "average of all pings: " + s.e[n - 1].toFixed(3) + " m     true distance 3.000 m     expected error \u03c3/\u221an = " + (SD / Math.sqrt(n)).toFixed(3) + " m" : ""; },
    draw: function (ctx, s, p, C, d) {
      var x0 = 36, w = d.w - 60, y = 64, n = s.x.length;
      function X(v) { return x0 + (v / 5) * w; }
      var mx = X(D), u = (s.t % PER) / PER, live = n < NMAX;
      // The unicycle balances on the spot, facing the wall.
      var sway = 0.05 * Math.sin(s.t * 2.2);
      S.uni(ctx, x0 + 4 + 40 * sway, 102, 1.45, 4 * sway, C, sway);
      ctx.fillStyle = C.green;
      ctx.fillRect(mx, 18, 8, 84);
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4, 103.5);
      ctx.lineTo(d.w - 4, 103.5);
      ctx.stroke();
      S.text(ctx, "3 m", (x0 + mx) / 2, 92, C.muted, 11, "center");
      if (live) for (var j = 0; j < 4; j++) {
        var out = u < 0.5, a = out ? x0 + 40 + (mx - x0 - 56) * u * 2 - 7 * j : mx - 16 - (mx - x0 - 56) * (u - 0.5) * 2 + 7 * j;
        ctx.strokeStyle = out ? C.blue : C.orange;
        ctx.globalAlpha = (1 - j * 0.22) * (out ? 1 : 0.8);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(a + (out ? -24 : 24), y, 24, (out ? 0 : Math.PI) - 0.6, (out ? 0 : Math.PI) + 0.6);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      var P = S.plot(ctx, { x: x0, y: 142, w: w, h: 100 }, [0, 5, 0, 1.1], C, { title: d.w < 520 ? "Chapter 2: describe the randomness" : "Chapter 2: describe the randomness of one measurement", xt: [0, 1, 2, 3, 4, 5], xl: "measured distance (m)" });
      S.bars(ctx, P, 0, 0.2, S.hist(s.x, 0, 5, 25), C.blue, 0.5);
      S.fn(ctx, P, function (x) { return S.npdf(x, D, SD); }, C.orange, 2);
      if (n) S.dot(ctx, P.X(s.x[n - 1]), P.Y(0) - 5, 4.5, C.orange);
      var Q = S.plot(ctx, { x: x0, y: 304, w: w, h: 68 }, [0, NMAX, 2.2, 3.8], C, { title: d.w < 520 ? "Chapter 3: estimate the distance" : "Chapter 3: estimate the distance from many of them", xt: [0, 20, 40, 60], yt: [3], xl: "number of pings" });
      s.x.forEach(function (v, i) { if (v > 2.2 && v < 3.8) S.dot(ctx, Q.X(i + 1), Q.Y(v), 2.4, C.blue, 0.5); });
      S.line(ctx, Q, s.e.map(function (_, i) { return i + 1; }), s.e, C.orange, 2.6);
    },
  });
})();
