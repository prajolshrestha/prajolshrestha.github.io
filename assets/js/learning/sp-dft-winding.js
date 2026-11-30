/*
 * The Fourier transform as winding. Wrap the signal around the origin at a
 * trial frequency: each sample becomes a point at distance x(t) and angle
 * -2 pi f t. When f matches a frequency in the signal the loops pile up on
 * one side and the centre of mass moves away from the origin. The distance
 * of that centre from the origin, plotted against f, is the magnitude
 * spectrum - |X[k]| / N for the DFT.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-winding");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 400, FMAX = 7, SWEEP = 14; // seconds to sweep 0..FMAX
  var SIGNALS = {
    one: { label: "1 + cos(2π·3t)", f: function (t) { return 1 + Math.cos(2 * Math.PI * 3 * t); } },
    two: { label: "1 + cos(2π·2t) + 0.6 cos(2π·5t)", f: function (t) { return 1 + Math.cos(2 * Math.PI * 2 * t) + 0.6 * Math.cos(2 * Math.PI * 5 * t); } },
  };

  function com(sig, f) {
    var re = 0, im = 0;
    for (var n = 0; n < N; n++) {
      var t = n / N, x = sig(t);
      re += x * Math.cos(-2 * Math.PI * f * t);
      im += x * Math.sin(-2 * Math.PI * f * t);
    }
    return [re / N, im / N];
  }

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.5,
    height: function (p, w) {
      return w < 560 ? 440 : 280;
    },
    params: [
      {
        id: "sig",
        label: "signal (1 second)",
        value: "one",
        choices: [
          { value: "one", label: "1 + cos(2π·3t)" },
          { value: "two", label: "1 + cos(2π·2t) + 0.6 cos(2π·5t)" },
        ],
      },
    ],
    init: function (p) {
      // Precompute the spectrum curve once per signal.
      var sig = SIGNALS[p.sig].f, curve = [];
      for (var i = 0; i <= 280; i++) {
        var f = (FMAX * i) / 280, c = com(sig, f);
        curve.push(Math.hypot(c[0], c[1]));
      }
      return { t: 0, curve: curve };
    },
    label: function (s, p) {
      var f = ((s.t || 0) % SWEEP) / SWEEP * FMAX;
      return "winding frequency f = " + f.toFixed(2) + " turns per second   signal: " + SIGNALS[p.sig].label;
    },
    detail: function (s, p) {
      var f = ((s.t || 0) % SWEEP) / SWEEP * FMAX;
      var c = com(SIGNALS[p.sig].f, f);
      return "centre of mass = (1/N) Σ x[n] e^(−2πi f n/N) = " + c[0].toFixed(3) + (c[1] < 0 ? " − " : " + ") + Math.abs(c[1]).toFixed(3) + "i" +
        "     distance from origin = " + Math.hypot(c[0], c[1]).toFixed(3) +
        "\nat whole f = k this is exactly X[k]/N; it jumps to 0.5 (half the cosine's amplitude) when f hits a frequency in the signal, and to 1 at f = 0 (the mean)";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var f = ((s.t || 0) % SWEEP) / SWEEP * FMAX;
      var sig = SIGNALS[p.sig].f;
      var R = narrow ? Math.min(d.w / 2 - 20, 120) : Math.min(d.h / 2 - 20, 120);
      var ox = narrow ? d.w / 2 : R + 24, oy = narrow ? R + 20 : d.h / 2;
      var sc = R / 2.6;
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ox - R, oy);
      ctx.lineTo(ox + R, oy);
      ctx.moveTo(ox, oy - R);
      ctx.lineTo(ox, oy + R);
      ctx.stroke();
      // The wound signal.
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (var n = 0; n <= N; n++) {
        var t = n / N, x = sig(t), a = -2 * Math.PI * f * t;
        var px = ox + x * Math.cos(a) * sc, py = oy - x * Math.sin(a) * sc;
        if (n === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      var c = com(sig, f);
      ctx.fillStyle = C.face;
      ctx.beginPath();
      ctx.arc(ox + c[0] * sc, oy - c[1] * sc, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.orange;
      ctx.beginPath();
      ctx.arc(ox + c[0] * sc, oy - c[1] * sc, 5.5, 0, Math.PI * 2);
      ctx.fill();
      // Spectrum traced so far.
      var gx = narrow ? 30 : ox + R + 50, gy = narrow ? oy + R + 40 : 20;
      var gw = narrow ? d.w - 46 : d.w - gx - 16, gh = narrow ? d.h - gy - 30 : d.h - 50;
      ctx.strokeStyle = C.grid;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();
      for (var k = 0; k <= FMAX; k++) LA.text(ctx, String(k), gx + (gw * k) / FMAX, gy + gh + 10, C.muted, "10px sans-serif", "center");
      LA.text(ctx, "1", gx - 6, gy + gh * 0.0 + 4, C.muted, "10px sans-serif", "right");
      LA.text(ctx, "0.5", gx - 6, gy + gh * 0.5, C.muted, "10px sans-serif", "right");
      LA.text(ctx, "distance of centre of mass vs f", gx + 6, gy + 4, C.muted, "10px sans-serif");
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2;
      ctx.beginPath();
      var upto = Math.round((f / FMAX) * 280);
      for (var i = 0; i <= upto; i++) {
        var X = gx + (gw * i) / 280, Y = gy + gh - Math.min(1.05, s.curve[i]) * gh;
        if (i === 0) ctx.moveTo(X, Y);
        else ctx.lineTo(X, Y);
      }
      ctx.stroke();
    },
  });
})();
