/* The dot product as a shadow: b projected onto a, and the sign of a.b. */
(function () {
  "use strict";
  var host = document.getElementById("anim-dot-product");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  function vecs(s, p) {
    var ang = (s.t || 0) * p.speed;
    var a = [p.alen, 0];
    var b = [p.blen * Math.cos(ang), p.blen * Math.sin(ang)];
    return { a: a, b: b, ang: ang };
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 330;
    },
    params: [
      { id: "alen", label: "|a|", min: 1, max: 3.5, step: 0.25, value: 3 },
      { id: "blen", label: "|b|", min: 1, max: 3.5, step: 0.25, value: 2.5 },
      { id: "speed", label: "speed", min: 0.1, max: 1.5, step: 0.1, value: 0.45 },
    ],
    init: function () {
      return { t: 0.6 };
    },
    label: function (s, p) {
      var v = vecs(s, p);
      var d = G.dot(v.a, v.b);
      return Math.abs(d) < 0.05 ? "a · b = 0 — perpendicular" : d > 0 ? "a · b > 0 — b leans towards a" : "a · b < 0 — b leans away from a";
    },
    detail: function (s, p) {
      var v = vecs(s, p);
      var deg = (((v.ang * 180) / Math.PI) % 360 + 360) % 360;
      var d = G.dot(v.a, v.b);
      return (
        "a·b = a₁b₁ + a₂b₂ = " + G.r2(v.a[0]) + "·" + G.r2(v.b[0]) + " + " + G.r2(v.a[1]) + "·" + G.r2(v.b[1]) + " = " + G.r2(d) +
        "\n|a||b|cosθ = " + G.r2(p.alen) + "·" + G.r2(p.blen) + "·cos(" + deg.toFixed(0) + "°) = " + G.r2(p.alen * p.blen * Math.cos(v.ang))
      );
    },
    draw: function (ctx, s, p, C, d) {
      var F = new G.Frame(ctx, d, 4);
      var v = vecs(s, p);
      F.grid(C.grid, 0.45);
      F.axes(C.muted);

      // Shadow of b on the line through a.
      var beta = G.dot(v.a, v.b) / G.dot(v.a, v.a);
      var proj = [beta * v.a[0], beta * v.a[1]];
      var pos = G.dot(v.a, v.b) >= 0;
      F.span([0, 0], v.a, C.muted, 1, [4, 4], 0.6);
      F.line([0, 0], proj, pos ? C.green : C.orange, 7, null, 0.45);
      F.line(v.b, proj, C.muted, 1.2, [4, 4]);

      // Right-angle tick where the dashed drop meets the line.
      var k = 0.22;
      var sgn = v.b[1] >= 0 ? 1 : -1;
      F.line([proj[0] + (beta >= 0 ? -k : k), proj[1]], [proj[0] + (beta >= 0 ? -k : k), proj[1] + k * sgn], C.muted, 1);
      F.line([proj[0] + (beta >= 0 ? -k : k), proj[1] + k * sgn], [proj[0], proj[1] + k * sgn], C.muted, 1);

      // The angle between them.
      F.curve(function (t) {
        return [0.7 * Math.cos(t), 0.7 * Math.sin(t)];
      }, 0, Math.atan2(v.b[1], v.b[0]), 30, C.violet, 1.4);

      F.arrow([0, 0], v.a, C.blue, 2.6);
      F.arrow([0, 0], v.b, C.violet, 2.6);
      F.label(v.a, "a", C.blue, { bold: true });
      F.label(v.b, "b", C.violet, { bold: true });
      F.label(proj, "shadow of b", pos ? C.green : C.orange, { dy: 14, dx: -20, size: 11 });
    },
  });
})();
