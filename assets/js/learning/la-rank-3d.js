/*
 * Rank as surviving dimensions: a 3x3 matrix of chosen rank squashes a cube
 * of points onto a plane (rank 2), a line (rank 1), or leaves it 3D (rank 3).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-rank-3d");
  if (!host || !window.LearningAnim || !window.Anim3D) return;
  var LA = window.LearningAnim;
  var A3 = window.Anim3D;
  var CYCLE = 6;

  // Column vectors chosen so the column space is easy to read.
  function target(rank) {
    if (rank === 3) return [1, 0.3, 0, 0.2, 1, 0.3, 0, 0.2, 1];
    // rank 2: third column = first + second, so every output lies in their plane
    if (rank === 2) return [1, 0.2, 1.2, 0.1, 1, 1.1, 0.3, 0.4, 0.7];
    // rank 1: every column is a multiple of (1, 0.6, 0.8)
    return [1, 0.5, -0.7, 0.6, 0.3, -0.42, 0.8, 0.4, -0.56];
  }

  function phase(t) {
    var u = (t % CYCLE) / CYCLE;
    if (u < 0.35) return A3.ease(u / 0.35);
    if (u < 0.62) return 1;
    if (u < 0.92) return 1 - A3.ease((u - 0.62) / 0.3);
    return 0;
  }

  var PTS = [];
  for (var i = -1; i <= 1; i += 0.5) for (var j = -1; j <= 1; j += 0.5) for (var k = -1; k <= 1; k += 0.5) PTS.push([i, j, k]);

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 380;
    },
    params: [
      {
        id: "rank",
        label: "rank",
        value: "2",
        choices: [
          { value: "3", label: "rank 3 (full)" },
          { value: "2", label: "rank 2 (plane)" },
          { value: "1", label: "rank 1 (line)" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var r = +p.rank;
      return r === 3
        ? "rank 3: every direction survives, det ≠ 0, invertible"
        : r === 2
        ? "rank 2: space collapses onto a plane — one dimension (the null space) is lost"
        : "rank 1: space collapses onto a line — two dimensions are lost";
    },
    detail: function (s, p) {
      var M = A3.lerpM(A3.IDENT, target(+p.rank), phase(s.t || 0));
      function row(r) {
        return [0, 1, 2]
          .map(function (c) {
            var v = Math.round(M[r * 3 + c] * 100) / 100;
            return (v >= 0 ? " " : "") + v.toFixed(2);
          })
          .join("  ");
      }
      return "[ " + row(0) + " ]\n[ " + row(1) + " ]     det = " + (Math.round(A3.det3(M) * 1000) / 1000).toFixed(3) + "\n[ " + row(2) + " ]";
    },
    draw: function (ctx, s, p, C, d) {
      var t = s.t || 0;
      var M = A3.lerpM(A3.IDENT, target(+p.rank), phase(t));
      var cam = new A3.Camera({
        yaw: 0.7 + t * 0.25,
        pitch: -1.05,
        dist: 5.2,
        scale: Math.min(d.w * 0.6, d.h * 1.3),
        cx: d.w / 2,
        cy: d.h / 2 + 8,
      });
      var sc = new A3.Scene(ctx, cam);
      A3.axes(sc, 1.9, C);
      PTS.forEach(function (q) {
        var v = A3.mul(M, q);
        sc.dot(v, { color: C.blue, r: 2.6, alpha: 0.85 });
      });
      // Images of the basis vectors: the columns of M.
      sc.arrow([0, 0, 0], [M[0], M[3], M[6]], { color: C.green, width: 2.2 });
      sc.arrow([0, 0, 0], [M[1], M[4], M[7]], { color: C.orange, width: 2.2 });
      sc.arrow([0, 0, 0], [M[2], M[5], M[8]], { color: C.violet, width: 2.2 });
      sc.render();
    },
  });
})();
