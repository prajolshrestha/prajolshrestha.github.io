/*
 * A matrix as a transformation of space: the grid bends, the basis vectors
 * move, and the unit square's area becomes the determinant.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-linear-transform");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var CYCLE = 5.0; // seconds: out, hold, back, hold

  // Where we are in the loop, as a 0..1 blend between identity and the matrix.
  function phase(t) {
    var u = (t % CYCLE) / CYCLE;
    if (u < 0.34) return ease(u / 0.34);
    if (u < 0.52) return 1;
    if (u < 0.86) return 1 - ease((u - 0.52) / 0.34);
    return 0;
  }

  function ease(x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return x * x * (3 - 2 * x);
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 360;
    },
    params: [
      { id: "a", label: "a", min: -3, max: 3, step: 0.25, value: 1 },
      { id: "b", label: "b", min: -3, max: 3, step: 0.25, value: 1 },
      { id: "c", label: "c", min: -3, max: 3, step: 0.25, value: -0.5 },
      { id: "d", label: "d", min: -3, max: 3, step: 0.25, value: 1 },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var det = p.a * p.d - p.b * p.c;
      return (
        "det = ad - bc = (" + p.a + ")(" + p.d + ") - (" + p.b + ")(" + p.c + ") = " + round(det) +
        (Math.abs(det) < 1e-9 ? "  — space collapses onto a line" : det < 0 ? "  — orientation flips" : "")
      );
    },
    detail: function (s, p) {
      var k = phase(s.t || 0);
      var ih = [lerp(1, p.a, k), lerp(0, p.c, k)];
      var jh = [lerp(0, p.b, k), lerp(1, p.d, k)];
      return (
        "progress " + k.toFixed(2) + "     î: (1, 0) → (" + round(ih[0]) + ", " + round(ih[1]) + ")" +
        "     ĵ: (0, 1) → (" + round(jh[0]) + ", " + round(jh[1]) + ")" +
        "     area of unit square = " + round(Math.abs(ih[0] * jh[1] - jh[0] * ih[1]))
      );
    },
    draw: function (ctx, s, p, C, d) {
      var k = phase(s.t || 0);
      var cx = d.w / 2;
      var cy = d.h / 2;
      var unit = Math.min(d.w, d.h) / 7.2;

      // Current (interpolated) matrix: columns are where the basis vectors go.
      var m = [lerp(1, p.a, k), lerp(0, p.b, k), lerp(0, p.c, k), lerp(1, p.d, k)];

      function pt(x, y) {
        return [cx + (m[0] * x + m[1] * y) * unit, cy - (m[2] * x + m[3] * y) * unit];
      }

      var R = 7;

      // Faint reference grid: where space was before the transformation.
      ctx.save();
      ctx.strokeStyle = C.grid;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1;
      for (var g = -R; g <= R; g++) {
        ctx.beginPath();
        ctx.moveTo(cx + g * unit, 0);
        ctx.lineTo(cx + g * unit, d.h);
        ctx.moveTo(0, cy + g * unit);
        ctx.lineTo(d.w, cy + g * unit);
        ctx.stroke();
      }
      ctx.restore();

      // Transformed grid.
      ctx.save();
      ctx.strokeStyle = C.blue;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.1;
      for (var i = -R; i <= R; i++) {
        drawLine(ctx, pt(i, -R), pt(i, R));
        drawLine(ctx, pt(-R, i), pt(R, i));
      }
      ctx.restore();

      // The unit square, whose area is |det|.
      ctx.save();
      var det = m[0] * m[3] - m[1] * m[2];
      ctx.fillStyle = det < 0 ? C.orangeFill : C.violetFill;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      var sq = [pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)];
      ctx.moveTo(sq[0][0], sq[0][1]);
      for (var q = 1; q < 4; q++) ctx.lineTo(sq[q][0], sq[q][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Axes through the origin stay emphasised.
      ctx.save();
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.8;
      drawLine(ctx, pt(-R, 0), pt(R, 0));
      drawLine(ctx, pt(0, -R), pt(0, R));
      ctx.restore();

      // Basis vectors.
      arrow(ctx, [cx, cy], pt(1, 0), C.green, 2.4);
      arrow(ctx, [cx, cy], pt(0, 1), C.orange, 2.4);

      var ih = pt(1, 0);
      var jh = pt(0, 1);
      LA.text(ctx, "î", ih[0] + 10, ih[1] - 6, C.green, "bold 13px sans-serif");
      LA.text(ctx, "ĵ", jh[0] + 10, jh[1] - 6, C.orange, "bold 13px sans-serif");

      // Matrix read-out, top left.
      var mx = 12;
      var my = 20;
      LA.text(ctx, "[ " + fmt(m[0]) + "  " + fmt(m[1]) + " ]", mx, my, C.ink, "12px monospace");
      LA.text(ctx, "[ " + fmt(m[2]) + "  " + fmt(m[3]) + " ]", mx, my + 16, C.ink, "12px monospace");
      LA.text(ctx, "det " + fmt(det), mx, my + 36, det < 0 ? C.orange : C.violet, "12px monospace");
    },
  });

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function round(x) {
    return Math.round(x * 100) / 100;
  }
  function fmt(x) {
    var v = round(x);
    var s = v.toFixed(2);
    return (v >= 0 ? " " : "") + s;
  }
  function drawLine(ctx, a, b) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  function arrow(ctx, a, b, color, w) {
    var dx = b[0] - a[0];
    var dy = b[1] - a[1];
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 0.5) return;
    var head = Math.min(12, len * 0.32);
    var ux = dx / len;
    var uy = dy / len;
    var bx = b[0] - ux * head;
    var by = b[1] - uy * head;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(b[0], b[1]);
    ctx.lineTo(bx - uy * head * 0.4, by + ux * head * 0.4);
    ctx.lineTo(bx + uy * head * 0.4, by - ux * head * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
})();
