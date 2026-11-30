/*
 * The Harris detector from 01_Feature_Detection: a window slides over a
 * synthetic image (a bright square on a dark background). Inside the window the
 * gradients (Ix, Iy) are scattered on the right; their second-moment matrix
 * M = [[A, C], [C, B]] has eigenvalues l1, l2, and the response is
 * R = det M - k (trace M)^2 with the repo's k = 0.06.
 * Flat: both small. Edge: one large. Corner: both large.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cv-harris");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var S = 48, HALF = 3, KH = 0.06;
  var img = [];
  for (var y = 0; y < S; y++) {
    img.push([]);
    for (var x = 0; x < S; x++) {
      var inside = x >= 14 && x <= 34 && y >= 14 && y <= 34;
      img[y].push(inside ? 1 : 0);
    }
  }
  function at(y, x) {
    return img[Math.max(0, Math.min(S - 1, y))][Math.max(0, Math.min(S - 1, x))];
  }
  function grad(y, x) {
    var gx = at(y - 1, x + 1) + 2 * at(y, x + 1) + at(y + 1, x + 1) - at(y - 1, x - 1) - 2 * at(y, x - 1) - at(y + 1, x - 1);
    var gy = at(y + 1, x - 1) + 2 * at(y + 1, x) + at(y + 1, x + 1) - at(y - 1, x - 1) - 2 * at(y - 1, x) - at(y - 1, x + 1);
    return [gx, gy];
  }
  // Window centre path: flat -> along the top edge -> corner -> inside -> left edge.
  var PATH = [[6, 6], [24, 6], [24, 14], [34, 14], [34, 24], [24, 24], [14, 24], [8, 30]];
  function pos(t) {
    var n = PATH.length, u = (t % n + n) % n, i = Math.floor(u), f = u - i;
    var a = PATH[i], b = PATH[(i + 1) % n];
    f = f < 0.35 ? 0 : (f - 0.35) / 0.65; // pause at each waypoint
    f = f * f * (3 - 2 * f);
    return [Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f)];
  }
  function analyse(cx, cy) {
    var A = 0, B = 0, Cc = 0, pts = [];
    for (var y = cy - HALF; y <= cy + HALF; y++) {
      for (var x = cx - HALF; x <= cx + HALF; x++) {
        var g = grad(y, x);
        A += g[0] * g[0];
        B += g[1] * g[1];
        Cc += g[0] * g[1];
        pts.push(g);
      }
    }
    var tr = A + B, det = A * B - Cc * Cc;
    var disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
    return { A: A, B: B, C: Cc, l1: tr / 2 + disc, l2: tr / 2 - disc, R: det - KH * tr * tr, pts: pts };
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 560 ? 470 : 300;
    },
    init: function () {
      return { t: 0 };
    },
    label: function (s) {
      var c = pos((s.t || 0) * 0.45), r = analyse(c[0], c[1]);
      var kind = r.R > 1 ? "corner: R > 0" : r.R < -1 ? "edge: R < 0" : "flat: R ≈ 0";
      return "window at (" + c[0] + ", " + c[1] + ")   → " + kind;
    },
    detail: function (s) {
      var c = pos((s.t || 0) * 0.45), r = analyse(c[0], c[1]);
      return "M = [[" + r.A.toFixed(0) + ", " + r.C.toFixed(0) + "], [" + r.C.toFixed(0) + ", " + r.B.toFixed(0) + "]]   λ₁ = " + r.l1.toFixed(1) + ", λ₂ = " + r.l2.toFixed(1) +
        "\nR = det M − 0.06·(trace M)² = " + (r.A * r.B - r.C * r.C).toFixed(0) + " − 0.06·" + (r.A + r.B).toFixed(0) + "² = " + r.R.toFixed(1);
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var size = narrow ? Math.min(d.w - 24, 220) : Math.min(260, d.h - 30);
      var cw = size / S, x0 = 12, y0 = 22;
      LA.text(ctx, "image + 7×7 window", x0, 10, C.muted, "11px sans-serif");
      for (var y = 0; y < S; y++) {
        for (var x = 0; x < S; x++) {
          ctx.fillStyle = img[y][x] ? "rgb(225,225,225)" : "rgb(45,45,48)";
          ctx.fillRect(x0 + x * cw, y0 + y * cw, cw + 0.4, cw + 0.4);
        }
      }
      var c = pos((s.t || 0) * 0.45), r = analyse(c[0], c[1]);
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2;
      ctx.strokeRect(x0 + (c[0] - HALF) * cw, y0 + (c[1] - HALF) * cw, (2 * HALF + 1) * cw, (2 * HALF + 1) * cw);
      // Gradient scatter.
      var gx0 = narrow ? 12 : x0 + size + 40, gy0 = narrow ? y0 + size + 34 : y0;
      var gs = narrow ? Math.min(d.w - 24, 200) : Math.min(d.w - gx0 - 12, d.h - 40, 240);
      var mid = [gx0 + gs / 2, gy0 + gs / 2], scl = gs / 2 / 4.5;
      LA.text(ctx, "gradients (Ix, Iy) in the window", gx0, gy0 - 12, C.muted, "11px sans-serif");
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.strokeRect(gx0, gy0, gs, gs);
      ctx.beginPath();
      ctx.moveTo(gx0, mid[1]);
      ctx.lineTo(gx0 + gs, mid[1]);
      ctx.moveTo(mid[0], gy0);
      ctx.lineTo(mid[0], gy0 + gs);
      ctx.stroke();
      // Ellipse of M (axes along eigenvectors, lengths ~ sqrt(eigenvalue / n)).
      var n = r.pts.length, th = 0.5 * Math.atan2(2 * r.C, r.A - r.B);
      var a1 = Math.sqrt(Math.max(r.l1, 0) / n) * scl, a2 = Math.sqrt(Math.max(r.l2, 0) / n) * scl;
      ctx.save();
      ctx.translate(mid[0], mid[1]);
      ctx.rotate(th);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(a1, 1.5), Math.max(a2, 1.5), 0, 0, Math.PI * 2);
      ctx.fillStyle = C.blueFill;
      ctx.fill();
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      r.pts.forEach(function (g, k) {
        var jx = ((k * 37) % 7 - 3) * 0.6, jy = ((k * 53) % 7 - 3) * 0.6; // spread coincident dots
        ctx.fillStyle = C.orange;
        ctx.beginPath();
        ctx.arc(mid[0] + g[0] * scl + jx, mid[1] + g[1] * scl + jy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      LA.text(ctx, "Ix", gx0 + gs - 12, mid[1] - 9, C.muted, "10px sans-serif");
      LA.text(ctx, "Iy", mid[0] + 5, gy0 + gs - 8, C.muted, "10px sans-serif");
      // Response bar.
      var bx = narrow ? 12 + gs + 16 : gx0, by = narrow ? gy0 : gy0 + gs + 16;
      if (!narrow) {
        var Rn = Math.max(-1, Math.min(1, r.R / 10000));
        LA.text(ctx, "R", bx, by + 6, C.muted, "11px sans-serif");
        var bw = gs - 20, bmid = bx + 14 + bw / 2;
        ctx.fillStyle = C.idle;
        ctx.fillRect(bx + 14, by, bw, 12);
        ctx.fillStyle = Rn >= 0 ? C.orange : C.blue;
        ctx.fillRect(Math.min(bmid, bmid + (Rn * bw) / 2), by, Math.abs((Rn * bw) / 2), 12);
      }
    },
  });
})();
