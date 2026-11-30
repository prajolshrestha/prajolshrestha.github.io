/*
 * Sampling a sine wave. Below the Nyquist frequency fs/2 the samples pin the
 * wave down; above it the very same samples fit a slower sine - the alias -
 * at |f - k fs| for the nearest whole k.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-aliasing");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  function alias(f, fs) {
    var k = Math.round(f / fs);
    return Math.abs(f - k * fs);
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 560 ? 230 : 250;
    },
    params: [
      { id: "f", label: "signal frequency f (Hz)", min: 1, max: 19, step: 1, value: 9 },
      { id: "fs", label: "sampling rate fs (Hz)", min: 4, max: 40, step: 1, value: 10 },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var fa = alias(p.f, p.fs);
      return p.f <= p.fs / 2
        ? "f = " + p.f + " Hz ≤ fs/2 = " + p.fs / 2 + " Hz: the samples identify the wave"
        : "f = " + p.f + " Hz > fs/2 = " + p.fs / 2 + " Hz: the samples look like " + fa + " Hz";
    },
    detail: function (s, p) {
      var k = Math.round(p.f / p.fs), fa = alias(p.f, p.fs);
      return "alias = |f − k·fs| with k = round(f/fs) = " + k + ":  |" + p.f + " − " + k * p.fs + "| = " + fa + " Hz" +
        "\nsamples x[n] = sin(2π f n/fs): the dashed " + fa + " Hz wave passes through every one of them" + (fa === 0 ? " (a flat line - the wave vanishes)" : "");
    },
    draw: function (ctx, s, p, C, d) {
      var L = 14, R = d.w - 14, mid = d.h / 2 - 6, A = d.h * 0.34;
      var T = 1; // one second on screen
      var phase = (s.t || 0) * 0.15; // slow drift so the picture breathes
      function X(t) {
        return L + ((t) / T) * (R - L);
      }
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L, mid);
      ctx.lineTo(R, mid);
      ctx.stroke();
      // True signal.
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (var i = 0; i <= 600; i++) {
        var t = (T * i) / 600;
        var y = mid - A * Math.sin(2 * Math.PI * p.f * (t + phase));
        if (i === 0) ctx.moveTo(X(t), y);
        else ctx.lineTo(X(t), y);
      }
      ctx.stroke();
      // Alias through the samples: same samples, frequency fa with matching sign.
      var k = Math.round(p.f / p.fs), fa = p.f - k * p.fs; // signed alias
      if (p.f > p.fs / 2) {
        ctx.strokeStyle = C.orange;
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (var j = 0; j <= 300; j++) {
          var t2 = (T * j) / 300;
          // sin(2 pi f (n/fs + phase)) at sample times equals sin(2 pi fa n/fs + 2 pi f phase)
          var y2 = mid - A * Math.sin(2 * Math.PI * fa * t2 + 2 * Math.PI * p.f * phase);
          if (j === 0) ctx.moveTo(X(t2), y2);
          else ctx.lineTo(X(t2), y2);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // Samples.
      for (var n = 0; n <= p.fs * T; n++) {
        var tn = n / p.fs;
        var v = Math.sin(2 * Math.PI * p.f * (tn + phase));
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(X(tn), mid);
        ctx.lineTo(X(tn), mid - A * v);
        ctx.stroke();
        ctx.fillStyle = C.face;
        ctx.beginPath();
        ctx.arc(X(tn), mid - A * v, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.ink;
        ctx.beginPath();
        ctx.arc(X(tn), mid - A * v, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      LA.text(ctx, "0 s", L, d.h - 10, C.muted, "10px sans-serif");
      LA.text(ctx, "1 s", R, d.h - 10, C.muted, "10px sans-serif", "right");
      LA.text(ctx, "— " + p.f + " Hz signal", L + 30, d.h - 10, C.blue, "11px sans-serif");
      if (p.f > p.fs / 2) LA.text(ctx, "- - " + alias(p.f, p.fs) + " Hz alias", L + 150, d.h - 10, C.orange, "11px sans-serif");
    },
  });
})();
