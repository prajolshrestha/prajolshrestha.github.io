/*
 * A function with its derivatives, as in Autograd/basics/00_intro.py:
 * f(x) = x^2 + sin x, f'(x) = 2x + cos x, f''(x) = 2 - sin x. The tangent
 * slope at the marble is f'(x); gradient descent follows it downhill.
 * Because f'' >= 1 > 0 everywhere, f is convex and the marble always arrives.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-autodiff");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  function f(x) { return x * x + Math.sin(x); }
  function d1(x) { return 2 * x + Math.cos(x); }
  function d2(x) { return 2 - Math.sin(x); }

  LA.create({
    el: host,
    fps: 2.5,
    height: function () {
      return 330;
    },
    params: [
      { id: "lr", label: "step size η", min: 0.05, max: 0.9, step: 0.05, value: 0.2 },
      { id: "x0", label: "start x₀", min: -3, max: 3, step: 0.1, value: 2.5 },
    ],
    init: function (p) {
      return { k: 0, x: p.x0, trail: [p.x0] };
    },
    done: function (s) {
      return s.k >= 30 || Math.abs(d1(s.x)) < 1e-4;
    },
    step: function (s, p) {
      s.x = s.x - p.lr * d1(s.x);
      s.trail.push(s.x);
      s.k++;
    },
    label: function (s) {
      return "minimum where f'(x) = 0: x ≈ −0.4502, f ≈ −0.2325";
    },
    detail: function (s, p) {
      return "step " + s.k + "   x = " + s.x.toFixed(4) + "   f(x) = " + f(s.x).toFixed(4) +
        "   f'(x) = " + d1(s.x).toFixed(4) + "   f''(x) = " + d2(s.x).toFixed(4) +
        "\nupdate  x ← x − η f'(x) = x − " + p.lr + " × " + d1(s.x).toFixed(3);
    },
    draw: function (ctx, s, p, C, d) {
      var padL = 32, padR = 14, top = 16, bot = 22;
      var x0 = -3.2, x1 = 3.2, y0 = -7, y1 = 10;
      function P(x, y) {
        return [padL + ((x - x0) / (x1 - x0)) * (d.w - padL - padR), top + (1 - (y - y0) / (y1 - y0)) * (d.h - top - bot)];
      }
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.fillStyle = C.muted;
      ctx.font = "10px sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      [-5, 0, 5, 10].forEach(function (v) {
        var y = Math.round(P(0, v)[1]) + 0.5;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(d.w - padR, y);
        ctx.stroke();
        ctx.fillText(String(v), padL - 4, y);
      });
      function curve(fn, color, w, dash) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        for (var i = 0; i <= 200; i++) {
          var x = x0 + ((x1 - x0) * i) / 200;
          var q = P(x, fn(x));
          i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
        }
        ctx.stroke();
        ctx.restore();
      }
      curve(d2, C.violet, 1.6, [2, 3]);
      curve(d1, C.green, 1.8, [6, 4]);
      curve(f, C.blue, 2.6);

      // Tangent at the marble: slope f'(x).
      var x = s.x, m = d1(x), half = 0.9;
      var ta = P(x - half, f(x) - m * half), tb = P(x + half, f(x) + m * half);
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ta[0], ta[1]);
      ctx.lineTo(tb[0], tb[1]);
      ctx.stroke();

      // Trail of visited points and the marble.
      s.trail.forEach(function (v, i) {
        var q = P(v, f(v));
        ctx.fillStyle = i === s.trail.length - 1 ? C.orange : C.muted;
        ctx.beginPath();
        ctx.arc(q[0], q[1], i === s.trail.length - 1 ? 5.5 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      // The slope as a point on the f' curve.
      var g = P(x, m);
      ctx.strokeStyle = C.muted;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(g[0], g[1]);
      ctx.lineTo(P(x, f(x))[0], P(x, f(x))[1]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C.green;
      ctx.beginPath();
      ctx.arc(g[0], g[1], 4, 0, Math.PI * 2);
      ctx.fill();

      // Legend.
      [["f(x) = x² + sin x", C.blue], ["f'(x) = 2x + cos x", C.green], ["f''(x) = 2 − sin x", C.violet]].forEach(function (it, i) {
        ctx.fillStyle = it[1];
        ctx.fillRect(padL + 10, top + 6 + i * 15, 14, 2);
        ctx.fillStyle = C.ink;
        ctx.font = "11px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(it[0], padL + 30, top + 7 + i * 15);
      });
    },
  });
})();
