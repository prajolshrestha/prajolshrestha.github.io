/*
 * World models, lesson 1: why an ensemble. Five models are fitted to the same
 * data, each on its own bootstrap resample (as ProbEnsemble.fit does). Where
 * there is data they agree; away from it they disagree, and that disagreement
 * is the model's estimate of what it does not know (epistemic uncertainty).
 * The noise each model estimates from its residuals is the other kind
 * (aleatoric): it does not shrink with more data.
 *
 * Each member here is a ridge regression on 30 random Fourier features rather
 * than a neural network, so it can be refitted 60 times a second in a browser;
 * the behaviour that matters - agreement on data, disagreement off it - is the
 * same.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-wm-ensemble");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;
  var E = 5, F = 30, XMIN = -3, XMAX = 3, LAMBDA = 0.05;

  function seeded(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) {
    return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  }
  function truth(x) {
    return Math.sin(1.6 * x) + 0.25 * x;
  }

  function features(m, x) {
    var phi = [1];
    for (var j = 0; j < F; j++) phi.push(Math.cos(m.w[j] * x + m.b[j]) * Math.sqrt(2 / F) * 1.5);
    return phi;
  }

  // Ridge regression by Cholesky on the (F+1) x (F+1) normal equations.
  function fit(m, X, Y) {
    var n = F + 1, A = [], rhs = [], i, j, k;
    for (i = 0; i < n; i++) { A.push(new Float64Array(n)); rhs.push(0); A[i][i] = i ? LAMBDA : 1e-6; }
    for (k = 0; k < X.length; k++) {
      var p = features(m, X[k]);
      for (i = 0; i < n; i++) {
        rhs[i] += p[i] * Y[k];
        for (j = 0; j <= i; j++) A[i][j] += p[i] * p[j];
      }
    }
    var L = [];
    for (i = 0; i < n; i++) {
      L.push(new Float64Array(n));
      for (j = 0; j <= i; j++) {
        var s = A[i][j];
        for (k = 0; k < j; k++) s -= L[i][k] * L[j][k];
        L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j][j];
      }
    }
    var z = [];
    for (i = 0; i < n; i++) { s = rhs[i]; for (k = 0; k < i; k++) s -= L[i][k] * z[k]; z.push(s / L[i][i]); }
    var c = new Array(n);
    for (i = n - 1; i >= 0; i--) { s = z[i]; for (k = i + 1; k < n; k++) s -= L[k][i] * c[k]; c[i] = s / L[i][i]; }
    m.c = c;
    var r2 = 0;
    for (k = 0; k < X.length; k++) r2 += Math.pow(predict(m, X[k]) - Y[k], 2);
    m.sigma = Math.sqrt(r2 / Math.max(1, X.length - 3));
  }
  function predict(m, x) {
    if (!m.c) return 0;
    var p = features(m, x), s = 0;
    for (var i = 0; i < p.length; i++) s += m.c[i] * p[i];
    return s;
  }

  function refit(s) {
    var N = s.X.length;
    s.members.forEach(function (m) {
      var bx = [], by = [];
      for (var k = 0; k < N; k++) {
        var q = Math.floor(s.rand() * N);
        bx.push(s.X[q]);
        by.push(s.Y[q]);
      }
      fit(m, bx, by);
    });
  }

  function spreadAt(s, x) {
    var v = s.members.map(function (m) { return predict(m, x); });
    var mu = v.reduce(function (a, b) { return a + b; }, 0) / E;
    return Math.sqrt(v.reduce(function (a, b) { return a + (b - mu) * (b - mu); }, 0) / (E - 1));
  }

  LA.create({
    el: host,
    fps: 1.2,
    height: function (p, w) {
      return w < 560 ? 260 : 300;
    },
    params: [
      { id: "noise", label: "measurement noise σ", min: 0, max: 0.4, step: 0.05, value: 0.1 },
      { id: "per", label: "samples per episode", min: 2, max: 12, step: 1, value: 5 },
    ],
    init: function (p) {
      var rand = seeded(17);
      var members = [];
      for (var e = 0; e < E; e++) {
        var m = { w: [], b: [] };
        for (var j = 0; j < F; j++) { m.w.push(1.4 * gauss(rand)); m.b.push(2 * Math.PI * rand()); }
        members.push(m);
      }
      var s = { rand: rand, members: members, X: [], Y: [], ep: 0, lo: -0.4, hi: 0.4 };
      this.collect(s, p);
      return s;
    },
    collect: function (s, p) {
      for (var k = 0; k < p.per; k++) {
        var x = s.lo + (s.hi - s.lo) * s.rand();
        s.X.push(x);
        s.Y.push(truth(x) + p.noise * gauss(s.rand));
      }
      s.ep++;
      refit(s);
    },
    done: function (s) {
      return s.ep >= 9;
    },
    step: function (s, p) {
      s.lo = Math.max(XMIN, s.lo - 0.35);
      s.hi = Math.min(XMAX, s.hi + 0.35);
      this.collect(s, p);
    },
    label: function (s) {
      return "episode " + s.ep + ": " + s.X.length + " transitions, explored x ∈ [" + s.lo.toFixed(2) + ", " + s.hi.toFixed(2) + "]";
    },
    detail: function (s) {
      var inside = spreadAt(s, (s.lo + s.hi) / 2), outside = spreadAt(s, XMAX);
      var sig = s.members.reduce(function (a, m) { return a + m.sigma; }, 0) / E;
      return "disagreement inside the data " + inside.toFixed(3) + ", at x = 3 " + (outside > 99 ? ">99" : outside.toFixed(2)) + "   ·   estimated noise σ̂ = " + sig.toFixed(3) + " (does not shrink with more data)";
    },
    draw: function (ctx, s, p, C, d) {
      var padL = 34, padR = 12, padT = 26, padB = 26, ymin = -2.6, ymax = 2.6;
      function X(x) { return padL + ((x - XMIN) / (XMAX - XMIN)) * (d.w - padL - padR); }
      function Y(y) { return padT + ((ymax - y) / (ymax - ymin)) * (d.h - padT - padB); }
      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, d.w - padL - padR, d.h - padT - padB);
      ctx.clip();
      // Explored region.
      ctx.fillStyle = C.idle;
      ctx.fillRect(X(s.lo), padT, X(s.hi) - X(s.lo), d.h - padT - padB);
      // Mean ± 2 x disagreement band.
      var n = 160, xs = [], mu = [], sd = [];
      for (var i = 0; i <= n; i++) {
        var x = XMIN + ((XMAX - XMIN) * i) / n;
        var v = s.members.map(function (m) { return predict(m, x); });
        var m0 = v.reduce(function (a, b) { return a + b; }, 0) / E;
        xs.push(x); mu.push(m0);
        sd.push(Math.sqrt(v.reduce(function (a, b) { return a + (b - m0) * (b - m0); }, 0) / (E - 1)));
      }
      ctx.fillStyle = C.blueFill;
      ctx.beginPath();
      for (i = 0; i <= n; i++) ctx[i ? "lineTo" : "moveTo"](X(xs[i]), Y(mu[i] + 2 * sd[i]));
      for (i = n; i >= 0; i--) ctx.lineTo(X(xs[i]), Y(mu[i] - 2 * sd[i]));
      ctx.fill();
      // Truth.
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (i = 0; i <= n; i++) ctx[i ? "lineTo" : "moveTo"](X(xs[i]), Y(truth(xs[i])));
      ctx.stroke();
      ctx.setLineDash([]);
      // Members.
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 1.3;
      s.members.forEach(function (m) {
        ctx.beginPath();
        for (var k = 0; k <= n; k++) ctx[k ? "lineTo" : "moveTo"](X(xs[k]), Y(predict(m, xs[k])));
        ctx.stroke();
      });
      // Data.
      ctx.fillStyle = C.orange;
      for (i = 0; i < s.X.length; i++) {
        ctx.beginPath(); ctx.arc(X(s.X[i]), Y(s.Y[i]), 3, 0, 2 * Math.PI); ctx.fill();
      }
      ctx.restore();
      // Axes.
      ctx.strokeStyle = C.grid;
      ctx.strokeRect(padL, padT, d.w - padL - padR, d.h - padT - padB);
      for (var t = -3; t <= 3; t++) LA.text(ctx, String(t), X(t), d.h - 8, C.muted, "10px sans-serif", "center");
      LA.text(ctx, "state x", d.w - padR, d.h - 8, C.muted, "10px sans-serif", "right");
      LA.text(ctx, "Δx", 6, padT + 10, C.muted, "10px sans-serif");
      // Legend.
      var lx = padL + 8, ly = 14;
      ctx.strokeStyle = C.blue; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 16, ly); ctx.stroke();
      LA.text(ctx, "5 members", lx + 20, ly + 4, C.ink, "11px sans-serif");
      ctx.fillStyle = C.blueFill; ctx.fillRect(lx + 92, ly - 5, 16, 10);
      LA.text(ctx, "±2 × disagreement", lx + 112, ly + 4, C.ink, "11px sans-serif");
      ctx.setLineDash([5, 4]); ctx.strokeStyle = C.muted;
      ctx.beginPath(); ctx.moveTo(lx + 228, ly); ctx.lineTo(lx + 244, ly); ctx.stroke(); ctx.setLineDash([]);
      LA.text(ctx, "true dynamics", lx + 248, ly + 4, C.ink, "11px sans-serif");
    },
  });
})();
