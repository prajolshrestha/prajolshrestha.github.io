/*
 * Backpropagation through a tiny network, the same layer stack as the NumPy
 * framework in 01_ANN: FullyConnected -> ReLU -> FullyConnected -> SoftMax,
 * with cross-entropy loss and plain SGD. Every number shown is computed live.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-backprop");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var X = [1.0, 0.5];
  var Y = [1, 0]; // one-hot: the input belongs to class 0
  var PHASES = ["forward: hidden layer", "forward: output logits", "softmax + cross-entropy", "backward: output layer", "backward: hidden layer", "SGD update"];

  function fresh() {
    return {
      W1: [[0.4, -0.6, 0.3], [0.2, 0.5, -0.4]],
      b1: [0.1, 0.0, 0.05],
      W2: [[0.5, -0.3], [-0.4, 0.6], [0.7, 0.2]],
      b2: [0.0, 0.0],
    };
  }

  // Full forward + backward pass for the current weights.
  function compute(net) {
    var z1 = [0, 1, 2].map(function (j) {
      return X[0] * net.W1[0][j] + X[1] * net.W1[1][j] + net.b1[j];
    });
    var h = z1.map(function (v) {
      return Math.max(0, v);
    });
    var z2 = [0, 1].map(function (k) {
      return h[0] * net.W2[0][k] + h[1] * net.W2[1][k] + h[2] * net.W2[2][k] + net.b2[k];
    });
    var m = Math.max(z2[0], z2[1]);
    var e = z2.map(function (v) {
      return Math.exp(v - m);
    });
    var s = e[0] + e[1];
    var p = e.map(function (v) {
      return v / s;
    });
    var loss = -Math.log(p[0] + 1e-16);
    var dz2 = [p[0] - Y[0], p[1] - Y[1]];
    var dh = [0, 1, 2].map(function (j) {
      return dz2[0] * net.W2[j][0] + dz2[1] * net.W2[j][1];
    });
    var dz1 = dh.map(function (v, j) {
      return z1[j] > 0 ? v : 0;
    });
    return { z1: z1, h: h, z2: z2, p: p, loss: loss, dz2: dz2, dh: dh, dz1: dz1 };
  }

  function f2(v) {
    return (v >= 0 ? " " : "") + v.toFixed(2);
  }

  LA.create({
    el: host,
    fps: 1.1,
    height: function (p, w) {
      return w < 560 ? 300 : 280;
    },
    params: [{ id: "lr", label: "learning rate", min: 0.1, max: 2, step: 0.1, value: 0.5 }],
    init: function () {
      var net = fresh();
      return { net: net, phase: -1, iter: 0, c: compute(net), losses: [] };
    },
    step: function (s, p) {
      s.phase++;
      if (s.phase === 2) s.losses.push(s.c.loss);
      if (s.phase === 5) {
        var c = s.c, n = s.net, lr = p.lr;
        for (var i = 0; i < 2; i++) for (var j = 0; j < 3; j++) n.W1[i][j] -= lr * X[i] * c.dz1[j];
        for (j = 0; j < 3; j++) n.b1[j] -= lr * c.dz1[j];
        for (j = 0; j < 3; j++) for (var k = 0; k < 2; k++) n.W2[j][k] -= lr * c.h[j] * c.dz2[k];
        for (k = 0; k < 2; k++) n.b2[k] -= lr * c.dz2[k];
      }
      if (s.phase > 5) {
        s.phase = 0;
        s.iter++;
        s.c = compute(s.net);
      }
    },
    label: function (s) {
      return "iteration " + (s.iter + 1) + (s.phase >= 0 ? ":  " + PHASES[s.phase] : "") + (s.losses.length ? "    loss " + s.losses[s.losses.length - 1].toFixed(4) : "");
    },
    detail: function (s, p) {
      var c = s.c;
      switch (s.phase) {
        case 0:
          return "z1 = x·W1 + b1 = [" + c.z1.map(f2).join(",") + "]\nh = ReLU(z1) = [" + c.h.map(f2).join(",") + "]   (negative entries become 0)";
        case 1:
          return "z2 = h·W2 + b2 = [" + c.z2.map(f2).join(",") + "]";
        case 2:
          return "p = softmax(z2) = [" + c.p.map(function (v) { return v.toFixed(3); }).join(", ") + "]\nloss = −log p[true class] = −log " + c.p[0].toFixed(3) + " = " + c.loss.toFixed(4);
        case 3:
          return "softmax + cross-entropy combine to the simple gradient dL/dz2 = p − y = [" + c.dz2.map(f2).join(",") + "]\ndL/dW2 = hᵀ · (p − y): each weight's gradient is (its input) × (the error it feeds)";
        case 4:
          return "dL/dh = (p − y)·W2ᵀ = [" + c.dh.map(f2).join(",") + "]\nReLU passes gradient only where z1 > 0: dL/dz1 = [" + c.dz1.map(f2).join(",") + "]";
        case 5:
          return "every weight moves against its gradient: W ← W − " + p.lr.toFixed(1) + " · dL/dW.  Next iteration re-runs the forward pass with the new weights.";
        default:
          return "x = [1.0, 0.5], true class 0 (y = [1, 0]). Press Play to run forward, backward, update - and repeat.";
      }
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var c = s.c, net = s.net;
      var top = 40, bot = d.h - 30;
      var colX = narrow ? [30, d.w * 0.33, d.w * 0.58] : [70, d.w * 0.36, d.w * 0.62];
      var r = narrow ? 17 : 21;
      function ys(n) {
        var out = [];
        for (var i = 0; i < n; i++) out.push(top + ((i + 0.5) * (bot - top)) / n);
        return out;
      }
      var yIn = ys(2), yH = ys(3), yO = ys(2);
      var back = s.phase >= 3 && s.phase <= 4;
      // Edges: colour by sign, width by magnitude.
      function edges(xa, ya, xb, yb, W, lit) {
        for (var i = 0; i < ya.length; i++) {
          for (var j = 0; j < yb.length; j++) {
            var w = W[i][j];
            ctx.strokeStyle = lit ? (back ? C.orange : w >= 0 ? C.blue : C.violet) : C.grid;
            ctx.globalAlpha = lit ? 0.85 : 0.6;
            ctx.lineWidth = 0.8 + Math.min(4, Math.abs(w) * 4);
            ctx.beginPath();
            ctx.moveTo(xa + r, ya[i]);
            ctx.lineTo(xb - r, yb[j]);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }
      edges(colX[0], yIn, colX[1], yH, net.W1, s.phase === 0 || s.phase === 4 || s.phase === 5);
      edges(colX[1], yH, colX[2], yO, net.W2, s.phase === 1 || s.phase === 3 || s.phase === 5);
      function node(x, y, val, grad, on, label) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = on ? C.blueFill : C.idle;
        ctx.fill();
        ctx.strokeStyle = on ? C.blue : C.grid;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        LA.text(ctx, val, x, y, on ? C.ink : C.muted, (narrow ? "10px" : "11px") + " monospace", "center");
        if (grad != null) LA.text(ctx, grad, x, y + r + 10, C.orange, "10px monospace", "center");
        if (label) LA.text(ctx, label, x, y - r - 9, C.muted, "10px sans-serif", "center");
      }
      X.forEach(function (v, i) {
        node(colX[0], yIn[i], v.toFixed(1), null, true, i === 0 ? "x" : "");
      });
      c.h.forEach(function (v, j) {
        var on = s.phase >= 0;
        node(colX[1], yH[j], on ? v.toFixed(2) : "", s.phase === 4 ? "∂ " + c.dz1[j].toFixed(2) : null, on, j === 0 ? "h = ReLU(z1)" : "");
      });
      c.z2.forEach(function (v, k) {
        var on = s.phase >= 1;
        node(colX[2], yO[k], on ? v.toFixed(2) : "", s.phase === 3 ? "∂ " + c.dz2[k].toFixed(2) : null, on, k === 0 ? "z2" : "");
      });
      // Softmax probabilities and target.
      var px = colX[2] + r + (narrow ? 14 : 40);
      if (s.phase >= 2) {
        c.p.forEach(function (v, k) {
          var bw = narrow ? d.w - px - 10 : Math.min(160, d.w - px - 70);
          LA.cell(ctx, px, yO[k] - 9, bw, 18, C.idle, C.grid, "", C.ink);
          LA.cell(ctx, px, yO[k] - 9, Math.max(2, bw * v), 18, k === 0 ? C.greenFill : C.orangeFill, k === 0 ? C.green : C.orange, "", C.ink);
          LA.text(ctx, "p" + k + " = " + v.toFixed(3), px + 6, yO[k], C.ink, "11px monospace");
        });
        LA.text(ctx, "target: class 0", px, top - 18, C.muted, "10px sans-serif");
      }
      // Loss history.
      if (s.losses.length > 1 && !narrow) {
        var lx = d.w - 70, ly = bot, lh = 50, lw = 60;
        var mx = Math.max.apply(null, s.losses);
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        s.losses.forEach(function (v, i) {
          var x = lx + (i / Math.max(1, s.losses.length - 1)) * lw, y = ly - (v / mx) * lh;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        LA.text(ctx, "loss", lx, ly - lh - 8, C.muted, "10px sans-serif");
      }
    },
  });
})();
