/*
 * SSP 2.1: probability as a long-run relative frequency. Drops fall on a unit
 * square; events are areas. P(A | B) counts only the drops that fell in B.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-events");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var A0 = 0.05, W = 0.4, H = 0.75, Y0 = 0.125, N = 900;
  function both(b) { return Math.max(0, A0 + W - b) * H; }

  LA.create({
    el: host,
    fps: 20,
    height: function (p, w) { return w < 520 ? w + 175 : 330; },
    params: [{ id: "b", label: "move event B", min: 0.05, max: 0.53, step: 0.04, value: 0.21 }],
    init: function () { return { r: S.rng(8), d: [], a: 0, b: 0, ab: 0, fa: [], fc: [], ns: [] }; },
    done: function (s) { return s.d.length >= N; },
    step: function (s, p) {
      for (var i = 0; i < (s.d.length < 30 ? 1 : 5); i++) {
        var x = s.r(), y = s.r(), iy = y > Y0 && y < Y0 + H, a = iy && x > A0 && x < A0 + W, b = iy && x > p.b && x < p.b + W;
        s.d.push([x, y, a, b]);
        s.a += a; s.b += b; s.ab += a && b;
      }
      s.ns.push(s.d.length); s.fa.push(s.a / s.d.length); s.fc.push(s.b ? s.ab / s.b : 0);
    },
    label: function (s) { var n = s.d.length; return n + " drops: " + s.a + " in A, " + s.b + " in B, " + s.ab + " in both"; },
    detail: function (s, p) {
      var t = both(p.b) / 0.3;
      return "P(A) \u2248 " + s.a + "/" + (s.d.length || 1) + " (exact 0.30)     P(A | B) \u2248 " + s.ab + "/" + s.b + " (exact " + t.toFixed(2) + ")" + (Math.abs(t - 0.3) < 0.005 ? "     independent" : t === 0 ? "     A and B exclude each other" : "");
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, side = narrow ? d.w - 36 : 285;
      var P = S.plot(ctx, { x: 18, y: 28, w: side, h: side }, [0, 1, 0, 1], C, { title: "all outcomes H (area 1)" });
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(P.b.x, P.b.y, side, side);
      [[A0, C.blue, "A"], [p.b, C.orange, "B"]].forEach(function (e, i) {
        var x = P.X(e[0]), y = P.Y(Y0 + H), w = P.X(W) - P.X(0), h = P.Y(0) - P.Y(H);
        ctx.fillStyle = e[1]; ctx.globalAlpha = 0.12; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
        ctx.strokeStyle = e[1]; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
        S.text(ctx, e[2], i ? x + w - 6 : x + 6, i ? P.Y(Y0) + 12 : y - 10, e[1], 14, i ? "right" : "left", true);
      });
      s.d.forEach(function (q) { S.dot(ctx, P.X(q[0]), P.Y(q[1]), 2.3, q[2] && q[3] ? C.green : q[2] ? C.blue : q[3] ? C.orange : C.muted, q[2] || q[3] ? 0.85 : 0.35); });
      var bx = narrow ? 40 : side + 64, by = narrow ? side + 82 : 58;
      var Q = S.plot(ctx, { x: bx, y: by, w: d.w - bx - 14, h: narrow ? 66 : 225 }, [0, N, 0, 1], C, { xt: [0, 300, 600, 900], yt: [0, 0.5, 1], xl: "number of drops" });
      S.legend(ctx, [["share in A", C.blue], [narrow ? "in A, given B" : "share in A among those in B", C.green]], bx, by - 18, C, 10);
      S.hline(ctx, Q, 0.3, C.blue, 1, [4, 3]);
      S.hline(ctx, Q, both(p.b) / 0.3, C.green, 1, [4, 3]);
      S.line(ctx, Q, s.ns, s.fa, C.blue, 2);
      S.line(ctx, Q, s.ns, s.fc, C.green, 2);
    },
  });
})();
