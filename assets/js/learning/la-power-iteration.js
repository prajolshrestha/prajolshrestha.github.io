/*
 * Power iteration: multiply by A again and again (and renormalise) and any
 * starting vector swings onto the dominant eigenvector. This is A^k v made visible.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-power-iteration");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  function eig(p) {
    // Symmetric A = [[a, b], [b, d]] always has real eigenvalues.
    var tr = p.a + p.d;
    var det = p.a * p.d - p.b * p.b;
    var r = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
    var l1 = tr / 2 + r;
    var l2 = tr / 2 - r;
    var big = Math.abs(l1) >= Math.abs(l2) ? l1 : l2;
    var small = big === l1 ? l2 : l1;
    var v = Math.abs(p.b) > 1e-9 ? [p.b, big - p.a] : p.a >= p.d ? [1, 0] : [0, 1];
    var n = G.norm(v);
    return { big: big, small: small, v: [v[0] / n, v[1] / n] };
  }

  LA.create({
    el: host,
    fps: 1.2,
    height: function () {
      return 330;
    },
    params: [
      { id: "a", label: "a", min: -2, max: 3, step: 0.25, value: 2 },
      { id: "b", label: "b (off-diagonal)", min: -2, max: 2, step: 0.25, value: 0.75 },
      { id: "d", label: "d", min: -2, max: 3, step: 0.25, value: 1 },
      { id: "start", label: "start angle (°)", min: 0, max: 175, step: 5, value: 120 },
    ],
    init: function (p) {
      var th = (p.start * Math.PI) / 180;
      return { k: 0, v: [Math.cos(th), Math.sin(th)], trail: [], lam: null };
    },
    done: function (s) {
      return s.k >= 12;
    },
    step: function (s, p) {
      var Av = [p.a * s.v[0] + p.b * s.v[1], p.b * s.v[0] + p.d * s.v[1]];
      var n = G.norm(Av) || 1;
      s.trail.push(s.v);
      s.lam = G.dot(s.v, Av); // Rayleigh quotient (|v| = 1)
      s.v = [Av[0] / n, Av[1] / n];
      s.k++;
    },
    label: function (s, p) {
      var e = eig(p);
      var ratio = Math.abs(e.small / e.big);
      return "λ = " + G.r2(e.big) + " and " + G.r2(e.small) + " — error shrinks by |λ₂/λ₁| = " + G.r2(ratio) + " per step";
    },
    detail: function (s, p) {
      var e = eig(p);
      var c = Math.abs(G.dot(s.v, e.v));
      var ang = (Math.acos(Math.min(1, c)) * 180) / Math.PI;
      return (
        "step k = " + s.k + "     v = (" + G.r2(s.v[0]) + ", " + G.r2(s.v[1]) + ")" +
        "     angle to eigenvector = " + ang.toFixed(1) + "°" +
        (s.lam != null ? "     estimate λ ≈ vᵀAv = " + G.r2(s.lam) : "")
      );
    },
    draw: function (ctx, s, p, C, d) {
      var F = new G.Frame(ctx, d, 1.7);
      var e = eig(p);
      F.grid(C.grid, 0.3, 0.5);
      F.axes(C.muted);
      F.curve(function (t) {
        return [Math.cos(t), Math.sin(t)];
      }, 0, Math.PI * 2, 80, C.muted, 1, 0.5);
      F.span([0, 0], e.v, C.violet, 1.6, [6, 4], 0.7);
      s.trail.forEach(function (v, i) {
        F.arrow([0, 0], v, C.muted, 1.4);
      });
      F.arrow([0, 0], s.v, C.blue, 3);
      F.label(s.v, "Aᵏv / |Aᵏv|", C.blue, { bold: true, size: 11 });
      F.label([e.v[0] * 1.45, e.v[1] * 1.45], "dominant eigenvector", C.violet, { size: 11, dx: -40 });
    },
  });
})();
