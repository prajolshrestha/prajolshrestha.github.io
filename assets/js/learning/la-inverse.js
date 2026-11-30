/* The inverse undoes the transformation - until the determinant reaches zero. */
(function () {
  "use strict";
  var host = document.getElementById("anim-inverse");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;
  var CYCLE = 6.5;

  function matrix(p) {
    // Second column slides towards the first as "squash" goes to 1.
    var c1 = [p.a, p.c];
    var c2free = [0.4, 1.3];
    var c2 = G.lerp(c2free, [c1[0] * 1.5, c1[1] * 1.5], p.squash);
    return [c1[0], c2[0], c1[1], c2[1]];
  }

  function inv(m) {
    var det = m[0] * m[3] - m[1] * m[2];
    if (Math.abs(det) < 1e-3) return null;
    return [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det];
  }

  function phase(t) {
    var u = (t % CYCLE) / CYCLE;
    if (u < 0.3) return { k: G.ease(u / 0.3), back: 0 };
    if (u < 0.45) return { k: 1, back: 0 };
    if (u < 0.78) return { k: 1, back: G.ease((u - 0.45) / 0.33) };
    return { k: 1, back: 1 };
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 340;
    },
    params: [
      { id: "a", label: "a", min: 0.5, max: 2, step: 0.1, value: 1.3 },
      { id: "c", label: "c", min: -1, max: 1, step: 0.1, value: 0.3 },
      { id: "squash", label: "squash", min: 0, max: 1, step: 0.05, value: 0.2 },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var m = matrix(p);
      var det = m[0] * m[3] - m[1] * m[2];
      return inv(m) ? "det = " + G.r2(det) + " — A⁻¹ exists, so A can be undone" : "det = 0 — the plane is crushed to a line and no matrix can undo it";
    },
    detail: function (s, p) {
      var m = matrix(p);
      var mi = inv(m);
      var f = function (M) {
        return "[" + G.r2(M[0]) + " " + G.r2(M[1]) + "; " + G.r2(M[2]) + " " + G.r2(M[3]) + "]";
      };
      return "A = " + f(m) + (mi ? "\nA⁻¹ = " + f(mi) + "     A⁻¹A = I" : "\nA⁻¹ does not exist");
    },
    draw: function (ctx, s, p, C, d) {
      var F = new G.Frame(ctx, d, 3.4);
      var m = matrix(p);
      var mi = inv(m);
      var ph = phase(s.t || 0);
      var forward = G.lerp(G.I, m, ph.k);
      // Undo by blending towards A^-1 A = I; if no inverse, stay collapsed.
      var M = mi ? G.mmul(G.lerp(G.I, mi, ph.back), forward) : forward;

      F.grid(C.grid, 0.4);
      F.mgrid(M, mi ? C.blue : C.orange, 0.55);
      F.axes(C.muted);
      F.poly([[0, 0], G.mul(M, [1, 0]), G.mul(M, [1, 1]), G.mul(M, [0, 1])], C.violetFill, null, 0.7);
      F.arrow([0, 0], G.mul(M, [1, 0]), C.green, 2.4);
      F.arrow([0, 0], G.mul(M, [0, 1]), C.orange, 2.4);
      var msg = ph.back > 0 ? (mi ? "applying A⁻¹" : "nothing can undo this") : ph.k > 0 ? "applying A" : "start";
      G.hud(ctx, [msg], 12, 18, mi ? C.ink : C.orange);
    },
  });
})();
