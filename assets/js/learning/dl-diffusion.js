/*
 * The forward (noising) process of 08_transformer_diffusion's DDPMSampler,
 * in closed form: x_t = sqrt(abar_t) x_0 + sqrt(1 - abar_t) eps, with the
 * script's schedule (beta from 0.00085 to 0.012, linear in sqrt(beta), 1000
 * steps). The animation stops every 20 steps, like the 50-step sampler.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-diffusion");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var T = 1000, G = 20;
  var ABAR = [];
  (function () {
    var a = 1, s0 = Math.sqrt(0.00085), s1 = Math.sqrt(0.012);
    for (var t = 0; t < T; t++) {
      var sb = s0 + ((s1 - s0) * t) / (T - 1);
      a *= 1 - sb * sb;
      ABAR.push(a);
    }
  })();

  // A 20x20 test image in [-1, 1]: a ring and a bar.
  var X0 = [];
  for (var i = 0; i < G; i++) {
    for (var j = 0; j < G; j++) {
      var dx = j - 9.5, dy = i - 9.5, r = Math.sqrt(dx * dx + dy * dy);
      var v = Math.abs(r - 6) < 1.6 || (i >= 9 && i <= 10 && j >= 5 && j <= 14) ? 1 : -1;
      X0.push(v);
    }
  }
  // Fixed Gaussian noise (Box-Muller on a small LCG) so the picture is stable.
  var EPS = [];
  (function () {
    var seed = 12345;
    function u() {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return (seed + 1) / 2147483649;
    }
    for (var k = 0; k < G * G; k++) EPS.push(Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()));
  })();

  var STOPS = [0];
  for (var q = 1; q <= 50; q++) STOPS.push(Math.min(999, q * 20 - (q === 50 ? 1 : 0)));

  LA.create({
    el: host,
    fps: 3,
    height: function (p, w) {
      return w < 560 ? 330 : 260;
    },
    init: function () {
      return { k: 0 };
    },
    done: function (s) {
      return s.k >= STOPS.length - 1;
    },
    step: function (s) {
      s.k++;
    },
    label: function (s) {
      var t = STOPS[s.k];
      return "t = " + t + "    √ā = " + Math.sqrt(ABAR[t]).toFixed(3) + "    √(1 − ā) = " + Math.sqrt(1 - ABAR[t]).toFixed(3);
    },
    detail: function (s) {
      var t = STOPS[s.k];
      var snr = ABAR[t] / (1 - ABAR[t]);
      return "x_t = " + Math.sqrt(ABAR[t]).toFixed(3) + "·x₀ + " + Math.sqrt(1 - ABAR[t]).toFixed(3) + "·ε     signal-to-noise ratio ā/(1−ā) = " + snr.toExponential(2) +
        "\nadd_noise jumps straight to any t in one step; generation runs the other way, removing the UNet's predicted ε one stop at a time";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560, t = STOPS[s.k];
      var a = Math.sqrt(ABAR[t]), b = Math.sqrt(1 - ABAR[t]);
      var side = Math.min(narrow ? d.w - 40 : 200, d.h - 60);
      var px = side / G;
      function img(x, y, f, title) {
        LA.text(ctx, title, x, y - 10, C.muted, "11px sans-serif");
        for (var i = 0; i < G; i++) {
          for (var j = 0; j < G; j++) {
            var v = f(i * G + j);
            var g = Math.round(255 * Math.max(0, Math.min(1, (v + 1) / 2)));
            ctx.fillStyle = "rgb(" + g + "," + g + "," + g + ")";
            ctx.fillRect(x + j * px, y + i * px, px + 0.5, px + 0.5);
          }
        }
        ctx.strokeStyle = C.grid;
        ctx.strokeRect(x, y, side, side);
      }
      var y0 = 26;
      if (narrow) {
        var small = (d.w - 60) / 3;
        side = small;
        px = side / G;
        img(14, y0, function (k) { return X0[k]; }, "x₀");
        img(30 + small, y0, function (k) { return EPS[k]; }, "ε");
        img(46 + 2 * small, y0, function (k) { return a * X0[k] + b * EPS[k]; }, "x_t");
      } else {
        img(20, y0, function (k) { return X0[k]; }, "x₀ (clean)");
        img(40 + side, y0, function (k) { return EPS[k]; }, "ε ~ N(0, I)");
        img(60 + 2 * side, y0, function (k) { return a * X0[k] + b * EPS[k]; }, "x_t = √ā·x₀ + √(1−ā)·ε");
      }
      // Schedule strip: how far along the 1000 steps we are.
      var sx = 20, sy = narrow ? y0 + side + 30 : y0 + side + 26, sw = d.w - 40;
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var k = 0; k < T; k += 5) {
        var X = sx + (k / (T - 1)) * sw, Y = sy + 30 - 30 * Math.sqrt(ABAR[k]);
        if (k === 0) ctx.moveTo(X, Y);
        else ctx.lineTo(X, Y);
      }
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2;
      ctx.stroke();
      var mx = sx + (t / (T - 1)) * sw;
      ctx.fillStyle = C.orange;
      ctx.beginPath();
      ctx.arc(mx, sy + 30 - 30 * a, 5, 0, Math.PI * 2);
      ctx.fill();
      LA.text(ctx, "√ā_t from t = 0 to 999", sx, sy + 44, C.muted, "10px sans-serif");
    },
  });
})();
