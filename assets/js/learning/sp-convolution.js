/*
 * Convolution as flip, slide, multiply, sum - the "more detail" example from
 * time_domain_convolution.m: a box signal (samples 8..15 set to 1) and the
 * kernel [1 .8 .6 .4 .2]. Each step slides the flipped kernel one sample and
 * produces one output sample of the full convolution (length 20 + 5 - 1 = 24).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-conv");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var SIG = [];
  for (var i = 0; i < 20; i++) SIG.push(i >= 7 && i <= 14 ? 1 : 0); // MATLAB signal(8:15) = 1
  var KER = [1, 0.8, 0.6, 0.4, 0.2];
  var NOUT = SIG.length + KER.length - 1;

  function out(n) {
    var s = 0;
    for (var k = 0; k < KER.length; k++) {
      var j = n - k;
      if (j >= 0 && j < SIG.length) s += SIG[j] * KER[k];
    }
    return s;
  }

  LA.create({
    el: host,
    fps: 2,
    height: function (p, w) {
      return w < 560 ? 300 : 300;
    },
    init: function () {
      return { n: -1 };
    },
    done: function (s) {
      return s.n >= NOUT - 1;
    },
    step: function (s) {
      s.n++;
    },
    label: function (s) {
      return s.n < 0 ? "y[n] = Σₖ h[k] · x[n − k]   (kernel flipped, then slid along the signal)" : "y[" + s.n + "] = " + out(s.n).toFixed(1);
    },
    detail: function (s) {
      if (s.n < 0) return "signal: 20 samples, ones at indices 7..14 (MATLAB's 8:15)   kernel h = [1, 0.8, 0.6, 0.4, 0.2]   full output length 20 + 5 − 1 = 24";
      var terms = [];
      for (var k = 0; k < KER.length; k++) {
        var j = s.n - k;
        if (j >= 0 && j < SIG.length && SIG[j]) terms.push(KER[k] + "·1");
      }
      return "y[" + s.n + "] = " + (terms.length ? terms.join(" + ") : "0 (no overlap with the ones)") + " = " + out(s.n).toFixed(1) +
        "\nthe kernel is flipped: h[0] = 1 meets x[n], h[4] = 0.2 meets x[n − 4]. The output ramps up to " +
        (1 + 0.8 + 0.6 + 0.4 + 0.2).toFixed(1) + " once the whole kernel sits inside the box.";
    },
    draw: function (ctx, s, p, C, d) {
      var L = 16, R = d.w - 16;
      var dx = (R - L) / NOUT;
      function X(i) {
        return L + (i + 0.5) * dx;
      }
      var rows = [d.h * 0.2, d.h * 0.5, d.h * 0.88];
      var amp = d.h * 0.13;
      function stem(i, v, base, col, r) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(X(i), base);
        ctx.lineTo(X(i), base - v * amp);
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(X(i), base - v * amp, r || 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      LA.text(ctx, "signal x", L, rows[0] - amp - 10, C.muted, "10px sans-serif");
      LA.text(ctx, "flipped kernel at n", L, rows[1] - amp - 10, C.muted, "10px sans-serif");
      LA.text(ctx, "output y", L, rows[2] - amp * 1.6 - 8, C.muted, "10px sans-serif");
      [0, 1].forEach(function (r) {
        ctx.strokeStyle = C.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(L, rows[r]);
        ctx.lineTo(R, rows[r]);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(L, rows[2]);
      ctx.lineTo(R, rows[2]);
      ctx.stroke();
      for (var i = 0; i < SIG.length; i++) {
        var under = s.n >= 0 && i <= s.n && i > s.n - KER.length;
        stem(i, SIG[i], rows[0], under && SIG[i] ? C.orange : C.blue);
      }
      if (s.n >= 0) {
        for (var k = 0; k < KER.length; k++) {
          var pos = s.n - k;
          if (pos >= -0.5 && pos < NOUT) stem(pos, KER[k], rows[1], C.violet);
        }
        // Shaded overlap window.
        ctx.fillStyle = C.orangeFill;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(X(s.n - KER.length + 1) - dx / 2, rows[0] - amp - 4, KER.length * dx, rows[1] - rows[0] + amp + 8);
        ctx.globalAlpha = 1;
      }
      // Output so far, scaled to max 3.
      for (var n = 0; n <= s.n; n++) {
        var v = out(n);
        ctx.strokeStyle = n === s.n ? C.orange : C.green;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(X(n), rows[2]);
        ctx.lineTo(X(n), rows[2] - (v / 3) * amp * 1.6);
        ctx.stroke();
        ctx.fillStyle = n === s.n ? C.orange : C.green;
        ctx.beginPath();
        ctx.arc(X(n), rows[2] - (v / 3) * amp * 1.6, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  });
})();
