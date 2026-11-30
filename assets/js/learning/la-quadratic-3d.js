/*
 * The quadratic form f(x) = x^T A x as a surface. Positive definite: a bowl.
 * Indefinite: a saddle. Semidefinite: a trough. The eigenvectors of A are the
 * directions of steepest and shallowest curvature.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-quadratic-3d");
  if (!host || !window.LearningAnim || !window.Anim3D) return;
  var LA = window.LearningAnim;
  var A3 = window.Anim3D;

  var R = 1.4; // half-width of the plotted square
  var N = 14; // quads per side
  var ZS = 0.32; // vertical scale so steep forms stay in view

  function f(p, x, y) {
    return p.a * x * x + 2 * p.b * x * y + p.c * y * y;
  }

  function eig(p) {
    var tr = p.a + p.c;
    var det = p.a * p.c - p.b * p.b;
    var r = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
    var l1 = tr / 2 + r;
    var l2 = tr / 2 - r;
    var v1 = Math.abs(p.b) > 1e-9 ? [p.b, l1 - p.a] : p.a >= p.c ? [1, 0] : [0, 1];
    var n = Math.sqrt(v1[0] * v1[0] + v1[1] * v1[1]);
    v1 = [v1[0] / n, v1[1] / n];
    return { l1: l1, l2: l2, v1: v1, v2: [-v1[1], v1[0]] };
  }

  function kind(e) {
    var eps = 1e-9;
    if (e.l1 > eps && e.l2 > eps) return "positive definite — a bowl with one lowest point";
    if (e.l1 < -eps && e.l2 < -eps) return "negative definite — an upside-down bowl";
    if ((e.l1 > eps && e.l2 < -eps) || (e.l1 < -eps && e.l2 > eps)) return "indefinite — a saddle: up one way, down the other";
    return "semidefinite — a trough, flat along one direction";
  }

  // Sequential colour by height: one hue, blended continuously from the
  // tint to the full colour (hard buckets made isolated corner patches).
  function hex(c) {
    var n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function heightColor(C, z, zmin, zmax) {
    var u = zmax > zmin ? (z - zmin) / (zmax - zmin) : 0.5;
    u = Math.pow(Math.max(0, Math.min(1, u)), 0.8);
    var a = hex(C.blueFill);
    var b = hex(C.blue);
    var m = a.map(function (v, i) {
      return Math.round(v + (b[i] - v) * u * 0.85);
    });
    return "rgb(" + m[0] + "," + m[1] + "," + m[2] + ")";
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 400;
    },
    params: [
      { id: "a", label: "a", min: -2, max: 2, step: 0.25, value: 1 },
      { id: "b", label: "b (cross term)", min: -2, max: 2, step: 0.25, value: 0.5 },
      { id: "c", label: "c", min: -2, max: 2, step: 0.25, value: 1.5 },
      { id: "spin", label: "spin", min: 0, max: 1.5, step: 0.1, value: 0.35 },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      return kind(eig(p));
    },
    detail: function (s, p) {
      var e = eig(p);
      return (
        "f(x, y) = " + p.a + "x² + " + 2 * p.b + "xy + " + p.c + "y²   =   [x y] [[" + p.a + ", " + p.b + "], [" + p.b + ", " + p.c + "]] [x y]ᵀ" +
        "\neigenvalues λ₁ = " + (Math.round(e.l1 * 100) / 100) + ", λ₂ = " + (Math.round(e.l2 * 100) / 100) +
        "  — the signs decide the shape"
      );
    },
    draw: function (ctx, s, p, C, d) {
      var t = s.t || 0;
      var cam = new A3.Camera({
        yaw: 0.8 + t * p.spin,
        pitch: -1.0,
        dist: 5.5,
        scale: Math.min(d.w * 0.62, d.h * 1.35),
        cx: d.w / 2,
        cy: d.h / 2 + 18,
      });
      var sc = new A3.Scene(ctx, cam);
      A3.axes(sc, 1.8, C);

      var step = (2 * R) / N;
      var zmin = Infinity, zmax = -Infinity;
      for (var i = 0; i <= N; i++) {
        for (var j = 0; j <= N; j++) {
          var z = f(p, -R + i * step, -R + j * step);
          zmin = Math.min(zmin, z);
          zmax = Math.max(zmax, z);
        }
      }
      for (var ii = 0; ii < N; ii++) {
        for (var jj = 0; jj < N; jj++) {
          var x0 = -R + ii * step, y0 = -R + jj * step, x1 = x0 + step, y1 = y0 + step;
          var zc = f(p, x0 + step / 2, y0 + step / 2);
          sc.poly(
            [
              [x0, y0, f(p, x0, y0) * ZS],
              [x1, y0, f(p, x1, y0) * ZS],
              [x1, y1, f(p, x1, y1) * ZS],
              [x0, y1, f(p, x0, y1) * ZS],
            ],
            { fill: heightColor(C, zc, zmin, zmax), color: C.grid, width: 0.6, alpha: 0.92 }
          );
        }
      }

      sc.render();

      // Eigen-directions traced along the surface, drawn in a second pass so
      // the surface never hides part of them.
      var top = new A3.Scene(ctx, cam);
      var e = eig(p);
      [[e.v1, C.green], [e.v2, C.orange]].forEach(function (pair) {
        var v = pair[0];
        var prev = null;
        for (var k = -12; k <= 12; k++) {
          var u = (k / 12) * R;
          var q = [v[0] * u, v[1] * u, f(p, v[0] * u, v[1] * u) * ZS];
          if (prev) top.line(prev, q, { color: pair[1], width: 2.8 });
          prev = q;
        }
      });
      top.render();
    },
  });
})();
