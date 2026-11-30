/*
 * A homography from four point pairs, as in homography.py's computeHomography:
 * the unit square (left) maps to a moving quadrilateral (right). H is solved
 * from the 8 linear equations (h33 = 1) every frame; the grid shows that
 * straight lines stay straight but parallel lines need not stay parallel.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cv-homography");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var SRC = [[0, 0], [1, 0], [1, 1], [0, 1]];

  function solve(A, b) {
    var n = b.length, M = A.map(function (r, i) {
      return r.concat([b[i]]);
    });
    for (var c = 0; c < n; c++) {
      var piv = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      var tmp = M[c];
      M[c] = M[piv];
      M[piv] = tmp;
      for (r = 0; r < n; r++) {
        if (r === c) continue;
        var f = M[r][c] / M[c][c];
        for (var k = c; k <= n; k++) M[r][k] -= f * M[c][k];
      }
    }
    return M.map(function (r, i) {
      return r[n] / r[i];
    });
  }
  function homography(src, dst) {
    var A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
      b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
      b.push(v);
    }
    var h = solve(A, b);
    return [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]];
  }
  function apply(H, p) {
    var w = H[2][0] * p[0] + H[2][1] * p[1] + H[2][2];
    return [(H[0][0] * p[0] + H[0][1] * p[1] + H[0][2]) / w, (H[1][0] * p[0] + H[1][1] * p[1] + H[1][2]) / w, w];
  }
  function target(t, mode) {
    var base = [[0.15, 0.2], [0.95, 0.05], [1.05, 0.95], [0.05, 0.8]];
    var out = base.map(function (b, i) {
      var ph = t * 0.9 + i * 1.7;
      return [b[0] + 0.12 * Math.cos(ph), b[1] + 0.12 * Math.sin(ph * 1.3)];
    });
    if (mode === "affine") out[2] = [out[1][0] + out[3][0] - out[0][0], out[1][1] + out[3][1] - out[0][1]]; // parallelogram
    return out;
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 560 ? 470 : 280;
    },
    params: [
      {
        id: "mode",
        label: "fourth corner",
        value: "proj",
        choices: [
          { value: "proj", label: "free (projective, 8 DOF)" },
          { value: "affine", label: "forced to a parallelogram (affine, 6 DOF)" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      return p.mode === "proj" ? "4 point pairs → 8 equations → H with 8 unknowns (h₃₃ = 1)" : "parallelogram target: the bottom row of H becomes (0, 0, 1) - an affine map";
    },
    detail: function (s, p) {
      var H = homography(SRC, target(s.t || 0, p.mode));
      var f = function (v) {
        return (v >= 0 ? " " : "") + v.toFixed(3);
      };
      var c = apply(H, [0.5, 0.5]);
      return "H = [[" + H[0].map(f).join(",") + "], [" + H[1].map(f).join(",") + "], [" + H[2].map(f).join(",") + "]]\ncentre (0.5, 0.5) → w = " + c[2].toFixed(3) + " → (" + c[0].toFixed(3) + ", " + c[1].toFixed(3) + ")" + (Math.abs(c[2] - 1) > 1e-6 ? "  - divide by w: that is the perspective" : "");
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var size = narrow ? Math.min(d.w - 60, 190) : Math.min((d.w - 80) / 2.4, d.h - 60);
      var L = narrow ? [(d.w - size) / 2, 30] : [24, 34];
      var Rr = narrow ? [(d.w - size * 1.25) / 2 + 0.05 * size, 30 + size + 60] : [24 + size + 70, 34];
      var dst = target(s.t || 0, p.mode), H = homography(SRC, dst);
      function toL(q) {
        return [L[0] + q[0] * size, L[1] + q[1] * size];
      }
      function toR(q) {
        return [Rr[0] + q[0] * size, Rr[1] + q[1] * size];
      }
      function grid(map, col) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        for (var k = 0; k <= 6; k++) {
          var u = k / 6;
          [[[u, 0], [u, 1]], [[0, u], [1, u]]].forEach(function (seg) {
            ctx.beginPath();
            for (var j = 0; j <= 12; j++) {
              var q = [seg[0][0] + ((seg[1][0] - seg[0][0]) * j) / 12, seg[0][1] + ((seg[1][1] - seg[0][1]) * j) / 12];
              var m = map(q);
              if (j === 0) ctx.moveTo(m[0], m[1]);
              else ctx.lineTo(m[0], m[1]);
            }
            ctx.stroke();
          });
        }
      }
      LA.text(ctx, "image 1: unit square", L[0], L[1] - 16, C.muted, "11px sans-serif");
      LA.text(ctx, "image 2: H · (x, y, 1), then ÷ w", Rr[0], Rr[1] - 16, C.muted, "11px sans-serif");
      grid(toL, C.blue);
      grid(function (q) {
        return toR(apply(H, q));
      }, C.green);
      var cols = [C.orange, C.violet, C.blue, C.green];
      SRC.forEach(function (q, i) {
        var a = toL(q), b = toR(dst[i]);
        [a, b].forEach(function (pt) {
          ctx.fillStyle = C.face;
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = cols[i];
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    },
  });
})();
