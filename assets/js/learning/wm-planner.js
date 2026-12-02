/*
 * World models, lesson 1: the planner of the tiny world model (planner.py),
 * run live. A unicycle must reach the star without touching the red disc. The
 * real robot also has a sand patch (speed loss and sideways slip) and a
 * steering bias of 0.35 rad/s that the textbook kinematic model does not know.
 *
 * Every control step runs CEM over 20-step action sequences. Each candidate is
 * rolled out by 10 particles, particle k pinned to ensemble member k mod 5; the
 * score is the mean cost over particles, plus 1000 for every colliding particle
 * beyond the allowed floor(delta * 10) (the scenario chance constraint, counted in
 * whole particles), plus 10 x the expected number of steps spent inside the
 * obstacle - so even when no plan is feasible, the safest one still ranks first. Only the first action is executed, then it re-plans.
 *
 * The ensemble members here are stand-ins, not trained networks: each is the
 * true robot with its sand and bias parameters perturbed, by more when the
 * model has seen less data.
 */
(function () {
  "use strict";

  var DT = 0.1, T = 70, H = 20, POP = 200, ITERS = 4, P = 10, E = 5;
  var GOAL = [2.5, 2.5], OBST = [1.25, 1.3], OBS_R = 0.35, ROBOT_R = 0.1;
  var SAND = [1.7, 0.7], SAND_R = 0.6;
  var LO = [0, -2], HI = [1, 2];
  var TRUTH = { k: 0.45, slip: 0.25, bias: 0.35, sandR: SAND_R, noise: 0.003 };

  function seeded(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) {
    var u = 1 - r(), v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function clip(v, i) {
    return v < LO[i] ? LO[i] : v > HI[i] ? HI[i] : v;
  }

  // One step of a unicycle with sand/bias parameters m (null = textbook model).
  function stepModel(m, x, y, th, v, w, noise) {
    var k = 1, slip = 0, bias = 0;
    if (m) {
      var dx = x - SAND[0], dy = y - SAND[1];
      if (dx * dx + dy * dy < m.sandR * m.sandR) {
        k = m.k;
        slip = m.slip * v;
      }
      bias = m.bias;
    }
    var c = Math.cos(th), s = Math.sin(th);
    return [
      x + (k * v * c - slip * s) * DT + (noise ? noise[0] : 0),
      y + (k * v * s + slip * c) * DT + (noise ? noise[1] : 0),
      th + (w + bias) * DT,
    ];
  }
  function hits(x, y) {
    var dx = x - OBST[0], dy = y - OBST[1], r = OBS_R + ROBOT_R;
    return dx * dx + dy * dy < r * r;
  }

  // Ensemble stand-ins. spread = 0 would be a perfect model.
  function makeMembers(kind, rand) {
    if (kind === "nominal") return [null];
    var sc = kind === "early" ? 1 : 0.25;
    var out = [];
    for (var e = 0; e < E; e++) {
      out.push({
        k: TRUTH.k + 0.15 * sc * gauss(rand),
        slip: TRUTH.slip + 0.12 * sc * gauss(rand),
        bias: TRUTH.bias + 0.12 * sc * gauss(rand),
        sandR: TRUTH.sandR + 0.12 * sc * gauss(rand),
        noise: 0.004 + 0.006 * sc,
      });
    }
    return out;
  }

  // Roll a batch of sequences out under every particle: mean cost, violation fraction.
  // Chance-constraint score (planner.py, act): rank by excess colliding
  // particles, then by expected steps in violation, then by task cost.
  function ccScore(cost, nViol, steps, delta) {
    var allowed = Math.floor(delta * P + 1e-9);
    return cost + 1e3 * Math.max(0, nViol - allowed) + 10 * steps;
  }

  function evaluate(st, seqs, members, rand, record) {
    var K = seqs.length, nP = members.length === 1 ? 1 : P;
    var cost = new Float64Array(K), pv = new Float64Array(K), stp = new Float64Array(K), traj = record ? [] : null;
    for (var q = 0; q < K; q++) {
      var c = 0, nv = 0, ns = 0, seq = seqs[q];
      for (var j = 0; j < nP; j++) {
        var m = members[j % members.length];
        var x = st[0], y = st[1], th = st[2], hit = false, path = record ? [[x, y]] : null;
        for (var t = 0; t < H; t++) {
          var v = seq[t][0], w = seq[t][1];
          var nz = m ? [m.noise * gauss(rand), m.noise * gauss(rand)] : null;
          var n = stepModel(m, x, y, th, v, w, nz);
          x = n[0]; y = n[1]; th = n[2];
          var gx = x - GOAL[0], gy = y - GOAL[1];
          c += gx * gx + gy * gy + 0.01 * v * v + 0.001 * w * w;
          if (hits(x, y)) { hit = true; ns++; }
          if (record) path.push([x, y]);
        }
        if (hit) nv++;
        if (record) traj.push(path);
      }
      cost[q] = c / nP;
      pv[q] = nv / nP;
      stp[q] = ns / nP;
    }
    return { cost: cost, pv: pv, steps: stp, traj: traj };
  }

  // One CEM solve, warm-started from the previous plan (planner.py: act()).
  function plan(st, warm, members, delta, rand) {
    var mean = warm.map(function (a) { return a.slice(); });
    var sd = [];
    for (var t = 0; t < H; t++) sd.push([(HI[0] - LO[0]) / 4, (HI[1] - LO[1]) / 4]);
    var ne = Math.round(POP / 10), alpha = 0.1;
    for (var it = 0; it < ITERS; it++) {
      var seqs = [];
      for (var q = 0; q < POP; q++) {
        var s = [];
        for (t = 0; t < H; t++) s.push([clip(mean[t][0] + sd[t][0] * gauss(rand), 0), clip(mean[t][1] + sd[t][1] * gauss(rand), 1)]);
        seqs.push(s);
      }
      var ev = evaluate(st, seqs, members, rand, false);
      var score = [];
      for (q = 0; q < POP; q++) score.push([ccScore(ev.cost[q], Math.round(ev.pv[q] * P), ev.steps[q], delta), q]);
      score.sort(function (a, b) { return a[0] - b[0]; });
      for (t = 0; t < H; t++) {
        for (var i = 0; i < 2; i++) {
          var mu = 0, va = 0;
          for (var e = 0; e < ne; e++) mu += seqs[score[e][1]][t][i];
          mu /= ne;
          for (e = 0; e < ne; e++) va += Math.pow(seqs[score[e][1]][t][i] - mu, 2);
          va /= ne;
          mean[t][i] = alpha * mean[t][i] + (1 - alpha) * mu;
          sd[t][i] = Math.sqrt(alpha * sd[t][i] * sd[t][i] + (1 - alpha) * va);
        }
      }
    }
    var fin = evaluate(st, [mean], members, rand, true);
    return { mean: mean, pv: fin.pv[0], cost: fin.cost[0], traj: fin.traj };
  }

  function midPlan() {
    var m = [];
    for (var t = 0; t < H; t++) m.push([(LO[0] + HI[0]) / 2, (LO[1] + HI[1]) / 2]);
    return m;
  }

  function newEpisode(kind, delta, seed) {
    var rand = seeded(seed);
    return {
      kind: kind, delta: delta, rand: rand, members: makeMembers(kind, rand),
      st: [0, 0, Math.PI / 4 + 0.2 * (rand() - 0.5)], warm: midPlan(),
      t: 0, path: [[0, 0]], viol: 0, last: null,
    };
  }

  function tick(ep) {
    var r = plan(ep.st, ep.warm, ep.members, ep.delta, ep.rand);
    var a = r.mean[0];
    ep.warm = r.mean.slice(1).concat([[(LO[0] + HI[0]) / 2, (LO[1] + HI[1]) / 2]]);
    ep.st = stepModel(TRUTH, ep.st[0], ep.st[1], ep.st[2], a[0], a[1], [TRUTH.noise * gauss(ep.rand), TRUTH.noise * gauss(ep.rand)]);
    ep.path.push([ep.st[0], ep.st[1]]);
    if (hits(ep.st[0], ep.st[1])) ep.viol++;
    ep.t++;
    ep.last = r;
    ep.action = a;
  }

  var core = {
    newEpisode: newEpisode, tick: tick, T: T, H: H, P: P, E: E, DT: DT, GOAL: GOAL,
    OBST: OBST, OBS_R: OBS_R, ROBOT_R: ROBOT_R, SAND: SAND, SAND_R: SAND_R, LO: LO, HI: HI,
    seeded: seeded, gauss: gauss, stepModel: stepModel, hits: hits, makeMembers: makeMembers, ccScore: ccScore,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = core;
  if (typeof window !== "undefined") window.WMCore = core;

  if (typeof document === "undefined") return;
  var host = document.getElementById("anim-wm-planner");
  // Also loaded as a helper by wm-score.js: mount the planner only once.
  if (!host || !window.LearningAnim || host.__wmInit) return;
  host.__wmInit = true;
  var LA = window.LearningAnim;
  var NAMES = { nominal: "textbook model only", early: "textbook + residual, little data", hybrid: "textbook + residual, 8 episodes" };

  LA.create({
    el: host,
    fps: 8,
    height: function (p, w) {
      return Math.min(440, Math.max(300, w * 0.62));
    },
    params: [
      {
        id: "model",
        label: "planner's world model",
        value: "nominal",
        choices: [
          { value: "nominal", label: NAMES.nominal },
          { value: "early", label: NAMES.early },
          { value: "hybrid", label: NAMES.hybrid },
        ],
      },
      { id: "delta", label: "allowed collision probability δ", min: 0, max: 1, step: 0.1, value: 0.1 },
      { id: "seed", label: "episode (random seed)", min: 1, max: 8, step: 1, value: 1 },
    ],
    init: function (p) {
      return newEpisode(p.model, p.delta, 1000 + p.seed);
    },
    done: function (s) {
      return s.t >= T;
    },
    step: function (s) {
      tick(s);
    },
    label: function (s, p) {
      return "t = " + (s.t * DT).toFixed(1) + " s   ·   " + NAMES[p.model] + "   ·   steps inside the obstacle: " + s.viol;
    },
    detail: function (s, p) {
      if (!s.last) return "Press Play: every 0.1 s the planner imagines 200 candidate futures × " + (p.model === "nominal" ? "1 particle" : "10 particles") + " × 20 steps, keeps the best, and executes one action.";
      var a = s.action, g = Math.hypot(s.st[0] - GOAL[0], s.st[1] - GOAL[1]);
      var txt = "chosen v = " + a[0].toFixed(2) + " m/s, ω = " + a[1].toFixed(2) + " rad/s   ·   imagined P(collision) = " + s.last.pv.toFixed(1) + "   ·   distance to goal " + g.toFixed(2) + " m";
      if (s.t >= T) txt += s.viol ? "   ·   collided: the model's future was not the robot's" : g < 0.2 ? "   ·   goal reached, no collision" : "   ·   no collision";
      return txt;
    },
    draw: function (ctx, s, p, C, d) {
      var x0 = -0.25, x1 = 2.9, y0 = -0.25, y1 = 2.9;
      var sc = Math.min((d.w - 20) / (x1 - x0), (d.h - 20) / (y1 - y0));
      var ox = (d.w - sc * (x1 - x0)) / 2, oy = d.h - (d.h - sc * (y1 - y0)) / 2;
      function X(x) { return ox + (x - x0) * sc; }
      function Y(y) { return oy - (y - y0) * sc; }
      // Grid.
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (var g = 0; g <= 2.5; g += 0.5) {
        ctx.beginPath(); ctx.moveTo(X(g), Y(y0)); ctx.lineTo(X(g), Y(y1)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(x0), Y(g)); ctx.lineTo(X(x1), Y(g)); ctx.stroke();
      }
      // Sand (unknown to the textbook model) and obstacle.
      ctx.fillStyle = C.orangeFill;
      ctx.beginPath(); ctx.arc(X(SAND[0]), Y(SAND[1]), SAND_R * sc, 0, 2 * Math.PI); ctx.fill();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = C.orange; ctx.stroke(); ctx.setLineDash([]);
      LA.text(ctx, "sand", X(SAND[0] + 0.25), Y(SAND[1] - 0.35), C.muted, "11px sans-serif", "center");
      ctx.fillStyle = C.violetFill;
      ctx.strokeStyle = C.violet;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(X(OBST[0]), Y(OBST[1]), OBS_R * sc, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      LA.text(ctx, "obstacle", X(OBST[0]), Y(OBST[1]) + 4, C.violet, "bold 11px sans-serif", "center");
      // Goal star.
      ctx.fillStyle = C.green;
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var r = (i % 2 ? 5 : 12), ang = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx[i ? "lineTo" : "moveTo"](X(GOAL[0]) + r * Math.cos(ang), Y(GOAL[1]) + r * Math.sin(ang));
      }
      ctx.fill();
      // Imagined particles of the plan just chosen.
      if (s.last && s.t < T) {
        ctx.strokeStyle = C.orange;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.2;
        s.last.traj.forEach(function (tr) {
          ctx.beginPath();
          tr.forEach(function (q, k) { ctx[k ? "lineTo" : "moveTo"](X(q[0]), Y(q[1])); });
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
      }
      // Executed path.
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      s.path.forEach(function (q, k) { ctx[k ? "lineTo" : "moveTo"](X(q[0]), Y(q[1])); });
      ctx.stroke();
      // Robot.
      var rx = X(s.st[0]), ry = Y(s.st[1]);
      ctx.fillStyle = s.viol && hits(s.st[0], s.st[1]) ? C.orange : C.blue;
      ctx.beginPath(); ctx.arc(rx, ry, Math.max(5, ROBOT_R * sc), 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = C.face;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 12 * Math.cos(s.st[2]), ry - 12 * Math.sin(s.st[2])); ctx.stroke();
      // Legend.
      var lx = 12, ly = 16;
      ctx.lineWidth = 2.5; ctx.strokeStyle = C.blue;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 18, ly); ctx.stroke();
      LA.text(ctx, "real path", lx + 24, ly + 4, C.ink, "11px sans-serif");
      ctx.strokeStyle = C.orange; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(lx, ly + 16); ctx.lineTo(lx + 18, ly + 16); ctx.stroke();
      LA.text(ctx, "imagined futures of the chosen plan", lx + 24, ly + 20, C.ink, "11px sans-serif");
    },
  });
})();
