/*
 * Live receding-horizon MPC. Each step: solve the horizon QP from the current
 * state, draw the whole predicted plan, apply only its first input, advance
 * one step, and repeat. The faint dotted plan is re-solved every step.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-mpc");
  if (!host || !window.LearningAnim || !window.MPCCore) return;
  var LA = window.LearningAnim;
  var M = window.MPCCore;
  var STEPS = 101;

  function chart(ctx, box, C, xr, yr, label) {
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    ctx.fillStyle = C.muted;
    ctx.font = "10px sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    var ticks = label.ticks;
    ticks.forEach(function (v) {
      var y = Math.round(box.y + box.h - ((v - yr[0]) / (yr[1] - yr[0])) * box.h) + 0.5;
      ctx.beginPath();
      ctx.moveTo(box.x, y);
      ctx.lineTo(box.x + box.w, y);
      ctx.stroke();
      ctx.fillText(String(v), box.x - 5, y);
    });
    ctx.textAlign = "left";
    ctx.fillText(label.name, box.x, box.y - 8);
    return function (t, v) {
      return [box.x + ((t - xr[0]) / (xr[1] - xr[0])) * box.w, box.y + box.h - ((v - yr[0]) / (yr[1] - yr[0])) * box.h];
    };
  }

  function path(ctx, pts, color, width, dash) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    pts.forEach(function (q, i) {
      i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
    });
    ctx.stroke();
    ctx.restore();
  }

  LA.create({
    el: host,
    fps: 7,
    height: function (p, w) {
      return w < 480 ? 340 : 380;
    },
    params: [
      { id: "N", label: "horizon N", min: 2, max: 30, step: 1, value: 10 },
      { id: "R", label: "input weight R", min: 0.01, max: 2, step: 0.01, value: 0.1 },
      { id: "umax", label: "|u| limit", min: 0.3, max: 3, step: 0.1, value: 1 },
    ],
    init: function (p) {
      return { k: 0, x: [0, 0], xs: [[0, 0]], us: [], plan: null, P: M.build(p.N, p.R), ref: M.reference(STEPS) };
    },
    done: function (s, p) {
      return s.k >= STEPS - p.N;
    },
    step: function (s, p) {
      var u = M.solve(s.P, s.x, s.ref, s.k, p.umax);
      s.plan = { k: s.k, traj: M.predict(s.x, u), u: u };
      s.x = [s.x[0] + s.x[1] * M.DT, s.x[1] + u[0] * M.DT];
      s.xs.push(s.x);
      s.us.push(u[0]);
      s.k++;
    },
    label: function (s, p) {
      if (!s.plan) return "press Play: solve, apply the first input, shift the horizon, repeat";
      return "t = " + (s.k * M.DT).toFixed(1) + " s   applied u = " + s.us[s.us.length - 1].toFixed(2) + " m/s²" +
        (Math.abs(s.us[s.us.length - 1]) >= p.umax - 1e-3 ? "  (at the limit)" : "");
    },
    detail: function (s, p) {
      if (!s.plan) return "minimise Σ (xₜ − rₜ)ᵀQ(xₜ − rₜ) + R uₜ²   s.t.  xₜ₊₁ = Axₜ + Buₜ,  |uₜ| ≤ " + p.umax;
      var u = s.plan.u;
      return "planned inputs over the next " + p.N + " steps: [" + u.map(function (v) {
        return v.toFixed(2);
      }).join(", ") + "]\nonly the first is applied; the rest are thrown away and re-planned next step";
    },
    draw: function (ctx, s, p, C, d) {
      var padL = 34, padR = 12;
      var w = d.w - padL - padR;
      var vBox = { x: padL, y: 22, w: w, h: d.h * 0.5 };
      var uBox = { x: padL, y: vBox.y + vBox.h + 30, w: w, h: d.h - (vBox.y + vBox.h + 30) - 22 };
      var T = (STEPS - 1) * M.DT;
      var V = chart(ctx, vBox, C, [0, T], [-0.5, 2.6], { name: "velocity (m/s)", ticks: [0, 1, 2] });
      var U = chart(ctx, uBox, C, [0, T], [-p.umax * 1.15, p.umax * 1.15], { name: "acceleration u (m/s²)", ticks: [-p.umax, 0, p.umax].map(function (v) {
        return Math.round(v * 10) / 10;
      }) });

      // Reference velocity.
      path(ctx, s.ref.v.map(function (v, k) {
        return V(k * M.DT, v);
      }), C.muted, 1.5, [5, 4]);

      // Horizon window and the current plan.
      if (s.plan) {
        var k0 = s.plan.k;
        var x0 = V(k0 * M.DT, 0)[0], x1 = V((k0 + p.N) * M.DT, 0)[0];
        ctx.fillStyle = C.blueFill;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(x0, vBox.y, x1 - x0, vBox.h);
        ctx.fillRect(x0, uBox.y, x1 - x0, uBox.h);
        ctx.globalAlpha = 1;
        var plan = s.plan.traj.map(function (q, t) {
          return V((k0 + t) * M.DT, q[1]);
        });
        path(ctx, plan, C.blue, 1.6, [2, 3]);
        plan.forEach(function (q) {
          ctx.fillStyle = C.blue;
          ctx.beginPath();
          ctx.arc(q[0], q[1], 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
        var up = s.plan.u.map(function (v, t) {
          return U((k0 + t) * M.DT, v);
        });
        path(ctx, up, C.blue, 1.4, [2, 3]);
      }

      // What actually happened.
      path(ctx, s.xs.map(function (q, k) {
        return V(k * M.DT, q[1]);
      }), C.orange, 2.4);
      if (s.us.length) {
        path(ctx, s.us.map(function (v, k) {
          return U(k * M.DT, v);
        }), C.green, 2.2);
      }
      var now = V(s.k * M.DT, s.x[1]);
      ctx.fillStyle = C.face;
      ctx.beginPath();
      ctx.arc(now[0], now[1], 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.orange;
      ctx.beginPath();
      ctx.arc(now[0], now[1], 4, 0, Math.PI * 2);
      ctx.fill();

      // Legend.
      var lx = d.w - padR - 250, ly = 12;
      [["reference", C.muted], ["actual", C.orange], ["current plan", C.blue]].forEach(function (it, i) {
        ctx.fillStyle = it[1];
        ctx.fillRect(lx + i * 85, ly - 1, 14, 2);
        ctx.fillStyle = C.ink;
        ctx.font = "10px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(it[0], lx + i * 85 + 18, ly);
      });
    },
  });
})();
