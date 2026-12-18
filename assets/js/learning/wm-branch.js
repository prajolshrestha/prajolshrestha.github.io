/*
 * World models, lesson 2: MBPO's branched rollouts on the unicycle.
 *
 * Real trajectories (the replay buffer) come from the true robot: 3 smooth
 * random warm-up episodes and 2 episodes of the current policy. Every tick,
 * new imagined branches start at random real states and run k steps with the
 * current policy, each step predicted by a randomly chosen network (as in
 * MBPO). Next to each branch, dashed, is what the real robot would have done
 * with the same actions, so the error at the end of a branch is visible.
 *
 * As in lesson 1's animations, the networks are stand-ins (the true robot with
 * perturbed sand and bias parameters), and the policy
 * is a simple steering rule with exploration noise, not a trained SAC actor.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-wm-branch");
  if (!host || !window.LearningAnim || !window.WMCore || host.__wmInit) return;
  host.__wmInit = true;
  var LA = window.LearningAnim, W = window.WMCore;

  var TRUTH = { k: 0.45, slip: 0.25, bias: 0.35, sandR: W.SAND_R, noise: 0.003 };
  var PER_TICK = 3, KEEP = 18, TICKS = 40, BATCH = 256, N_REAL = 13; // 5 % of 256, rounded

  function wrap(a) {
    while (a > Math.PI) a -= 2 * Math.PI;
    while (a < -Math.PI) a += 2 * Math.PI;
    return a;
  }
  function clip(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  // The "current policy": go around the obstacle on the far side from the sand
  // (via a point up and to the left of it), then head for the goal. Plus
  // exploration noise.
  var VIA = [0.6, 1.85];
  function policy(st, rand, explore) {
    var x = st[0], y = st[1], th = st[2];
    var tx = W.GOAL[0], ty = W.GOAL[1];
    if (x < W.OBST[0] + 0.1 && y < VIA[1] - 0.1) { tx = VIA[0]; ty = VIA[1]; }
    var want = Math.atan2(ty - y, tx - x);
    var g = Math.hypot(W.GOAL[0] - x, W.GOAL[1] - y);
    var v = clip(Math.min(0.8, 0.6 * g + 0.1) + explore * 0.15 * W.gauss(rand), W.LO[0], W.HI[0]);
    var w = clip(3 * wrap(want - th) + explore * 0.5 * W.gauss(rand), W.LO[1], W.HI[1]);
    return [v, w];
  }

  function realEpisode(rand, mode) {
    var st = [0, 0, Math.PI / 4 + 0.2 * (rand() - 0.5)], out = [st];
    var v = 0.5, w = 0;
    for (var t = 0; t < W.T; t++) {
      var a;
      if (mode === "random") {
        v = clip(0.8 * v + 0.2 * (0.5 + 0.5 * W.gauss(rand)), 0, 1);
        w = clip(0.8 * w + 0.2 * 2 * W.gauss(rand), -2, 2);
        a = [v, w];
      } else a = policy(st, rand, 1);
      st = W.stepModel(TRUTH, st[0], st[1], st[2], a[0], a[1], [TRUTH.noise * W.gauss(rand), TRUTH.noise * W.gauss(rand)]);
      out.push(st);
      if (Math.abs(st[0]) > 3.2 || Math.abs(st[1]) > 3.2) break;
    }
    return out;
  }

  // Stand-in networks: the true robot with perturbed sand and bias parameters.
  // Every network shares one systematic error (what the data could not pin
  // down), plus its own random error; both shrink with more data.
  function makeNets(kind, rand) {
    var little = kind === "early", common = little ? -0.2 : -0.05, sc = little ? 1 : 0.25, out = [];
    for (var e = 0; e < W.E; e++) {
      out.push({
        k: clip(TRUTH.k + 0.15 * sc * W.gauss(rand), 0.1, 1),
        slip: TRUTH.slip + 0.12 * sc * W.gauss(rand),
        bias: TRUTH.bias + common + 0.12 * sc * W.gauss(rand),
        sandR: clip(TRUTH.sandR + 0.12 * sc * W.gauss(rand), 0.2, 1),
        noise: 0.004 + 0.006 * sc,
      });
    }
    return out;
  }

  function init(p) {
    var rand = W.seeded(11);
    var real = [];
    for (var i = 0; i < 3; i++) real.push(realEpisode(rand, "random"));
    for (i = 0; i < 2; i++) real.push(realEpisode(rand, "policy"));
    var pool = [];
    real.forEach(function (tr) {
      for (var j = 0; j < tr.length - 1; j++) pool.push(tr[j]);
    });
    return {
      rand: W.seeded(7 + p.k * 31),
      nets: makeNets(p.model, W.seeded(99)),
      real: real, pool: pool, branches: [], n: 0, ticks: 0, errSum: 0,
    };
  }

  function grow(s, p) {
    for (var b = 0; b < PER_TICK; b++) {
      var st0 = s.pool[Math.floor(s.rand() * s.pool.length)];
      var im = [st0], tr = [st0], picks = [];
      var a = st0, r = st0;
      for (var t = 0; t < p.k; t++) {
        var act = policy(a, s.rand, 1);
        var e = Math.floor(s.rand() * s.nets.length), m = s.nets[e];
        picks.push(e);
        a = W.stepModel(m, a[0], a[1], a[2], act[0], act[1], [m.noise * W.gauss(s.rand), m.noise * W.gauss(s.rand)]);
        r = W.stepModel(TRUTH, r[0], r[1], r[2], act[0], act[1], null);
        im.push(a);
        tr.push(r);
      }
      var err = Math.hypot(a[0] - r[0], a[1] - r[1]);
      s.errSum += err;
      s.n++;
      s.branches.push({ im: im, tr: tr, err: err, picks: picks, born: s.ticks });
      if (s.branches.length > KEEP) s.branches.shift();
    }
    s.ticks++;
  }

  LA.create({
    el: host,
    fps: 2.5,
    height: function (p, w) {
      return w < 620 ? Math.round(w * 0.95) + 170 : Math.min(470, Math.round(w * 0.58));
    },
    params: [
      { id: "k", label: "imagined steps per branch k", min: 1, max: 20, step: 1, value: 5 },
      {
        id: "model",
        label: "world model",
        value: "early",
        choices: [
          { value: "early", label: "trained on little data" },
          { value: "hybrid", label: "trained on more data" },
        ],
      },
    ],
    init: init,
    step: grow,
    done: function (s) {
      return s.ticks >= TICKS;
    },
    label: function (s, p) {
      var realN = s.pool.length;
      return "k = " + p.k + "   ·   branches: " + s.n + "   ·   imagined transitions: " + (s.n * p.k) + "   ·   real transitions: " + realN;
    },
    detail: function (s, p) {
      if (!s.n) return "Press Play: each tick starts " + PER_TICK + " branches at random real states and imagines " + p.k + " step" + (p.k > 1 ? "s" : "") + " with the current policy.";
      var last = s.branches[s.branches.length - 1];
      return "Last branch: networks used per step " + last.picks.join(", ") + "   ·   gap to the real robot at its end: " + last.err.toFixed(3) + " m   ·   mean gap over all " + s.n + " branches: " + (s.errSum / s.n).toFixed(3) + " m";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 620;
      var mapW = narrow ? d.w : Math.round(d.w * 0.66), mapH = narrow ? Math.round(d.w * 0.95) : d.h;
      var x0 = -0.35, x1 = 3.0, y0 = -0.35, y1 = 3.0;
      var sc = Math.min((mapW - 16) / (x1 - x0), (mapH - 16) / (y1 - y0));
      var ox = (mapW - sc * (x1 - x0)) / 2, oy = mapH - (mapH - sc * (y1 - y0)) / 2;
      function X(x) {
        return ox + (x - x0) * sc;
      }
      function Y(y) {
        return oy - (y - y0) * sc;
      }
      var small = "11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      var bold = "bold 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      // Grid, sand, obstacle, goal.
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (var g = 0; g <= 2.5; g += 0.5) {
        ctx.beginPath(); ctx.moveTo(X(g), Y(y0)); ctx.lineTo(X(g), Y(y1)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(x0), Y(g)); ctx.lineTo(X(x1), Y(g)); ctx.stroke();
      }
      ctx.fillStyle = C.orangeFill;
      ctx.beginPath(); ctx.arc(X(W.SAND[0]), Y(W.SAND[1]), W.SAND_R * sc, 0, 2 * Math.PI); ctx.fill();
      LA.text(ctx, "sand", X(W.SAND[0] + 0.3), Y(W.SAND[1] - 0.4), C.muted, small, "center");
      ctx.fillStyle = C.violetFill; ctx.strokeStyle = C.violet; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(X(W.OBST[0]), Y(W.OBST[1]), W.OBS_R * sc, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.green;
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var rr = i % 2 ? 5 : 12, ang = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx[i ? "lineTo" : "moveTo"](X(W.GOAL[0]) + rr * Math.cos(ang), Y(W.GOAL[1]) + rr * Math.sin(ang));
      }
      ctx.fill();
      // Real trajectories.
      ctx.strokeStyle = C.blue; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.75;
      s.real.forEach(function (tr) {
        ctx.beginPath();
        tr.forEach(function (q, j) { ctx[j ? "lineTo" : "moveTo"](X(q[0]), Y(q[1])); });
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      // Branches: dashed = real robot with the same actions, solid = imagined.
      s.branches.forEach(function (br, bi) {
        var age = s.ticks - 1 - br.born, alpha = Math.max(0.25, 1 - age * 0.12);
        ctx.globalAlpha = alpha;
        ctx.setLineDash([3, 3]); ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
        ctx.beginPath();
        br.tr.forEach(function (q, j) { ctx[j ? "lineTo" : "moveTo"](X(q[0]), Y(q[1])); });
        ctx.stroke();
        ctx.setLineDash([]); ctx.strokeStyle = C.orange; ctx.lineWidth = 2;
        ctx.beginPath();
        br.im.forEach(function (q, j) { ctx[j ? "lineTo" : "moveTo"](X(q[0]), Y(q[1])); });
        ctx.stroke();
        ctx.fillStyle = C.blue;
        ctx.beginPath(); ctx.arc(X(br.im[0][0]), Y(br.im[0][1]), 3.2, 0, 2 * Math.PI); ctx.fill();
        var e = br.im[br.im.length - 1];
        ctx.fillStyle = C.orange;
        ctx.beginPath(); ctx.arc(X(e[0]), Y(e[1]), 2.6, 0, 2 * Math.PI); ctx.fill();
      });
      ctx.globalAlpha = 1;
      // Legend.
      var lx = 10, ly = 14;
      ctx.lineWidth = 2; ctx.strokeStyle = C.blue;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 18, ly); ctx.stroke();
      LA.text(ctx, "real (replay buffer)", lx + 24, ly, C.ink, small);
      ctx.strokeStyle = C.orange;
      ctx.beginPath(); ctx.moveTo(lx, ly + 15); ctx.lineTo(lx + 18, ly + 15); ctx.stroke();
      LA.text(ctx, "imagined branch", lx + 24, ly + 15, C.ink, small);
      ctx.setLineDash([3, 3]); ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(lx, ly + 30); ctx.lineTo(lx + 18, ly + 30); ctx.stroke();
      ctx.setLineDash([]);
      LA.text(ctx, "real robot, same actions", lx + 24, ly + 30, C.ink, small);

      // Panel: one SAC batch, 5 % real and 95 % imagined.
      var px = narrow ? 14 : mapW + 12, py = narrow ? mapH + 14 : 24, pw = (narrow ? d.w - 28 : d.w - mapW - 24);
      LA.text(ctx, "one SAC batch of " + BATCH, px, py, C.ink, bold);
      var cols = 16, cs = Math.max(4, Math.min(12, Math.floor((pw - 2) / cols) - 1));
      if (narrow) { cols = 32; cs = Math.max(4, Math.min(10, Math.floor((pw - 2) / cols) - 1)); }
      var rows = Math.ceil(BATCH / cols);
      for (var c = 0; c < BATCH; c++) {
        var cx = px + (c % cols) * (cs + 1), cy = py + 12 + Math.floor(c / cols) * (cs + 1);
        ctx.fillStyle = c < N_REAL ? C.blue : C.orange;
        ctx.fillRect(cx, cy, cs, cs);
      }
      var ty = py + 12 + rows * (cs + 1) + 14;
      LA.text(ctx, N_REAL + " real (5 %)  +  " + (BATCH - N_REAL) + " imagined (95 %)", px, ty, C.ink, small);
      LA.text(ctx, "20 batches like this per real step", px, ty + 16, C.muted, small);
      // Mean gap at the end of a branch.
      if (s.n) {
        var gy = ty + 44;
        LA.text(ctx, "gap to the real robot at the end", px, gy, C.ink, bold);
        LA.text(ctx, "of a branch (mean): " + (s.errSum / s.n).toFixed(3) + " m", px, gy + 16, C.ink, small);
        var bw = Math.min(pw - 4, 200), full = 0.3;
        LA.cell(ctx, px, gy + 28, bw, 8, C.idle, C.grid, "", C.ink);
        LA.cell(ctx, px, gy + 28, Math.max(2, (bw * Math.min(full, s.errSum / s.n)) / full), 8, C.orange, null, "", C.ink);
        LA.text(ctx, "0", px, gy + 46, C.muted, small, "left");
        LA.text(ctx, full + " m", px + bw, gy + 46, C.muted, small, "right");
      }
    },
  });
})();
