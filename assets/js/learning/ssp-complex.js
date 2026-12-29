/*
 * SSP 2.3.6: complex samples arrive in the plane. Z^2 doubles every angle, so
 * its running average is an arrow that shrinks to zero for symmetric clouds,
 * while the average of |Z|^2 is the power and never cancels.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ssp-complex");
  if (!host || !window.LearningAnim || !window.SSP || host.__sspInit) return;
  host.__sspInit = true;
  var LA = window.LearningAnim, S = window.SSP, N = 500, R = 1.9;
  var K = {
    qpsk: { label: "QPSK (4 phases) + noise", f: function (r) { var t = Math.PI / 4 + (Math.PI / 2) * Math.floor(4 * r()); return [Math.cos(t) + 0.14 * S.gauss(r), Math.sin(t) + 0.14 * S.gauss(r)]; } },
    bpsk: { label: "BPSK (2 phases) + noise", f: function (r) { var q = r() < 0.5 ? 1 : -1; return [q * Math.cos(0.5) + 0.14 * S.gauss(r), q * Math.sin(0.5) + 0.14 * S.gauss(r)]; } },
    phase: { label: "uniform phase, |Z| = 1", f: function (r) { var t = 2 * Math.PI * r(); return [Math.cos(t), Math.sin(t)]; } },
    oval: { label: "normal, \u03c3 of real part larger", f: function (r) { return [0.9 * S.gauss(r), 0.35 * S.gauss(r)]; } },
  };

  LA.create({
    el: host,
    fps: 12,
    height: function (p, w) { return w < 520 ? 2 * (w - 60) + 90 : 330; },
    params: [{ id: "kind", label: "signal", value: "qpsk", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) }],
    init: function () { return { r: S.rng(5), z: [], a: [0, 0], q: [0, 0], pw: 0 }; },
    done: function (s) { return s.z.length >= N; },
    step: function (s, p) {
      var add = s.z.length < 16 ? 1 : 5;
      for (var i = 0; i < add && s.z.length < N; i++) {
        var z = K[p.kind].f(s.r);
        s.z.push(z);
        s.a[0] += z[0]; s.a[1] += z[1];
        s.q[0] += z[0] * z[0] - z[1] * z[1]; s.q[1] += 2 * z[0] * z[1];
        s.pw += z[0] * z[0] + z[1] * z[1];
      }
    },
    label: function (s) { return s.z.length + " samples"; },
    detail: function (s) {
      var n = Math.max(1, s.z.length);
      return "E{Z\u00b2} \u2248 " + S.f(s.q[0] / n, 2) + (s.q[1] < 0 ? " \u2212 j" : " + j") + Math.abs(s.q[1] / n).toFixed(2) + "     E{|Z|\u00b2} \u2248 " + (s.pw / n).toFixed(2);
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, side = narrow ? d.w - 60 : 268, n = Math.max(1, s.z.length);
      var gx = narrow ? 34 : (d.w - 2 * side - 60) / 2 + 24;
      function plane(x, y, title, T) {
        var P = S.plot(ctx, { x: x, y: y, w: side, h: side }, [-R, R, -R, R], C, { title: title });
        S.hline(ctx, P, 0, C.grid);
        S.vline(ctx, P, 0, C.grid);
        ctx.strokeStyle = C.grid;
        ctx.beginPath();
        ctx.arc(P.X(0), P.Y(0), P.X(1) - P.X(0), 0, 2 * Math.PI);
        ctx.stroke();
        S.text(ctx, "Re", x + side - 4, P.Y(0) - 8, C.muted, 10, "right");
        S.text(ctx, "Im", P.X(0) + 5, y + 8, C.muted, 10);
        s.z.forEach(function (z, i) { var q = T(z); if (Math.abs(q[0]) < R && Math.abs(q[1]) < R) S.dot(ctx, P.X(q[0]), P.Y(q[1]), i > n - 6 ? 4 : 2.2, i > n - 6 ? C.orange : C.blue, i > n - 6 ? 1 : 0.4); });
        return P;
      }
      plane(gx, 32, "samples of Z", function (z) { return z; });
      var P = plane(narrow ? gx : gx + side + 60, narrow ? side + 76 : 32, "the same samples squared: Z\u00b2", function (z) { return [z[0] * z[0] - z[1] * z[1], 2 * z[0] * z[1]]; });
      if (s.z.length) {
        S.arrow(ctx, P.X(0), P.Y(0), P.X(s.q[0] / n), P.Y(s.q[1] / n), C.green, 3.5);
        S.dot(ctx, P.X(0), P.Y(0), 3, C.green);
        S.text(ctx, "\u2192 average of Z\u00b2", P.b.x + 6, P.b.y + side - 12, C.green, 11, "left", true);
      }
    },
  });
})();
