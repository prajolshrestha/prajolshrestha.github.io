/*
 * Row reduction keeps the solution fixed: each row operation swings a line
 * about the intersection point until the system reads x = ..., y = ...
 * System from the notebook: y = 2x + 1 and 2y = x + 3.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-row-reduction");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  // Augmented rows [a, b | c] meaning a x + b y = c. Exact fractions as decimals.
  var STEPS = [
    { r1: [-2, 1, 1], r2: [-1, 2, 3], op: "start:  -2x + y = 1,   -x + 2y = 3" },
    { r1: [-2, 1, 1], r2: [0, 1.5, 2.5], op: "R2 ← R2 - ½ R1   (eliminate x from row 2)" },
    { r1: [-2, 1, 1], r2: [0, 1, 5 / 3], op: "R2 ← R2 / 1.5   (y = 5/3)" },
    { r1: [-2, 0, -2 / 3], r2: [0, 1, 5 / 3], op: "R1 ← R1 - R2   (eliminate y from row 1)" },
    { r1: [1, 0, 1 / 3], r2: [0, 1, 5 / 3], op: "R1 ← R1 / -2   (x = 1/3)  — reduced row echelon form" },
  ];
  var SOL = [1 / 3, 5 / 3];
  var SEG = 1.6; // seconds per step (move + hold)

  function at(t) {
    var total = SEG * STEPS.length + 1.5;
    var u = t % total;
    var i = Math.min(STEPS.length - 1, Math.floor(u / SEG));
    var f = Math.min(1, ((u - i * SEG) / SEG) * 1.6);
    var prev = STEPS[Math.max(0, i - 1)];
    var cur = STEPS[i];
    var k = i === 0 ? 1 : G.ease(f);
    return { i: i, r1: G.lerp(prev.r1, cur.r1, k), r2: G.lerp(prev.r2, cur.r2, k) };
  }

  // Draw a x + b y = c across the view.
  function eqLine(F, r, color, width) {
    var a = r[0], b = r[1], c = r[2];
    if (Math.abs(b) > Math.abs(a)) {
      F.line([-10, (c + 10 * a) / b], [10, (c - 10 * a) / b], color, width);
    } else {
      F.line([(c + 10 * b) / a, -10], [(c - 10 * b) / a, 10], color, width);
    }
  }

  function fmt(r) {
    return "[ " + r.map(function (v, j) {
      var s = (Math.round(v * 100) / 100).toFixed(2);
      return (j === 2 ? "| " : "") + (v >= 0 ? " " : "") + s;
    }).join("  ") + " ]";
  }

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: SEG,
    height: function () {
      return 320;
    },
    init: function () {
      return { t: 0 };
    },
    label: function (s) {
      return STEPS[at(s.t || 0).i].op;
    },
    detail: function (s) {
      var a = at(s.t || 0);
      return fmt(a.r1) + "\n" + fmt(a.r2) + "      solution stays at (1/3, 5/3)";
    },
    draw: function (ctx, s, p, C, d) {
      var F = new G.Frame(ctx, d, 3, -d.w * 0.08, d.h * 0.22);
      var a = at(s.t || 0);
      F.grid(C.grid, 0.45);
      F.axes(C.muted);
      eqLine(F, a.r1, C.blue, 2.4);
      eqLine(F, a.r2, C.orange, 2.4);
      F.dot(SOL, C.ink, 4.5, C.face);
      F.label(SOL, "(1/3, 5/3)", C.ink, { dx: 10, dy: 14 });
      G.hud(ctx, ["row 1", "row 2"], 14, 18, C.muted, 11);
      ctx.fillStyle = C.blue;
      ctx.fillRect(56, 15, 16, 3);
      ctx.fillStyle = C.orange;
      ctx.fillRect(56, 31, 16, 3);
    },
  });
})();
