/*
 * Rectified stereo from above: two cameras a baseline B apart, both looking
 * the same way. A point at depth Z lands at x_L in the left image and x_R in
 * the right; the disparity d = x_L - x_R = f B / Z. Example numbers: f = 700 px,
 * B = 0.12 m. Depth resolution worsens with the square of the distance.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cv-stereo");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var F = 700, B = 0.12, WIDTH = 640;

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 560 ? 330 : 300;
    },
    params: [{ id: "Z", label: "depth Z (m)", min: 0.5, max: 8, step: 0.1, value: 2 }],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var d = (F * B) / p.Z;
      return "d = f·B / Z = 700 × 0.12 / " + p.Z.toFixed(1) + " = " + d.toFixed(1) + " px";
    },
    detail: function (s, p) {
      var X = 0.25 * Math.sin((s.t || 0) * 0.8) * Math.min(p.Z, 3);
      var xl = (F * (X + B / 2)) / p.Z, xr = (F * (X - B / 2)) / p.Z;
      var dz = (p.Z * p.Z) / (F * B);
      return "point at X = " + X.toFixed(2) + " m: x_L = " + xl.toFixed(1) + " px, x_R = " + xr.toFixed(1) + " px (from each image centre), d = " + (xl - xr).toFixed(1) + " px\n" +
        "one pixel of disparity error moves the depth by ΔZ ≈ Z²/(f·B) = " + (dz * 100).toFixed(dz < 0.1 ? 1 : 0) + " cm at this distance";
    },
    draw: function (ctx, s, p, C, d) {
      var X = 0.25 * Math.sin((s.t || 0) * 0.8) * Math.min(p.Z, 3);
      var cx = d.w / 2, base = d.h - 70;
      var zScale = (base - 30) / 8.2; // px per metre (depth)
      var xScale = Math.min(d.w * 0.45, 260) / 1.0; // px per metre (lateral)
      var bx = (B / 2) * xScale * 2.4; // exaggerate the baseline for visibility
      var L = [cx - bx, base], Rr = [cx + bx, base];
      var P = [cx + X * xScale, base - p.Z * zScale];
      var fpx = 22; // drawn focal distance
      // Image planes.
      [L, Rr].forEach(function (c, i) {
        ctx.strokeStyle = i ? C.green : C.blue;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(c[0] - 34, c[1] - fpx);
        ctx.lineTo(c[0] + 34, c[1] - fpx);
        ctx.stroke();
        ctx.fillStyle = i ? C.green : C.blue;
        ctx.beginPath();
        ctx.moveTo(c[0], c[1]);
        ctx.lineTo(c[0] - 9, c[1] + 12);
        ctx.lineTo(c[0] + 9, c[1] + 12);
        ctx.closePath();
        ctx.fill();
        LA.text(ctx, i ? "right camera" : "left camera", c[0], c[1] + 24, i ? C.green : C.blue, "11px sans-serif", "center");
      });
      // Rays.
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.3;
      [L, Rr].forEach(function (c, i) {
        ctx.strokeStyle = i ? C.green : C.blue;
        ctx.beginPath();
        ctx.moveTo(c[0], c[1]);
        ctx.lineTo(P[0], P[1]);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      // Where the rays cross the image planes.
      [L, Rr].forEach(function (c, i) {
        var u = (P[0] - c[0]) * (fpx / (c[1] - P[1]));
        ctx.fillStyle = C.orange;
        ctx.beginPath();
        ctx.arc(c[0] + u, c[1] - fpx, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = C.orange;
      ctx.beginPath();
      ctx.arc(P[0], P[1], 6, 0, Math.PI * 2);
      ctx.fill();
      LA.text(ctx, "Z = " + p.Z.toFixed(1) + " m", P[0] + 10, P[1], C.ink, "12px sans-serif");
      LA.text(ctx, "baseline B (drawn wider than scale)", cx, base + 40, C.muted, "10px sans-serif", "center");
      // Disparity strip: both image rows overlaid, 640 px wide.
      var sw = Math.min(d.w - 40, 420), sx = (d.w - sw) / 2, sy = 14;
      ctx.fillStyle = C.idle;
      ctx.fillRect(sx, sy, sw, 12);
      var xl = (F * (X + B / 2)) / p.Z, xr = (F * (X - B / 2)) / p.Z;
      function px(v) {
        return sx + ((v + WIDTH / 2) / WIDTH) * sw;
      }
      var inL = Math.abs(xl) < WIDTH / 2, inR = Math.abs(xr) < WIDTH / 2;
      if (inL && inR) {
        ctx.fillStyle = C.orangeFill;
        ctx.fillRect(px(xr), sy, px(xl) - px(xr), 12);
      }
      [[xl, C.blue, inL], [xr, C.green, inR]].forEach(function (q) {
        if (!q[2]) return;
        ctx.fillStyle = q[1];
        ctx.fillRect(px(q[0]) - 1.5, sy - 3, 3, 18);
      });
      LA.text(ctx, "one image row (640 px): x_L blue, x_R green, disparity shaded" + (inL && inR ? "" : "  - point outside one image"), sx, sy + 24, C.muted, "10px sans-serif");
    },
  });
})();
