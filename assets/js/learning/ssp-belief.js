/*
 * SSP 3.3.2: how far is the wall? The prior is what the unicycle believes from
 * counting wheel turns, each ping adds a noisy distance, and the posterior is
 * the new belief. The MMSE estimate is its mean; the plain average ignores the
 * prior.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-belief");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var M0 = 2, TRUE = 2.7, NMAX = 25;

  LA.create({
    el: host,
    fps: 1.3,
    height: function () { return 400; },
    params: [
      { id: "sp", label: "prior spread (m)", min: 0.1, max: 1.5, step: 0.05, value: 0.4 },
      { id: "sn", label: "ping noise \u03c3 (m)", min: 0.1, max: 1.5, step: 0.05, value: 0.8 },
    ],
    init: function () { return { r: S.rng(13), x: [], h: [] }; },
    done: function (s) { return s.x.length >= NMAX; },
    step: function (s, p) { s.x.push(TRUE + p.sn * S.gauss(s.r)); s.h.push([post(s, p).m, avg(s)]); },
    label: function (s) { return s.x.length ? s.x.length + (s.x.length === 1 ? " ping" : " pings") : "before the first ping: only the prior"; },
    detail: function (s, p) {
      var q = post(s, p);
      return "weight on the data: " + (100 * q.w).toFixed(0) + " %     MMSE estimate " + q.m.toFixed(2) + " \u00b1 " + q.s.toFixed(2) + " m" + (s.x.length ? "     plain average " + avg(s).toFixed(2) + " m" : "");
    },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 46, q = post(s, p), n = s.x.length, a = 0, b = 5, top = Math.max(1.1, S.npdf(0, 0, q.s) * 1.12);
      var P = S.plot(ctx, { x: 32, y: 78, w: w, h: 150 }, [a, b, 0, top], C, { xt: [0, 1, 2, 3, 4, 5], xl: "distance (m)" });
      S.legend(ctx, d.w < 520 ? [["prior", C.muted, [5, 4]], ["likelihood", C.orange], ["posterior", C.blue]] : [["prior", C.muted, [5, 4]], ["likelihood of the pings", C.orange], ["posterior", C.blue]], 32, 14, C);
      S.uni(ctx, P.X(0) + 12, 66, 0.8, 0, C);
      ctx.fillStyle = C.green;
      ctx.fillRect(P.X(TRUE), 32, 6, 34);
      S.text(ctx, "wall", P.X(TRUE) + 12, 48, C.green, 11, "left", true);
      S.vline(ctx, P, TRUE, C.green, 1.4, [4, 3]);
      S.fn(ctx, P, function (x) { return S.npdf(x, M0, p.sp); }, C.muted, 2, [5, 4]);
      if (n) {
        var A = avg(s), sl = p.sn / Math.sqrt(n);
        S.fn(ctx, P, function (x) { return S.npdf(x, A, sl); }, C.orange, 1.8);
      }
      function g(x) { return S.npdf(x, q.m, q.s); }
      S.area(ctx, P, g, a, b, C.blue, 0.2);
      S.fn(ctx, P, g, C.blue, 2.6, null, 300);
      s.x.forEach(function (x, i) { if (x > a && x < b) S.dot(ctx, P.X(x), P.Y(0) - 4, i === n - 1 ? 4.5 : 3, C.orange, i === n - 1 ? 1 : 0.5); });
      var Q = S.plot(ctx, { x: 32, y: 288, w: w, h: 84 }, [0, NMAX, 1.4, 4], C, { xt: [0, 5, 10, 15, 20, 25], yt: [2, 3], xl: "number of pings", title: d.w < 520 ? "MMSE (blue), average (orange)" : "MMSE estimate (blue) and plain average (orange)" });
      S.hline(ctx, Q, TRUE, C.green, 1.4, [4, 3]);
      if (n) {
        var ks = s.h.map(function (_, i) { return i + 1; });
        S.line(ctx, Q, ks, s.h.map(function (v) { return v[1]; }), C.orange, 1.8);
        S.line(ctx, Q, [0].concat(ks), [M0].concat(s.h.map(function (v) { return v[0]; })), C.blue, 2.4);
      }
    },
  });
  function avg(s) { return s.x.reduce(function (a, v) { return a + v; }, 0) / s.x.length; }
  function post(s, p) {
    var n = s.x.length, a = n / (p.sn * p.sn), b = 1 / (p.sp * p.sp), w = a / (a + b);
    return { m: n ? w * avg(s) + (1 - w) * M0 : M0, s: Math.sqrt(1 / (a + b)), w: w };
  }
})();
