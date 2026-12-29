/*
 * SSP 3.1.2: one recording, three questions. Prediction: the model is known,
 * what comes next? Estimation: which level produced the data? Decision: which
 * of two possible levels was it?
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, host = document.getElementById("anim-ssp-three");
  if (!host || !LA || !S || host.__sspInit) return;
  host.__sspInit = true;
  var N = 120, A = 0.85, LEVEL = 1, SX = 0.55, SW = SX * Math.sqrt(1 - A * A);

  LA.create({
    el: host,
    fps: 7,
    height: function () { return 290; },
    params: [{ id: "q", label: "question", value: "predict", choices: [{ value: "predict", label: "prediction: what is the next value?" }, { value: "estimate", label: "estimation: what is the level?" }, { value: "decide", label: "decision: is the level 0 or 1?" }] }],
    init: function () {
      var r = S.rng(12), v = SX * S.gauss(r), x = [];
      for (var i = 0; i <= N; i++) { x.push(LEVEL + v); v = A * v + SW * S.gauss(r); }
      return { x: x, n: 1, hit: 0, tot: 0, m: [x[0]] };
    },
    done: function (s) { return s.n >= N; },
    step: function (s) {
      var h = LEVEL + A * (s.x[s.n - 1] - LEVEL);
      s.tot++; s.hit += Math.abs(s.x[s.n] - h) <= 2 * SW;
      s.n++;
      var t = 0; for (var i = 0; i < s.n; i++) t += s.x[i];
      s.m.push(t / s.n);
    },
    label: function (s, p) {
      var m = s.m[s.n - 1];
      if (p.q === "predict") return "next value: " + S.f(LEVEL + A * (s.x[s.n - 1] - LEVEL), 2) + " \u00b1 " + (2 * SW).toFixed(2);
      if (p.q === "estimate") return "estimated level after " + s.n + " samples: " + S.f(m, 2) + " (true: 1)";
      return "average " + S.f(m, 2) + (m > 0.5 ? " > 0.5: decide for level 1" : " < 0.5: decide for level 0");
    },
    detail: function (s, p) {
      if (p.q === "predict") return "known: the model (level 1, memory 0.85). " + s.hit + " of " + s.tot + " new values fell inside the band";
      if (p.q === "estimate") return "known: the data. The answer is a number, and never exactly right";
      return "known: the data and the two options. The answer is one of them: right or wrong";
    },
    draw: function (ctx, s, p, C, d) {
      var P = S.plot(ctx, { x: 34, y: 40, w: d.w - 50, h: 208 }, [0, N + 4, -1, 2.8], C, { yt: [-1, 0, 1, 2], xt: [0, 40, 80, 120], xl: "k" });
      var it = { predict: [["data", C.blue], ["prediction", C.orange]], estimate: [["data", C.blue], ["average so far", C.green]], decide: [["data", C.blue], ["average so far", C.green], ["options", C.violet, [4, 3]]] }[p.q];
      S.legend(ctx, it, 34, 20, C);
      var last = s.n - 1;
      if (p.q === "decide") {
        [0, 1].forEach(function (v) { S.hline(ctx, P, v, C.violet, 1.6, [4, 3]); });
        S.hline(ctx, P, 0.5, C.muted, 1);
      }
      S.line(ctx, P, null, s.x.slice(0, s.n), C.blue, 1.5);
      S.dot(ctx, P.X(last), P.Y(s.x[last]), 4, C.blue);
      if (p.q === "predict") {
        var h = LEVEL + A * (s.x[last] - LEVEL), X = P.X(last + 1.6);
        ctx.strokeStyle = C.orange; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X, P.Y(h - 2 * SW)); ctx.lineTo(X, P.Y(h + 2 * SW)); ctx.stroke();
        S.dot(ctx, X, P.Y(h), 5, C.orange);
      } else {
        S.line(ctx, P, null, s.m, C.green, 2.6);
        S.dot(ctx, P.X(last), P.Y(s.m[last]), 5, C.green);
      }
    },
  });
})();
