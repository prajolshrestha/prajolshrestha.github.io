/*
 * Zero-phase filtering in four moves, as fir_causal_zerpPhaseShift.m does by
 * hand: filter forward (the output lags), flip, filter again, flip back. The
 * lags cancel, so the result lines up with the input. The signal is that
 * script's one cosine bump among zeros; the filter is a 31-tap low-pass FIR.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-filtfilt");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 120, TAPS = 31;
  var X = [];
  for (var i = 0; i < N; i++) X.push(0);
  for (var j = 0; j < 10; j++) X[40 + j] = Math.cos(Math.PI / 2 + (2 * Math.PI * j) / 9); // cos(linspace(pi/2, 5pi/2, 10))
  // Windowed-sinc low-pass, cutoff 0.15 of fs, Hamming.
  var H = [];
  (function () {
    var m = (TAPS - 1) / 2, sum = 0;
    for (var n = 0; n < TAPS; n++) {
      var t = n - m, v = t === 0 ? 0.3 : Math.sin(2 * Math.PI * 0.15 * t) / (Math.PI * t);
      v *= 0.54 - 0.46 * Math.cos((2 * Math.PI * n) / (TAPS - 1));
      H.push(v);
      sum += v;
    }
    for (var q = 0; q < TAPS; q++) H[q] /= sum;
  })();
  function filt(x) {
    var y = [];
    for (var n = 0; n < x.length; n++) {
      var s = 0;
      for (var k = 0; k < TAPS; k++) if (n - k >= 0) s += H[k] * x[n - k];
      y.push(s);
    }
    return y;
  }
  var F1 = filt(X), R1 = F1.slice().reverse(), F2 = filt(R1), Z = F2.slice().reverse();
  function centre(y) {
    // centre of energy: robust "where is the bump"
    var a = 0, b = 0;
    y.forEach(function (v, n) {
      a += v * v * n;
      b += v * v;
    });
    return a / b;
  }
  var STAGES = [
    { name: "input", data: X, col: "blue" },
    { name: "filter forward (causal)", data: F1, col: "orange" },
    { name: "flip in time", data: R1, col: "violet" },
    { name: "filter the flipped signal", data: F2, col: "violet" },
    { name: "flip back: zero phase", data: Z, col: "green" },
  ];

  LA.create({
    el: host,
    fps: 0.7,
    height: function (p, w) {
      return w < 560 ? 220 : 240;
    },
    init: function () {
      return { i: 0 };
    },
    done: function (s) {
      return s.i >= STAGES.length - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s) {
      return "step " + s.i + ": " + STAGES[s.i].name;
    },
    detail: function (s) {
      var cx = centre(X);
      var t = [
        "a 10-sample cosine bump centred at sample " + cx.toFixed(1) + "; the filter is a symmetric 31-tap FIR, group delay (31 − 1)/2 = 15 samples",
        "a causal filter only sees the past, so the output lags: bump now centred at " + centre(F1).toFixed(1) + " (+" + (centre(F1) - cx).toFixed(1) + " samples)",
        "reverse the array: the lag now points the other way",
        "filtering again delays it by another 15 samples in reversed time - which is 15 samples earlier in real time",
        "flipped back the bump is centred at " + centre(Z).toFixed(1) + " (shift " + (centre(Z) - cx).toFixed(1) + "): no delay. The magnitude response was applied twice, |H|², so it is smoothed a little more",
      ];
      return t[s.i];
    },
    draw: function (ctx, s, p, C, d) {
      var L = 14, R = d.w - 14, mid = d.h * 0.62, A = d.h * 0.42;
      function Xp(n) {
        return L + ((R - L) * n) / (N - 1);
      }
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L, mid);
      ctx.lineTo(R, mid);
      ctx.stroke();
      // Original, faint reference (shown reversed during the flipped stages).
      var flipped = s.i === 2 || s.i === 3;
      var ref = flipped ? X.slice().reverse() : X;
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ref.forEach(function (v, n) {
        if (n === 0) ctx.moveTo(Xp(n), mid - v * A);
        else ctx.lineTo(Xp(n), mid - v * A);
      });
      ctx.stroke();
      var st = STAGES[s.i];
      ctx.strokeStyle = C[st.col];
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      st.data.forEach(function (v, n) {
        if (n === 0) ctx.moveTo(Xp(n), mid - v * A);
        else ctx.lineTo(Xp(n), mid - v * A);
      });
      ctx.stroke();
      var c = centre(st.data), c0 = flipped ? N - 1 - centre(X) : centre(X);
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = C.muted;
      ctx.beginPath();
      ctx.moveTo(Xp(c0), 12);
      ctx.lineTo(Xp(c0), d.h - 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = C[st.col];
      ctx.beginPath();
      ctx.moveTo(Xp(c), 12);
      ctx.lineTo(Xp(c), d.h - 8);
      ctx.stroke();
      LA.text(ctx, flipped ? "time runs backwards ←" : "time →", R, d.h - 10, C.muted, "10px sans-serif", "right");
      LA.text(ctx, "grey: input" + (flipped ? " (flipped)" : ""), L, 10, C.muted, "10px sans-serif");
    },
  });
})();
