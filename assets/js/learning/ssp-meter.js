/*
 * SSP 2.6.7: a digital multimeter. Running time averages of a deterministic
 * signal: linear mean, power, and energy. Power signals settle on a power,
 * energy signals settle on an energy while their power goes to zero.
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-meter");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var K = {
    sine: { l: "offset 0.5 + sine, period 20", f: function (k) { return 0.5 + Math.sin(2 * Math.PI * k / 20); }, m: 0.5, p: 0.75 },
    odd: { l: "the same, period 20.7 samples", f: function (k) { return 0.5 + Math.sin(2 * Math.PI * k / 20.7); }, m: 0.5, p: 0.75 },
    pulse: { l: "decaying pulse 1.5 \u00b7 0.95^k", f: function (k) { return 1.5 * Math.pow(0.95, k); }, m: 0, p: 0 },
  }, N = 240;

  LA.create({
    el: host,
    fps: 16,
    height: function () { return 320; },
    params: [{ id: "kind", label: "signal x[k]", value: "sine", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].l }; }) }],
    init: function (p) { return { x: [K[p.kind].f(0)], M: [K[p.kind].f(0)], Q: [Math.pow(K[p.kind].f(0), 2)], s: K[p.kind].f(0), e: Math.pow(K[p.kind].f(0), 2) }; },
    done: function (s) { return s.x.length >= N; },
    step: function (s, p) { var v = K[p.kind].f(s.x.length); s.x.push(v); s.s += v; s.e += v * v; s.M.push(s.s / s.x.length); s.Q.push(s.e / s.x.length); },
    label: function (s) { var n = s.x.length; return "after " + n + " samples: mean " + S.f(s.M[n - 1], 3) + ", power " + s.Q[n - 1].toFixed(3) + ", RMS " + Math.sqrt(s.Q[n - 1]).toFixed(3); },
    detail: function (s, p) { return p.kind === "pulse" ? "energy so far " + s.e.toFixed(2) + " (limit 23.08); the power goes to 0" : "exact: mean 0.5, power 0.25 + 0.5 = 0.75, RMS 0.866; hit exactly after every full period" + (p.kind === "odd" ? ", which never falls on a sample here" : ""); },
    draw: function (ctx, s, p, C, d) {
      var w = d.w - 50, q = K[p.kind], xt = d.w < 520 ? [0, 80, 160, 240] : [0, 40, 80, 120, 160, 200, 240];
      var P = S.plot(ctx, { x: 34, y: 30, w: w, h: 100 }, [0, N, -0.8, 1.8], C, { zero: true, yt: [0, 1], title: "x[k]" });
      S.line(ctx, P, null, s.x, C.blue, 1.6);
      var Q = S.plot(ctx, { x: 34, y: 180, w: w, h: 108 }, [0, N, 0, 1.6], C, { yt: [0, 0.5, 1, 1.5], xt: xt, xl: "length N of the average" });
      S.legend(ctx, [["running mean", C.green], ["running power", C.orange]], 34, 158, C);
      S.hline(ctx, Q, q.m, C.green, 1, [4, 3]);
      S.hline(ctx, Q, q.p, C.orange, 1, [4, 3]);
      S.line(ctx, Q, null, s.M, C.green, 2);
      S.line(ctx, Q, null, s.Q, C.orange, 2);
    },
  });
})();
