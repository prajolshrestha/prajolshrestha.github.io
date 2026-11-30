/*
 * Lucas-Kanade on one 15x15 window, the loop in opticalFlowLK.py: the next
 * frame is the previous one shifted by a true motion (1.6, -0.9) px. Each
 * Gauss-Newton step solves (A^T W A) du = -A^T W (b_next - b_prev) and moves
 * the estimate. On a textured patch it converges in a few steps; on a straight
 * edge A^T W A is (nearly) singular - the aperture problem - and only the
 * motion across the edge can be recovered.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cv-lk");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var TRUE = [1.6, -0.9], HALF = 7, SIG = 0.3;
  var TEX = {
    corner: function (x, y) {
      return 120 + 70 * Math.sin(0.55 * x + 0.3 * y) + 50 * Math.cos(0.42 * y - 0.25 * x) + 30 * Math.sin(0.9 * x * 0.5 + 0.8 * y * 0.5);
    },
    edge: function (x, y) {
      return 128 + 100 * Math.tanh((x - 0.3 * 0) / 2.2);
    },
  };
  function weights() {
    var w = [];
    for (var y = -HALF; y <= HALF; y++) {
      for (var x = -HALF; x <= HALF; x++) {
        var xh = x / (2 * HALF + 1), yh = y / (2 * HALF + 1);
        w.push(Math.exp(-(xh * xh + yh * yh) / (2 * SIG * SIG)));
      }
    }
    return w;
  }
  var W = weights();
  function run(kind) {
    var I = TEX[kind];
    function J(x, y) {
      return I(x - TRUE[0], y - TRUE[1]);
    }
    var h = 0.5, A = [], bprev = [];
    for (var y = -HALF; y <= HALF; y++) {
      for (var x = -HALF; x <= HALF; x++) {
        A.push([(I(x + h, y) - I(x - h, y)) / (2 * h), (I(x, y + h) - I(x, y - h)) / (2 * h)]);
        bprev.push(I(x, y));
      }
    }
    var a = 0, b = 0, c = 0;
    A.forEach(function (g, k) {
      a += W[k] * g[0] * g[0];
      b += W[k] * g[0] * g[1];
      c += W[k] * g[1] * g[1];
    });
    var det = a * c - b * b, tr = a + c, disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
    var l1 = tr / 2 + disc, l2 = tr / 2 - disc;
    var reg = 1e-6 * tr; // tiny ridge so the edge case stays finite
    var inv = [[(c + reg) / ((a + reg) * (c + reg) - b * b), -b / ((a + reg) * (c + reg) - b * b)], [-b / ((a + reg) * (c + reg) - b * b), (a + reg) / ((a + reg) * (c + reg) - b * b)]];
    var u = [0, 0], hist = [[0, 0, null]];
    for (var it = 0; it < 8; it++) {
      var r0 = 0, r1 = 0, k = 0;
      for (var yy = -HALF; yy <= HALF; yy++) {
        for (var xx = -HALF; xx <= HALF; xx++) {
          var diff = J(xx + u[0], yy + u[1]) - bprev[k];
          r0 += W[k] * A[k][0] * diff;
          r1 += W[k] * A[k][1] * diff;
          k++;
        }
      }
      var du = [-(inv[0][0] * r0 + inv[0][1] * r1), -(inv[1][0] * r0 + inv[1][1] * r1)];
      u = [u[0] + du[0], u[1] + du[1]];
      hist.push([u[0], u[1], du]);
      if (Math.hypot(du[0], du[1]) < 0.03) break;
    }
    return { hist: hist, M: [a, b, c], l1: l1, l2: l2, I: I, J: J };
  }

  LA.create({
    el: host,
    fps: 1.2,
    height: function (p, w) {
      return w < 560 ? 420 : 280;
    },
    params: [
      {
        id: "kind",
        label: "window contents",
        value: "corner",
        choices: [
          { value: "corner", label: "texture (gradients in all directions)" },
          { value: "edge", label: "a straight vertical edge" },
        ],
      },
    ],
    init: function (p) {
      return { k: 0, r: run(p.kind) };
    },
    done: function (s) {
      return s.k >= s.r.hist.length - 1;
    },
    step: function (s) {
      s.k++;
    },
    label: function (s) {
      var q = s.r.hist[s.k];
      return "iteration " + s.k + ": u = (" + q[0].toFixed(3) + ", " + q[1].toFixed(3) + ")   true (1.600, −0.900)";
    },
    detail: function (s) {
      var r = s.r, q = r.hist[s.k], M = r.M;
      var cond = r.l2 > 1e-9 ? (r.l1 / r.l2).toFixed(1) : "∞";
      var line1 = "AᵀWA = [[" + M[0].toFixed(0) + ", " + M[1].toFixed(0) + "], [" + M[1].toFixed(0) + ", " + M[2].toFixed(0) + "]]   eigenvalues " + r.l1.toFixed(0) + ", " + r.l2.toFixed(r.l2 < 1 ? 3 : 0) + "   condition " + cond;
      if (!q[2]) return line1;
      return line1 + "\nΔu = (" + q[2][0].toFixed(3) + ", " + q[2][1].toFixed(3) + ")   error |u − true| = " + Math.hypot(q[0] - 1.6, q[1] + 0.9).toFixed(3) + " px" + (s.k === r.hist.length - 1 ? (Math.hypot(q[2][0], q[2][1]) < 0.03 ? "   converged (|Δu| < 0.03)" : "") : "");
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560, R = 11; // show a 23x23 neighbourhood
      var size = narrow ? Math.min(d.w - 24, 230) : Math.min((d.w - 60) / 2, d.h - 40);
      var cw = size / (2 * R + 1);
      var panels = narrow ? [[12, 22], [12, 22 + size + 34]] : [[12, 22], [12 + size + 30, 22]];
      var r = s.r, q = r.hist[s.k];
      [[r.I, "previous frame: window at p"], [r.J, "next frame: true (dashed) vs estimate (orange)"]].forEach(function (pair, pi) {
        var f = pair[0], o = panels[pi];
        LA.text(ctx, pair[1], o[0], o[1] - 11, C.muted, "11px sans-serif");
        for (var y = -R; y <= R; y++) {
          for (var x = -R; x <= R; x++) {
            var v = Math.max(0, Math.min(255, f(x, y))) | 0;
            ctx.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
            ctx.fillRect(o[0] + (x + R) * cw, o[1] + (y + R) * cw, cw + 0.5, cw + 0.5);
          }
        }
        function box(dx, dy, col, dash) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.setLineDash(dash || []);
          ctx.strokeRect(o[0] + (R - HALF + dx) * cw, o[1] + (R - HALF + dy) * cw, (2 * HALF + 1) * cw, (2 * HALF + 1) * cw);
          ctx.setLineDash([]);
        }
        if (pi === 0) box(0, 0, C.blue);
        else {
          box(TRUE[0], TRUE[1], C.green, [5, 4]);
          box(q[0], q[1], C.orange);
          // Trail of estimates.
          ctx.fillStyle = C.orange;
          r.hist.slice(0, s.k + 1).forEach(function (h) {
            ctx.beginPath();
            ctx.arc(o[0] + (R + 0.5 + h[0]) * cw, o[1] + (R + 0.5 + h[1]) * cw, 2.5, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      });
    },
  });
})();
