/*
 * World models, lesson 2: System 2 versus System 1, one control step in slow
 * motion. The planner of lesson 1 (CEM: 4 rounds x 200 plans x 10 particles x
 * 20 steps through a 5-network ensemble) against the MBPO policy (one forward
 * pass of a 2 x 64 network). Times are the measured ones (idle laptop CPU,
 * planner on 2 threads, policy on 1 thread); the arithmetic is counted from
 * the network sizes.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-wm-race");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var ROBOTS = {
    unicycle: { planMs: 183.48, polMs: 0.0621, period: 100, polMults: 4608, netMults: 34560, name: "unicycle" },
    pendulum: { planMs: 163.05, polMs: 0.0602, period: 50, polMults: 4416, netMults: 34048, name: "pendulum" },
  };
  var NET_STEPS = 4 * 200 * 10 * 20; // CEM rounds x plans x particles x horizon
  var AXIS_MS = 200;
  var SLOW = 4.5; // seconds of animation per 100 ms of compute
  var HOLD = 2.5; // seconds to hold the finished race before restarting

  function fmt(n) {
    return Math.round(n).toLocaleString("en-US");
  }
  function ms(s) {
    // compute time shown at animation time s
    var cyc = (AXIS_MS / 100) * SLOW + HOLD;
    var t = s % cyc;
    return Math.min(AXIS_MS, (t / SLOW) * 100);
  }

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.45,
    height: function (p, w) {
      return w < 560 ? 360 : 330;
    },
    params: [
      {
        id: "robot",
        label: "robot",
        value: "unicycle",
        choices: [
          { value: "unicycle", label: "unicycle (control every 100 ms)" },
          { value: "pendulum", label: "pendulum (control every 50 ms)" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    step: function () {},
    label: function (s, p) {
      var R = ROBOTS[p.robot], m = ms(s.t);
      return "compute time " + m.toFixed(1) + " ms   ·   slowed down about " + Math.round(1000 * SLOW / 100) + "×";
    },
    detail: function (s, p) {
      var R = ROBOTS[p.robot], m = ms(s.t);
      var planDone = m >= R.planMs;
      var acts = Math.floor(Math.min(m, R.planMs) / R.polMs);
      if (!planDone)
        return "Planner: " + fmt((m / R.planMs) * NET_STEPS) + " of " + fmt(NET_STEPS) + " imagined network steps so far, no action yet.   Policy: " + fmt(acts) + " actions computed.";
      return "In the " + R.planMs.toFixed(0) + " ms the planner needs for 1 action, the policy computes " + fmt(R.planMs / R.polMs) + ". The planner does about " + ((NET_STEPS * R.netMults) / R.polMults / 1e6).toFixed(1) + " million times more arithmetic, but batches it into large matrix multiplies, so it is only about " + fmt(R.planMs / R.polMs) + "× slower.";
    },
    draw: function (ctx, s, p, C, d) {
      var R = ROBOTS[p.robot], m = ms(s.t);
      var narrow = d.w < 560;
      var L = narrow ? 20 : 150, Rr = d.w - 18;
      function X(v) {
        return L + ((Rr - L) * v) / AXIS_MS;
      }
      var font = "12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      var bold = "bold 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      var small = "11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

      // Time axis.
      var axY = narrow ? 250 : 212;
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (var g = 0; g <= AXIS_MS; g += 25) {
        ctx.beginPath();
        ctx.moveTo(X(g), 28);
        ctx.lineTo(X(g), axY);
        ctx.stroke();
        if (g % 50 === 0 || !narrow) LA.text(ctx, g + " ms", X(g), axY + 12, C.muted, small, "center");
      }
      // Control period.
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(X(R.period), 22);
      ctx.lineTo(X(R.period), axY);
      ctx.stroke();
      ctx.setLineDash([]);
      LA.text(ctx, "next action due (" + R.period + " ms)", X(R.period) + 5, 16, C.orange, small, "left");

      // Lane 1: planner.
      var y1 = narrow ? 58 : 50, bh = 34;
      if (narrow) LA.text(ctx, "System 2: planner (Lesson 1)", L, y1 - 12, C.ink, bold, "left");
      else {
        LA.text(ctx, "System 2", 10, y1 + 8, C.ink, bold, "left");
        LA.text(ctx, "planner (Lesson 1)", 10, y1 + 24, C.muted, small, "left");
      }
      for (var r = 0; r < 4; r++) {
        var a = (R.planMs * r) / 4, b = (R.planMs * (r + 1)) / 4;
        LA.cell(ctx, X(a) + 1, y1, X(b) - X(a) - 2, bh, C.idle, C.grid, "", C.muted);
        var f = Math.max(0, Math.min(1, (m - a) / (b - a)));
        if (f > 0) LA.cell(ctx, X(a) + 1, y1, (X(b) - X(a) - 2) * f, bh, C.violetFill, C.violet, "", C.ink);
        if (X(b) - X(a) > 70) LA.text(ctx, "CEM round " + (r + 1), (X(a) + X(b)) / 2, y1 + bh / 2, f > 0.5 ? C.violet : C.muted, small, "center");
      }
      var planDone = m >= R.planMs;
      if (planDone) {
        LA.cell(ctx, X(R.planMs) + 4, y1 + 5, 64, bh - 10, C.violet, null, "1 action", C.face, bold);
      }
      LA.text(ctx, "200 plans × 10 particles × 20 steps per round", L, y1 + bh + 12, C.muted, small, "left");

      // Lane 2: policy. One tick per action; at this scale they merge into a band.
      var y2 = narrow ? 150 : 128;
      if (narrow) LA.text(ctx, "System 1: policy (this lesson)", L, y2 - 12, C.ink, bold, "left");
      else {
        LA.text(ctx, "System 1", 10, y2 + 8, C.ink, bold, "left");
        LA.text(ctx, "policy (this lesson)", 10, y2 + 24, C.muted, small, "left");
      }
      LA.cell(ctx, X(0), y2, X(R.planMs) - X(0), bh, C.idle, C.grid, "", C.muted);
      var shown = Math.min(m, R.planMs);
      var nActs = Math.floor(shown / R.polMs);
      if (nActs > 0) {
        ctx.fillStyle = C.greenFill;
        ctx.fillRect(X(0), y2, X(shown) - X(0), bh);
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 1;
        // Draw one tick per action while they are still distinguishable, then a dense band.
        var px = (X(R.polMs) - X(0));
        var every = Math.max(1, Math.ceil(2 / px));
        ctx.beginPath();
        for (var k = 0; k <= nActs; k += every) {
          var xx = X(k * R.polMs);
          ctx.moveTo(xx, y2 + 6);
          ctx.lineTo(xx, y2 + bh - 6);
        }
        ctx.stroke();
      }
      var badge = narrow ? 104 : 120, bx = X(shown) + 4;
      if (bx + badge > d.w - 4) bx = X(shown) - badge - 4; // no room on the right: put it inside the bar
      LA.cell(ctx, bx, y2 + 5, badge, bh - 10, C.green, null, fmt(nActs) + " actions", C.face, bold);
      LA.text(ctx, "one 2 × 64 network call = one action, every " + R.polMs.toFixed(2) + " ms", L, y2 + bh + 12, C.muted, small, "left");

      // Arithmetic per action, log scale.
      var y3 = axY + 40;
      var planMults = NET_STEPS * R.netMults;
      var maxLog = 10, LL = narrow ? 20 : 150;
      function Lx(v) {
        return LL + ((Rr - LL - 150) * Math.log10(v)) / maxLog;
      }
      LA.text(ctx, "multiply-adds per action (log scale)", narrow ? LL : 10, y3 - 6, C.ink, narrow ? small : bold, "left");
      var by = y3 + 6;
      LA.cell(ctx, Lx(1), by, Lx(planMults) - Lx(1), 10, C.violet, null, "", C.ink);
      LA.text(ctx, "planner " + (planMults / 1e9).toFixed(1) + " billion", Lx(planMults) + 6, by + 5, C.ink, small, "left");
      LA.cell(ctx, Lx(1), by + 16, Lx(R.polMults) - Lx(1), 10, C.green, null, "", C.ink);
      LA.text(ctx, "policy " + fmt(R.polMults), Lx(R.polMults) + 6, by + 21, C.ink, small, "left");
    },
  });
})();
