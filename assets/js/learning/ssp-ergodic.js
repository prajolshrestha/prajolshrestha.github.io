/*
 * SSP 2.6.6: follow single outcomes and average along time. For an ergodic
 * process every running average ends at the ensemble mean; with a random offset
 * per outcome, each one ends at its own value.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-ergodic");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var N = 600, M = 5;
  var K = {
    ergodic: { label: "smooth noise around 0.5 (ergodic)", off: function () { return 0.5; }, a: 0.8 },
    offset: { label: "each recording has its own offset (not ergodic)", off: function (r) { return 0.5 + 1.1 * S.gauss(r); }, a: 0.8 },
    slow: { label: "ergodic, but with long memory", off: function () { return 0.5; }, a: 0.985 },
  };

  LA.create({
    el: host,
    fps: 24,
    height: function () { return 400; },
    params: [{ id: "kind", label: "process", value: "offset", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) }],
    init: function (p) {
      var r = S.rng(44), q = K[p.kind], x = [], av = [];
      for (var i = 0; i < M; i++) {
        var o = q.off(r), v = S.gauss(r), u = [], a = [], t = 0;
        for (var k = 0; k < N; k++) { v = q.a * v + Math.sqrt(1 - q.a * q.a) * S.gauss(r); u.push(o + v); t += o + v; a.push(t / (k + 1)); }
        x.push(u); av.push(a);
      }
      return { x: x, av: av, k: 1 };
    },
    done: function (s) { return s.k >= N; },
    step: function (s) { s.k = Math.min(N, s.k + 4); },
    label: function (s, p) { return s.k < N ? "averaging over the first " + s.k + " samples" : p.kind === "offset" ? "each time average found its own offset, not the ensemble mean" : p.kind === "slow" ? "still on the way: long memory means few independent samples" : "all time averages ended close to the ensemble mean"; },
    detail: function (s) { return "time averages:  " + s.av.map(function (a) { return S.f(a[s.k - 1], 2); }).join("   ") + "     ensemble mean 0.50"; },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 46, col = [C.blue, C.orange, C.green, C.violet, C.muted];
      var P = S.plot(ctx, { x: 32, y: 30, w: w, h: 150 }, [0, N, -4, 5], C, { title: "five outcomes x\u1d62[k]", xt: [0, 200, 400, 600], yt: [-2, 0, 2, 4] });
      for (var i = 0; i < M; i++) { ctx.globalAlpha = 0.6; S.line(ctx, P, null, s.x[i].slice(0, s.k), col[i], 1); }
      ctx.globalAlpha = 1;
      var Q = S.plot(ctx, { x: 32, y: 234, w: w, h: 135 }, [0, N, -2, 3], C, { title: d.w < 520 ? "running time averages (dashed: ensemble mean)" : "running time average of each outcome (dashed: the ensemble mean)", xt: [0, 200, 400, 600], yt: [-1, 0, 1, 2] });
      S.hline(ctx, Q, 0.5, C.ink, 1.6, [6, 4]);
      s.av.forEach(function (a, i) { S.line(ctx, Q, null, a.slice(0, s.k), col[i], 2.2); });
    },
  });
})();
