/*
 * Colour mixing in RGB space. Weights that are non-negative AND sum to 1 give
 * the convex hull of the base colours: the flat triangle r + g + b = 1.
 * Non-negative weights of any size give the convex cone: the whole positive
 * octant. Each dot is drawn in the colour it represents.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-cone");
  if (!host || !window.LearningAnim || !window.Anim3D) return;
  var LA = window.LearningAnim;
  var A3 = window.Anim3D;

  // Deterministic pseudo-random so the cloud does not jump between frames.
  function rng(seed) {
    var x = seed;
    return function () {
      x = (x * 16807) % 2147483647;
      return (x - 1) / 2147483646;
    };
  }
  var R = rng(12345);
  var RAW = [];
  for (var i = 0; i < 420; i++) RAW.push([R(), R(), R(), R()]);

  function points(mode) {
    return RAW.map(function (w) {
      var s = w[0] + w[1] + w[2];
      var n = [w[0] / s, w[1] / s, w[2] / s]; // sums to 1: the script's points
      if (mode === "hull") return n;
      var scale = 0.15 + 1.25 * w[3]; // any non-negative size: the cone
      return [n[0] * scale, n[1] * scale, n[2] * scale];
    });
  }

  function rgb(v) {
    var m = Math.max(v[0], v[1], v[2], 1e-6);
    var k = Math.min(1, 1 / m); // brightest channel to full intensity for display
    return "rgb(" + v.map(function (c) {
      return Math.round(Math.min(1, c * k) * 255);
    }).join(",") + ")";
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 390;
    },
    params: [
      {
        id: "mode",
        label: "weights",
        value: "hull",
        choices: [
          { value: "hull", label: "≥ 0 and sum to 1 (as in convex_cone.py)" },
          { value: "cone", label: "≥ 0, any size (a true cone)" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      return p.mode === "hull"
        ? "every point lies on the flat triangle r + g + b = 1: the convex hull"
        : "points fill the region between the three rays: the convex cone";
    },
    detail: function (s, p) {
      return p.mode === "hull"
        ? "w = rand(3); w = w / w.sum()   →   mix = w₁·red + w₂·green + w₃·blue, with w₁ + w₂ + w₃ = 1"
        : "w = rand(3)   (no normalisation)   →   any non-negative multiple of a mix is still in the cone";
    },
    draw: function (ctx, s, p, C, d) {
      var t = s.t || 0;
      var cam = new A3.Camera({
        yaw: 2.35 + t * 0.25,
        pitch: -1.15,
        dist: 4.6,
        scale: Math.min(d.w * 0.55, d.h * 1.25),
        cx: d.w / 2,
        cy: d.h / 2 + 40,
      });
      var sc = new A3.Scene(ctx, cam);
      // Axes as the three base colours.
      sc.line([0, 0, 0], [1.45, 0, 0], { color: "#d33", width: 1.6, alpha: 0.8 });
      sc.line([0, 0, 0], [0, 1.45, 0], { color: "#2a2", width: 1.6, alpha: 0.8 });
      sc.line([0, 0, 0], [0, 0, 1.45], { color: "#36c", width: 1.6, alpha: 0.8 });
      sc.label([1.6, 0, 0], "red", { color: C.muted, font: "11px sans-serif" });
      sc.label([0, 1.6, 0], "green", { color: C.muted, font: "11px sans-serif" });
      sc.label([0, 0, 1.6], "blue", { color: C.muted, font: "11px sans-serif" });
      // The r + g + b = 1 triangle, outlined.
      sc.poly([[1, 0, 0], [0, 1, 0], [0, 0, 1]], { color: C.muted, width: 1, alpha: 0.6 });
      points(p.mode).forEach(function (v) {
        sc.dot(v, { color: rgb(v), r: 3 });
      });
      sc.render();
    },
  });
})();
