/*
 * Convex vs non-convex landscapes, with marbles rolling downhill by gradient
 * descent from several starts. On the convex bowl they all meet at the one
 * minimum; on the non-convex landscape they settle in different local minima.
 * Surfaces are the repo's own (2_big_picture_in_3d.py).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-landscape");
  if (!host || !window.LearningAnim || !window.Anim3D) return;
  var LA = window.LearningAnim;
  var A3 = window.Anim3D;

  var R = 3;
  var SURF = {
    convex: function (x, y) {
      return 0.5 * (x * x + y * y) + 1;
    },
    nonconvex: function (x, y) {
      return Math.sin(2 * x) * Math.cos(2 * y) * 2 + 0.3 * (x * x + y * y) + Math.sin(x * y) * 1.5 + 4;
    },
  };
  var STARTS = [[-2.6, -2.2], [2.5, -2.4], [-2.3, 2.5], [2.4, 2.2], [0.3, -2.7], [-2.7, 0.4], [1.2, 2.7], [2.7, 0.9]];

  function grad(f, x, y) {
    var h = 1e-4;
    return [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)];
  }

  LA.create({
    el: host,
    fps: 8,
    height: function () {
      return 400;
    },
    params: [
      {
        id: "kind",
        label: "landscape",
        value: "nonconvex",
        choices: [
          { value: "convex", label: "convex: 0.5(x² + y²) + 1" },
          { value: "nonconvex", label: "non-convex (from the repo)" },
        ],
      },
      { id: "lr", label: "step size", min: 0.01, max: 0.2, step: 0.01, value: 0.06 },
    ],
    init: function () {
      return {
        k: 0,
        balls: STARTS.map(function (p) {
          return { x: p[0], y: p[1], trail: [[p[0], p[1]]] };
        }),
      };
    },
    done: function (s) {
      return s.k >= 70;
    },
    step: function (s, p) {
      var f = SURF[p.kind];
      s.balls.forEach(function (b) {
        var g = grad(f, b.x, b.y);
        b.x = Math.max(-R, Math.min(R, b.x - p.lr * g[0]));
        b.y = Math.max(-R, Math.min(R, b.y - p.lr * g[1]));
        b.trail.push([b.x, b.y]);
      });
      s.k++;
    },
    label: function (s, p) {
      var f = SURF[p.kind];
      var ends = s.balls.map(function (b) {
        return f(b.x, b.y);
      });
      var lo = Math.min.apply(null, ends), hi = Math.max.apply(null, ends);
      if (s.k < 5) return "eight marbles start at the edges and roll downhill";
      return hi - lo < 0.05
        ? "every marble reached the same lowest point, f = " + lo.toFixed(2)
        : "marbles stopped at different heights: f from " + lo.toFixed(2) + " to " + hi.toFixed(2);
    },
    detail: function (s, p) {
      var f = SURF[p.kind];
      return "step " + s.k + "     x ← x − η∇f(x),  η = " + p.lr +
        "     heights now: " + s.balls.map(function (b) {
          return f(b.x, b.y).toFixed(2);
        }).join("  ");
    },
    draw: function (ctx, s, p, C, d) {
      var f = SURF[p.kind];
      var ZS = p.kind === "convex" ? 0.28 : 0.3;
      var cam = new A3.Camera({
        yaw: 0.75 + s.k * 0.004,
        pitch: -1.02,
        dist: 9,
        scale: Math.min(d.w * 1.05, d.h * 2.2),
        cx: d.w / 2,
        cy: d.h / 2 + 30,
      });
      var sc = new A3.Scene(ctx, cam);
      A3.surface(sc, f, R, 22, ZS, C);
      sc.render();
      // Marbles and trails on top so they are never lost behind the surface.
      var top = new A3.Scene(ctx, cam);
      var colors = [C.orange, C.green, C.violet, C.orange, C.green, C.violet, C.orange, C.green];
      s.balls.forEach(function (b, i) {
        for (var q = 1; q < b.trail.length; q++) {
          var a = b.trail[q - 1], c = b.trail[q];
          top.line([a[0], a[1], f(a[0], a[1]) * ZS + 0.04], [c[0], c[1], f(c[0], c[1]) * ZS + 0.04], { color: colors[i], width: 1.6, alpha: 0.85 });
        }
        top.dot([b.x, b.y, f(b.x, b.y) * ZS + 0.06], { color: colors[i], r: 5 });
      });
      top.render();
    },
  });
})();
