/*
 * SSP 2.6.1: dead reckoning as a random process. A fleet of identical unicycles
 * gets the same command, but every wheel slips a little differently. At each
 * instant k the position is a random vector; its cloud grows and bends.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-odometry");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var M = 300, T = 100, DT = 0.1, V = 0.5, SHOW = 14; // 10 s at 0.5 m/s

  LA.create({
    el: host,
    fps: 12,
    height: function (p, w) { return w < 520 ? 470 : 460; },
    params: [
      { id: "w", label: "yaw-rate noise (rad/s)", min: 0, max: 0.8, step: 0.05, value: 0.2 },
      { id: "v", label: "speed noise (m/s)", min: 0, max: 0.5, step: 0.05, value: 0.3 },
    ],
    init: function () {
      var q = []; for (var i = 0; i < M; i++) q.push([[0, 0, 0]]);
      return { r: S.rng(37), q: q, k: 0, st: [{ sx: 0, sy: 0 }] };
    },
    done: function (s) { return s.k >= T; },
    step: function (s, p) {
      var a = 0, b = 0, aa = 0, bb = 0;
      s.q.forEach(function (tr) {
        var u = tr[tr.length - 1], v = V + p.v * S.gauss(s.r), th = u[2] + DT * p.w * S.gauss(s.r), n = [u[0] + DT * v * Math.cos(th), u[1] + DT * v * Math.sin(th), th];
        tr.push(n);
        a += n[0]; b += n[1]; aa += n[0] * n[0]; bb += n[1] * n[1];
      });
      s.st.push({ sx: Math.sqrt(Math.max(0, aa / M - (a / M) * (a / M))), sy: Math.sqrt(Math.max(0, bb / M - (b / M) * (b / M))) });
      s.k++;
    },
    label: function (s) { return "k = " + s.k + "  (" + (s.k * DT).toFixed(1) + " s, " + (V * s.k * DT).toFixed(2) + " m commanded)"; },
    detail: function (s) { var q = s.st[s.k]; return M + " runs of the same command:  spread along the path " + q.sx.toFixed(3) + " m,  sideways " + q.sy.toFixed(3) + " m"; },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 46, h = Math.min(230, (w / 5.8) * 2.6), sy = h / (w / 5.8) / 2;
      var P = S.plot(ctx, { x: 32, y: 30, w: w, h: h }, [-0.2, 5.6, -sy, sy], C, { title: "the fleet from above (metres)", xt: [0, 1, 2, 3, 4, 5], yt: [-1, 0, 1].filter(function (v) { return Math.abs(v) < sy; }) });
      for (var i = 0; i < SHOW; i++) { ctx.globalAlpha = 0.35; S.line(ctx, P, s.q[i].map(function (u) { return u[0]; }), s.q[i].map(function (u) { return u[1]; }), C.blue, 1); }
      ctx.globalAlpha = 1;
      s.q.forEach(function (tr) { var u = tr[s.k]; if (Math.abs(u[1]) < sy) S.dot(ctx, P.X(u[0]), P.Y(u[1]), 2.2, C.blue, 0.5); });
      var m = s.q[3][s.k];
      ctx.save();
      ctx.translate(P.X(m[0]), P.Y(m[1]));
      ctx.rotate(-m[2]);
      ctx.fillStyle = C.orange;
      ctx.beginPath();
      ctx.moveTo(10, 0); ctx.lineTo(-7, -6); ctx.lineTo(-4, 0); ctx.lineTo(-7, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      var ty = 30 + h + 66, top = Math.max(0.2, Math.max(s.st[s.k].sx, s.st[s.k].sy) * 1.15);
      var Q = S.plot(ctx, { x: 32, y: ty, w: w, h: d.h - ty - 38 }, [0, T, 0, top], C, { xt: [0, 25, 50, 75, 100], yt: [Number((top * 0.6).toFixed(1))], xl: "time k" });
      S.legend(ctx, [["spread along the path", C.green], ["spread sideways", C.violet]], 32, ty - 14, C);
      S.line(ctx, Q, null, s.st.map(function (u) { return u.sx; }), C.green, 2.2);
      S.line(ctx, Q, null, s.st.map(function (u) { return u.sy; }), C.violet, 2.2);
    },
  });
})();
