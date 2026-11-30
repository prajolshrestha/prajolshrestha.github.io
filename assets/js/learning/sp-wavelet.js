/*
 * Building a time-frequency map with complex Morlet wavelets, the method of
 * time_freq_analysis_via_complex_wavlet.m. The signal is a chirp (4 -> 20 Hz)
 * plus a 30 Hz burst. Each step convolves it with one wavelet and paints that
 * row of the scalogram with the power |convolution|^2.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-wavelet");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var FS = 128, DUR = 4, NS = FS * DUR;
  var FREQS = [];
  for (var f = 2; f <= 40; f += 1.5) FREQS.push(f);
  var SIG = [];
  for (var n = 0; n < NS; n++) {
    var t = n / FS;
    var chirp = Math.sin(2 * Math.PI * (4 * t + 2 * t * t)); // instantaneous 4 + 4t Hz
    var burst = t > 2.6 && t < 3.2 ? 0.9 * Math.sin(2 * Math.PI * 30 * t) * Math.sin((Math.PI * (t - 2.6)) / 0.6) : 0;
    SIG.push(chirp + burst);
  }

  function row(fr, cycles) {
    // complex Morlet with `cycles` cycles under the Gaussian's FWHM
    var fwhm = cycles / fr, half = Math.ceil(fwhm * 1.5 * FS);
    var wr = [], wi = [], norm = 0;
    for (var k = -half; k <= half; k++) {
      var tt = k / FS, g = Math.exp((-4 * Math.LN2 * tt * tt) / (fwhm * fwhm));
      wr.push(Math.cos(2 * Math.PI * fr * tt) * g);
      wi.push(Math.sin(2 * Math.PI * fr * tt) * g);
      norm += g;
    }
    var out = [];
    for (var i = 0; i < NS; i += 2) {
      var re = 0, im = 0;
      for (var q = 0; q < wr.length; q++) {
        var idx = i + q - half;
        if (idx < 0 || idx >= NS) continue;
        re += SIG[idx] * wr[q];
        im += SIG[idx] * wi[q];
      }
      out.push((re * re + im * im) / (norm * norm) * 4);
    }
    return { pow: out, wr: wr, fwhm: fwhm };
  }
  function shade(C, v) {
    var a = parseInt(C.face.slice(1), 16), b = parseInt(C.blue.slice(1), 16);
    var u = Math.max(0, Math.min(1, v));
    var r = ((a >> 16) & 255) + ((((b >> 16) & 255) - ((a >> 16) & 255)) * u);
    var g = ((a >> 8) & 255) + ((((b >> 8) & 255) - ((a >> 8) & 255)) * u);
    var bl = (a & 255) + (((b & 255) - (a & 255)) * u);
    return "rgb(" + Math.round(r) + "," + Math.round(g) + "," + Math.round(bl) + ")";
  }

  LA.create({
    el: host,
    fps: 4,
    height: function (p, w) {
      return w < 560 ? 330 : 340;
    },
    params: [{ id: "cyc", label: "cycles per wavelet", min: 3, max: 12, step: 1, value: 6 }],
    init: function () {
      return { i: -1, rows: [] };
    },
    done: function (s) {
      return s.i >= FREQS.length - 1;
    },
    step: function (s, p) {
      s.i++;
      s.rows.push(row(FREQS[s.i], p.cyc));
    },
    label: function (s, p) {
      return s.i < 0 ? "signal: chirp 4 → 20 Hz plus a 30 Hz burst at 2.6–3.2 s" : "wavelet at " + FREQS[s.i].toFixed(1) + " Hz:  FWHM " + (s.rows[s.i].fwhm * 1000).toFixed(0) + " ms in time";
    },
    detail: function (s, p) {
      if (s.i < 0) return "each row of the map = |signal ∗ complex Morlet(f)|²: how much of frequency f is present at each moment";
      var r = s.rows[s.i], best = 0, at = 0;
      r.pow.forEach(function (v, k) {
        if (v > best) { best = v; at = k; }
      });
      var fr = FREQS[s.i];
      return "strongest at t = " + ((at * 2) / FS).toFixed(2) + " s (power " + best.toFixed(2) + ").  Wavelet spans " + p.cyc + " cycles: frequency resolution ≈ " + (0.88 * fr / p.cyc).toFixed(1) + " Hz FWHM" +
        "\nmore cycles → sharper in frequency, blurrier in time. You cannot have both (the uncertainty principle)";
    },
    draw: function (ctx, s, p, C, d) {
      var L = 40, R = d.w - 12;
      // Signal strip.
      var sy = 26, sh = 44;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      SIG.forEach(function (v, k) {
        var x = L + ((R - L) * k) / (NS - 1), y = sy + sh / 2 - (v / 2) * (sh / 2);
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      LA.text(ctx, "signal", 4, sy + sh / 2, C.muted, "10px sans-serif");
      // Current wavelet (real part), drawn at the left for scale.
      if (s.i >= 0) {
        var wr = s.rows[s.i].wr;
        ctx.strokeStyle = C.orange;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        wr.forEach(function (v, k) {
          var x = L + ((R - L) * k) / (NS - 1), y = sy - 12 - v * 8;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }
      // Scalogram: frequency upward.
      var gy = sy + sh + 16, gh = d.h - gy - 22;
      var rh = gh / FREQS.length, cols = NS / 2, cw = (R - L) / cols;
      for (var r = 0; r < s.rows.length; r++) {
        var pow = s.rows[r].pow, y0 = gy + gh - (r + 1) * rh;
        for (var c = 0; c < cols; c++) {
          ctx.fillStyle = shade(C, Math.sqrt(pow[c]) * 1.1);
          ctx.fillRect(L + c * cw, y0, cw + 0.6, rh + 0.6);
        }
      }
      ctx.strokeStyle = C.grid;
      ctx.strokeRect(L, gy, R - L, gh);
      [5, 20, 35].forEach(function (fr) {
        var y = gy + gh - ((fr - 2) / 1.5 + 0.5) * rh;
        LA.text(ctx, fr + " Hz", L - 4, y, C.muted, "10px sans-serif", "right");
      });
      [0, 1, 2, 3, 4].forEach(function (t) {
        LA.text(ctx, t + " s", L + ((R - L) * t) / DUR, d.h - 10, C.muted, "10px sans-serif", "center");
      });
    },
  });
})();
