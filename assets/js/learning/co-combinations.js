/*
 * Affine vs convex combinations. Weights that sum to 1 trace the whole line
 * (or plane); add "all weights >= 0" and you are confined to the segment (or
 * triangle). Two-point mode uses the repo's curry recipes.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-combinations");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  // Curry recipes as (chili, coconut) proportions: they already sum to 1.
  var RA = [0.8, 0.2], RB = [0.2, 0.8];
  // A general triangle for the three-point case.
  var P = [[-1.6, -0.9], [1.7, -0.6], [0.1, 1.5]];

  function weights(s, p) {
    var t = s.t || 0;
    if (p.mode === "two") {
      var th = 0.5 + 1.15 * Math.sin(t * 0.6); // sweeps beyond [0, 1]
      return [th, 1 - th];
    }
    // A point wandering through and around the triangle.
    var w1 = 0.36 + 0.75 * Math.sin(t * 0.43);
    var w2 = 0.32 + 0.7 * Math.sin(t * 0.61 + 1.7);
    return [w1, w2, 1 - w1 - w2];
  }

  function point(w, p) {
    if (p.mode === "two") return [w[0] * RA[0] + w[1] * RB[0], w[0] * RA[1] + w[1] * RB[1]];
    return [w[0] * P[0][0] + w[1] * P[1][0] + w[2] * P[2][0], w[0] * P[0][1] + w[1] * P[1][1] + w[2] * P[2][1]];
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 330;
    },
    params: [
      {
        id: "mode",
        label: "points",
        value: "two",
        choices: [
          { value: "two", label: "two recipes (spicy, mild)" },
          { value: "three", label: "three points" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var w = weights(s, p);
      var convex = w.every(function (v) {
        return v >= -1e-9;
      });
      return convex ? "all weights ≥ 0: a convex combination (inside the convex set)" : "a weight is negative: affine but not convex (outside)";
    },
    detail: function (s, p) {
      var w = weights(s, p);
      var q = point(w, p);
      var names = p.mode === "two" ? ["spicy", "mild"] : ["θ₁", "θ₂", "θ₃"];
      var parts = w.map(function (v, i) {
        return names[i] + " " + G.r2(v);
      });
      var sum = w.reduce(function (a, b) {
        return a + b;
      }, 0);
      return "weights: " + parts.join(", ") + "   (sum = " + G.r2(sum) + ")" +
        (p.mode === "two" ? "\nrecipe = (chili " + G.r2(q[0]) + ", coconut " + G.r2(q[1]) + ")  — a negative amount is fine in maths, impossible in a kitchen" : "");
    },
    draw: function (ctx, s, p, C, d) {
      var w = weights(s, p);
      var q = point(w, p);
      var convex = w.every(function (v) {
        return v >= -1e-9;
      });
      if (p.mode === "two") {
        var F = new G.Frame(ctx, d, 1.1, 0, 0);
        // shift so the recipe region is centred
        F.cx -= F.unit * 0.5;
        F.cy += F.unit * 0.5;
        F.grid(C.grid, 0.35, 0.25);
        F.axes(C.muted);
        F.span(RA, [RB[0] - RA[0], RB[1] - RA[1]], C.orange, 1.6, [6, 4], 0.7); // affine set
        F.line(RA, RB, C.green, 6, null, 0.45); // convex set
        F.dot(RA, C.ink, 5, C.face);
        F.dot(RB, C.ink, 5, C.face);
        F.label(RA, "spicy (0.8, 0.2)", C.ink, { size: 11 });
        F.label(RB, "mild (0.2, 0.8)", C.ink, { size: 11 });
        F.dot(q, convex ? C.green : C.orange, 6, C.face);
        F.label([1.05, -0.05], "chili", C.muted, { size: 11 });
        F.label([0.02, 1.08], "coconut", C.muted, { size: 11 });
      } else {
        var F2 = new G.Frame(ctx, d, 2.3);
        F2.grid(C.grid, 0.35, 0.5);
        F2.poly(P, C.greenFill, C.green, 0.6);
        P.forEach(function (v, i) {
          F2.dot(v, C.ink, 5, C.face);
          F2.label(v, "x" + (i + 1), C.ink, { bold: true });
        });
        F2.dot(q, convex ? C.green : C.orange, 6, C.face);
        G.hud(ctx, ["affine hull: the whole plane", "convex hull: the shaded triangle"], 12, 18, C.muted, 11);
      }
    },
  });
})();
