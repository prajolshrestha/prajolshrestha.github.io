/*
 * The L1 training loss of 05_Regression_pytorch as a surface over (w, b),
 * with Adam's path across it. The data are the script's own: 40 points of
 * y = 0.7x + 0.3. L1 has a sharp crease along its minimum, so a fixed step
 * size keeps hopping across it instead of settling.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-l1");
  if (!host || !window.LearningAnim || !window.Anim3D) return;
  var LA = window.LearningAnim;
  var A3 = window.Anim3D;

  var XS = [];
  for (var i = 0; i < 40; i++) XS.push(i * 0.02);
  var W0 = 0.7, B0 = 0.3, R = 0.6, ZS = 0.75;

  // Loss as a function of the offset from the true parameters.
  function loss(dw, db) {
    var s = 0;
    for (var k = 0; k < XS.length; k++) s += Math.abs(dw * XS[k] + db);
    return s / XS.length;
  }
  function grad(dw, db) {
    var gw = 0, gb = 0;
    for (var k = 0; k < XS.length; k++) {
      var e = dw * XS[k] + db, sg = e > 0 ? 1 : e < 0 ? -1 : 0;
      gw += sg * XS[k];
      gb += sg;
    }
    return [gw / XS.length, gb / XS.length];
  }

  LA.create({
    el: host,
    fps: 6,
    height: function (p, w) {
      return w < 560 ? 300 : 340;
    },
    params: [
      {
        id: "lr",
        label: "Adam learning rate",
        value: "0.05",
        choices: [
          { value: "0.05", label: "0.05 (as in the script)" },
          { value: "0.005", label: "0.005" },
        ],
      },
    ],
    init: function () {
      return { x: 0.76 - W0, y: 0.83 - B0, m: [0, 0], v: [0, 0], t: 0, trail: [[0.76 - W0, 0.83 - B0]] };
    },
    done: function (s) {
      return s.t >= 600;
    },
    step: function (s, p) {
      var lr = Number(p.lr);
      for (var r = 0; r < 5; r++) {
        s.t++;
        var g = grad(s.x, s.y);
        for (var k = 0; k < 2; k++) {
          s.m[k] = 0.9 * s.m[k] + 0.1 * g[k];
          s.v[k] = 0.999 * s.v[k] + 0.001 * g[k] * g[k];
        }
        var mh = [s.m[0] / (1 - Math.pow(0.9, s.t)), s.m[1] / (1 - Math.pow(0.9, s.t))];
        var vh = [s.v[0] / (1 - Math.pow(0.999, s.t)), s.v[1] / (1 - Math.pow(0.999, s.t))];
        s.x -= (lr * mh[0]) / (Math.sqrt(vh[0]) + 1e-8);
        s.y -= (lr * mh[1]) / (Math.sqrt(vh[1]) + 1e-8);
      }
      s.trail.push([s.x, s.y]);
    },
    label: function (s) {
      return "epoch " + s.t + "    w = " + (W0 + s.x).toFixed(4) + "    b = " + (B0 + s.y).toFixed(4) + "    train L1 = " + loss(s.x, s.y).toFixed(4);
    },
    detail: function (s, p) {
      var recent = s.trail.slice(-20);
      var spread = 0;
      recent.forEach(function (q) {
        spread = Math.max(spread, Math.abs(q[0] - s.x), Math.abs(q[1] - s.y));
      });
      return "the L1 gradient is ± a constant wherever the error has one sign, so it never shrinks near the minimum\nlast 100 epochs: w and b still move by up to " + spread.toFixed(4) + " (target w = 0.7, b = 0.3)";
    },
    draw: function (ctx, s, p, C, d) {
      var cam = new A3.Camera({ yaw: 0.55, pitch: -1.05, dist: 5, scale: Math.min(d.w * 0.95, d.h * 1.9), cx: d.w / 2, cy: d.h / 2 + 34 });
      var sc = new A3.Scene(ctx, cam);
      A3.surface(sc, loss, R, 24, ZS, C);
      sc.render();
      var top = new A3.Scene(ctx, cam);
      for (var q = 1; q < s.trail.length; q++) {
        var a = s.trail[q - 1], b = s.trail[q];
        if (Math.abs(a[0]) > R || Math.abs(a[1]) > R) continue;
        top.line([a[0], a[1], loss(a[0], a[1]) * ZS + 0.02], [b[0], b[1], loss(b[0], b[1]) * ZS + 0.02], { color: C.orange, width: 1.6, alpha: 0.9 });
      }
      top.dot([s.x, s.y, loss(s.x, s.y) * ZS + 0.03], { color: C.orange, r: 5 });
      top.dot([0, 0, 0.01], { color: C.green, r: 4 });
      top.label([R + 0.12, 0, 0], "w", { color: C.muted, font: "11px sans-serif" });
      top.label([0, R + 0.12, 0], "b", { color: C.muted, font: "11px sans-serif" });
      top.render();
      LA.text(ctx, "green: the true (w, b) = (0.7, 0.3)", 12, d.h - 12, C.muted, "10px sans-serif");
    },
  });
})();
