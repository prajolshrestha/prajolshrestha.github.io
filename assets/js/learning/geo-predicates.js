/*
 * Spatial predicates between two rectangles, A = box(0, 0, 6, 4) and a box B
 * that moves through six positions. Every value shown (predicates, DE-9IM
 * string, areas) is what Shapely 2.2 returns for these exact boxes.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-geo-predicates");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var A = [0, 0, 6, 4];
  var CASES = [
    { name: "apart", b: [7, 1, 9, 3], p: [0, 1, 0, 0, 0, 0], de: "FF2FF1212", inter: "empty", ia: 0, ua: 28 },
    { name: "sharing an edge", b: [6, 1, 8, 3], p: [1, 0, 1, 0, 0, 0], de: "FF2F11212", inter: "a line (the shared edge)", ia: 0, ua: 28 },
    { name: "sharing a corner", b: [6, 4, 8, 6], p: [1, 0, 1, 0, 0, 0], de: "FF2F01212", inter: "a single point", ia: 0, ua: 28 },
    { name: "partly overlapping", b: [4, 1, 8, 3], p: [1, 0, 0, 1, 0, 0], de: "212101212", inter: "a polygon", ia: 4, ua: 28 },
    { name: "B inside A", b: [2, 1, 4, 3], p: [1, 0, 0, 0, 1, 0], de: "212FF1FF2", inter: "B itself", ia: 4, ua: 24 },
    { name: "A inside B", b: [-1, -1, 7, 5], p: [1, 0, 0, 0, 0, 1], de: "2FF1FF212", inter: "A itself", ia: 24, ua: 48 },
  ];
  var NAMES = ["intersects", "disjoint", "touches", "overlaps", "contains", "within"];

  LA.create({
    el: host,
    fps: 0.7,
    height: function (p, w) {
      return w < 520 ? 330 : 240;
    },
    init: function () {
      return { i: 0 };
    },
    step: function (s) {
      s.i = (s.i + 1) % CASES.length;
    },
    label: function (s) {
      var c = CASES[s.i];
      return "A = box(0, 0, 6, 4)   B = box(" + c.b.join(", ") + "):  " + c.name;
    },
    detail: function (s) {
      var c = CASES[s.i];
      return "A.relate(B) = '" + c.de + "'   intersection: " + c.inter +
        "\nA.intersection(B).area = " + c.ia + "    A.union(B).area = " + c.ua + "  (= 24 + " + ((c.b[2] - c.b[0]) * (c.b[3] - c.b[1])) + " − " + c.ia + ")";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520;
      var c = CASES[s.i];
      // World window covering every case: x in [-2, 10], y in [-2, 7].
      var plotW = narrow ? d.w - 20 : d.w * 0.55, plotH = narrow ? 180 : d.h - 20;
      var sc = Math.min(plotW / 12, plotH / 9);
      var ox = 10 + (plotW - 12 * sc) / 2 + 2 * sc, oy = 10 + 7 * sc;
      function X(x) { return ox + x * sc; }
      function Y(y) { return oy - y * sc; }
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 0.5;
      for (var gx = -2; gx <= 10; gx++) {
        ctx.beginPath();
        ctx.moveTo(X(gx), Y(-2));
        ctx.lineTo(X(gx), Y(7));
        ctx.stroke();
      }
      for (var gy = -2; gy <= 7; gy++) {
        ctx.beginPath();
        ctx.moveTo(X(-2), Y(gy));
        ctx.lineTo(X(10), Y(gy));
        ctx.stroke();
      }
      function rect(b, fill, stroke, alpha) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        ctx.fillRect(X(b[0]), Y(b[3]), (b[2] - b[0]) * sc, (b[3] - b[1]) * sc);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(X(b[0]), Y(b[3]), (b[2] - b[0]) * sc, (b[3] - b[1]) * sc);
      }
      rect(A, C.blueFill, C.blue, 0.9);
      rect(c.b, C.orangeFill, C.orange, 0.55);
      // Intersection highlighted.
      var ix0 = Math.max(A[0], c.b[0]), iy0 = Math.max(A[1], c.b[1]), ix1 = Math.min(A[2], c.b[2]), iy1 = Math.min(A[3], c.b[3]);
      if (ix0 <= ix1 && iy0 <= iy1) {
        ctx.strokeStyle = C.violet;
        ctx.fillStyle = C.violet;
        ctx.lineWidth = 4;
        if (ix0 === ix1 && iy0 === iy1) {
          ctx.beginPath();
          ctx.arc(X(ix0), Y(iy0), 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (ix0 === ix1 || iy0 === iy1) {
          ctx.beginPath();
          ctx.moveTo(X(ix0), Y(iy0));
          ctx.lineTo(X(ix1), Y(iy1));
          ctx.stroke();
        } else {
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(X(ix0), Y(iy1), (ix1 - ix0) * sc, (iy1 - iy0) * sc);
          ctx.setLineDash([]);
        }
      }
      LA.text(ctx, "A", X(0.3), Y(3.5), C.blue, "bold 13px sans-serif");
      LA.text(ctx, "B", X(c.b[2]) - 14, Y(c.b[1]) - 10, C.orange, "bold 13px sans-serif");
      // Predicate table.
      var tx = narrow ? 14 : 10 + plotW + 24, ty = narrow ? 10 + plotH + 18 : 26;
      var colW = narrow ? (d.w - 28) / 3 : 0;
      NAMES.forEach(function (n, k) {
        var x = narrow ? tx + (k % 3) * colW : tx, y = narrow ? ty + Math.floor(k / 3) * 26 : ty + k * 30;
        var on = c.p[k] === 1;
        LA.cell(ctx, x, y - 10, narrow ? colW - 8 : 190, 22, on ? C.greenFill : C.idle, on ? C.green : C.grid, "", C.ink);
        LA.text(ctx, "A." + n + "(B)", x + 8, y + 1, C.ink, narrow ? "10px monospace" : "12px monospace");
        LA.text(ctx, on ? "True" : "False", x + (narrow ? colW - 14 : 182), y + 1, on ? C.green : C.muted, narrow ? "10px sans-serif" : "12px sans-serif", "right");
      });
    },
  });
})();
