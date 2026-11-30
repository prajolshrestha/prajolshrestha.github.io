/*
 * A Bézier curve by de Casteljau's construction: repeatedly interpolate
 * between neighbouring control points at the same fraction t until one point
 * is left. The same point is the Bernstein-weighted sum of the control points,
 * one row of the notebook's Bernstein matrix. Control points are the
 * least-squares fit that curve_utils.py computes for its 16 lane points.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-py-bezier");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var DATA_X = [1, 3, 5, 7, 9, 12, 14, 15, 18, 19, 23, 24, 25, 26, 27, 30];
  var DATA_Y = [5, 7, 8, 9, 9, 9, 10, 11, 11, 11, 12, 12, 13, 13, 13, 12];
  var CTRL = {
    3: [[1.0, 5.0], [9.41, 10.14], [20.53, 12.14], [30.0, 12.0]],
    5: [[1.0, 5.0], [4.9, 10.38], [13.53, 9.8], [17.23, 8.37], [24.32, 15.3], [30.0, 12.0]],
  };
  var PERIOD = 7;

  function binom(n, k) {
    var r = 1;
    for (var i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
    return r;
  }
  function weights(n, t) {
    var w = [];
    for (var k = 0; k <= n; k++) w.push(binom(n, k) * Math.pow(t, k) * Math.pow(1 - t, n - k));
    return w;
  }
  function point(P, t) {
    var w = weights(P.length - 1, t), x = 0, y = 0;
    for (var k = 0; k < P.length; k++) {
      x += w[k] * P[k][0];
      y += w[k] * P[k][1];
    }
    return [x, y];
  }
  function tOf(s) {
    var u = ((s.t || 0) % PERIOD) / PERIOD;
    return u < 0.5 ? u * 2 : 2 - u * 2; // sweep forward, then back
  }

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.35,
    height: function (p, w) {
      return w < 520 ? 330 : 340;
    },
    params: [
      {
        id: "order",
        label: "order",
        value: "3",
        choices: [
          { value: "3", label: "3 (cubic, 4 control points)" },
          { value: "5", label: "5 (6 control points)" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s) {
      return "t = " + tOf(s).toFixed(3) + "   de Casteljau: interpolate neighbours at t, again and again";
    },
    detail: function (s, p) {
      var P = CTRL[p.order], t = tOf(s), w = weights(P.length - 1, t), q = point(P, t);
      return "Bernstein row: [" + w.map(function (v) { return v.toFixed(3); }).join(", ") + "]   sum = " +
        w.reduce(function (a, b) { return a + b; }, 0).toFixed(3) +
        "\nB(t) = Σ weightₖ · Pₖ = (" + q[0].toFixed(2) + ", " + q[1].toFixed(2) + ")";
    },
    draw: function (ctx, s, p, C, d) {
      var P = CTRL[p.order], t = tOf(s), n = P.length - 1;
      var narrow = d.w < 520;
      var barH = 60;
      var plotB = d.h - barH - 30;
      var L = 30, R = d.w - 14, T = 12;
      function X(x) {
        return L + ((x - 0) / 31) * (R - L);
      }
      function Y(y) {
        return plotB - ((y - 4) / 12) * (plotB - T);
      }
      // Grid.
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (var gy = 4; gy <= 16; gy += 4) {
        ctx.beginPath();
        ctx.moveTo(L, Y(gy) + 0.5);
        ctx.lineTo(R, Y(gy) + 0.5);
        ctx.stroke();
        LA.text(ctx, String(gy), L - 6, Y(gy), C.muted, "10px sans-serif", "right");
      }
      // Data points.
      ctx.fillStyle = C.muted;
      for (var i = 0; i < DATA_X.length; i++) {
        ctx.beginPath();
        ctx.arc(X(DATA_X[i]), Y(DATA_Y[i]), 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Control polygon.
      ctx.strokeStyle = C.violet;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      P.forEach(function (q, k) {
        if (k) ctx.lineTo(X(q[0]), Y(q[1]));
        else ctx.moveTo(X(q[0]), Y(q[1]));
      });
      ctx.stroke();
      ctx.setLineDash([]);
      // Full curve, faint, and the traced part, strong.
      function curve(t1, col, width) {
        ctx.strokeStyle = col;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (var k = 0; k <= 120; k++) {
          var q = point(P, (k / 120) * t1);
          if (k) ctx.lineTo(X(q[0]), Y(q[1]));
          else ctx.moveTo(X(q[0]), Y(q[1]));
        }
        ctx.stroke();
      }
      curve(1, C.grid, 2);
      curve(t, C.green, 2.5);
      // De Casteljau levels.
      var level = P.map(function (q) { return q.slice(); });
      var cols = [C.blue, C.orange, C.violet, C.blue, C.orange];
      var depth = 0;
      while (level.length > 1) {
        var next = [];
        for (var k2 = 0; k2 + 1 < level.length; k2++) {
          next.push([level[k2][0] + (level[k2 + 1][0] - level[k2][0]) * t, level[k2][1] + (level[k2 + 1][1] - level[k2][1]) * t]);
        }
        if (next.length > 1) {
          ctx.strokeStyle = cols[depth % cols.length];
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          next.forEach(function (q, k3) {
            if (k3) ctx.lineTo(X(q[0]), Y(q[1]));
            else ctx.moveTo(X(q[0]), Y(q[1]));
          });
          ctx.stroke();
        }
        next.forEach(function (q) {
          ctx.fillStyle = cols[depth % cols.length];
          ctx.beginPath();
          ctx.arc(X(q[0]), Y(q[1]), 2.5, 0, Math.PI * 2);
          ctx.fill();
        });
        level = next;
        depth++;
      }
      // Control points and the curve point.
      P.forEach(function (q, k) {
        LA.cell(ctx, X(q[0]) - 5, Y(q[1]) - 5, 10, 10, C.violetFill, C.violet, "", C.ink);
        if (!narrow) LA.text(ctx, "P" + k, X(q[0]) + 8, Y(q[1]) - 8, C.violet, "10px sans-serif");
      });
      var b = level[0];
      ctx.fillStyle = C.face;
      ctx.beginPath();
      ctx.arc(X(b[0]), Y(b[1]), 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.green;
      ctx.beginPath();
      ctx.arc(X(b[0]), Y(b[1]), 5, 0, Math.PI * 2);
      ctx.fill();

      // Bernstein weights as bars.
      var w = weights(n, t);
      var by = d.h - 18, bw = Math.min(46, (d.w - 60) / (n + 1) - 8);
      LA.text(ctx, "weights", 6, by - barH / 2, C.muted, "10px sans-serif");
      for (var k4 = 0; k4 <= n; k4++) {
        var x0 = 60 + k4 * (bw + 8);
        var hgt = w[k4] * barH;
        ctx.fillStyle = C.violetFill;
        ctx.fillRect(x0, by - barH, bw, barH);
        ctx.fillStyle = C.violet;
        ctx.fillRect(x0, by - hgt, bw, hgt);
        LA.text(ctx, "P" + k4 + " " + w[k4].toFixed(2), x0 + bw / 2, by + 9, C.ink, "10px sans-serif", "center");
      }
    },
  });
})();
