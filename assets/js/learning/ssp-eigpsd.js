/*
 * SSP 2.8: eigenvalues of the N x N Toeplitz correlation matrix against the PSD.
 * However large N gets, no eigenvalue leaves the band between the smallest and
 * the largest value of the PSD, and the extreme ones creep up to the edges.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-eigpsd");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var NMAX = 30;

  LA.create({
    el: host,
    fps: 2,
    height: function (p, w) { return w < 520 ? 500 : 310; },
    params: [{ id: "a", label: "correlation of neighbours a", min: -0.9, max: 0.9, step: 0.1, value: 0.7 }],
    init: function (p) { return { n: 1, ev: eig(1, p.a), hist: [eig(1, p.a)] }; },
    done: function (s) { return s.n >= NMAX; },
    step: function (s, p) { s.n++; s.ev = eig(s.n, p.a); s.hist.push(s.ev); },
    label: function (s) { return "N = " + s.n; },
    detail: function (s, p) {
      var a = Math.abs(p.a), lo = (1 - a) / (1 + a), hi = (1 + a) / (1 - a);
      return "eigenvalues " + s.ev[s.n - 1].toFixed(3) + " \u2026 " + s.ev[0].toFixed(3) + "     PSD " + lo.toFixed(3) + " \u2026 " + hi.toFixed(3) + "     spread " + (s.ev[0] / s.ev[s.n - 1]).toFixed(1) + " \u2264 " + (hi / lo).toFixed(1);
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, w = d.w - 46, hw = narrow ? w : (w - 50) / 2, a = p.a, b = Math.abs(a), hi = (1 + b) / (1 - b), lo = 1 / hi;
      function psd(x) { return (1 - a * a) / (1 + a * a - 2 * a * Math.cos(Math.PI * x)); }
      var ty = [1, Math.round(hi)].filter(function (v, i, q) { return q.indexOf(v) === i; });
      var P = S.plot(ctx, { x: 32, y: 34, w: hw, h: narrow ? 150 : 220 }, [-1, 1, 0, hi * 1.12], C, { title: "PSD of the process", xt: [-1, -0.5, 0, 0.5, 1], xf: S.pi, yt: ty });
      var Q = S.plot(ctx, { x: narrow ? 32 : 82 + hw, y: narrow ? 252 : 34, w: hw, h: narrow ? 190 : 220 }, [0, NMAX + 1, 0, hi * 1.12], C, { title: "eigenvalues of the N \u00d7 N matrix", xt: [1, 10, 20, 30], yt: ty, xl: "matrix size N" });
      [P, Q].forEach(function (T) {
        ctx.fillStyle = C.greenFill;
        ctx.globalAlpha = 0.7;
        ctx.fillRect(T.b.x, T.Y(hi), T.b.w, T.Y(lo) - T.Y(hi));
        ctx.globalAlpha = 1;
        S.hline(ctx, T, hi, C.green, 1.6, [5, 4]);
        S.hline(ctx, T, lo, C.green, 1.6, [5, 4]);
      });
      S.fn(ctx, P, psd, C.orange, 2.4, null, 300);
      s.hist.forEach(function (ev, i) { ev.forEach(function (v) { S.dot(ctx, Q.X(i + 1), Q.Y(v), i + 1 === s.n ? 3.2 : 1.8, i + 1 === s.n ? C.blue : C.blue, i + 1 === s.n ? 1 : 0.4); }); });
    },
  });
  function eig(n, a) {
    var M = [];
    for (var i = 0; i < n; i++) { M.push([]); for (var j = 0; j < n; j++) M[i].push(i === j ? 1 : Math.pow(a, Math.abs(i - j))); }
    return S.eigSym(M).values;
  }
})();
