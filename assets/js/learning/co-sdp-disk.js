/*
 * An exact picture of a small SDP. Every 2x2 symmetric matrix with trace 1 is
 * X = [[a, b], [b, 1 - a]], and it is positive semidefinite exactly when
 * (a - 1/2)^2 + b^2 <= 1/4: a disc. The objective trace(CX) is linear in
 * (a, b), so its minimum sits on the disc's edge, where det X = 0 (rank one),
 * and equals the smallest eigenvalue of C.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-sdp");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  function costC(s) {
    // A cost matrix whose orientation turns slowly: C = R diag(l1, l2) R^T.
    var th = (s.t || 0) * 0.35;
    var l1 = -0.6, l2 = 1.4;
    var c = Math.cos(th), sn = Math.sin(th);
    return [c * c * l1 + sn * sn * l2, c * sn * (l1 - l2), c * sn * (l1 - l2), sn * sn * l1 + c * c * l2];
  }

  // tr(CX) = C11 a + 2 C12 b + C22 (1 - a) = (C11 - C22) a + 2 C12 b + C22
  function optimum(C) {
    var g = [C[0] - C[3], 2 * C[1]];
    var n = Math.sqrt(g[0] * g[0] + g[1] * g[1]) || 1;
    var a = 0.5 - (0.5 * g[0]) / n, b = -(0.5 * g[1]) / n; // centre minus radius along the gradient
    return { a: a, b: b, val: g[0] * a + g[1] * b + C[3] };
  }

  function lamMin(C) {
    var tr = C[0] + C[3], det = C[0] * C[3] - C[1] * C[2];
    return tr / 2 - Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 330;
    },
    init: function () {
      return { t: 0 };
    },
    label: function (s) {
      var C = costC(s);
      var o = optimum(C);
      return "optimum on the edge: tr(CX*) = " + o.val.toFixed(3) + ",  λ_min(C) = " + lamMin(C).toFixed(3);
    },
    detail: function (s) {
      var C = costC(s);
      var o = optimum(C);
      var det = o.a * (1 - o.a) - o.b * o.b;
      return "C = [" + G.r2(C[0]) + " " + G.r2(C[1]) + "; " + G.r2(C[2]) + " " + G.r2(C[3]) + "]" +
        "\nX* = [" + G.r2(o.a) + " " + G.r2(o.b) + "; " + G.r2(o.b) + " " + G.r2(1 - o.a) + "]   det X* = " + Math.abs(det).toFixed(4) + "  (rank one)";
    },
    draw: function (ctx, s, p, C, d) {
      // Left: the (a, b) plane with the PSD disc. Right: X* drawn as an ellipse.
      var Cm = costC(s);
      var o = optimum(Cm);
      var F = new G.Frame(ctx, d, 0.8, -d.w * 0.2, 0);
      F.cx -= F.unit * 0.5; // centre the disc (a = 0.5)
      F.grid(C.grid, 0.3, 0.25);
      F.axes(C.muted);
      // Level lines of the linear objective.
      var g = [Cm[0] - Cm[3], 2 * Cm[1]];
      var gn = Math.sqrt(g[0] * g[0] + g[1] * g[1]) || 1;
      var u = [g[0] / gn, g[1] / gn];
      for (var k = -4; k <= 4; k++) {
        var c0 = [0.5 + u[0] * k * 0.15, u[1] * k * 0.15];
        F.span(c0, [-u[1], u[0]], C.violet, 1, null, 0.25);
      }
      F.curve(function (t) {
        return [0.5 + 0.5 * Math.cos(t), 0.5 * Math.sin(t)];
      }, 0, Math.PI * 2, 90, C.blue, 2.2);
      F.poly(
        Array.apply(null, { length: 60 }).map(function (_, i) {
          var t = (i / 60) * Math.PI * 2;
          return [0.5 + 0.5 * Math.cos(t), 0.5 * Math.sin(t)];
        }),
        C.blueFill, null, 0.5
      );
      F.arrow([0.5, 0], [0.5 - u[0] * 0.42, -u[1] * 0.42], C.violet, 2);
      F.dot([o.a, o.b], C.orange, 6, C.face);
      F.label([0.5, 0.52], "PSD, trace 1", C.blue, { size: 11, align: "center", dx: 0 });
      F.label([o.a, o.b], "X*", C.orange, { bold: true });
      F.label([1.08, 0], "a", C.muted, { size: 11 });
      F.label([0, 0.72], "b", C.muted, { size: 11 });

      // The optimal X as an ellipse: image of the unit circle under X^(1/2).
      var ex = d.w * 0.78, ey = d.h * 0.5, sc = Math.min(d.w, d.h) * 0.36;
      var a = o.a, b = o.b, c = 1 - o.a;
      var tr = a + c, det = a * c - b * b;
      var disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
      var l1 = tr / 2 + disc, l2 = Math.max(0, tr / 2 - disc);
      var ang = Math.atan2(l1 - a, b || 1e-9);
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(-ang);
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(1.5, Math.sqrt(l1) * sc), Math.max(1.5, Math.sqrt(l2) * sc), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = C.muted;
      ctx.font = "11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("X* as an ellipse: flattened to a line", ex, ey + sc + 18);
    },
  });
})();
