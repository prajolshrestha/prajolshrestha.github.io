/*
 * SSP 2.6.4: does the ensemble look the same at every instant? A cursor moves
 * along the time axis; the histogram, mean, spread and neighbour correlation
 * are taken across the ensemble at that instant.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-stationary");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var M = 500, N = 100;
  function ar(r, a, m, sd) {
    var v = S.gauss(r), x = [];
    for (var k = 0; k < N; k++) { var c = a(k); v = c * v + Math.sqrt(1 - c * c) * S.gauss(r); x.push(m(k) + sd(k) * v); }
    return x;
  }
  function one() { return 1; }
  function zero() { return 0; }
  function mem() { return 0.7; }
  var K = {
    ok: { label: "stationary", a: mem, m: zero, sd: one, say: "nothing changes: stationary" },
    drift: { label: "the mean drifts", a: mem, m: function (k) { return -2 + (4 * k) / N; }, sd: one, say: "the mean moves with k: not stationary" },
    grow: { label: "the spread grows", a: mem, m: zero, sd: function (k) { return 0.3 + (1.5 * k) / N; }, say: "the variance moves with k: not stationary" },
    rhythm: { label: "only the rhythm changes", a: function (k) { return 0.95 - (1.9 * k) / N; }, m: zero, sd: one, say: "mean and variance are constant, R[k+1, k] is not: not stationary" },
  };

  LA.create({
    el: host,
    fps: 12,
    height: function (p, w) { return w < 520 ? 435 : 412; },
    params: [{ id: "kind", label: "process", value: "rhythm", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) }],
    init: function (p) {
      var r = S.rng(23), q = K[p.kind], x = [], st = [];
      for (var i = 0; i < M; i++) x.push(ar(r, q.a, q.m, q.sd));
      for (var k = 0; k < N - 1; k++) {
        var a = 0, b = 0, aa = 0, bb = 0, ab = 0;
        x.forEach(function (u) { a += u[k]; b += u[k + 1]; aa += u[k] * u[k]; bb += u[k + 1] * u[k + 1]; ab += u[k] * u[k + 1]; });
        a /= M; b /= M;
        var va = aa / M - a * a, vb = bb / M - b * b;
        st.push({ m: a, sd: Math.sqrt(va), r: (ab / M - a * b) / Math.sqrt(va * vb) });
      }
      return { x: x, st: st, k: 0 };
    },
    done: function (s) { return s.k >= N - 2; },
    step: function (s) { s.k++; },
    label: function (s, p) { return s.k >= N - 2 ? K[p.kind].say : "cutting the ensemble at k = " + s.k; },
    detail: function (s) { var q = s.st[s.k]; return "across the ensemble:  mean " + S.f(q.m, 2) + "   standard deviation " + q.sd.toFixed(2) + "   correlation with the next sample " + S.f(q.r, 2); },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, hw = narrow ? 80 : 130, w1 = d.w - hw - 56, R = 4.6;
      var P = S.plot(ctx, { x: 32, y: 30, w: w1, h: 190 }, [0, N - 1, -R, R], C, { title: "sample functions", yt: [-4, -2, 0, 2, 4] });
      for (var i = 0; i < 30; i++) { ctx.globalAlpha = 0.16; S.line(ctx, P, null, s.x[i], C.blue, 1); }
      ctx.globalAlpha = 1;
      S.line(ctx, P, null, s.x[1], C.blue, 1.8);
      S.vline(ctx, P, s.k, C.orange, 2);
      var h = S.hist(s.x.map(function (u) { return u[s.k]; }), -R, R, 23), dy = 190 / 23, hx = 32 + w1 + 12;
      ctx.fillStyle = C.orange;
      ctx.globalAlpha = 0.65;
      h.forEach(function (v, j) { ctx.fillRect(hx, 30 + 190 - (j + 1) * dy + 0.5, Math.min(hw - 4, v * hw * (narrow ? 0.9 : 1.1)), dy - 1); });
      ctx.globalAlpha = 1;
      S.text(ctx, "density at k", hx, 20, C.ink, 11, "left", true);
      var ty = 272, T = S.plot(ctx, { x: 32, y: ty, w: w1, h: narrow ? 120 : 100 }, [0, N - 1, -2.2, 2.2], C, { title: "", zero: true, xt: [0, 25, 50, 75], yt: [-2, 2], xl: "time k" });
      S.legend(ctx, narrow ? [["mean", C.green], ["std", C.orange], ["R[k+1, k] norm.", C.violet]] : [["mean", C.green], ["standard deviation", C.orange], ["correlation with the next sample", C.violet]], 32, ty - 16, C, 10);
      var q = s.st.slice(0, s.k + 1);
      S.line(ctx, T, null, q.map(function (v) { return v.m; }), C.green, 2.2);
      S.line(ctx, T, null, q.map(function (v) { return v.sd; }), C.orange, 2.2);
      S.line(ctx, T, null, q.map(function (v) { return v.r; }), C.violet, 2.2);
    },
  });
})();
