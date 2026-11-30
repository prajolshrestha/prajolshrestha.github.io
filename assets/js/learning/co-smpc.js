/*
 * Scenario-based stochastic MPC, as in advanced/stochastic_MPC: sample S
 * disturbance sequences, apply one shared input plan to all of them, and
 * minimise the average cost. The fan shows each scenario's predicted velocity.
 * The optimiser only ever responds to the scenarios' MEAN (dashed): the spread
 * adds a constant to the cost that no input can change.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-smpc");
  if (!host || !window.LearningAnim || !window.MPCCore) return;
  var LA = window.LearningAnim;
  var M = window.MPCCore;
  var STEPS = 101, N = 10;

  function sample(S, sp, sv, rand) {
    var W = [];
    for (var s = 0; s < S; s++) {
      var w = [];
      for (var t = 0; t < N; t++) w.push([sp * M.gauss(rand), sv * M.gauss(rand)]);
      W.push(w);
    }
    return W;
  }

  // Accumulated effect of a disturbance sequence on x_0 .. x_{N-1}.
  function offsets(w) {
    var out = [], p = 0, v = 0;
    for (var t = 0; t < N; t++) {
      out.push([p, v]);
      p = p + v * M.DT + w[t][0];
      v = v + w[t][1];
    }
    return out;
  }

  LA.create({
    el: host,
    fps: 4,
    height: function () {
      return 330;
    },
    params: [
      { id: "S", label: "scenarios S", min: 1, max: 40, step: 1, value: 5 },
      { id: "sv", label: "velocity noise σ", min: 0.01, max: 0.2, step: 0.01, value: 0.05 },
    ],
    init: function (p) {
      return { k: 8, x: [0.4, 0.3], xs: [], P: M.build(N, 0.1), ref: M.reference(STEPS), rand: M.seeded(7), fan: null };
    },
    done: function (s) {
      return s.k >= STEPS - N;
    },
    step: function (s, p) {
      var W = sample(p.S, 0.01, p.sv, s.rand);
      var offs = W.map(offsets);
      var mean = offs[0].map(function (_, t) {
        var a = 0, b = 0;
        offs.forEach(function (o) {
          a += o[t][0];
          b += o[t][1];
        });
        return [a / offs.length, b / offs.length];
      });
      // SMPC solution = nominal MPC with the reference shifted by the mean offset.
      var u = M.solve(s.P, s.x, s.ref, s.k, 1, mean);
      var uNom = M.solve(s.P, s.x, s.ref, s.k, 1);
      s.fan = {
        k: s.k,
        scen: W.map(function (w) {
          return M.predict(s.x, u, w);
        }),
        mean: M.predict(s.x, u).map(function (q, t) {
          return t < N ? [q[0] + mean[t][0], q[1] + mean[t][1]] : q;
        }),
        u0: u[0],
        nom0: uNom[0],
      };
      var w0 = [0.01 * M.gauss(s.rand), p.sv * M.gauss(s.rand)];
      s.x = [s.x[0] + s.x[1] * M.DT + w0[0], s.x[1] + u[0] * M.DT + w0[1]];
      s.xs.push([s.k, s.x[1]]);
      s.k++;
    },
    label: function (s, p) {
      if (!s.fan) return "press Play: " + p.S + " sampled futures share one input plan";
      return "SMPC applies u = " + s.fan.u0.toFixed(3) + "; plain MPC would apply " + s.fan.nom0.toFixed(3) +
        "  (difference " + Math.abs(s.fan.u0 - s.fan.nom0).toFixed(3) + ")";
    },
    detail: function (s, p) {
      return "average cost = cost of the MEAN scenario + spread term independent of u\n" +
        "so only the mean (dashed) moves the plan; more scenarios → mean → 0 → SMPC → MPC";
    },
    draw: function (ctx, s, p, C, d) {
      var padL = 34, padR = 12, top = 18, bot = 24;
      var t0 = 0, t1 = (STEPS - 1) * M.DT, v0 = -0.6, v1 = 2.7;
      function P(t, v) {
        return [padL + ((t - t0) / (t1 - t0)) * (d.w - padL - padR), top + (1 - (v - v0) / (v1 - v0)) * (d.h - top - bot)];
      }
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.fillStyle = C.muted;
      ctx.font = "10px sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      [0, 1, 2].forEach(function (v) {
        var y = Math.round(P(0, v)[1]) + 0.5;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(d.w - padR, y);
        ctx.stroke();
        ctx.fillText(String(v), padL - 5, y);
      });
      ctx.textAlign = "left";
      ctx.fillText("velocity (m/s)", padL, top - 8);

      function line(pts, color, wdt, dash, alpha) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = wdt;
        if (dash) ctx.setLineDash(dash);
        if (alpha != null) ctx.globalAlpha = alpha;
        ctx.beginPath();
        pts.forEach(function (q, i) {
          i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
        });
        ctx.stroke();
        ctx.restore();
      }
      line(s.ref.v.map(function (v, k) {
        return P(k * M.DT, v);
      }), C.muted, 1.5, [5, 4]);
      if (s.fan) {
        s.fan.scen.forEach(function (tr) {
          line(tr.map(function (q, t) {
            return P((s.fan.k + t) * M.DT, q[1]);
          }), C.violet, 1.2, null, 0.45);
        });
        line(s.fan.mean.map(function (q, t) {
          return P((s.fan.k + t) * M.DT, q[1]);
        }), C.blue, 2.2, [6, 3]);
      }
      line(s.xs.map(function (q) {
        return P(q[0] * M.DT + M.DT, q[1]);
      }), C.orange, 2.4);
    },
  });
})();
