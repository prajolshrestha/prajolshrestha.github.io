/*
 * SSP 2.4.1: Y = aX + b. A thin strip of probability travels from the density of
 * X to the density of Y. Its width is multiplied by |a|, so its height must be
 * divided by |a| to keep the area.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ssp-stretch");
  if (!host || !window.LearningAnim || !window.SSP || host.__sspInit) return;
  host.__sspInit = true;
  var LA = window.LearningAnim, S = window.SSP;
  var F = {
    uniform: { label: "uniform on [\u22121, 1]", f: function (x) { return Math.abs(x) <= 1 ? 0.5 : 0; }, r: 1 },
    tri: { label: "triangle", f: function (x) { return x < -1 || x > 1 ? 0 : x < 0.5 ? (x + 1) / 1.5 : (1 - x) / 0.5; }, r: 1 },
    normal: { label: "normal, \u03c3 = 0.5", f: function (x) { return S.npdf(x, 0, 0.5); }, r: 1.4 },
  };

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.4,
    height: function () { return 370; },
    params: [
      { id: "kind", label: "density of X", value: "tri", choices: Object.keys(F).map(function (k) { return { value: k, label: F[k].label }; }) },
      { id: "a", label: "a", min: -3, max: 3, step: 0.25, value: -2 },
      { id: "b", label: "b", min: -2, max: 3, step: 0.25, value: 1.5 },
    ],
    init: function () { return { t: 0 }; },
    label: function (s, p) { return "Y = " + S.f(p.a, 2) + " X " + (p.b < 0 ? "\u2212 " : "+ ") + Math.abs(p.b).toFixed(2); },
    detail: function (s, p) {
      var x = F[p.kind].r * 0.8 * Math.sin(s.t * 0.7), g = F[p.kind].f(x);
      return p.a === 0 ? "a = 0: every outcome lands on b, a single spike of probability 1" :
        "strip area: " + g.toFixed(2) + " \u00b7 0.20 = " + (g * 0.2).toFixed(3) + "   and   " + (g / Math.abs(p.a)).toFixed(2) + " \u00b7 " + (0.2 * Math.abs(p.a)).toFixed(2) + " = " + (g * 0.2).toFixed(3);
    },
    draw: function (ctx, s, p, C, d) {
      var K = F[p.kind], w = d.w - 52, x = K.r * 0.8 * Math.sin(s.t * 0.7), a = p.a, b = p.b;
      var P = S.plot(ctx, { x: 38, y: 30, w: w, h: 110 }, [-6, 6, 0, 1.6], C, { title: "f_X(x)", xt: [-6, -4, -2, 0, 2, 4, 6], yt: [0.5, 1, 1.5] });
      var Q = S.plot(ctx, { x: 38, y: 218, w: w, h: 120 }, [-6, 6, 0, 1.6], C, { title: "f_Y(y)", xt: [-6, -4, -2, 0, 2, 4, 6], yt: [0.5, 1, 1.5] });
      S.fn(ctx, P, K.f, C.blue, 2.2, null, 900);
      S.area(ctx, P, K.f, x - 0.1, x + 0.1, C.orange, 0.85);
      if (a === 0) { S.arrow(ctx, Q.X(b), Q.Y(0), Q.X(b), Q.Y(1.5), C.green, 3); return; }
      function g(y) { return K.f((y - b) / a) / Math.abs(a); }
      S.fn(ctx, Q, g, C.green, 2.2, null, 900);
      var y1 = a * (x - 0.1) + b, y2 = a * (x + 0.1) + b;
      S.area(ctx, Q, g, Math.min(y1, y2), Math.max(y1, y2), C.orange, 0.85);
      ctx.strokeStyle = C.orange;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      [[x - 0.1, y1], [x + 0.1, y2]].forEach(function (q) {
        var u = Math.max(38, Math.min(38 + w, Q.X(q[1])));
        ctx.beginPath();
        ctx.moveTo(P.X(q[0]), P.Y(0) + 18);
        ctx.lineTo(u, Q.b.y + 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    },
  });
})();
