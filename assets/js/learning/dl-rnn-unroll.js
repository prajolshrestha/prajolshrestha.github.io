/*
 * An Elman RNN unrolled through time, the recurrence in 03_RNN's RNN layer:
 * h_t = tanh(W [h_(t-1); x_t] + b). The forward pass fills the hidden state
 * left to right; the backward pass carries dL/dh from the last step back,
 * multiplying by diag(1 - h^2) W_hh at every step - which is why gradients
 * from far in the past shrink (or explode) geometrically.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-rnn");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var T = 8;
  var XS = [0.9, -0.4, 0.3, 0.8, -0.7, 0.1, 0.5, -0.2];
  var WX = [0.6, -0.5];
  var B = [0.05, -0.05];

  function run(scale) {
    // W_hh = scale * rotation(0.6 rad): its largest singular value is `scale`.
    var c = Math.cos(0.6) * scale, s = Math.sin(0.6) * scale;
    var W = [[c, -s], [s, c]];
    var h = [[0, 0]];
    for (var t = 0; t < T; t++) {
      var p = h[t];
      h.push([0, 1].map(function (i) {
        return Math.tanh(W[i][0] * p[0] + W[i][1] * p[1] + WX[i] * XS[t] + B[i]);
      }));
    }
    // Backward from a loss on the last hidden state: dL/dh_T = [1, 1].
    var g = [];
    g[T] = [1, 1];
    for (t = T; t >= 1; t--) {
      var d = [0, 1].map(function (i) {
        return g[t][i] * (1 - h[t][i] * h[t][i]);
      });
      // dL/dh_(t-1) = W^T d
      g[t - 1] = [W[0][0] * d[0] + W[1][0] * d[1], W[0][1] * d[0] + W[1][1] * d[1]];
    }
    return { h: h, g: g };
  }
  function norm(v) {
    return Math.sqrt(v[0] * v[0] + v[1] * v[1]);
  }

  LA.create({
    el: host,
    fps: 1.6,
    height: function (p, w) {
      return w < 560 ? 250 : 230;
    },
    params: [{ id: "scale", label: "size of W_hh", min: 0.4, max: 2.0, step: 0.1, value: 0.9 }],
    init: function (p) {
      return { i: 0, r: run(p.scale) };
    },
    done: function (s) {
      return s.i >= 2 * T;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s) {
      if (s.i <= T) return "forward: h_" + s.i + " = tanh(W_hh h_" + Math.max(0, s.i - 1) + " + W_xh x_" + s.i + " + b)";
      return "backward through time: dL/dh_" + (2 * T - s.i);
    },
    detail: function (s, p) {
      var r = s.r;
      if (s.i === 0) return "the same weights are reused at every step; the batch dimension in 03_RNN plays the role of time";
      if (s.i <= T) {
        var h = r.h[s.i];
        return "x_" + s.i + " = " + XS[s.i - 1].toFixed(1) + "   h_" + s.i + " = [" + h[0].toFixed(3) + ", " + h[1].toFixed(3) + "]";
      }
      var t = 2 * T - s.i, gn = norm(r.g[t]);
      return "‖dL/dh_" + t + "‖ = " + gn.toExponential(2) + "   (" + (T - t) + " steps back from the loss at step " + T + ")\neach step multiplies by diag(1 − h²)·W_hhᵀ: size " + p.scale.toFixed(1) + " " + (p.scale < 1 ? "< 1: the product shrinks, so early steps barely learn (vanishing)" : "\u2265 1: the product can grow (exploding), held back only by tanh's slope < 1");
    },
    draw: function (ctx, s, p, C, d) {
      var r = s.r, narrow = d.w < 560;
      var x0 = 30, x1 = d.w - 20, cw = (x1 - x0) / (T + 1);
      var yh = d.h * 0.42, yx = d.h * 0.8, rr = Math.min(18, cw * 0.38);
      var gmax = 0;
      for (var t = 0; t <= T; t++) gmax = Math.max(gmax, norm(r.g[t]));
      for (t = 0; t <= T; t++) {
        var cx = x0 + t * cw + cw / 2;
        var fwd = s.i >= t;
        var bt = 2 * T - s.i;
        var back = s.i > T && t >= bt;
        // Recurrent arrow.
        if (t < T) {
          ctx.strokeStyle = s.i > t ? C.blue : C.grid;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx + rr, yh);
          ctx.lineTo(cx + cw - rr - 4, yh);
          ctx.stroke();
        }
        if (t >= 1) {
          ctx.strokeStyle = fwd ? C.violet : C.grid;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx, yx - 12);
          ctx.lineTo(cx, yh + rr + 2);
          ctx.stroke();
          LA.cell(ctx, cx - 16, yx - 11, 32, 22, C.violetFill, C.violet, XS[t - 1].toFixed(1), C.ink, "10px sans-serif");
        }
        // Hidden-state node, with a gradient halo during the backward pass.
        if (back) {
          var gr = rr + 3 + 14 * (norm(r.g[t]) / (gmax || 1));
          ctx.beginPath();
          ctx.arc(cx, yh, gr, 0, Math.PI * 2);
          ctx.fillStyle = C.orangeFill;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(cx, yh, rr, 0, Math.PI * 2);
        ctx.fillStyle = fwd ? C.blueFill : C.idle;
        ctx.fill();
        ctx.strokeStyle = fwd ? C.blue : C.grid;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        LA.text(ctx, "h" + t, cx, yh, C.ink, "11px sans-serif", "center");
        if (back) LA.text(ctx, norm(r.g[t]).toExponential(1), cx, yh - rr - 22, C.orange, (narrow ? "9px" : "10px") + " monospace", "center");
        else if (fwd && t > 0 && !narrow) LA.text(ctx, r.h[t][0].toFixed(2) + "," + r.h[t][1].toFixed(2), cx, yh - rr - 10, C.muted, "9px monospace", "center");
      }
      LA.text(ctx, "x_t", 8, yx, C.violet, "10px sans-serif");
    },
  });
})();
