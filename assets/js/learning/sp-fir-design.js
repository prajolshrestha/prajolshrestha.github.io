/*
 * Windowed-sinc FIR design, as scipy.signal.firwin does it: truncate the ideal
 * low-pass impulse response (a sinc) to N taps, taper it with a window, and
 * normalise to unit gain at DC. The animation grows N; the frequency response
 * below is computed exactly from the taps.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-fir");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var WINDOWS = {
    boxcar: function () { return 1; },
    hann: function (n, N) { return N === 1 ? 1 : 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / (N - 1)); },
    hamming: function (n, N) { return N === 1 ? 1 : 0.54 - 0.46 * Math.cos((2 * Math.PI * n) / (N - 1)); },
    blackman: function (n, N) {
      if (N === 1) return 1;
      var x = (2 * Math.PI * n) / (N - 1);
      return 0.42 - 0.5 * Math.cos(x) + 0.08 * Math.cos(2 * x);
    },
  };
  var NF = 300;

  function design(N, fc, win) {
    // fc as a fraction of the sampling rate (0..0.5)
    var h = [], m = (N - 1) / 2, sum = 0;
    for (var n = 0; n < N; n++) {
      var t = n - m;
      var v = t === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * t) / (Math.PI * t);
      v *= WINDOWS[win](n, N);
      h.push(v);
      sum += v;
    }
    return h.map(function (v) { return v / sum; });
  }
  function response(h) {
    var out = [];
    for (var i = 0; i <= NF; i++) {
      var w = (Math.PI * i) / NF, re = 0, im = 0;
      for (var n = 0; n < h.length; n++) {
        re += h[n] * Math.cos(w * n);
        im -= h[n] * Math.sin(w * n);
      }
      out.push(Math.hypot(re, im));
    }
    return out;
  }
  function stats(H, fc) {
    // stopband: from fc + 0.1 (fraction of fs) to 0.5 ; passband: 0 .. fc - 0.05
    var stop = 0, pass = 0;
    for (var i = 0; i <= NF; i++) {
      var f = (0.5 * i) / NF;
      if (f >= fc + 0.1) stop = Math.max(stop, H[i]);
      if (f <= fc - 0.05) pass = Math.max(pass, Math.abs(H[i] - 1));
    }
    return { stop: 20 * Math.log10(Math.max(stop, 1e-9)), pass: pass };
  }

  LA.create({
    el: host,
    fps: 1.5,
    height: function (p, w) {
      return w < 560 ? 340 : 320;
    },
    params: [
      {
        id: "win",
        label: "window",
        value: "hamming",
        choices: [
          { value: "boxcar", label: "boxcar (plain truncation)" },
          { value: "hann", label: "Hann" },
          { value: "hamming", label: "Hamming (firwin's default)" },
          { value: "blackman", label: "Blackman" },
        ],
      },
      { id: "fc", label: "cutoff (fraction of fs)", min: 0.05, max: 0.4, step: 0.01, value: 0.15 },
    ],
    init: function (p) {
      var s = { N: 5 };
      s.h = design(s.N, p.fc, p.win);
      s.H = response(s.h);
      return s;
    },
    done: function (s) {
      return s.N >= 61;
    },
    step: function (s, p) {
      s.N += 4;
      s.h = design(s.N, p.fc, p.win);
      s.H = response(s.h);
    },
    label: function (s, p) {
      return "N = " + s.N + " taps, cutoff " + p.fc.toFixed(2) + "·fs, " + p.win + " window";
    },
    detail: function (s, p) {
      var st = stats(s.H, p.fc);
      return "worst stopband gain beyond " + (p.fc + 0.1).toFixed(2) + "·fs: " + st.stop.toFixed(1) + " dB     worst passband ripple below " + (p.fc - 0.05).toFixed(2) + "·fs: " + (st.pass * 100).toFixed(2) + "%" +
        "\nmore taps → a steeper transition. The window sets the floor: the ripple next to the edge stays near −21 dB (boxcar), −44 (Hann), −53 (Hamming), −75 dB (Blackman) for any N";
    },
    draw: function (ctx, s, p, C, d) {
      var L = 46, R = d.w - 14;
      var top = 16, midSplit = d.h * 0.38;
      // Taps (stems), centred.
      var maxH = Math.max.apply(null, s.h.map(Math.abs));
      var base = top + (midSplit - top) * 0.72, amp = (midSplit - top) * 0.65;
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L, base);
      ctx.lineTo(R, base);
      ctx.stroke();
      var dx = (R - L) / 61;
      var off = L + ((61 - s.N) / 2) * dx;
      s.h.forEach(function (v, n) {
        var x = off + (n + 0.5) * dx, y = base - (v / maxH) * amp;
        ctx.strokeStyle = C.violet;
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = C.violet;
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      LA.text(ctx, "taps h[n]", L, top, C.muted, "10px sans-serif");
      // Magnitude response in dB, -80..+5.
      var gt = midSplit + 16, gb = d.h - 22;
      function Y(db) {
        return gt + ((5 - db) / 85) * (gb - gt);
      }
      function X(f) {
        return L + (f / 0.5) * (R - L);
      }
      [0, -20, -40, -60, -80].forEach(function (db) {
        ctx.strokeStyle = C.grid;
        ctx.beginPath();
        ctx.moveTo(L, Y(db));
        ctx.lineTo(R, Y(db));
        ctx.stroke();
        LA.text(ctx, db + " dB", L - 4, Y(db), C.muted, "10px sans-serif", "right");
      });
      [0, 0.1, 0.2, 0.3, 0.4].forEach(function (f) {
        LA.text(ctx, f.toFixed(1), X(f), gb + 10, C.muted, "10px sans-serif", "center");
      });
      LA.text(ctx, "0.5\u00b7fs", R, gb + 10, C.muted, "10px sans-serif", "right");
      LA.text(ctx, "|H| in dB", L, gt - 6, C.muted, "10px sans-serif");
      ctx.strokeStyle = C.orange;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(X(p.fc), gt);
      ctx.lineTo(X(p.fc), gb);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2;
      ctx.beginPath();
      s.H.forEach(function (m, i) {
        var db = Math.max(-80, 20 * Math.log10(Math.max(m, 1e-6)));
        var x = X((0.5 * i) / NF), y = Y(db);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    },
  });
})();
