/*
 * Eigenvectors: sweep a vector around the circle and watch which directions
 * stay on their own span when the matrix is applied.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-eigenvectors");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 340;
    },
    params: [
      { id: "a", label: "a", min: -3, max: 3, step: 0.25, value: 2 },
      { id: "b", label: "b", min: -3, max: 3, step: 0.25, value: 1 },
      { id: "c", label: "c", min: -3, max: 3, step: 0.25, value: 1 },
      { id: "d", label: "d", min: -3, max: 3, step: 0.25, value: 2 },
      { id: "speed", label: "speed", min: 0.2, max: 2, step: 0.1, value: 0.6 },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var e = eigen(p);
      if (!e.real) return "complex eigenvalues — every direction rotates, none stays on its span";
      return "λ₁ = " + round(e.l1) + ",  λ₂ = " + round(e.l2) + " — highlighted directions are eigenvectors";
    },
    detail: function (s, p) {
      var ang = (s.t || 0) * p.speed;
      var x = Math.cos(ang);
      var y = Math.sin(ang);
      var vx = p.a * x + p.b * y;
      var vy = p.c * x + p.d * y;
      var cross = x * vy - y * vx;
      var dot = x * vx + y * vy;
      var aligned = Math.abs(cross) < 0.02;
      return (
        "v = (" + round(x) + ", " + round(y) + ")   →   Av = (" + round(vx) + ", " + round(vy) + ")" +
        "     cross = " + round(cross) +
        (aligned ? "   ← on its own span, λ ≈ " + round(dot / (x * x + y * y)) : "")
      );
    },
    draw: function (ctx, s, p, C, d) {
      var cx = d.w / 2;
      var cy = d.h / 2;
      var unit = Math.min(d.w, d.h) / 7.5;
      var ang = (s.t || 0) * p.speed;

      function sx(x, y) {
        return [cx + x * unit, cy - y * unit];
      }

      // Light background grid.
      ctx.save();
      ctx.strokeStyle = C.grid;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 1;
      for (var g = -6; g <= 6; g++) {
        line(ctx, sx(g, -6), sx(g, 6));
        line(ctx, sx(-6, g), sx(6, g));
      }
      ctx.restore();

      // Eigen-directions as full spans.
      var e = eigen(p);
      if (e.real) {
        [e.v1, e.v2].forEach(function (v, i) {
          var n = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1;
          var ux = (v[0] / n) * 6;
          var uy = (v[1] / n) * 6;
          ctx.save();
          ctx.strokeStyle = i === 0 ? C.violet : C.green;
          ctx.globalAlpha = 0.5;
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.6;
          line(ctx, sx(-ux, -uy), sx(ux, uy));
          ctx.restore();
        });
      }

      // The unit circle, and its image under the matrix.
      ctx.save();
      ctx.strokeStyle = C.muted;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var i = 0; i <= 64; i++) {
        var th = (i / 64) * Math.PI * 2;
        var q = sx(Math.cos(th), Math.sin(th));
        i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
      }
      ctx.stroke();
      ctx.strokeStyle = C.blue;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      for (var j = 0; j <= 64; j++) {
        var th2 = (j / 64) * Math.PI * 2;
        var ex = Math.cos(th2);
        var ey = Math.sin(th2);
        var q2 = sx(p.a * ex + p.b * ey, p.c * ex + p.d * ey);
        j ? ctx.lineTo(q2[0], q2[1]) : ctx.moveTo(q2[0], q2[1]);
      }
      ctx.stroke();
      ctx.restore();

      // Axes.
      ctx.save();
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.3;
      line(ctx, sx(-6, 0), sx(6, 0));
      line(ctx, sx(0, -6), sx(0, 6));
      ctx.restore();

      // The sweeping vector and its image.
      var x = Math.cos(ang);
      var y = Math.sin(ang);
      var vx = p.a * x + p.b * y;
      var vy = p.c * x + p.d * y;
      var aligned = Math.abs(x * vy - y * vx) < 0.05;

      arrow(ctx, sx(0, 0), sx(x, y), C.muted, 2);
      arrow(ctx, sx(0, 0), sx(vx, vy), aligned ? C.violet : C.blue, aligned ? 3.2 : 2.2);

      if (aligned) {
        LA.text(ctx, "on its span — an eigenvector", 12, 20, C.violet, "12px sans-serif");
      }
      LA.text(ctx, "v", sx(x, y)[0] + 9, sx(x, y)[1] - 8, C.muted, "12px sans-serif");
      LA.text(ctx, "Av", sx(vx, vy)[0] + 9, sx(vx, vy)[1] - 8, aligned ? C.violet : C.blue, "bold 12px sans-serif");
    },
  });

  function eigen(p) {
    var tr = p.a + p.d;
    var det = p.a * p.d - p.b * p.c;
    var disc = (tr * tr) / 4 - det;
    if (disc < 0) return { real: false };
    var r = Math.sqrt(disc);
    var l1 = tr / 2 + r;
    var l2 = tr / 2 - r;
    return { real: true, l1: l1, l2: l2, v1: evec(p, l1), v2: evec(p, l2) };
  }

  // Solve (A - lambda I)v = 0 for a direction.
  function evec(p, l) {
    var r1 = [p.a - l, p.b];
    if (Math.abs(r1[0]) > 1e-9 || Math.abs(r1[1]) > 1e-9) return [-r1[1], r1[0]];
    var r2 = [p.c, p.d - l];
    if (Math.abs(r2[0]) > 1e-9 || Math.abs(r2[1]) > 1e-9) return [-r2[1], r2[0]];
    return [1, 0];
  }

  function round(x) {
    return Math.round(x * 100) / 100;
  }
  function line(ctx, a, b) {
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
    var head = Math.min(12, len * 0.3);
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
