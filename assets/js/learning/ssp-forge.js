/*
 * SSP 2.8.2: forging a process with a prescribed correlation matrix. White
 * samples W go through the Cholesky factor of the target; the correlation matrix
 * measured from the forged vectors settles on the target.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-forge");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var N = 12;
  var K = {
    decay: { label: "0.8 to the power of the lag", f: function (i, j) { return Math.pow(0.8, Math.abs(i - j)); } },
    wave: { label: "decaying rhythm, period 6", f: function (i, j) { var q = Math.abs(i - j); return Math.pow(0.92, q) * Math.cos((Math.PI * q) / 3); } },
    burst: { label: "not stationary: loud in the middle", f: function (i, j) { function s(k) { return 0.3 + 0.7 * Math.exp(-Math.pow((k - 5.5) / 2.4, 2)); } return s(i) * s(j) * Math.pow(0.6, Math.abs(i - j)); } },
  };
  function chol(A) {
    var L = A.map(function () { return new Array(N).fill(0); });
    for (var i = 0; i < N; i++) for (var j = 0; j <= i; j++) {
      var t = A[i][j];
      for (var k = 0; k < j; k++) t -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(1e-12, t)) : t / L[j][j];
    }
    return L;
  }

  LA.create({
    el: host,
    fps: 4,
    height: function (p, w) { return w < 520 ? 500 : 420; },
    params: [{ id: "kind", label: "target R[i, j]", value: "wave", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) }],
    init: function (p) {
      var A = [], i, j;
      for (i = 0; i < N; i++) { A.push([]); for (j = 0; j < N; j++) A[i].push(K[p.kind].f(i, j)); }
      var s = { r: S.rng(6), A: A, L: chol(A), E: A.map(function () { return new Array(N).fill(0); }), n: 0 };
      draw1(s);
      return s;
    },
    done: function (s) { return s.n >= 4000; },
    step: function (s) { var k = s.n < 8 ? 1 : Math.ceil(s.n * 0.12); for (var i = 0; i < k; i++) draw1(s); },
    label: function (s) { return s.n + (s.n === 1 ? " vector forged" : " vectors forged"); },
    detail: function (s) {
      var e = 0;
      s.A.forEach(function (a, i) { a.forEach(function (v, j) { e = Math.max(e, Math.abs(v - s.E[i][j] / s.n)); }); });
      return "x\u2083 = " + [0, 1, 2].map(function (j) { return S.f(s.L[2][j], 2) + "\u00b7(" + S.f(s.w[j], 2) + ")"; }).join(" + ") + " = " + S.f(s.x[2], 2) + "     largest error in the measured matrix: " + e.toFixed(2);
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, w = narrow ? d.w - 46 : (d.w - 96) / 2, t = [0, 3, 6, 9];
      var P = S.plot(ctx, { x: 32, y: 30, w: w, h: 90 }, [-0.7, N - 0.3, -2.8, 2.8], C, { title: "white vector w", zero: true, xt: t });
      S.stems(ctx, P, null, s.w, C.muted, 3);
      var Q = S.plot(ctx, { x: narrow ? 32 : w + 82, y: narrow ? 170 : 30, w: w, h: 90 }, [-0.7, N - 0.3, -2.8, 2.8], C, { title: "forged vector x = L w", zero: true, xt: t });
      S.stems(ctx, Q, null, s.x, C.blue, 3);
      var side = narrow ? Math.min(140, (d.w - 40) / 2) : 190, y0 = narrow ? 320 : 186, gap = narrow ? 14 : 34, n3 = narrow ? 2 : 3;
      var x0 = (d.w - n3 * side - (n3 - 1) * gap) / 2;
      var E = s.E.map(function (a) { return a.map(function (v) { return v / s.n; }); });
      var maps = narrow ? [["measured", E], ["target R", s.A]] : [["factor L", s.L], ["measured from the x's", E], ["target R = L L\u1d40", s.A]];
      maps.forEach(function (m, q) {
        var x = x0 + q * (side + gap), c = side / N;
        S.text(ctx, m[0], x, y0 - 10, C.ink, 11, "left", true);
        ctx.fillStyle = C.idle;
        ctx.fillRect(x, y0, side, side);
        m[1].forEach(function (a, i) { a.forEach(function (v, j) {
          ctx.globalAlpha = Math.min(1, Math.abs(v));
          ctx.fillStyle = v >= 0 ? C.blue : C.orange;
          ctx.fillRect(x + j * c + 0.5, y0 + i * c + 0.5, c - 1, c - 1);
        }); });
        ctx.globalAlpha = 1;
      });
      S.legend(ctx, [["positive", C.blue], ["negative", C.orange]], x0, y0 + side + 16, C);
    },
  });
  function draw1(s) {
    s.w = []; s.x = [];
    for (var i = 0; i < N; i++) s.w.push(S.gauss(s.r));
    for (i = 0; i < N; i++) { var t = 0; for (var j = 0; j <= i; j++) t += s.L[i][j] * s.w[j]; s.x.push(t); }
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) s.E[i][j] += s.x[i] * s.x[j];
    s.n++;
  }
})();
