/*
 * World models, lesson 1: the whole loop of run.py, live, with the numbers.
 *
 *   for each iteration (8):  TRAIN on all real data  ->  DRIVE one real
 *   episode (70 steps, 4 CEM rounds per step)  ->  ADD its 70 transitions.
 *
 * The planner is the real algorithm (200 sequences x 10 particles x 20 steps,
 * particle p on member p mod 5, best 20 kept, mean and variance moved toward
 * them, first action executed). TRAIN is a stand-in: the five members are the
 * true robot with sand/bias parameters perturbed by an amount that shrinks
 * as the data grows, in place of five networks being fitted.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-wm-loop");
  if (!host || !window.LearningAnim || !window.WMCore) return;
  var LA = window.LearningAnim;
  var W = window.WMCore;
  var H = W.H, P = W.P, E = W.E, POP = 200, NE = 20, ROUNDS = 4, T = W.T, ITERS = 8;
  var TRUTH = { k: 0.45, slip: 0.25, bias: 0.35, sandR: W.SAND_R };

  var CODE = [
    "for iteration in 1..8:",
    "  1. TRAIN  model.fit(all real data D)",
    "  2. for t in 0..69:            (real steps)",
    "       for round in 1..4:       (CEM)",
    "         a. sample 200 sequences ~ N(μ, σ²)",
    "         b. imagine 10 particles × 20 steps",
    "         c. cost, collided = formulas",
    "         d. score = mean cost + penalty",
    "         e. keep best 20, move μ, σ",
    "       execute μ[0] on the real robot",
    "       record (obs, a, obs′) in D",
    "  3. ADD 70 transitions, next iteration",
  ];
  var LEVEL = [1, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1];

  function obs(st) { return [st[0], st[1], Math.cos(st[2]), Math.sin(st[2])]; }
  function f2(v) { return (v < 0 ? "−" : " ") + Math.abs(v).toFixed(2); }
  function f3(v) { return (v < 0 ? "−" : " ") + Math.abs(v).toFixed(3); }
  function clipA(v, i) { return Math.min(W.HI[i], Math.max(W.LO[i], v)); }

  function buildMembers(s) {
    var sc = 3 / s.nEp;
    s.spread = sc;
    return s.dirs.map(function (z) {
      return {
        k: TRUTH.k + 0.15 * sc * z[0], slip: TRUTH.slip + 0.12 * sc * z[1],
        bias: TRUTH.bias + 0.12 * sc * z[2], sandR: TRUTH.sandR + 0.12 * sc * z[3],
        noise: 0.004 + 0.006 * Math.min(1, sc),
      };
    });
  }

  // One real step of the true robot (with its small position noise).
  function realStep(s, st, a) {
    return W.stepModel(TRUTH, st[0], st[1], st[2], a[0], a[1], [0.003 * W.gauss(s.rand), 0.003 * W.gauss(s.rand)]);
  }

  function warmup(s) {
    for (var ep = 0; ep < 3; ep++) {
      var st = [0, 0, Math.PI / 4 + 0.2 * (s.rand() - 0.5)], a = [0.5, 0];
      for (var t = 0; t < T; t++) {
        a = [clipA(0.8 * a[0] + 0.2 * s.rand() + 0.15 * (s.rand() - 0.5), 0), clipA(0.8 * a[1] + 0.2 * (4 * s.rand() - 2) + 0.6 * (s.rand() - 0.5), 1)];
        var n = realStep(s, st, a);
        s.D.push(obs(st).concat(a, obs(n)));
        st = n;
      }
    }
    s.nEp = 3;
  }

  // Roll out K sequences x P particles; particle p uses member p mod E.
  function evaluate(s, st, seqs, keep) {
    var out = [];
    for (var q = 0; q < seqs.length; q++) {
      var cs = 0, nh = 0, ns = 0, rows = [];
      for (var j = 0; j < P; j++) {
        var m = s.members[j % E], x = st[0], y = st[1], th = st[2], c = 0, hit = false, path = keep ? [[x, y]] : null, first = null;
        for (var t = 0; t < H; t++) {
          var a = seqs[q][t];
          var n = W.stepModel(m, x, y, th, a[0], a[1], [m.noise * W.gauss(s.rand), m.noise * W.gauss(s.rand)]);
          if (t === 0) first = n;
          x = n[0]; y = n[1]; th = n[2];
          c += Math.pow(x - W.GOAL[0], 2) + Math.pow(y - W.GOAL[1], 2) + 0.01 * a[0] * a[0] + 0.001 * a[1] * a[1];
          if (W.hits(x, y)) { hit = true; ns++; }
          if (keep) path.push([x, y]);
        }
        cs += c;
        if (hit) nh++;
        if (q === 0 || keep) rows.push({ m: j % E, x: x, y: y, cost: c, hit: hit, path: path, first: first });
      }
      out.push({ mean: cs / P, pv: nh / P, nh: nh, steps: ns / P, rows: rows });
    }
    return out;
  }

  function* program(s, p) {
    for (s.it = 1; s.it <= ITERS; s.it++) {
      s.line = 1;
      s.prevMembers = s.members;
      s.members = buildMembers(s);
      yield 1;
      var st = [0, 0, Math.PI / 4 + 0.2 * (s.rand() - 0.5)];
      s.st = st; s.path = [[st[0], st[1]]]; s.viol = 0;
      var mean = [];
      for (var t0 = 0; t0 < H; t0++) mean.push([0.5, 0]);
      for (s.t = 0; s.t < T; s.t++) {
        var sd = [];
        for (var t = 0; t < H; t++) sd.push([0.25, 1.0]);
        for (s.r = 1; s.r <= ROUNDS; s.r++) {
          s.line = 4;
          var seqs = [];
          for (var q = 0; q < POP; q++) {
            var seq = [];
            for (t = 0; t < H; t++) seq.push([clipA(mean[t][0] + sd[t][0] * W.gauss(s.rand), 0), clipA(mean[t][1] + sd[t][1] * W.gauss(s.rand), 1)]);
            seqs.push(seq);
          }
          s.mu = mean.map(function (a) { return a.slice(); });
          s.sd = sd.map(function (a) { return a.slice(); });
          s.seqs = seqs;
          yield 2;
          s.line = 5;
          s.ev = evaluate(s, st, seqs, false);
          yield 2;
          s.line = 6;
          yield 2;
          s.line = 7;
          s.scores = s.ev.map(function (e, i) { return { i: i, mean: e.mean, pv: e.pv, nh: e.nh, pen: e.nh > Math.floor(p.delta * P + 1e-9), score: W.ccScore(e.mean, e.nh, e.steps, p.delta) }; });
          yield 2;
          s.line = 8;
          var order = s.scores.slice().sort(function (a, b) { return a.score - b.score; });
          s.elite = order.slice(0, NE);
          s.muOld = mean.map(function (a) { return a.slice(); });
          for (t = 0; t < H; t++) {
            for (var d = 0; d < 2; d++) {
              var mu = 0, va = 0;
              for (var e = 0; e < NE; e++) mu += seqs[s.elite[e].i][t][d];
              mu /= NE;
              for (e = 0; e < NE; e++) va += Math.pow(seqs[s.elite[e].i][t][d] - mu, 2);
              va /= NE;
              mean[t][d] = 0.1 * mean[t][d] + 0.9 * mu;
              sd[t][d] = Math.sqrt(0.1 * sd[t][d] * sd[t][d] + 0.9 * va);
            }
          }
          s.mu = mean.map(function (a) { return a.slice(); });
          s.sd = sd.map(function (a) { return a.slice(); });
          yield 2;
        }
        s.line = 9;
        var a = mean[0].slice();
        s.plan = evaluate(s, st, [mean], true)[0];
        var o0 = obs(st);
        st = realStep(s, st, a);
        s.st = st;
        s.path.push([st[0], st[1]]);
        if (W.hits(st[0], st[1])) s.viol++;
        s.exec = { o: o0, a: a, o2: obs(st) };
        mean = mean.slice(1).concat([[0.5, 0]]);
        yield 1;
        s.line = 10;
        s.D.push(o0.concat(a, obs(st)));
        s.fresh = s.D.length - 1;
        yield 2;
      }
      s.line = 11;
      s.nEp++;
      s.lastEp = { viol: s.viol, goal: Math.hypot(st[0] - W.GOAL[0], st[1] - W.GOAL[1]) < 0.2 };
      yield 1;
    }
    s.finished = true;
  }

  // Text-matrix drawing helpers.
  function block(ctx, C, x, y, wdt, title, rows, opts) {
    opts = opts || {};
    var lh = opts.lh || 15;
    if (opts.narrow) opts.font = opts.font || "9.5px monospace";
    LA.text(ctx, title, x, y, opts.hot ? C.orange : C.muted, "bold 11px sans-serif");
    var yy = y + 8;
    if (opts.head) { LA.text(ctx, opts.head, x + 8, yy + 11, C.muted, opts.font || "10.5px monospace"); yy += lh; }
    var y0 = yy;
    rows.forEach(function (r, i) {
      var txt = typeof r === "string" ? r : r.t;
      var col = typeof r === "string" ? C.ink : r.c || C.ink;
      if (r.bg) { ctx.fillStyle = r.bg; ctx.fillRect(x + 4, yy + 1, wdt - 8, lh); }
      LA.text(ctx, txt, x + 8, yy + 12, col, (r.b ? "bold " : "") + (opts.font || "10.5px monospace"));
      yy += lh;
    });
    if (opts.matrix && rows.length) {
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1;
      [[x + 3, 1], [x + wdt - 3, -1]].forEach(function (b) {
        ctx.beginPath(); ctx.moveTo(b[0] + 4 * b[1], y0); ctx.lineTo(b[0], y0); ctx.lineTo(b[0], yy + 2); ctx.lineTo(b[0] + 4 * b[1], yy + 2); ctx.stroke();
      });
    }
    return yy + 22;
  }
  function hdr(groups) {
    return groups.map(function (g) { return g.map(function (n) { return n.padStart(5); }).join(" "); }).join(" │ ");
  }

  function contextRows(s, p, C, narrow) {
    var L = s.line, rows = [], title = "", head = null;
    if (L === 1) {
      title = "TRAIN: the 5 neural networks after fitting on N = " + s.D.length + " transitions (stand-in)";
      head = "net      k(sand)  slip   bias   sand r";
      s.members.forEach(function (m, i) { rows.push("  " + i + "      " + f2(m.k) + "  " + f2(m.slip) + "  " + f2(m.bias) + "  " + f2(m.sandR)); });
      rows.push({ t: " true    " + f2(TRUTH.k) + "  " + f2(TRUTH.slip) + "  " + f2(TRUTH.bias) + "  " + f2(TRUTH.sandR), c: C.green });
      rows.push({ t: "disagreement scale " + s.spread.toFixed(2) + " (shrinks as data grows)", c: C.muted });
    } else if (L === 4) {
      title = "a. sample: A has shape (200, 20, 2); first rows and steps";
      head = "        t=0          t=1          t=2      …";
      rows.push({ t: "μ   " + [0, 1, 2].map(function (t) { return "[" + f2(s.mu[t][0]) + "," + f2(s.mu[t][1]) + "]"; }).join(" "), c: C.blue });
      rows.push({ t: "σ   " + [0, 1, 2].map(function (t) { return "[" + f2(s.sd[t][0]) + "," + f2(s.sd[t][1]) + "]"; }).join(" "), c: C.blue });
      for (var q = 0; q < 6; q++) rows.push("s" + q + (q < 10 ? "  " : " ") + [0, 1, 2].map(function (t) { return "[" + f2(s.seqs[q][t][0]) + "," + f2(s.seqs[q][t][1]) + "]"; }).join(" "));
      rows.push({ t: "⋮   194 more rows", c: C.muted });
    } else if (L === 5 || L === 6) {
      var r0 = s.ev[0].rows;
      title = L === 5 ? "b. imagine sequence s0: obs_{t+1} = net(obs_t, a_t), 20 times" : "c. cost and collided for s0's 10 particles (formulas, not nets)";
      var f = r0[0].first, o = obs(s.st), o1 = obs(f);
      rows.push({ t: "p0/net0 t=0: obs " + o.map(f2).join(" ") + "  a [" + f2(s.seqs[0][0][0]) + "," + f2(s.seqs[0][0][1]) + "]", c: C.muted });
      rows.push({ t: "       → obs₁ " + o1.map(f2).join(" "), c: C.muted });
      head = "p  net      x₂₀     y₂₀  " + (L === 6 ? "  Σcost  collided" : "");
      r0.forEach(function (r, j) {
        rows.push({ t: j + "    net" + r.m + " " + f2(r.x) + "   " + f2(r.y) + (L === 6 ? "   " + r.cost.toFixed(2).padStart(6) + "   " + (r.hit ? "✕" : "✓") : ""), c: L === 6 && r.hit ? C.orange : C.ink });
      });
    } else if (L === 7) {
      title = "d. score = mean cost + 1000·max(0, n✕ − ⌊10δ⌋) + 10·E[steps inside]";
      head = "seq   mean cost   n✕/10     score";
      for (q = 0; q < 8; q++) {
        var sc = s.scores[q];
        rows.push({ t: "s" + q + "    " + sc.mean.toFixed(2).padStart(7) + "     " + String(sc.nh).padStart(2) + "    " + sc.score.toFixed(2).padStart(8), c: sc.pen ? C.orange : C.ink });
      }
      rows.push({ t: "⋮", c: C.muted });
    } else if (L === 8) {
      title = "e. elites: the 20 lowest of 200 scores; μ ← 0.1·μ + 0.9·mean(elites)";
      rows.push({ t: "best: " + s.elite.slice(0, 4).map(function (e) { return "s" + e.i + " " + e.score.toFixed(1); }).join("  ") + " …", c: C.green });
      head = "t     μ_v old → new      μ_ω old → new     σ_ω";
      for (var t = 0; t < 5; t++) rows.push(t + "    " + f2(s.muOld[t][0]) + " → " + f2(s.mu[t][0]) + "    " + f2(s.muOld[t][1]) + " → " + f2(s.mu[t][1]) + "   " + f2(s.sd[t][1]));
      rows.push({ t: "⋮   (20 steps)", c: C.muted });
    } else if (L === 9) {
      title = "execute μ[0] on the real robot, then shift μ to warm-start";
      rows.push({ t: "a   = [" + f2(s.exec.a[0]) + "," + f2(s.exec.a[1]) + "]   (v m/s, ω rad/s)", b: true });
      rows.push("obs  = " + s.exec.o.map(f2).join(" "));
      rows.push("obs′ = " + s.exec.o2.map(f2).join(" ") + "   (real robot)");
      rows.push({ t: "imagined P(collision) of the plan: " + s.plan.pv.toFixed(1), c: C.muted });
      rows.push({ t: "real steps inside the obstacle so far: " + s.viol, c: s.viol ? C.orange : C.muted });
    } else if (L === 10) {
      title = "record: append one row to D";
      rows.push({ t: "D ← D ∪ {(obs, a, obs′)}   N = " + s.D.length, b: true });
    } else if (L === 11) {
      title = "ADD: episode " + s.it + " done";
      rows.push({ t: "70 transitions added: N = " + s.D.length, b: true });
      rows.push({ t: s.lastEp.goal ? "reached the goal" : "did not reach the goal", c: s.lastEp.goal ? C.green : C.muted });
      rows.push({ t: "steps inside the obstacle: " + s.lastEp.viol, c: s.lastEp.viol ? C.orange : C.green });
    } else {
      title = "warm-up: 3 episodes of random actions";
      rows.push("D starts with N = " + s.D.length + " transitions. Press Play.");
    }
        return { title: title, head: head, rows: rows };
  }

  LA.create({
    el: host,
    fps: 3,
    height: function (p, w) {
      return w < 700 ? 1010 : 600;
    },
    params: [
      {
        id: "level",
        label: "show",
        value: "2",
        choices: [
          { value: "2", label: "every CEM sub-step (slow)" },
          { value: "1", label: "every real step" },
        ],
      },
      { id: "delta", label: "δ", min: 0, max: 0.5, step: 0.05, value: 0.05 },
    ],
    init: function (p) {
      var rand = W.seeded(77);
      var s = { rand: rand, D: [], line: -1, it: 0, t: 0, r: 0, viol: 0, path: [[0, 0]], st: [0, 0, Math.PI / 4] };
      s.dirs = [];
      for (var e = 0; e < E; e++) s.dirs.push([W.gauss(rand), W.gauss(rand), W.gauss(rand), W.gauss(rand)]);
      warmup(s);
      s.members = buildMembers(s);
      s.gen = program(s, p);
      return s;
    },
    done: function (s) {
      return !!s.finished;
    },
    step: function (s, p) {
      var lvl = Number(p.level);
      for (;;) {
        var r = s.gen.next();
        if (r.done || r.value <= lvl) break;
      }
      if (s.line !== 10) s.fresh = -1;
    },
    label: function (s) {
      return s.it ? "iteration " + Math.min(s.it, ITERS) + "/8   ·   real step " + Math.min(s.t, T - 1) + "/69   ·   CEM round " + Math.min(Math.max(s.r, 1), 4) + "/4   ·   N = " + s.D.length : "ready: 3 warm-up episodes collected, N = " + s.D.length;
    },
    detail: function (s) {
      var L = s.line;
      return [
        "",
        "The only place the model learns. Here a stand-in: the networks' sand and bias estimates move toward the truth as data grows.",
        "", "",
        "200 action sequences, each 20 steps of [v, ω], drawn around the current mean μ with spread σ.",
        "Every sequence is rolled out by 10 particles; particle p uses neural network p mod 5, so each network imagines 2 particles of every sequence.",
        "Cost and collision come from known formulas applied to the imagined observations: distance to goal², small action penalties, inside the obstacle or not.",
        "Expected cost over the 10 particles, plus the chance-constraint penalty when the fraction of colliding particles exceeds δ.",
        "CEM keeps the best 20 sequences and moves μ and σ toward them; four rounds per real step.",
        "Only the first action of the final μ is executed. The rest of μ shifts by one step and seeds the next step's search.",
        "One real transition joins the dataset; it is used at the next TRAIN.",
        "70 new real transitions per episode. Back to TRAIN.",
      ][L] || "Each real step runs 4 CEM rounds = 4 × 200 × 10 × 20 = 160,000 imagined transitions.";
    },
    draw: function (ctx, s, p, C, d) {
      var w = d.w, narrow = w < 700;
      var lw = narrow ? w - 24 : Math.min(330, w * 0.42), x0 = 12, y = 14;
      // Pseudo-code with the current line highlighted.
      LA.text(ctx, "run.py", x0, y, C.muted, "bold 11px sans-serif");
      y += 8;
      CODE.forEach(function (ln, i) {
        var on = i === s.line || (i === 0 && s.line === -1) || (i === 2 && s.line >= 4 && s.line <= 10) || (i === 3 && s.line >= 4 && s.line <= 8);
        var cur = i === s.line;
        if (cur) { ctx.fillStyle = C.orangeFill; ctx.fillRect(x0, y + 1, lw, 16); }
        LA.text(ctx, ln, x0 + 4, y + 13, cur ? C.orange : on ? C.ink : C.muted, (cur ? "bold " : "") + "10.5px monospace");
        y += 16;
      });
      // World map.
      var my = y + 12, side = narrow ? Math.min(w - 24, 230) : Math.min(lw, d.h - my - 10);
      var X0 = -0.25, X1 = 2.9, Y0 = -0.25, Y1 = 2.9;
      function MX(x) { return x0 + ((x - X0) / (X1 - X0)) * side; }
      function MY(v) { return my + side - ((v - Y0) / (Y1 - Y0)) * side; }
      LA.cell(ctx, x0, my, side, side, C.face, C.grid, "", C.ink);
      ctx.fillStyle = C.orangeFill;
      ctx.beginPath(); ctx.arc(MX(W.SAND[0]), MY(W.SAND[1]), (W.SAND_R / (X1 - X0)) * side, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = C.violetFill; ctx.strokeStyle = C.violet; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(MX(W.OBST[0]), MY(W.OBST[1]), (W.OBS_R / (X1 - X0)) * side, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.green;
      ctx.beginPath(); ctx.arc(MX(W.GOAL[0]), MY(W.GOAL[1]), 5, 0, 2 * Math.PI); ctx.fill();
      if (s.plan && s.line >= 9 && s.line <= 10) {
        ctx.strokeStyle = C.orange; ctx.globalAlpha = 0.6; ctx.lineWidth = 1;
        s.plan.rows.forEach(function (r) { ctx.beginPath(); r.path.forEach(function (q, k) { ctx[k ? "lineTo" : "moveTo"](MX(q[0]), MY(q[1])); }); ctx.stroke(); });
        ctx.globalAlpha = 1;
      }
      if (s.ev && s.line >= 5 && s.line <= 8) {
        ctx.fillStyle = C.orange;
        s.ev[0].rows.forEach(function (r) { ctx.beginPath(); ctx.arc(MX(r.x), MY(r.y), 2.5, 0, 2 * Math.PI); ctx.fill(); });
      }
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2;
      ctx.beginPath(); s.path.forEach(function (q, k) { ctx[k ? "lineTo" : "moveTo"](MX(q[0]), MY(q[1])); }); ctx.stroke();
      ctx.fillStyle = C.blue;
      ctx.beginPath(); ctx.arc(MX(s.st[0]), MY(s.st[1]), 4, 0, 2 * Math.PI); ctx.fill();
      LA.text(ctx, "real path (blue)" + (s.line >= 5 && s.line <= 8 ? ", s0's particles at t=20" : s.line >= 9 && s.line <= 10 ? ", plan's 10 particles" : ""), x0 + 6, my + side - 6, C.muted, "10px sans-serif");

      // Right column (or below, on narrow screens).
      var rx = narrow ? 12 : x0 + lw + 22, rw = narrow ? w - 24 : w - rx - 12, ry = narrow ? my + side + 22 : 14;
      var cx = contextRows(s, p, C, narrow);
      ry = block(ctx, C, rx, ry, rw, cx.title, cx.rows, { head: cx.head, hot: true, matrix: s.line >= 4 && s.line <= 8, narrow: narrow });
      ry = Math.max(ry, narrow ? ry : 14 + 15 * 15);
      // Dataset D: last rows.
      var N = s.D.length, dr = [];
      for (var k = Math.max(0, N - 4); k < N; k++) {
        var row = s.D[k];
        var g = row.map(f2);
        var txt = narrow ? g.slice(0, 2).join(" ") + " │ " + g.slice(4, 6).join(" ") + " │ " + g.slice(6, 8).join(" ") : g.slice(0, 4).join(" ") + " │ " + g.slice(4, 6).join(" ") + " │ " + g.slice(6).join(" ");
        dr.push({ t: txt, bg: k === s.fresh ? C.greenFill : null, c: k === s.fresh ? C.green : C.ink });
      }
      ry = block(ctx, C, rx, ry, rw, "D: all real transitions, shape (" + N + ", 10)", [{ t: "⋮", c: C.muted }].concat(dr), {
        head: narrow ? hdr([["x", "y"], ["v", "ω"], ["x′", "y′"]]) : hdr([["x", "y", "cos", "sin"], ["v", "ω"], ["x′", "y′", "cos′", "sin′"]]),
        matrix: true, hot: s.line === 10 || s.line === 11, narrow: narrow,
      });
      // Members.
      var mr = s.members.map(function (m, i) { return "net" + i + " " + f2(m.k) + "  " + f2(m.slip) + "  " + f2(m.bias) + "  " + f2(m.sandR) + "  " + f3(m.noise); });
      block(ctx, C, rx, ry, rw, "the 5 neural networks (stand-ins): what each has learned", mr, { head: "      k     slip   bias  sand r  noise σ", matrix: true, hot: s.line === 1, narrow: narrow });
    },
  });
})();
