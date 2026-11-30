/*
 * The same idea one dimension up: a 3x3 matrix deforming the unit cube and the
 * xy-plane grid, with the camera orbiting so the volume is readable.
 * Determinant = signed volume of the transformed cube.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-linear-transform-3d");
  if (!host || !window.LearningAnim || !window.Anim3D) return;
  var LA = window.LearningAnim;
  var A3 = window.Anim3D;

  var CYCLE = 6.0;

  function phase(t) {
    var u = (t % CYCLE) / CYCLE;
    if (u < 0.32) return A3.ease(u / 0.32);
    if (u < 0.5) return 1;
    if (u < 0.82) return 1 - A3.ease((u - 0.5) / 0.32);
    return 0;
  }

  var CUBE = [
    [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
    [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
  ];
  var FACES = [
    [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4],
    [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4],
  ];

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 420;
    },
    params: [
      { id: "xx", label: "a₁₁", min: -2, max: 2, step: 0.25, value: 1 },
      { id: "xy", label: "a₁₂", min: -2, max: 2, step: 0.25, value: 0.6 },
      { id: "yy", label: "a₂₂", min: -2, max: 2, step: 0.25, value: 1 },
      { id: "zz", label: "a₃₃", min: -2, max: 2, step: 0.25, value: 1.4 },
      { id: "spin", label: "spin", min: 0, max: 2, step: 0.1, value: 0.5 },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var M = target(p);
      var det = A3.det3(M);
      return (
        "det = " + round(det) +
        (Math.abs(det) < 1e-9
          ? "  — the cube is flattened, volume 0"
          : "  — the unit cube's volume is scaled by " + round(Math.abs(det)) + "×")
      );
    },
    detail: function (s, p) {
      var k = phase(s.t || 0);
      var M = A3.lerpM(A3.IDENT, target(p), k);
      return (
        "[ " + row(M, 0) + " ]\n" +
        "[ " + row(M, 1) + " ]     progress " + k.toFixed(2) + "     volume " + round(Math.abs(A3.det3(M))) + "\n" +
        "[ " + row(M, 2) + " ]"
      );
    },
    draw: function (ctx, s, p, C, d) {
      var t = s.t || 0;
      var k = phase(t);
      var M = A3.lerpM(A3.IDENT, target(p), k);

      var cam = new A3.Camera({
        yaw: t * p.spin * 0.5 + 0.6,
        pitch: -1.08,
        dist: 5.0,
        // Fill the canvas: tie the scale to both dimensions so the scene is
        // large on a wide screen without overflowing a narrow one.
        scale: Math.min(d.w * 0.6, d.h * 1.3),
        cx: d.w / 2,
        cy: d.h / 2 + 10,
      });
      var scene = new A3.Scene(ctx, cam);

      A3.axes(scene, 2.0, C);
      A3.gridLines(scene, M, 2, 1, { color: C.blue, width: 1, alpha: 0.33 });

      // Transformed cube: faces first (translucent), then edges.
      var v = CUBE.map(function (c) {
        return A3.mul(M, c);
      });
      FACES.forEach(function (f) {
        scene.poly(
          f.map(function (i) {
            return v[i];
          }),
          { fill: C.violetFill, color: C.violet, width: 1, alpha: 0.5 }
        );
      });

      // Basis vectors: the columns of the matrix.
      scene.arrow([0, 0, 0], [M[0], M[3], M[6]], { color: C.green, width: 2.4 });
      scene.arrow([0, 0, 0], [M[1], M[4], M[7]], { color: C.orange, width: 2.4 });
      scene.arrow([0, 0, 0], [M[2], M[5], M[8]], { color: C.blue, width: 2.4 });
      scene.label([M[0], M[3], M[6]], "î", { color: C.green, font: "bold 12px sans-serif", dy: -10 });
      scene.label([M[1], M[4], M[7]], "ĵ", { color: C.orange, font: "bold 12px sans-serif", dy: -10 });
      scene.label([M[2], M[5], M[8]], "k̂", { color: C.blue, font: "bold 12px sans-serif", dy: -10 });

      scene.render();
    },
  });

  // Only a few entries are exposed as sliders; the rest stay fixed so the
  // matrix remains readable.
  function target(p) {
    return [p.xx, p.xy, 0, 0, p.yy, 0, 0, 0, p.zz];
  }
  function row(M, r) {
    return [M[r * 3], M[r * 3 + 1], M[r * 3 + 2]]
      .map(function (x) {
        var v = round(x);
        return (v >= 0 ? " " : "") + v.toFixed(2);
      })
      .join("  ");
  }
  function round(x) {
    return Math.round(x * 100) / 100;
  }
})();
