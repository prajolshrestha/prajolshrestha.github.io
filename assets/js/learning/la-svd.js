/*
 * SVD as rotate -> scale -> rotate. Any 2x2 matrix A = R(phi) diag(s1, s2) R(-theta):
 * turn the right singular vectors onto the axes, stretch along the axes,
 * then turn the result into place. The unit circle becomes A's ellipse.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-svd");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;
  var CYCLE = 9;

  function rot(a) {
    return [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];
  }

  // 2x2 SVD with proper rotations; s2 carries the sign when det(A) < 0.
  function svd(p) {
    var A = [p.a, p.b, p.c, p.d];
    var ata = [A[0] * A[0] + A[2] * A[2], A[0] * A[1] + A[2] * A[3], 0, A[1] * A[1] + A[3] * A[3]];
    ata[2] = ata[1];
    var theta = 0.5 * Math.atan2(2 * ata[1], ata[0] - ata[3]); // principal axis of A^T A
    var v1 = [Math.cos(theta), Math.sin(theta)];
    var v2 = [-Math.sin(theta), Math.cos(theta)];
    var Av1 = G.mul(A, v1);
    var s1 = G.norm(Av1);
    var phi = s1 > 1e-9 ? Math.atan2(Av1[1], Av1[0]) : theta;
    var u2 = [-Math.sin(phi), Math.cos(phi)];
    var s2 = G.dot(G.mul(A, v2), u2);
    if (Math.abs(s2) > s1) {
      // keep s1 as the larger: swap roles by rotating theta a quarter turn
      theta += Math.PI / 2;
      v1 = [Math.cos(theta), Math.sin(theta)];
      v2 = [-Math.sin(theta), Math.cos(theta)];
      Av1 = G.mul(A, v1);
      s1 = G.norm(Av1);
      phi = Math.atan2(Av1[1], Av1[0]);
      u2 = [-Math.sin(phi), Math.cos(phi)];
      s2 = G.dot(G.mul(A, v2), u2);
    }
    return { theta: theta, phi: phi, s1: s1, s2: s2, v1: v1, v2: v2 };
  }

  // Stage times: rotate (0-1), scale (1-2), rotate (2-3), hold, reset.
  function stage(t) {
    var u = (t % CYCLE) / CYCLE;
    var seg = 0.22;
    var s = Math.min(3, u / seg);
    if (u > 0.92) return { r1: 0, sc: 0, r2: 0, name: "start" };
    return {
      r1: G.ease(Math.min(1, s)),
      sc: G.ease(Math.max(0, Math.min(1, s - 1))),
      r2: G.ease(Math.max(0, Math.min(1, s - 2))),
      name: s < 1 ? "1. rotate by Vᵀ" : s < 2 ? "2. scale by Σ" : s < 3 ? "3. rotate by U" : "result: A",
    };
  }

  function current(t, S) {
    var st = stage(t);
    var M = rot(-S.theta * st.r1);
    M = G.mmul([1 + (S.s1 - 1) * st.sc, 0, 0, 1 + (S.s2 - 1) * st.sc], M);
    M = G.mmul(rot(S.phi * st.r2), M);
    return { M: M, st: st };
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 340;
    },
    params: [
      { id: "a", label: "a", min: -2, max: 2, step: 0.25, value: 1.5 },
      { id: "b", label: "b", min: -2, max: 2, step: 0.25, value: 1 },
      { id: "c", label: "c", min: -2, max: 2, step: 0.25, value: 0.25 },
      { id: "d", label: "d", min: -2, max: 2, step: 0.25, value: 1 },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      return current(s.t || 0, svd(p)).st.name;
    },
    detail: function (s, p) {
      var S = svd(p);
      var deg = function (r) {
        return ((r * 180) / Math.PI).toFixed(1) + "°";
      };
      return (
        "V rotates by " + deg(S.theta) + "   Σ = diag(" + G.r2(S.s1) + ", " + G.r2(Math.abs(S.s2)) + ")" +
        (S.s2 < 0 ? " with a reflection" : "") + "   U rotates by " + deg(S.phi) +
        "\nsingular values = lengths of the ellipse's semi-axes;  σ₁σ₂ = |det A| = " + G.r2(Math.abs(p.a * p.d - p.b * p.c))
      );
    },
    draw: function (ctx, s, p, C, d) {
      var F = new G.Frame(ctx, d, 2.8);
      var S = svd(p);
      var cur = current(s.t || 0, S);
      var M = cur.M;
      F.grid(C.grid, 0.35, 0.5);
      F.axes(C.muted);
      // The original circle, faint, and its current image.
      F.curve(function (t) {
        return [Math.cos(t), Math.sin(t)];
      }, 0, Math.PI * 2, 90, C.muted, 1, 0.5);
      F.curve(function (t) {
        return G.mul(M, [Math.cos(t), Math.sin(t)]);
      }, 0, Math.PI * 2, 120, C.blue, 2.2);
      // Track the right singular vectors through the three stages.
      F.arrow([0, 0], G.mul(M, S.v1), C.green, 2.6);
      F.arrow([0, 0], G.mul(M, S.v2), C.orange, 2.6);
      F.label(G.mul(M, S.v1), cur.st.sc > 0.5 ? "σ₁" : "v₁", C.green, { bold: true });
      F.label(G.mul(M, S.v2), cur.st.sc > 0.5 ? "σ₂" : "v₂", C.orange, { bold: true });
      G.hud(ctx, [cur.st.name], 12, 18, C.ink);
    },
  });
})();
