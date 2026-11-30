/*
 * The second-order cone t >= sqrt(x^2 + y^2). Slicing it at height t = d_max
 * gives a disc: exactly the robot step constraint ||p_new - p_old|| <= d_max.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-soc");
  if (!host || !window.LearningAnim || !window.Anim3D) return;
  var LA = window.LearningAnim;
  var A3 = window.Anim3D;
  var H = 1.6; // drawn height of the cone

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 390;
    },
    params: [{ id: "dmax", label: "d_max (slice height)", min: 0.2, max: 1.5, step: 0.05, value: 0.9 }],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      return "slice at t = " + p.dmax.toFixed(2) + ": a disc of radius " + p.dmax.toFixed(2) + " — every step the robot may take";
    },
    detail: function (s, p) {
      var a = (s.t || 0) * 0.9;
      var r = p.dmax * (0.55 + 0.6 * Math.abs(Math.sin(a * 0.7)));
      var q = [r * Math.cos(a), r * Math.sin(a)];
      var n = Math.sqrt(q[0] * q[0] + q[1] * q[1]);
      return "candidate step (" + q[0].toFixed(2) + ", " + q[1].toFixed(2) + "):  ‖Δp‖ = " + n.toFixed(2) +
        (n <= p.dmax + 1e-9 ? "  ≤ " : "  > ") + p.dmax.toFixed(2) + (n <= p.dmax + 1e-9 ? "  feasible" : "  infeasible");
    },
    draw: function (ctx, s, p, C, d) {
      var t = s.t || 0;
      var cam = new A3.Camera({
        yaw: 0.6 + t * 0.2,
        pitch: -1.2,
        dist: 5.2,
        scale: Math.min(d.w * 0.62, d.h * 1.35),
        cx: d.w / 2,
        cy: d.h / 2 + 55,
      });
      var sc = new A3.Scene(ctx, cam);
      A3.axes(sc, 1.9, C, false);
      sc.label([2.05, 0, 0], "x", { color: C.muted, font: "11px sans-serif" });
      sc.label([0, 2.05, 0], "y", { color: C.muted, font: "11px sans-serif" });
      sc.label([0, 0, 2.0], "t", { color: C.muted, font: "11px sans-serif" });

      // Cone surface as translucent panels from apex to rim.
      var n = 36;
      for (var i = 0; i < n; i++) {
        var a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
        sc.poly([[0, 0, 0], [H * Math.cos(a0), H * Math.sin(a0), H], [H * Math.cos(a1), H * Math.sin(a1), H]], {
          fill: C.blueFill, color: C.blue, width: 0.4, alpha: 0.35,
        });
      }
      // The slice: a disc of radius d_max at height d_max.
      var ring = [];
      for (var k = 0; k < 48; k++) {
        var a = (k / 48) * Math.PI * 2;
        ring.push([p.dmax * Math.cos(a), p.dmax * Math.sin(a), p.dmax]);
      }
      sc.poly(ring, { fill: C.orangeFill, color: C.orange, width: 2, alpha: 0.75 });
      // Its shadow on the ground: the feasible region for the robot's next position.
      sc.poly(ring.map(function (q) {
        return [q[0], q[1], 0];
      }), { fill: C.greenFill, color: C.green, width: 1.6, alpha: 0.6 });
      sc.render();

      // A candidate step, always on top.
      var top = new A3.Scene(ctx, cam);
      var ang = t * 0.9;
      var r = p.dmax * (0.55 + 0.6 * Math.abs(Math.sin(ang * 0.7)));
      var qx = r * Math.cos(ang), qy = r * Math.sin(ang);
      var ok = Math.sqrt(qx * qx + qy * qy) <= p.dmax + 1e-9;
      top.arrow([0, 0, 0], [qx, qy, 0], { color: ok ? C.green : C.orange, width: 2.6 });
      top.dot([0, 0, 0], { color: C.ink, r: 4 });
      top.render();
    },
  });
})();
