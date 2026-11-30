/*
 * The shoelace formula, which is how a polygon's area is computed: walk the
 * boundary, and for each edge add the signed area of the triangle it makes with
 * the origin. Edges that turn one way add, the others subtract, and what is left
 * is exactly the area inside.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-geo-shoelace");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var SHAPES = {
    tri: { name: "the notebook's triangle", pts: [[2.2, 4.2], [7.2, -25.1], [9.26, -2.456]] },
    ell: { name: "an L-shaped polygon", pts: [[1, 1], [7, 1], [7, 3], [3, 3], [3, 6], [1, 6]] },
  };

  function term(a, b) {
    return (a[0] * b[1] - b[0] * a[1]) / 2;
  }

  LA.create({
    el: host,
    fps: 0.9,
    height: function (p, w) {
      return w < 520 ? 300 : 320;
    },
    params: [
      {
        id: "shape",
        label: "polygon",
        value: "tri",
        choices: [
          { value: "tri", label: "notebook triangle" },
          { value: "ell", label: "L-shape (not convex)" },
        ],
      },
    ],
    init: function () {
      return { i: -1, sum: 0 };
    },
    done: function (s, p) {
      return s.i >= SHAPES[p.shape].pts.length - 1;
    },
    step: function (s, p) {
      var P = SHAPES[p.shape].pts;
      s.i++;
      s.sum += term(P[s.i], P[(s.i + 1) % P.length]);
    },
    label: function (s, p) {
      var P = SHAPES[p.shape].pts;
      return "area = ½ Σ (xᵢ yᵢ₊₁ − xᵢ₊₁ yᵢ)   running sum " + s.sum.toFixed(3) + (s.i === P.length - 1 ? "   = polygon.area" : "");
    },
    detail: function (s, p) {
      var P = SHAPES[p.shape].pts;
      if (s.i < 0) return "each edge and the origin make a triangle; its signed area is positive if the edge runs anticlockwise around the origin";
      var a = P[s.i], b = P[(s.i + 1) % P.length], t = term(a, b);
      return "edge " + (s.i + 1) + ": ½(" + a[0] + "·" + b[1] + " − " + b[0] + "·" + a[1] + ") = " + (t >= 0 ? "+" : "") + t.toFixed(3) +
        "   (" + (t >= 0 ? "adds" : "subtracts") + ")\nrunning sum = " + s.sum.toFixed(3);
    },
    draw: function (ctx, s, p, C, d) {
      var P = SHAPES[p.shape].pts;
      var xs = P.map(function (q) { return q[0]; }).concat([0]), ys = P.map(function (q) { return q[1]; }).concat([0]);
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var pad = 26;
      var sc = Math.min((d.w - 2 * pad) / (x1 - x0), (d.h - 2 * pad) / (y1 - y0));
      var ox = (d.w - (x1 - x0) * sc) / 2 - x0 * sc, oy = (d.h + (y1 - y0) * sc) / 2 + y0 * sc;
      function X(x) { return ox + x * sc; }
      function Y(y) { return oy - y * sc; }
      // Axes through the origin.
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X(x0), Y(0));
      ctx.lineTo(X(x1), Y(0));
      ctx.moveTo(X(0), Y(y0));
      ctx.lineTo(X(0), Y(y1));
      ctx.stroke();
      // Finished triangles, then the current one on top.
      for (var k = 0; k <= s.i; k++) {
        var a = P[k], b = P[(k + 1) % P.length], t = term(a, b);
        ctx.globalAlpha = k === s.i ? 0.75 : 0.28;
        ctx.fillStyle = t >= 0 ? C.greenFill : C.orangeFill;
        ctx.strokeStyle = t >= 0 ? C.green : C.orange;
        ctx.lineWidth = k === s.i ? 1.6 : 0.8;
        ctx.beginPath();
        ctx.moveTo(X(0), Y(0));
        ctx.lineTo(X(a[0]), Y(a[1]));
        ctx.lineTo(X(b[0]), Y(b[1]));
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.stroke();
      }
      // The polygon outline.
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      P.forEach(function (q, j) {
        if (j) ctx.lineTo(X(q[0]), Y(q[1]));
        else ctx.moveTo(X(q[0]), Y(q[1]));
      });
      ctx.closePath();
      ctx.stroke();
      if (s.i >= 0) {
        var e0 = P[s.i], e1 = P[(s.i + 1) % P.length];
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(X(e0[0]), Y(e0[1]));
        ctx.lineTo(X(e1[0]), Y(e1[1]));
        ctx.stroke();
      }
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.arc(X(0), Y(0), 3.5, 0, Math.PI * 2);
      ctx.fill();
      LA.text(ctx, "origin", X(0) + 6, Y(0) + 10, C.muted, "10px sans-serif");
    },
  });
})();
