/*
 * A residual block, as in resnet_18.py: the input takes two routes - through
 * conv-BN-ReLU-conv-BN, and straight across the skip connection - and the two
 * are added. Forward pulses travel both paths; on the way back, the gradient
 * crosses the skip unchanged, which is why very deep ResNets still train.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-residual");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var BOXES = ["conv 3×3", "BN", "ReLU", "conv 3×3", "BN"];
  var CYCLE = 5;

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 520 ? 250 : 220;
    },
    params: [
      {
        id: "dir",
        label: "show",
        value: "forward",
        choices: [
          { value: "forward", label: "forward pass" },
          { value: "backward", label: "backward pass (gradient)" },
        ],
      },
      { id: "depth", label: "blocks stacked", min: 1, max: 110, step: 1, value: 50 },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      return p.dir === "forward" ? "out = ReLU(F(x) + x): the block only has to learn the change F(x)" : "∂out/∂x = ∂F/∂x + I: the identity term carries the gradient straight through";
    },
    detail: function (s, p) {
      // Toy illustration of why the skip matters for gradient flow.
      var g = 0.5; // a typical per-layer derivative magnitude without the skip
      var plain = Math.pow(g, p.depth);
      return "illustration: if each layer scales gradients by 0.5, " + p.depth + " plain layers give 0.5^" + p.depth + " = " + plain.toExponential(1) +
        "\nwith skips each block passes (I + ∂F/∂x), so the identity alone keeps the signal at order 1 however deep you go";
    },
    draw: function (ctx, s, p, C, d) {
      var t = ((s.t || 0) % CYCLE) / CYCLE;
      var narrow = d.w < 520;
      var x0 = narrow ? 24 : 40, x1 = d.w - (narrow ? 30 : 40), ymain = d.h * 0.62, yskip = d.h * 0.2;
      var gapB = narrow ? 6 : 12;
      var startX = x0 + (narrow ? 46 : 70);
      var bw = Math.min(78, (x1 - startX - 34 - 30) / BOXES.length - gapB), bh = 40;
      var names = bw < 54 ? ["conv", "BN", "ReLU", "conv", "BN"] : BOXES;
      var xs = BOXES.map(function (_, i) {
        return startX + i * (bw + gapB);
      });
      var plusX = xs[xs.length - 1] + bw + 34;
      // Paths.
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, ymain);
      ctx.lineTo(plusX - 14, ymain);
      ctx.moveTo(plusX + 14, ymain);
      ctx.lineTo(x1, ymain);
      ctx.stroke();
      ctx.strokeStyle = C.violet;
      ctx.beginPath();
      ctx.moveTo(x0 + 22, ymain);
      ctx.lineTo(x0 + 22, yskip);
      ctx.lineTo(plusX, yskip);
      ctx.lineTo(plusX, ymain - 14);
      ctx.stroke();
      LA.text(ctx, "skip connection (identity)", (x0 + plusX) / 2, yskip - 10, C.violet, "11px sans-serif", "center");
      names.forEach(function (name, i) {
        LA.cell(ctx, xs[i], ymain - bh / 2, bw, bh, i === 2 ? C.greenFill : C.blueFill, i === 2 ? C.green : C.blue, name, C.ink, narrow ? "10px sans-serif" : "11px sans-serif");
      });
      ctx.fillStyle = C.face;
      ctx.beginPath();
      ctx.arc(plusX, ymain, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      LA.text(ctx, "+", plusX, ymain + 1, C.ink, "bold 16px sans-serif", "center");
      LA.text(ctx, "x", x0 - 10, ymain, C.ink, "bold 13px sans-serif", "center");
      LA.text(ctx, "out", x1 + 15, ymain, C.ink, "bold 12px sans-serif", "center");
      LA.text(ctx, "F(x)", (xs[0] + plusX) / 2, ymain + bh / 2 + 16, C.blue, "11px sans-serif", "center");

      // Pulses travelling along both paths (reversed for the backward pass).
      var back = p.dir === "backward";
      var col = back ? C.orange : C.green;
      function along(path, u) {
        var L = 0, segs = [];
        for (var i = 1; i < path.length; i++) {
          var dl = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
          segs.push(dl);
          L += dl;
        }
        var target = u * L;
        for (var j = 0; j < segs.length; j++) {
          if (target <= segs[j]) {
            var f = target / segs[j];
            return [path[j][0] + (path[j + 1][0] - path[j][0]) * f, path[j][1] + (path[j + 1][1] - path[j][1]) * f];
          }
          target -= segs[j];
        }
        return path[path.length - 1];
      }
      var main = [[x0, ymain], [plusX, ymain], [x1, ymain]];
      var skip = [[x0 + 22, ymain], [x0 + 22, yskip], [plusX, yskip], [plusX, ymain]];
      for (var k = 0; k < 3; k++) {
        var u = (t + k / 3) % 1;
        if (back) u = 1 - u;
        [main, skip].forEach(function (path) {
          var q = along(path, u);
          ctx.fillStyle = C.face;
          ctx.beginPath();
          ctx.arc(q[0], q[1], 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(q[0], q[1], 5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    },
  });
})();
