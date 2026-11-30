/*
 * Gradient descent on a stretched bowl f = 0.5 (a x^2 + b y^2), drawn as
 * contours. Small steps crawl, medium steps converge, large steps zig-zag,
 * and past 2 / (largest curvature) they diverge.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-gd");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  var CA = 1, CB = 8; // curvatures along x and y: an elongated valley

  function f(x, y) {
    return 0.5 * (CA * x * x + CB * y * y);
  }

  LA.create({
    el: host,
    fps: 3,
    height: function () {
      return 320;
    },
    params: [{ id: "lr", label: "step size η", min: 0.02, max: 0.27, step: 0.01, value: 0.2 }],
    init: function () {
      return { k: 0, pts: [[-3.6, 1.3]] };
    },
    done: function (s) {
      var q = s.pts[s.pts.length - 1];
      return s.k >= 40 || Math.abs(q[0]) > 20 || Math.abs(q[1]) > 20;
    },
    step: function (s, p) {
      var q = s.pts[s.pts.length - 1];
      s.pts.push([q[0] - p.lr * CA * q[0], q[1] - p.lr * CB * q[1]]);
      s.k++;
    },
    label: function (s, p) {
      var limit = 2 / CB;
      if (p.lr >= limit) return "η ≥ 2/8 = 0.25: the steep direction overshoots more each step and diverges";
      if (p.lr > 1 / CB) return "η > 1/8: the steep direction overshoots and zig-zags, but still converges";
      return "η ≤ 1/8: no overshoot, but the shallow direction crawls";
    },
    detail: function (s, p) {
      var q = s.pts[s.pts.length - 1];
      return "step " + s.k + "   (x, y) = (" + G.r2(q[0]) + ", " + G.r2(q[1]) + ")   f = " + f(q[0], q[1]).toFixed(4) +
        "\nper-step shrink factors: x by |1 − η·1| = " + Math.abs(1 - p.lr).toFixed(2) +
        ",  y by |1 − η·8| = " + Math.abs(1 - 8 * p.lr).toFixed(2);
    },
    draw: function (ctx, s, p, C, d) {
      var F = new G.Frame(ctx, d, 2.2);
      // Contours: ellipses f = level.
      [0.05, 0.3, 0.8, 1.6, 2.8, 4.4, 6.4, 9].forEach(function (lv, i) {
        F.curve(function (t) {
          return [Math.sqrt((2 * lv) / CA) * Math.cos(t), Math.sqrt((2 * lv) / CB) * Math.sin(t)];
        }, 0, Math.PI * 2, 90, C.blue, 1.2, 0.25 + i * 0.06);
      });
      F.axes(C.muted);
      F.dot([0, 0], C.ink, 4, C.face);
      for (var i = 1; i < s.pts.length; i++) {
        F.line(s.pts[i - 1], s.pts[i], C.orange, 2);
      }
      s.pts.forEach(function (q, i) {
        F.dot(q, i === s.pts.length - 1 ? C.orange : C.muted, i === s.pts.length - 1 ? 5 : 2.5, i === s.pts.length - 1 ? C.face : null);
      });
      F.label([0, 0], "minimum", C.muted, { size: 11, dy: 14 });
    },
  });
})();
