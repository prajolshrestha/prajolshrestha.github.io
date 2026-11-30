/* Projecting b onto the line through a: beta = a.b / a.a, residual perpendicular to a. */
(function () {
  "use strict";
  var host = document.getElementById("anim-projection");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  function geo(s, p) {
    var th = (p.angle * Math.PI) / 180;
    var a = [2 * Math.cos(th), 2 * Math.sin(th)];
    var t = (s.t || 0) * 0.5;
    // b wanders on a smooth closed path so every case comes round.
    var b = [2.6 * Math.cos(t) + 0.6 * Math.cos(3 * t), 2.2 * Math.sin(t * 1.3)];
    var beta = G.dot(a, b) / G.dot(a, a);
    var proj = [beta * a[0], beta * a[1]];
    return { a: a, b: b, beta: beta, proj: proj, r: [b[0] - proj[0], b[1] - proj[1]] };
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 330;
    },
    params: [{ id: "angle", label: "direction of a (°)", min: 0, max: 170, step: 5, value: 25 }],
    init: function () {
      return { t: 0 };
    },
    label: function () {
      return "the closest point on the line is where the error is perpendicular to it";
    },
    detail: function (s, p) {
      var g = geo(s, p);
      return (
        "β = aᵀb / aᵀa = " + G.r2(G.dot(g.a, g.b)) + " / " + G.r2(G.dot(g.a, g.a)) + " = " + G.r2(g.beta) +
        "\nprojection βa = (" + G.r2(g.proj[0]) + ", " + G.r2(g.proj[1]) + ")     a · (b - βa) = " + G.r2(G.dot(g.a, g.r)) + "  (always 0)"
      );
    },
    draw: function (ctx, s, p, C, d) {
      var F = new G.Frame(ctx, d, 3.6);
      var g = geo(s, p);
      F.grid(C.grid, 0.45);
      F.axes(C.muted);
      F.span([0, 0], g.a, C.blue, 1.4, null, 0.5);
      F.line(g.b, g.proj, C.orange, 2, [5, 4]);

      // Right-angle mark at the foot of the perpendicular.
      var na = G.norm(g.a);
      var u = [g.a[0] / na, g.a[1] / na];
      var rn = G.norm(g.r);
      if (rn > 0.15) {
        var w = [g.r[0] / rn, g.r[1] / rn];
        var k = 0.2;
        var p1 = [g.proj[0] + u[0] * k, g.proj[1] + u[1] * k];
        var p2 = [p1[0] + w[0] * k, p1[1] + w[1] * k];
        var p3 = [g.proj[0] + w[0] * k, g.proj[1] + w[1] * k];
        F.line(p1, p2, C.muted, 1.2);
        F.line(p2, p3, C.muted, 1.2);
      }

      F.arrow([0, 0], g.a, C.blue, 2.6);
      F.arrow([0, 0], g.proj, C.green, 3);
      F.dot(g.b, C.violet, 5, C.face);
      F.label(g.a, "a", C.blue, { bold: true });
      F.label(g.b, "b", C.violet, { bold: true });
      F.label(g.proj, "βa", C.green, { bold: true, dy: 14 });
      var mid = [(g.b[0] + g.proj[0]) / 2, (g.b[1] + g.proj[1]) / 2];
      F.label(mid, "b - βa", C.orange, { size: 11 });
    },
  });
})();
