/*
 * Why depth needs nonlinearity. Two linear layers in a row are one linear map:
 * the grid stays a grid. Put a ReLU between them and the plane is folded along
 * the axes - something no linear map can do. That fold is the expressive power.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-relu");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  var W1 = [0.9, -0.7, 0.6, 0.8];
  var W2 = [1.1, 0.5, -0.4, 0.9];
  var CYCLE = 7.5;

  function relu(v) {
    return [Math.max(0, v[0]), Math.max(0, v[1])];
  }

  function stage(t) {
    var u = (t % CYCLE) / CYCLE;
    if (u < 0.22) return { a: G.ease(u / 0.22), r: 0, b: 0, name: "layer 1: W₁x" };
    if (u < 0.44) return { a: 1, r: G.ease((u - 0.22) / 0.22), b: 0, name: "activation" };
    if (u < 0.66) return { a: 1, r: 1, b: G.ease((u - 0.44) / 0.22), name: "layer 2: W₂(·)" };
    if (u < 0.9) return { a: 1, r: 1, b: 1, name: "output" };
    return { a: 0, r: 0, b: 0, name: "input" };
  }

  function map(v, st, useRelu) {
    var h = G.mul(G.lerp(G.I, W1, st.a), v);
    if (useRelu) {
      var rv = relu(h);
      h = [h[0] + (rv[0] - h[0]) * st.r, h[1] + (rv[1] - h[1]) * st.r];
    }
    return G.mul(G.lerp(G.I, W2, st.b), h);
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 340;
    },
    params: [
      {
        id: "act",
        label: "between the layers",
        value: "relu",
        choices: [
          { value: "none", label: "nothing (as in simple_mlp.py)" },
          { value: "relu", label: "ReLU (as in fancy_mlp.py)" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      return stage(s.t || 0).name + (p.act === "none" ? "  — still one linear map: lines stay straight and parallel" : "  — ReLU folds the plane along the axes");
    },
    detail: function (s, p) {
      if (p.act === "none") {
        var M = G.mmul(W2, W1);
        return "W₂(W₁x) = (W₂W₁)x  with  W₂W₁ = [" + G.r2(M[0]) + " " + G.r2(M[1]) + "; " + G.r2(M[2]) + " " + G.r2(M[3]) + "]" +
          "\nany number of linear layers collapses to one matrix like this";
      }
      return "W₂ ReLU(W₁x): ReLU(z) = max(0, z) zeroes every negative coordinate,\nso whole regions of the plane are flattened onto the axes before W₂ acts";
    },
    draw: function (ctx, s, p, C, d) {
      var F = new G.Frame(ctx, d, 2.6);
      var st = stage(s.t || 0);
      var use = p.act === "relu";
      F.grid(C.grid, 0.3, 0.5);
      F.axes(C.muted);
      // Transformed grid lines, sampled densely so folds show as bends.
      ctx.save();
      ctx.lineWidth = 1.2;
      for (var i = -4; i <= 4; i++) {
        [0, 1].forEach(function (dir) {
          ctx.strokeStyle = dir ? C.blue : C.green;
          ctx.globalAlpha = 0.6;
          ctx.beginPath();
          for (var k = 0; k <= 80; k++) {
            var tt = -4 + (8 * k) / 80;
            var v = dir ? [i * 0.5, tt * 0.5] : [tt * 0.5, i * 0.5];
            var q = map(v, st, use);
            var px = F.p(q[0], q[1]);
            k ? ctx.lineTo(px[0], px[1]) : ctx.moveTo(px[0], px[1]);
          }
          ctx.stroke();
        });
      }
      ctx.restore();
      // A unit circle of points, to show the fold on a closed curve.
      F.curve(function (t) {
        return map([Math.cos(t), Math.sin(t)], st, use);
      }, 0, Math.PI * 2, 160, C.orange, 2.4);
      G.hud(ctx, [st.name], 12, 18, C.ink);
    },
  });
})();
