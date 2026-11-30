/*
 * integral.c's trapezoidal rule for f(x) = e^-x sin x on [0, pi/2], one
 * trapezoid at a time, with the running sum and the error against the exact
 * value (1 - e^(-pi/2)) / 2.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-c-trapezoid");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var A = 0, B = Math.PI / 2;
  var EXACT = (1 - Math.exp(-Math.PI / 2)) / 2;
  function f(x) {
    return Math.exp(-x) * Math.sin(x);
  }

  LA.create({
    el: host,
    fps: 2,
    height: function (p, w) {
      return w < 560 ? 240 : 280;
    },
    params: [{ id: "n", label: "trapezoids n", min: 1, max: 24, step: 1, value: 6 }],
    init: function () {
      return { k: 0, area: 0 };
    },
    done: function (s, p) {
      return s.k >= p.n;
    },
    step: function (s, p) {
      if (s.k >= p.n) return;
      var h = (B - A) / p.n, x = A + s.k * h;
      s.area += (h * (f(x) + f(x + h))) / 2;
      s.k++;
    },
    label: function (s, p) {
      return "h = (π/2 − 0) / " + p.n + " = " + ((B - A) / p.n).toFixed(4) + "    sum after " + s.k + " of " + p.n + ": " + s.area.toFixed(6);
    },
    detail: function (s, p) {
      if (s.k === 0) return "exact value: (1 − e^(−π/2)) / 2 = " + EXACT.toFixed(9);
      var h = (B - A) / p.n, x = A + (s.k - 1) * h;
      var line = "trapezoid " + s.k + ": h · (f(" + x.toFixed(3) + ") + f(" + (x + h).toFixed(3) + ")) / 2 = " + ((h * (f(x) + f(x + h))) / 2).toFixed(6);
      if (s.k < p.n) return line;
      var err = Math.abs(s.area - EXACT);
      return line + "\ndone: " + s.area.toFixed(9) + ", error " + err.toExponential(2) + ". Doubling n cuts the error about 4× (it scales as h²).";
    },
    draw: function (ctx, s, p, C, d) {
      var L = 40, R = d.w - 16, T = 16, Bm = d.h - 30;
      var ymax = 0.36;
      function X(x) {
        return L + ((x - A) / (B - A)) * (R - L);
      }
      function Y(y) {
        return Bm - (y / ymax) * (Bm - T);
      }
      // Axes.
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L, T);
      ctx.lineTo(L, Bm);
      ctx.lineTo(R, Bm);
      ctx.stroke();
      [0, 0.1, 0.2, 0.3].forEach(function (t) {
        LA.text(ctx, t.toFixed(1), L - 6, Y(t), C.muted, "10px sans-serif", "right");
      });
      [[0, "0"], [Math.PI / 4, "π/4"], [Math.PI / 2, "π/2"]].forEach(function (t) {
        LA.text(ctx, t[1], X(t[0]), Bm + 12, C.muted, "10px sans-serif", "center");
      });
      // Trapezoids so far.
      var h = (B - A) / p.n;
      for (var k = 0; k < s.k; k++) {
        var x1 = A + k * h, x2 = x1 + h;
        ctx.beginPath();
        ctx.moveTo(X(x1), Y(0));
        ctx.lineTo(X(x1), Y(f(x1)));
        ctx.lineTo(X(x2), Y(f(x2)));
        ctx.lineTo(X(x2), Y(0));
        ctx.closePath();
        ctx.fillStyle = k === s.k - 1 ? C.orangeFill : C.blueFill;
        ctx.fill();
        ctx.strokeStyle = k === s.k - 1 ? C.orange : C.blue;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      // The curve.
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var i = 0; i <= 200; i++) {
        var x = A + ((B - A) * i) / 200;
        if (i === 0) ctx.moveTo(X(x), Y(f(x)));
        else ctx.lineTo(X(x), Y(f(x)));
      }
      ctx.stroke();
      LA.text(ctx, "f(x) = e⁻ˣ sin x", X(1.05), Y(0.33), C.ink, "12px sans-serif");
    },
  });
})();
