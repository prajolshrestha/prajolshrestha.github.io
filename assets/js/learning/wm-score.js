/*
 * World models, lesson 1: how the planner scores ONE candidate action
 * sequence (planner.py, CEMPlanner.evaluate), slowed down. The candidate's 20
 * actions are rolled out by 10 particles; particle p is pinned to ensemble
 * member p mod 5 (the fixed, particle-major layout), so every member scores
 * every candidate. Each particle adds its member's sampled noise. The mean of
 * the particles' costs is the expected cost; the fraction that touch the
 * obstacle is p_viol; the score adds 1000 for every colliding particle beyond
 * the allowed floor(delta * 10), plus 10 x the expected steps inside the obstacle.
 *
 * The rollouts are real: they use the same stand-in ensemble as the planner
 * animation above (wm-planner.js, loaded first, provides window.WMCore).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-wm-score");
  if (!host || !window.LearningAnim || !window.WMCore) return;
  var LA = window.LearningAnim;
  var W = window.WMCore;
  var P = W.P, E = W.E, H = W.H;
  var START = [0.3, 0.4, 0.9];
  var LAST = 12; // phase 0: candidate, 1..10: particles, 11: aggregate, 12: score

  function memberColors(C) {
    var dark = C.face !== "#ffffff";
    return [C.blue, C.violet, C.green, dark ? "#f0b45a" : "#b7740f", dark ? "#f08cb2" : "#b8406f"];
  }

  function newCandidate(s, p) {
    var r = s.rand, w0 = 0.05 + 0.2 * W.gauss(r), seq = [];
    for (var t = 0; t < H; t++) {
      seq.push([
        Math.min(W.HI[0], Math.max(W.LO[0], 0.8 + 0.12 * W.gauss(r))),
        Math.min(W.HI[1], Math.max(W.LO[1], w0 + 0.2 * W.gauss(r))),
      ]);
    }
    var parts = [];
    for (var q = 0; q < P; q++) {
      var m = s.members[q % E], x = START[0], y = START[1], th = START[2], c = 0, hit = false, ns = 0, path = [[x, y]];
      for (t = 0; t < H; t++) {
        var n = W.stepModel(m, x, y, th, seq[t][0], seq[t][1], [m.noise * W.gauss(r), m.noise * W.gauss(r)]);
        x = n[0]; y = n[1]; th = n[2];
        c += Math.pow(x - W.GOAL[0], 2) + Math.pow(y - W.GOAL[1], 2) + 0.01 * seq[t][0] * seq[t][0] + 0.001 * seq[t][1] * seq[t][1];
        if (W.hits(x, y)) { hit = true; ns++; }
        path.push([x, y]);
      }
      parts.push({ member: q % E, cost: c, hit: hit, steps: ns, path: path });
    }
    var mean = parts.reduce(function (a, b) { return a + b.cost; }, 0) / P;
    var nh = parts.filter(function (b) { return b.hit; }).length;
    var pv = nh / P, steps = parts.reduce(function (a, b) { return a + b.steps; }, 0) / P;
    var allowed = Math.floor(p.delta * P + 1e-9), excess = Math.max(0, nh - allowed);
    s.k++;
    s.cand = { seq: seq, parts: parts, mean: mean, nh: nh, pv: pv, steps: steps, allowed: allowed, excess: excess, pen: excess > 0, score: W.ccScore(mean, nh, steps, p.delta) };
    s.i = 0;
  }

  function f2(v) { return (v < 0 ? "−" : "") + Math.abs(v).toFixed(2); }

  LA.create({
    el: host,
    fps: 2.5,
    height: function (p, w) {
      return 520;
    },
    params: [
      {
        id: "model",
        label: "world model",
        value: "early",
        choices: [
          { value: "early", label: "textbook + residual, little data" },
          { value: "hybrid", label: "textbook + residual, 8 episodes" },
        ],
      },
      { id: "delta", label: "allowed collision probability δ", min: 0, max: 0.5, step: 0.05, value: 0.05 },
    ],
    init: function (p) {
      var rand = W.seeded(31);
      var s = { rand: rand, members: W.makeMembers(p.model, rand), k: 0, scored: 0, passed: 0, best: Infinity };
      newCandidate(s, p);
      return s;
    },
    step: function (s, p) {
      if (s.i >= LAST) {
        newCandidate(s, p);
        return;
      }
      s.i++;
      if (s.i === LAST) {
        s.scored++;
        if (!s.cand.pen) s.passed++;
        s.best = Math.min(s.best, s.cand.score);
      }
    },
    label: function (s) {
      return "candidate #" + s.k + "   ·   scored " + s.scored + ", within the chance constraint " + s.passed + (s.scored ? ", lowest score " + s.best.toFixed(2) : "");
    },
    detail: function (s, p) {
      var c = s.cand, i = s.i;
      if (i === 0) return "Candidate #" + s.k + ": 20 actions [v, ω] sampled from CEM's current Gaussian. Every particle starts from the same real state.";
      if (i <= P) {
        var q = c.parts[i - 1];
        return "Particle p" + (i - 1) + " → network " + (i - 1) + " mod 5 = " + q.member + ": the same 20 actions through neural network " + q.member + ", plus its sampled noise ε. Cost " + q.cost.toFixed(2) + (q.hit ? ", touches the obstacle ✕" : ", clear ✓");
      }
      if (i === P + 1) return "Expected cost = mean over the 10 particles = " + c.mean.toFixed(2) + ";  colliding particles " + c.nh + "/10;  expected steps inside the obstacle " + c.steps.toFixed(1);
      return c.pen
        ? c.nh + " colliding particles, " + c.allowed + " allowed (⌊δ·10⌋ with δ = " + p.delta.toFixed(2) + "): +1000 × " + c.excess + ". Fewer excess collisions always rank first, so even when every plan collides the safest one wins."
        : "At most ⌊δ·10⌋ = " + c.allowed + " colliding particles allowed: no penalty. With δ = 0.05 the allowance is zero, so a single collision already costs 1000.";
    },
    draw: function (ctx, s, p, C, d) {
      var MC = memberColors(C), c = s.cand, i = s.i, w = d.w, h = d.h;
      var mono = "11px monospace", bold = "bold 12px sans-serif";
      var shown = Math.max(0, Math.min(P, i));
      var narrow = w < 640;

      function box(x, y, bw, bh, stroke, fill, lw) {
        LA.cell(ctx, x, y, bw, bh, fill || C.face, stroke || C.grid, "", C.ink);
        if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeRect(x, y, bw, bh); }
      }
      function wire(x1, y1, x2, y2, col, lw) {
        ctx.strokeStyle = col; ctx.lineWidth = lw || 1.2;
        var mx = (x1 + x2) / 2;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2); ctx.stroke();
      }
      function aggText(x, y) {
        var sum = 0;
        for (var q = 0; q < shown; q++) sum += c.parts[q].cost;
        var nh = 0;
        for (q = 0; q < shown; q++) if (c.parts[q].hit) nh++;
        LA.text(ctx, "mean cost", x, y, C.ink, bold);
        LA.text(ctx, "Σ cost / " + (shown || "n"), x, y + 18, C.muted, mono);
        LA.text(ctx, shown ? "= " + (sum / shown).toFixed(2) : "= …", x, y + 34, i > P ? C.ink : C.muted, mono);
        LA.text(ctx, "collisions", x, y + 60, C.ink, bold);
        LA.text(ctx, "#✕ / " + (shown || "n"), x, y + 78, C.muted, mono);
        LA.text(ctx, shown ? "= " + nh + "/" + shown + " = " + (nh / shown).toFixed(2) : "= …", x, y + 94, nh ? C.orange : i > P ? C.ink : C.muted, mono);
      }
      function scoreText(x, y) {
        LA.text(ctx, "score", x, y, C.ink, bold);
        LA.text(ctx, "mean cost", x, y + 18, C.muted, mono);
        LA.text(ctx, "+ 1000·max(0, n✕−⌊10δ⌋)", x, y + 34, C.muted, mono);
        LA.text(ctx, "+ 10·E[steps inside]", x, y + 50, C.muted, mono);
        if (i >= LAST) {
          LA.text(ctx, c.mean.toFixed(2) + " + " + 1000 * c.excess + " + " + (10 * c.steps).toFixed(1), x, y + 76, C.ink, mono);
          LA.text(ctx, "= " + c.score.toFixed(2), x, y + 96, c.pen ? C.orange : C.green, "bold 13px monospace");
        } else {
          LA.text(ctx, "…", x, y + 76, C.muted, mono);
        }
      }
      function partRow(q, x, y, bw, bh, tagged) {
        var on = q < shown, pt = c.parts[q];
        box(x, y, bw, bh, on && pt.hit ? C.orange : C.grid, on && pt.hit ? C.orangeFill : on ? C.face : C.idle);
        ctx.fillStyle = MC[pt.member];
        ctx.beginPath(); ctx.arc(x + 11, y + bh / 2, 5, 0, 2 * Math.PI); ctx.fill();
        LA.text(ctx, "p" + q + (tagged ? " → net " + pt.member : ""), x + 22, y + bh / 2 + 4, C.ink, mono);
        if (on) {
          LA.text(ctx, "cost " + pt.cost.toFixed(2), x + bw - 30, y + bh / 2 + 4, C.ink, mono, "right");
          LA.text(ctx, pt.hit ? "✕" : "✓", x + bw - 10, y + bh / 2 + 5, pt.hit ? C.orange : C.green, "bold 13px sans-serif", "right");
        }
      }

      if (narrow) {
        var a0 = c.seq[0], a19 = c.seq[H - 1];
        LA.text(ctx, "candidate #" + s.k + ": 20 actions [v, ω]", 12, 16, C.ink, bold);
        LA.text(ctx, "a₀ = [" + f2(a0[0]) + ", " + f2(a0[1]) + "]  …  a₁₉ = [" + f2(a19[0]) + ", " + f2(a19[1]) + "]", 12, 34, C.muted, mono);
        var rh = 29, top = 48;
        for (var q = 0; q < P; q++) partRow(q, 12, top + q * rh, w - 24, rh - 5, true);
        var by = top + P * rh + 8, bw2 = (w - 36) / 2, bh2 = h - by - 10;
        box(12, by, bw2, bh2, C.grid);
        aggText(22, by + 18);
        box(24 + bw2, by, bw2, bh2, i >= LAST ? (c.pen ? C.orange : C.green) : C.blue, C.face, 2);
        scoreText(34 + bw2, by + 18);
        return;
      }

      // Wide: candidate → members → particles → aggregate → score.
      var g = w - 24;
      var cx = 12, cw = g * 0.16;
      var mx = cx + cw + g * 0.035, mw = g * 0.1;
      var px = mx + mw + g * 0.045, pw = g * 0.25;
      var ax = px + pw + g * 0.035, aw = g * 0.15;
      var sx = ax + aw + g * 0.03, sw = 12 + g - sx;
      var top2 = 34, rh2 = (h - top2 - 10) / P, mid = top2 + (P * rh2) / 2;
      [["candidate", cx + cw / 2], ["neural network", mx + mw / 2], ["10 particles", px + pw / 2], ["aggregate", ax + aw / 2], ["score", sx + sw / 2]].forEach(function (t) {
        LA.text(ctx, t[0], t[1], 16, C.muted, "11px sans-serif", "center");
      });

      // Wires.
      for (var e = 0; e < E; e++) {
        var my = top2 + e * 2 * rh2 + rh2;
        wire(cx + cw, top2 + 85, mx, my, C.grid);
      }
      for (q = 0; q < P; q++) {
        var py = top2 + q * rh2 + rh2 / 2, pe = q % E, on = q < shown;
        wire(mx + mw, top2 + pe * 2 * rh2 + rh2, px, py, on ? MC[pe] : C.grid, on ? 1.6 : 1);
        wire(px + pw, py, ax, mid, on ? (c.parts[q].hit ? C.orange : C.muted) : C.grid, 1);
      }
      wire(ax + aw, mid, sx, mid, i > P ? C.ink : C.grid, 1.4);

      // Candidate box and a mini map of the particles so far.
      box(cx, top2, cw, 170, C.blue, C.face, 2);
      LA.text(ctx, "seq #" + s.k, cx + 8, top2 + 20, C.ink, bold);
      [0, 1, -1, H - 1].forEach(function (t, j) {
        var txt = t < 0 ? "  ⋮" : "a" + (t === 0 ? "₀" : t === 1 ? "₁" : "₁₉") + " [" + f2(c.seq[t][0]) + "," + f2(c.seq[t][1]) + "]";
        LA.text(ctx, txt, cx + 8, top2 + 44 + j * 20, C.ink, "10px monospace");
      });
      LA.text(ctx, "shape (20, 2)", cx + 8, top2 + 158, C.muted, "10px sans-serif");
      var my0 = top2 + 186, side = Math.min(cw, h - my0 - 12);
      var X0 = 0, X1 = 2.2, Y0 = 0.1, Y1 = 2.3;
      function MX(x) { return cx + ((x - X0) / (X1 - X0)) * side; }
      function MY(y) { return my0 + side - ((y - Y0) / (Y1 - Y0)) * side; }
      box(cx, my0, side, side, C.grid);
      ctx.fillStyle = C.orangeFill;
      ctx.beginPath(); ctx.arc(MX(W.SAND[0]), MY(W.SAND[1]), (W.SAND_R / (X1 - X0)) * side, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = C.violetFill; ctx.strokeStyle = C.violet; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(MX(W.OBST[0]), MY(W.OBST[1]), (W.OBS_R / (X1 - X0)) * side, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.beginPath(); ctx.rect(cx, my0, side, side); ctx.clip();
      for (q = 0; q < shown; q++) {
        ctx.strokeStyle = MC[c.parts[q].member]; ctx.lineWidth = q === shown - 1 && i <= P ? 2.2 : 1.2;
        ctx.beginPath();
        c.parts[q].path.forEach(function (pt, k) { ctx[k ? "lineTo" : "moveTo"](MX(pt[0]), MY(pt[1])); });
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = C.ink;
      ctx.beginPath(); ctx.arc(MX(START[0]), MY(START[1]), 3.5, 0, 2 * Math.PI); ctx.fill();

      // Members.
      for (e = 0; e < E; e++) {
        var ey = top2 + e * 2 * rh2 + 6, eh = 2 * rh2 - 12;
        var active = i >= 1 && i <= P && c.parts[i - 1].member === e;
        box(mx, ey, mw, eh, MC[e], active ? C.idle : C.face, active ? 3 : 1.6);
        LA.text(ctx, "net " + e, mx + mw / 2, ey + eh / 2 - 2, MC[e], bold, "center");
        LA.text(ctx, "p" + e + ", p" + (e + 5), mx + mw / 2, ey + eh / 2 + 14, C.muted, "10px sans-serif", "center");
      }
      // Particles.
      for (q = 0; q < P; q++) partRow(q, px, top2 + q * rh2 + 4, pw, rh2 - 8, false);
      // Aggregate and score.
      box(ax, mid - 70, aw, 140, C.grid);
      aggText(ax + 8, mid - 48);
      box(sx, mid - 80, sw, 160, i >= LAST ? (c.pen ? C.orange : C.green) : C.blue, C.face, 2);
      scoreText(sx + 8, mid - 56);
    },
  });
})();
