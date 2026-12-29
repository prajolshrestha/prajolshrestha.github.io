/*
 * SSP 2.4.2 and 2.5.2: the cloud of X is moved to Y = AX. The unit square turns
 * into a parallelogram of area |det A|, and the density is divided by that
 * area. A normal cloud stays normal: only the ellipse changes, to A C A'.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP;
  if (!LA || !S) return;
  var R = 3.6;
  var A = {
    stretch: { label: "stretch", m: [1.8, 0, 0, 0.6] },
    shear: { label: "shear", m: [1, 1.2, 0, 1] },
    rotate: { label: "rotate by 40\u00b0", m: [0.766, -0.643, 0.643, 0.766] },
    mix: { label: "mix the two channels", m: [1.4, 0.6, 0.5, 1.1] },
    flat: { label: "almost singular", m: [1, 0.9, 0.8, 0.78] },
  };
  function make(host, first, kind) {
    if (!host || host.__sspInit) return;
    host.__sspInit = true;
    LA.create({
      el: host,
      continuous: true,
      stepSeconds: 0.35,
      height: function (p, w) { return Math.min(w - 10, 400); },
      params: [
        { id: "m", label: "matrix A", value: first, choices: Object.keys(A).map(function (k) { return { value: k, label: A[k].label }; }) },
        { id: "cloud", label: "cloud", value: kind, choices: [{ value: "square", label: "uniform on a square" }, { value: "normal", label: "normal, C = I" }] },
      ],
      init: function (p) {
        var r = S.rng(31), pts = [];
        for (var i = 0; i < 420; i++) pts.push(p.cloud === "square" ? [2 * r() - 1, 2 * r() - 1] : [S.gauss(r), S.gauss(r)]);
        return { t: 0, u: 0, pts: pts };
      },
      frame: function (s) {
        // Hold on X, move to Y, hold on Y, go back.
        var c = s.t % 8, e = c < 1 ? 0 : c < 3.2 ? (c - 1) / 2.2 : c < 6 ? 1 : c < 7.6 ? 1 - (c - 6) / 1.6 : 0;
        s.u = e * e * (3 - 2 * e);
      },
      label: function (s) { return s.u < 0.02 ? "before: X" : s.u > 0.98 ? "after: Y = AX" : "moving from X to Y = AX"; },
      detail: function (s, p) {
        var m = A[p.m].m, D = m[0] * m[3] - m[1] * m[2];
        var out = "A = [" + m.slice(0, 2).join(", ") + " ; " + m.slice(2).join(", ") + "]     |det A| = " + Math.abs(D).toFixed(2) + ", density \u00d7 " + (1 / Math.abs(D)).toFixed(2);
        if (p.cloud === "normal") out += "     C_YY = [" + (m[0] * m[0] + m[1] * m[1]).toFixed(2) + ", " + (m[0] * m[2] + m[1] * m[3]).toFixed(2) + " ; \u00b7, " + (m[2] * m[2] + m[3] * m[3]).toFixed(2) + "]";
        return out;
      },
      draw: function (ctx, s, p, C, d) {
        var side = d.h - 44, m = A[p.m].m, u = s.u, B = [1 + u * (m[0] - 1), u * m[1], u * m[2], 1 + u * (m[3] - 1)];
        var P = S.plot(ctx, { x: (d.w - side) / 2 + 8, y: 14, w: side, h: side }, [-R, R, -R, R], C, { xt: [-2, 0, 2], yt: [-2, 0, 2] });
        function T(q) { return [B[0] * q[0] + B[1] * q[1], B[2] * q[0] + B[3] * q[1]]; }
        S.clip(ctx, P, function () {
          ctx.strokeStyle = C.grid;
          ctx.lineWidth = 1;
          for (var g = -4; g <= 4; g++) [[[g, -4], [g, 4]], [[-4, g], [4, g]]].forEach(function (e) {
            var a = T(e[0]), b = T(e[1]);
            ctx.beginPath();
            ctx.moveTo(P.X(a[0]), P.Y(a[1]));
            ctx.lineTo(P.X(b[0]), P.Y(b[1]));
            ctx.stroke();
          });
          s.pts.forEach(function (q) { var y = T(q); S.dot(ctx, P.X(y[0]), P.Y(y[1]), 2.3, C.blue, 0.5); });
          ctx.beginPath();
          [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function (q, i) { var y = T(q); if (i) ctx.lineTo(P.X(y[0]), P.Y(y[1])); else ctx.moveTo(P.X(y[0]), P.Y(y[1])); });
          ctx.closePath();
          ctx.fillStyle = C.orange;
          ctx.globalAlpha = 0.3;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = C.orange;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
        if (p.cloud === "normal") [1, 2].forEach(function (k) {
          S.ellipse(ctx, P, [0, 0], [B[0] * B[0] + B[1] * B[1], B[0] * B[2] + B[1] * B[3], B[2] * B[2] + B[3] * B[3]], k, C.green, 2);
        });
        S.text(ctx, "area " + Math.abs(B[0] * B[3] - B[1] * B[2]).toFixed(2), P.X(T([0.5, 0.5])[0]), P.Y(T([0.5, 0.5])[1]), C.ink, 11, "center", true);
      },
    });
  }
  make(document.getElementById("anim-ssp-linmap"), "mix", "square");
  make(document.getElementById("anim-ssp-gaussmap"), "mix", "normal");
})();
