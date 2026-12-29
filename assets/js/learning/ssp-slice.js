/*
 * SSP 2.2.4 and 2.3.3: a joint density seen from above. A horizontal light beam
 * at Y = y picks one row; rescaled to area 1, that row is the conditional pdf.
 * The second mount also traces the conditional mean as the beam sweeps.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP;
  if (!LA || !S) return;
  var R = 3;
  // X given Y = y is normal with mean mu(y) and spread sd(y); Y is normal (0, 1).
  var KINDS = {
    gauss: { mu: function (y, rho) { return rho * y; }, sd: function (y, rho) { return Math.sqrt(1 - rho * rho); }, label: "jointly normal" },
    crescent: { mu: function (y) { return 0.55 * y * y - 1; }, sd: function (y) { return 0.28 + 0.16 * Math.abs(y); }, label: "crescent" },
  };
  function make(host, first, trace) {
    if (!host || host.__sspInit) return;
    host.__sspInit = true;
    LA.create({
      el: host,
      continuous: true,
      stepSeconds: 0.4,
      height: function (p, w) { return w < 520 ? Math.min(w - 40, 330) + 210 : 330; },
      params: [
        { id: "kind", label: "joint density", value: first, choices: Object.keys(KINDS).map(function (k) { return { value: k, label: KINDS[k].label }; }) },
        { id: "rho", label: "\u03c1 (jointly normal only)", min: -0.95, max: 0.95, step: 0.05, value: 0.75 },
      ],
      init: function (p) {
        var K = KINDS[p.kind], n = 54, g = [], marg = [];
        for (var i = 0; i <= 120; i++) {
          var x = -R + (2 * R * i) / 120, a = 0;
          for (var y = -4; y <= 4; y += 0.05) a += S.npdf(x, K.mu(y, p.rho), K.sd(y, p.rho)) * S.npdf(y, 0, 1) * 0.05;
          marg.push(a);
        }
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
          var yy = -R + ((r + 0.5) * 2 * R) / n, xx = -R + ((c + 0.5) * 2 * R) / n;
          g.push(S.npdf(xx, K.mu(yy, p.rho), K.sd(yy, p.rho)) * S.npdf(yy, 0, 1));
        }
        return { t: 0, n: n, g: g, max: Math.max.apply(null, g), marg: marg, y: 0 };
      },
      frame: function (s) { s.y = 1.9 * Math.sin(s.t * 0.6); },
      label: function (s) { return "observed: Y = " + S.f(s.y, 2); },
      detail: function (s, p) {
        var K = KINDS[p.kind];
        return "conditional mean E{X | Y = y} = " + S.f(K.mu(s.y, p.rho), 2) + "     conditional variance = " + Math.pow(K.sd(s.y, p.rho), 2).toFixed(3);
      },
      draw: function (ctx, s, p, C, d) {
        var K = KINDS[p.kind], narrow = d.w < 520, side = narrow ? Math.min(d.w - 60, 290) : 270;
        var x0 = narrow ? (d.w - side) / 2 + 6 : 34, y0 = 28;
        var P = S.plot(ctx, { x: x0, y: y0, w: side, h: side }, [-R, R, -R, R], C, { title: "joint density f(x, y), from above", xt: [-2, 0, 2], yt: [-2, 0, 2] });
        var q = side / s.n;
        ctx.fillStyle = C.blue;
        s.g.forEach(function (v, i) {
          var u = v / s.max;
          if (u < 0.015) return;
          ctx.globalAlpha = 0.08 + 0.92 * u;
          ctx.fillRect(x0 + (i % s.n) * q, y0 + side - (Math.floor(i / s.n) + 1) * q, q + 0.4, q + 0.4);
        });
        ctx.globalAlpha = 1;
        if (trace) {
          var ys = [], xs = [];
          for (var y = -2.4; y <= 2.4; y += 0.08) { ys.push(y); xs.push(K.mu(y, p.rho)); }
          S.line(ctx, P, xs, ys, C.green, 2.4);
        }
        S.hline(ctx, P, s.y, C.orange, 2.4);
        S.dot(ctx, P.X(K.mu(s.y, p.rho)), P.Y(s.y), 4.5, trace ? C.green : C.orange);
        var bx = narrow ? 30 : x0 + side + 46, by = narrow ? y0 + side + 58 : y0 + 30, bw = d.w - bx - 12, bh = narrow ? 110 : 200;
        var Q = S.plot(ctx, { x: bx, y: by, w: bw, h: bh }, [-R, R, 0, 1.5], C, { xt: [-2, 0, 2], yt: [0.5, 1], title: "" });
        S.legend(ctx, [["f(x | y), area 1", C.orange], ["f(x)", C.muted, [4, 3]]], bx, by - 12, C, 10);
        S.fn(ctx, Q, function (x) { return S.npdf(x, K.mu(s.y, p.rho), K.sd(s.y, p.rho)); }, C.orange, 2.4);
        S.line(ctx, Q, s.marg.map(function (_, i) { return -R + (2 * R * i) / 120; }), s.marg, C.muted, 1.6, [4, 3]);
        if (trace) S.vline(ctx, Q, K.mu(s.y, p.rho), C.green, 2);
      },
    });
  }
  make(document.getElementById("anim-ssp-slice"), "gauss", false);
  make(document.getElementById("anim-ssp-condmean"), "crescent", true);
})();
