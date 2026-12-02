/*
 * World models, lesson 1, told as a story: "The robot with five brains".
 *
 *   the robot     the unicycle (it drifts left and slows in sand, unknowingly)
 *   the diary     every real move: (where I was, what I did, where I ended up)
 *   five brains   the five neural networks of the ensemble
 *   thoughts      imagined 20-step futures (particles)
 *   the coach     the CEM planner
 *   the rulebook  the cost and collision formulas
 *
 * The driving is real: the coach runs CEM (plans x 10 thoughts x 20 steps,
 * thought p in brain p mod 5, best 20 kept, 4 rounds) on the true robot's
 * dynamics. Night school is a stand-in: each brain is the true robot with its
 * own guess of the sand and the drift, and the guesses converge as the diary
 * grows, in place of five networks being trained.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-wm-story");
  if (!host || !window.LearningAnim || !window.WMCore) return;
  var LA = window.LearningAnim;
  var W = window.WMCore;
  var H = W.H, P = W.P, E = W.E, T = W.T;
  var TRUTH = { k: 0.45, slip: 0.25, bias: 0.35, sandR: W.SAND_R };

  // ---------- simulation ----------
  function clipA(v, i) { return Math.min(W.HI[i], Math.max(W.LO[i], v)); }
  function realStep(s, st, a) {
    return W.stepModel(TRUTH, st[0], st[1], st[2], a[0], a[1], [0.003 * W.gauss(s.rand), 0.003 * W.gauss(s.rand)]);
  }
  function brains(s) {
    var sc = 3 / s.nEp;
    s.spread = sc;
    s.members = s.dirs.map(function (z) {
      return {
        k: TRUTH.k + 0.15 * sc * z[0], slip: TRUTH.slip + 0.12 * sc * z[1],
        bias: TRUTH.bias + 0.12 * sc * z[2], sandR: TRUTH.sandR + 0.12 * sc * z[3],
        noise: 0.004 + 0.006 * Math.min(1, sc),
      };
    });
  }
  function rollout(s, st, seq, m, noisy) {
    var x = st[0], y = st[1], th = st[2], c = 0, hit = false, ns = 0, path = [[x, y]];
    for (var t = 0; t < H; t++) {
      var a = seq[t];
      var n = W.stepModel(m, x, y, th, a[0], a[1], noisy ? [m.noise * W.gauss(s.rand), m.noise * W.gauss(s.rand)] : null);
      x = n[0]; y = n[1]; th = n[2];
      c += Math.pow(x - W.GOAL[0], 2) + Math.pow(y - W.GOAL[1], 2) + 0.01 * a[0] * a[0] + 0.001 * a[1] * a[1];
      if (W.hits(x, y)) { hit = true; ns++; }
      path.push([x, y]);
    }
    return { cost: c, hit: hit, steps: ns, path: path };
  }
  function grade(s, st, seq) {
    var cs = 0, nh = 0, ns = 0, th = [];
    for (var j = 0; j < P; j++) {
      var r = rollout(s, st, seq, s.members[j % E], true);
      cs += r.cost;
      if (r.hit) nh++;
      ns += r.steps;
      th.push({ brain: j % E, path: r.path, hit: r.hit, cost: r.cost });
    }
    var pv = nh / P;
    return { mean: cs / P, pv: pv, score: W.ccScore(cs / P, nh, ns / P, 0.05), thoughts: th };
  }
  // The coach's meeting: CEM. With `story`, keep what the detailed scene shows.
  function meeting(s, st, warm, pop, story) {
    var mean = warm.map(function (a) { return a.slice(); }), sd = [], rounds = [];
    for (var t = 0; t < H; t++) sd.push([0.25, 1.0]);
    for (var r = 0; r < 4; r++) {
      var seqs = [], g = [];
      for (var q = 0; q < pop; q++) {
        var seq = [];
        for (t = 0; t < H; t++) seq.push([clipA(mean[t][0] + sd[t][0] * W.gauss(s.rand), 0), clipA(mean[t][1] + sd[t][1] * W.gauss(s.rand), 1)]);
        seqs.push(seq);
        g.push(grade(s, st, seq));
      }
      var order = g.map(function (x, i) { return i; }).sort(function (a, b) { return g[a].score - g[b].score; });
      var ne = Math.max(4, Math.round(pop / 10));
      if (story) {
        rounds.push({
          plans: seqs.slice(0, 40).map(function (sq, i) { return { path: rollout(s, st, sq, s.members[i % E], false).path, elite: order.indexOf(i) < ne }; }),
          best: g[order[0]], crashedPlans: g.filter(function (x) { return x.pv > 0.05; }).length,
        });
      }
      for (t = 0; t < H; t++) {
        for (var d = 0; d < 2; d++) {
          var mu = 0, va = 0;
          for (var e = 0; e < ne; e++) mu += seqs[order[e]][t][d];
          mu /= ne;
          for (e = 0; e < ne; e++) va += Math.pow(seqs[order[e]][t][d] - mu, 2);
          mean[t][d] = 0.1 * mean[t][d] + 0.9 * mu;
          sd[t][d] = Math.sqrt(0.1 * sd[t][d] * sd[t][d] + 0.9 * va / ne);
        }
      }
    }
    return { mean: mean, rounds: rounds, final: grade(s, st, mean) };
  }
  function freshPlan() {
    var m = [];
    for (var t = 0; t < H; t++) m.push([0.5, 0]);
    return m;
  }
  function startDay(s) {
    s.st = [0, 0, Math.PI / 4 + 0.2 * (s.rand() - 0.5)];
    s.path = [[0, 0]];
    s.warm = freshPlan();
    s.move = 0;
    s.crashedToday = false;
  }
  // One real move: meeting, first action, the world answers, diary grows.
  function realMove(s, pop) {
    var m = meeting(s, s.st, s.warm, pop, false);
    s.thoughts = m.final.thoughts;
    var a = m.mean[0];
    s.warm = m.mean.slice(1).concat([[0.5, 0]]);
    var before = s.st;
    s.st = realStep(s, s.st, a);
    s.path.push([s.st[0], s.st[1]]);
    s.diary++;
    s.move++;
    s.inSand = Math.hypot(s.st[0] - W.SAND[0], s.st[1] - W.SAND[1]) < W.SAND_R;
    s.lastA = a;
    if (W.hits(s.st[0], s.st[1])) { s.crashedToday = true; s.bonk = 6; }
    return before;
  }
  function endDay(s) {
    var goal = Math.hypot(s.st[0] - W.GOAL[0], s.st[1] - W.GOAL[1]) < 0.2;
    s.days.push({ crash: s.crashedToday, goal: goal });
    s.oldPaths.push(s.path);
    s.nEp++;
  }

  // ---------- the script ----------
  var CH = [
    "", "Chapter 1 · Wandering around", "Chapter 2 · Night school", "Chapter 3 · The meeting before every move",
    "Chapter 4 · The real world answers", "Chapter 5 · Day after day", "Chapter 6 · Three robots compared", "The moral",
  ];
  function scenes() {
    return [
      { ch: 1, n: 54 }, { ch: 2, n: 40 }, { ch: 3, n: 84 }, { ch: 4, n: 14 }, { ch: 4.5, n: T - 1 },
      { ch: 5, n: 7 * 30 }, { ch: 6, n: 48 }, { ch: 7, n: 60 },
    ];
  }

  function init(p) {
    var rand = W.seeded(2026);
    var s = { rand: rand, diary: 0, nEp: 0, days: [], oldPaths: [], path: [[0, 0]], st: [0, 0, Math.PI / 4], frame: 0, sc: 0, bonk: 0 };
    s.dirs = [];
    for (var e = 0; e < E; e++) s.dirs.push([W.gauss(rand), W.gauss(rand), W.gauss(rand), W.gauss(rand)]);
    s.scenes = scenes();
    var start = Number(p.chapter);
    // Jump straight to a chapter: replay the cheap parts silently.
    if (start > 1) { wanderAll(s); s.nEp = 3; brains(s); s.night = 1; }
    if (start >= 3) { startDay(s); }
    if (start >= 5) { s.diary = 280; s.nEp = 4; s.days.push({ crash: false, goal: true }); brains(s); s.jumped = true; }
    if (start >= 6) { s.diary = 770; s.nEp = 11; s.days = []; brains(s); }
    var map = { 1: 0, 2: 1, 3: 2, 5: 5, 6: 6 };
    s.sc = map[start] || 0;
    enter(s);
    return s;
  }
  function wanderAll(s) {
    for (var ep = 0; ep < 3; ep++) {
      var st = [0, 0, Math.PI / 4 + 0.2 * (s.rand() - 0.5)], a = [0.5, 0], path = [[0, 0]];
      for (var t = 0; t < T; t++) {
        a = [clipA(0.8 * a[0] + 0.2 * s.rand() + 0.15 * (s.rand() - 0.5), 0), clipA(0.8 * a[1] + 0.2 * (4 * s.rand() - 2) + 0.6 * (s.rand() - 0.5), 1)];
        st = realStep(s, st, a);
        path.push([st[0], st[1]]);
      }
      s.oldPaths.push(path);
      s.diary += T;
    }
    s.wanderPaths = s.oldPaths;
    s.oldPaths = [];
  }
  function enter(s) {
    s.frame = 0;
    var ch = s.scenes[s.sc].ch;
    if (ch === 1) { s.wEp = 0; s.wT = 0; s.wA = [0.5, 0]; s.st = [0, 0, Math.PI / 4]; s.path = [[0, 0]]; s.wanderPaths = []; }
    if (ch === 2) { s.prevSpread = 3; if (!s.nEp) s.nEp = 3; brains(s); }
    if (ch === 3) {
      startDay(s);
      s.meet = meeting(s, s.st, s.warm, 120, true);
    }
    if (ch === 4) {
      s.thoughts = s.meet.final.thoughts;
      s.warm = s.meet.mean.slice(1).concat([[0.5, 0]]);
      s.lastA = s.meet.mean[0];
    }
    if (ch === 5) { s.day = s.nEp - 2; }
  }

  function step(s) {
    var sc = s.scenes[s.sc], ch = sc.ch, f = s.frame;
    if (s.bonk > 0) s.bonk--;
    if (ch === 1) {
      for (var k = 0; k < 5 && s.wEp < 3; k++) {
        var a = s.wA;
        a = [clipA(0.8 * a[0] + 0.2 * s.rand() + 0.15 * (s.rand() - 0.5), 0), clipA(0.8 * a[1] + 0.2 * (4 * s.rand() - 2) + 0.6 * (s.rand() - 0.5), 1)];
        s.wA = a;
        s.st = realStep(s, s.st, a);
        s.path.push([s.st[0], s.st[1]]);
        s.diary++;
        if (++s.wT >= T) { s.wanderPaths.push(s.path); s.wEp++; s.wT = 0; s.st = [0, 0, Math.PI / 4 + 0.2 * (s.rand() - 0.5)]; s.path = [[0, 0]]; s.wA = [0.5, 0]; }
      }
    }
    if (ch === 3 && f === 0) s.path = [[s.st[0], s.st[1]]];
    if (ch === 4 && f === 6) {
      var before = s.st;
      s.st = realStep(s, s.st, s.lastA);
      s.path.push([s.st[0], s.st[1]]);
      s.diary++;
      s.move = 1;
      s.dream = before;
    }
    if (ch === 4.5) realMove(s, 120);
    if (ch === 5) {
      var g = f % 30;
      if (g === 0) { if (f > 0 || !s.jumped) endDay(s); s.night = 1; brains(s); }
      if (g === 5) { s.night = 0; startDay(s); }
      if (g >= 6) { for (k = 0; k < 3 && s.move < T; k++) realMove(s, 60); }
      if (f === sc.n - 1) endDay(s);
    }
    s.frame++;
    if (s.frame >= sc.n) {
      if (ch === 4.5) { /* day 1 is closed at the start of chapter 5 */ }
      s.sc++;
      if (s.sc < s.scenes.length) enter(s);
    }
  }

  // ---------- drawing ----------
  function brainColors(C) {
    var dark = C.face !== "#ffffff";
    return [C.blue, C.violet, C.green, dark ? "#f0b45a" : "#b7740f", dark ? "#f08cb2" : "#b8406f"];
  }
  function drawRobot(ctx, C, x, y, th, r, bonk) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-th);
    ctx.fillStyle = C.ink;
    ctx.fillRect(-r * 0.75, -r * 0.28, r * 1.5, r * 0.56); // wheel, seen from above
    ctx.fillStyle = bonk ? C.orange : C.blue;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = C.face;
    ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.35, r * 0.24, 0, 2 * Math.PI); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.45, r * 0.35, r * 0.24, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.arc(r * 0.53, -r * 0.35, r * 0.11, 0, 2 * Math.PI); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.53, r * 0.35, r * 0.11, 0, 2 * Math.PI); ctx.fill();
    ctx.restore();
  }
  function face(ctx, C, x, y, r, col, mood, t) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = C.face;
    var blink = mood === "sleep";
    if (blink) {
      ctx.strokeStyle = C.face; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.15); ctx.lineTo(x - r * 0.15, y - r * 0.15); ctx.moveTo(x + r * 0.15, y - r * 0.15); ctx.lineTo(x + r * 0.5, y - r * 0.15); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(x - r * 0.33, y - r * 0.15, r * 0.16, 0, 2 * Math.PI); ctx.arc(x + r * 0.33, y - r * 0.15, r * 0.16, 0, 2 * Math.PI); ctx.fill();
    }
    ctx.strokeStyle = C.face; ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (mood === "puzzled") { ctx.moveTo(x - r * 0.3, y + r * 0.42); ctx.lineTo(x + r * 0.3, y + r * 0.32); }
    else ctx.arc(x, y + r * 0.2, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  function path(ctx, pts, X, Y) {
    ctx.beginPath();
    pts.forEach(function (q, k) { ctx[k ? "lineTo" : "moveTo"](X(q[0]), Y(q[1])); });
    ctx.stroke();
  }

  LA.create({
    el: host,
    fps: 12,
    height: function (p, w) {
      return w < 640 ? Math.round(w - 24 + 250) : 470;
    },
    params: [
      {
        id: "chapter",
        label: "start at",
        value: "1",
        choices: [
          { value: "1", label: "chapter 1 · wandering" },
          { value: "2", label: "chapter 2 · night school" },
          { value: "3", label: "chapter 3 · the meeting" },
          { value: "5", label: "chapter 5 · day after day" },
          { value: "6", label: "chapter 6 · three robots" },
        ],
      },
    ],
    init: init,
    done: function (s) { return s.sc >= s.scenes.length; },
    step: step,
    label: function (s) {
      var sc = s.scenes[Math.min(s.sc, s.scenes.length - 1)];
      return CH[Math.floor(sc.ch)] + "   ·   diary: " + s.diary + " moves";
    },
    detail: function (s) {
      var sc = s.scenes[Math.min(s.sc, s.scenes.length - 1)], ch = sc.ch, f = s.frame;
      if (ch === 1) return "Switched on knowing nothing, the robot rolls around with smooth random moves for three episodes of 70 moves. Every move goes into the diary.";
      if (ch === 2) return "At night each brain studies its own random photocopy of the diary (rows drawn with repeats). Where the diary is thick the brains come to agree; where it is thin they still disagree.";
      if (ch === 3) {
        var r = Math.min(3, Math.floor(f / 21)), ph = f % 21, R = s.meet.rounds[r];
        if (ph < 7) return "Round " + (r + 1) + "/4: the coach writes 120 plans of 20 moves around its favourite plan (40 drawn here). The brains have stopped learning: they only imagine.";
        if (ph < 14) return "Every brain thinks about the leading plan twice, with fresh dice at each step: 5 brains × 2 = 10 thoughts.";
        return "The rulebook grades the thoughts: average cost " + R.best.mean.toFixed(1) + ", crashed " + Math.round(R.best.pv * 10) + "/10. " + R.crashedPlans + " of 120 plans had a crashed thought; the coach keeps the best 12 and refocuses.";
      }
      if (ch === 4) return f < 6 ? "After four rounds the robot makes only the first move of the favourite plan…" : "…and the real room answers: the drift to the left, the sand, a little jitter. The true result goes in the diary.";
      if (ch === 4.5) return "A meeting before every move, 0.1 s apart. The coloured lines are this move's ten thoughts" + (s.inSand ? ". In the sand now: slower, and sliding sideways." : ".");
      if (ch === 5) return "Night school, then a day of driving, eight times over. The brains disagree less as the diary grows; the room's noise stays.";
      if (ch === 6) return "The same story with three different heads, 8 days each, seed 0 (the project's runs, after the particle fix).";
      return "Brains disagreeing means “we haven't seen this”. A brain's own unsureness means “the world is noisy here”. Learning happens only at night; meetings are only for imagining.";
    },
    draw: function (ctx, s, p, C, d) {
      var BC = brainColors(C), w = d.w, h = d.h, narrow = w < 640;
      var sc = s.scenes[Math.min(s.sc, s.scenes.length - 1)], ch = sc.ch, f = s.frame;
      var side = narrow ? w - 24 : Math.min(h - 40, w * 0.6);
      var rx = 12, ry = 30;
      LA.text(ctx, CH[Math.floor(ch)], rx, 18, C.ink, "bold 13px sans-serif");

      // ----- chapter 6 and the moral take the whole room -----
      var X0 = -0.3, X1 = 2.9, Y0 = -0.3, Y1 = 2.9;
      function X(x) { return rx + ((x - X0) / (X1 - X0)) * side; }
      function Y(y) { return ry + side - ((y - Y0) / (Y1 - Y0)) * side; }
      function R(r) { return (r / (X1 - X0)) * side; }

      LA.cell(ctx, rx, ry, side, side, C.face, C.grid, "", C.ink);
      if (ch === 6 || ch === 7) {
        var rows = [
          ["textbook only", "always sure, never learns the drift", "8/8", "6/8"],
          ["five brains", "learn everything from the diary", "8/8", "2/8"],
          ["textbook + five brains", "learn only what the textbook misses", "8/8", "0/8"],
        ];
        if (ch === 6) {
          LA.text(ctx, "reached goal   crashed", rx + side - 12, ry + 30, C.muted, "11px sans-serif", "right");
          rows.forEach(function (r, i) {
            var yy = ry + 60 + i * (side - 80) / 3, show = f > 8 + i * 10;
            if (!show) return;
            drawRobot(ctx, C, rx + 30, yy + 12, 0.3, 11, i === 0 && f % 12 < 4);
            if (i > 0) for (var b = 0; b < 5; b++) face(ctx, C, rx + 56 + b * 13, yy - 6, 5.5, BC[b], "happy");
            if (i !== 1) { ctx.fillStyle = C.muted; ctx.fillRect(rx + (i ? 124 : 52), yy - 11, 10, 12); }
            LA.text(ctx, r[0], rx + 52, yy + 18, C.ink, "bold 12px sans-serif");
            LA.text(ctx, r[1], rx + 52, yy + 34, C.muted, "11px sans-serif");
            LA.text(ctx, r[2], rx + side - 108, yy + 18, C.ink, "bold 13px monospace", "right");
            LA.text(ctx, r[3], rx + side - 16, yy + 18, i === 2 ? C.green : i === 0 ? C.orange : C.ink, "bold 13px monospace", "right");
          });
        } else {
          var lines = [
            ["Brains disagreeing", "means “we haven't seen this”.", "It shrinks as the diary grows."],
            ["A brain's own unsureness", "means “the world is noisy here”.", "It never reaches zero."],
            ["Ten thoughts per plan", "ask “how often would this crash?”,", "not “would the average future crash?”."],
            ["But brains agreeing", "is no proof: off the path they never drove,", "they can all be wrong together."],
            ["Learning only at night,", "imagining only in meetings.", ""],
          ];
          lines.forEach(function (l, i) {
            if (f < i * 10) return;
            var yy = ry + 36 + i * (side - 50) / 5;
            LA.text(ctx, l[0], rx + 18, yy, C.ink, "bold 13px sans-serif");
            LA.text(ctx, l[1], rx + 18, yy + 18, C.ink, "12px sans-serif");
            LA.text(ctx, l[2], rx + 18, yy + 34, C.muted, "12px sans-serif");
          });
        }
      } else {
        // ----- the room -----
        ctx.fillStyle = C.orangeFill;
        ctx.beginPath(); ctx.arc(X(W.SAND[0]), Y(W.SAND[1]), R(W.SAND_R), 0, 2 * Math.PI); ctx.fill();
        for (var g = 0; g < 26; g++) {
          var ga = g * 2.4, gr = W.SAND_R * Math.sqrt((g + 0.5) / 26);
          ctx.fillStyle = C.orange; ctx.globalAlpha = 0.35;
          ctx.fillRect(X(W.SAND[0] + gr * Math.cos(ga)), Y(W.SAND[1] + gr * Math.sin(ga)), 2, 2);
        }
        ctx.globalAlpha = 1;
        LA.text(ctx, "sand", X(W.SAND[0] + 0.2), Y(W.SAND[1] - 0.42), C.muted, "11px sans-serif", "center");
        ctx.fillStyle = C.violetFill; ctx.strokeStyle = C.violet; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(X(W.OBST[0]), Y(W.OBST[1]), R(W.OBS_R), 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
        LA.text(ctx, "pillar", X(W.OBST[0]), Y(W.OBST[1]) + 4, C.violet, "bold 11px sans-serif", "center");
        // Goal flag.
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(X(W.GOAL[0]), Y(W.GOAL[1])); ctx.lineTo(X(W.GOAL[0]), Y(W.GOAL[1]) - 22); ctx.stroke();
        ctx.fillStyle = C.green;
        ctx.beginPath(); ctx.moveTo(X(W.GOAL[0]), Y(W.GOAL[1]) - 22); ctx.lineTo(X(W.GOAL[0]) + 14, Y(W.GOAL[1]) - 17); ctx.lineTo(X(W.GOAL[0]), Y(W.GOAL[1]) - 12); ctx.fill();

        ctx.save();
        ctx.beginPath(); ctx.rect(rx, ry, side, side); ctx.clip();
        // Old paths (earlier episodes) faintly.
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.globalAlpha = 0.3;
        (ch === 1 ? s.wanderPaths : ch === 5 ? s.oldPaths.slice(-3) : []).forEach(function (pp) { path(ctx, pp, X, Y); });
        ctx.globalAlpha = 1;

        // Meeting scene: plans fan, then 10 thoughts, then grades.
        var thinking = false;
        if (ch === 3) {
          var r3 = Math.min(3, Math.floor(f / 21)), ph = f % 21, RR = s.meet.rounds[r3];
          if (ph < 14) {
            ctx.lineWidth = 1;
            RR.plans.forEach(function (pl, i) {
              if (ph < 7 && i > (ph + 1) * 6) return;
              ctx.strokeStyle = C.muted; ctx.globalAlpha = ph < 7 ? 0.45 : 0.15;
              path(ctx, pl.path, X, Y);
            });
            ctx.globalAlpha = 1;
          }
          if (ph >= 7) {
            var nShow = ph < 14 ? Math.min(10, (ph - 6) * 2) : 10;
            RR.best.thoughts.slice(0, nShow).forEach(function (tt) {
              var crashed = ph >= 14 && tt.hit;
              ctx.strokeStyle = crashed ? C.orange : BC[tt.brain]; ctx.lineWidth = crashed ? 2.4 : 1.6;
              ctx.setLineDash(crashed ? [4, 3] : []);
              path(ctx, tt.path, X, Y);
              ctx.setLineDash([]);
              if (crashed) { var e2 = tt.path[tt.path.length - 1]; LA.text(ctx, "✕", X(e2[0]), Y(e2[1]) + 4, C.orange, "bold 12px sans-serif", "center"); }
            });
          }
          thinking = true;
        }
        if ((ch === 4 && f >= 1) || ch === 4.5 || (ch === 5 && f % 30 >= 6)) {
          if (s.thoughts) {
            s.thoughts.forEach(function (tt) {
              ctx.strokeStyle = tt.hit ? C.orange : BC[tt.brain]; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.75;
              path(ctx, tt.path, X, Y);
            });
            ctx.globalAlpha = 1;
          }
          thinking = ch !== 4 || f < 6;
        }
        // Real path.
        ctx.strokeStyle = C.blue; ctx.lineWidth = 2.5;
        path(ctx, s.path, X, Y);
        ctx.restore();

        // Chapter 4: the drift arrow, the moment the world answers.
        if (ch === 4 && f >= 6 && s.dream) {
          var dx = X(s.st[0]), dy = Y(s.st[1]);
          ctx.strokeStyle = C.orange; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(dx, dy, 22, -s.st[2] - 2.2, -s.st[2] - 1.2); ctx.stroke();
          LA.text(ctx, "drifts left!", dx + 26, dy - 18, C.orange, "bold 11px sans-serif");
        }
        // The robot.
        var rr = Math.max(8, R(0.11));
        drawRobot(ctx, C, X(s.st[0]), Y(s.st[1]), s.st[2], rr, s.bonk > 0);
        if (s.bonk > 0) LA.text(ctx, "bonk!", X(s.st[0]), Y(s.st[1]) - rr - 8, C.orange, "bold 12px sans-serif", "center");
        if (s.inSand && (ch === 4.5 || ch === 5)) LA.text(ctx, "slip…", X(s.st[0]) + rr + 4, Y(s.st[1]) + 14, C.orange, "italic 11px sans-serif");
        // Thought cloud.
        if (thinking) {
          var tx = Math.min(X(s.st[0]) + 34, rx + side - 34), ty = Math.max(Y(s.st[1]) - 30, ry + 16);
          ctx.fillStyle = C.idle; ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
          [[tx - 22, ty + 18, 3], [tx - 14, ty + 10, 4.5]].forEach(function (b) { ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); });
          ctx.beginPath(); ctx.ellipse(tx - 6, ty - 6, 26, 12, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
          for (var b2 = 0; b2 < 5; b2++) { ctx.fillStyle = BC[b2]; ctx.beginPath(); ctx.arc(tx - 22 + b2 * 8, ty - 6 + (f + b2) % 2, 3, 0, 2 * Math.PI); ctx.fill(); }
        }
        // Night.
        var night = ch === 2 || (ch === 5 && f % 30 < 6);
        if (night) {
          ctx.fillStyle = "rgba(10, 14, 30, 0.55)";
          ctx.fillRect(rx, ry, side, side);
          ctx.fillStyle = "#f4e7a1";
          ctx.beginPath(); ctx.arc(rx + side - 34, ry + 34, 16, 0, 2 * Math.PI); ctx.fill();
          ctx.fillStyle = "rgba(10, 14, 30, 0.9)";
          ctx.beginPath(); ctx.arc(rx + side - 27, ry + 29, 14, 0, 2 * Math.PI); ctx.fill();
          ctx.fillStyle = "#f4e7a1";
          for (var st = 0; st < 14; st++) ctx.fillRect(rx + ((st * 97) % (side - 20)) + 8, ry + ((st * 53) % (side / 2)) + 8, 2, 2);
          LA.text(ctx, "night school", rx + side / 2, ry + side - 16, "#f4e7a1", "bold 13px sans-serif", "center");
        }
      }

      // ----- the cast panel -----
      var px = narrow ? 12 : rx + side + 18, py = narrow ? ry + side + 14 : ry, pw = narrow ? w - 24 : w - px - 12;
      var col2 = narrow ? (pw - 12) / 2 : pw;
      function card(x, y, cw, chh, title, active) {
        LA.cell(ctx, x, y, cw, chh, active ? C.idle : C.face, active ? C.blue : C.grid, "", C.ink);
        if (active) { ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.strokeRect(x, y, cw, chh); }
        LA.text(ctx, title, x + 8, y + 15, active ? C.blue : C.muted, "bold 11px sans-serif");
      }
      // Brains.
      var by = py, bh = 96;
      var nightNow = ch === 2 || (ch === 5 && f % 30 < 6);
      card(px, by, pw, bh, "five brains", ch === 2 || ch === 3 || nightNow);
      // Disagreement: untrained brains (before the first night) disagree most;
      // after studying N episodes it scales like 3/N (stand-in).
      var dis = ch === 1 ? 1 : ch === 2 ? 1 - 0.25 * Math.min(1, f / 30) : 0.75 * (s.spread == null ? 1 : s.spread);
      var bw = Math.min(26, (pw - 24) / 5 / 2.4);
      for (var b = 0; b < 5; b++) {
        var bx = px + 18 + bw + b * (pw - 36 - 2 * bw) / 4, byy = by + 44 + (thinkingBob(ch, f, b));
        var mood = nightNow ? (f % 8 < 4 ? "sleep" : "happy") : dis > 0.5 ? "puzzled" : "happy";
        face(ctx, C, bx, byy, bw, BC[b], mood, f);
        if (nightNow) { ctx.fillStyle = C.face; ctx.strokeStyle = C.grid; ctx.fillRect(bx - bw * 0.7, byy + bw * 0.55, bw * 1.4, bw * 0.55); ctx.strokeRect(bx - bw * 0.7, byy + bw * 0.55, bw * 1.4, bw * 0.55); }
      }
      LA.text(ctx, "disagreement", px + 8, by + bh - 9, C.muted, "10px sans-serif");
      ctx.fillStyle = C.grid; ctx.fillRect(px + 84, by + bh - 16, pw - 96, 7);
      ctx.fillStyle = C.violet; ctx.fillRect(px + 84, by + bh - 16, (pw - 96) * Math.min(1, dis), 7);

      // Diary, coach, rulebook.
      var cy = by + bh + 10, chh = narrow ? 64 : 70;
      var dX = px, cX = narrow ? px + col2 + 12 : px, cY = narrow ? cy : cy + chh + 10;
      card(dX, cy, col2, chh, "diary", ch === 1 || (ch === 4 && f >= 6) || ch === 5);
      ctx.fillStyle = C.face; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
      ctx.fillRect(dX + 12, cy + 24, 26, 32); ctx.strokeRect(dX + 12, cy + 24, 26, 32);
      for (var ln = 0; ln < 4; ln++) { ctx.beginPath(); ctx.moveTo(dX + 17, cy + 32 + ln * 6); ctx.lineTo(dX + 33, cy + 32 + ln * 6); ctx.stroke(); }
      LA.text(ctx, String(s.diary), dX + 48, cy + 44, C.ink, "bold 18px monospace");
      LA.text(ctx, "moves", dX + 48, cy + 58, C.muted, "10px sans-serif");

      var meetingNow = ch === 3 || ch === 4.5 || (ch === 5 && f % 30 >= 6);
      card(cX, cY, col2, chh, "coach", meetingNow);
      ctx.fillStyle = C.face; ctx.strokeStyle = C.ink;
      ctx.fillRect(cX + 12, cY + 24, 24, 32); ctx.strokeRect(cX + 12, cY + 24, 24, 32);
      ctx.fillStyle = C.muted; ctx.fillRect(cX + 18, cY + 21, 12, 5);
      var coachTxt = ch === 3 ? "round " + (Math.min(3, Math.floor(f / 21)) + 1) + "/4" : meetingNow ? "move " + s.move + "/70" : "waiting";
      LA.text(ctx, coachTxt, cX + 46, cY + 42, C.ink, "bold 12px sans-serif");
      LA.text(ctx, ch === 3 ? "120 plans" : meetingNow ? "4 rounds/move" : "", cX + 46, cY + 58, C.muted, "10px sans-serif");

      var kY = narrow ? cy + chh + 10 : cY + chh + 10, kW = narrow ? col2 : pw;
      var judging = ch === 3 && f % 21 >= 14;
      card(px, kY, kW, chh, "rulebook", judging);
      ctx.fillStyle = C.violetFill; ctx.strokeStyle = C.violet;
      ctx.fillRect(px + 12, kY + 24, 26, 32); ctx.strokeRect(px + 12, kY + 24, 26, 32);
      LA.text(ctx, "§", px + 25, kY + 46, C.violet, "bold 14px serif", "center");
      LA.text(ctx, judging ? "crashed " + Math.round(s.meet.rounds[Math.min(3, Math.floor(f / 21))].best.pv * 10) + "/10" : "cost, collision", px + 48, kY + 42, C.ink, judging ? "bold 12px sans-serif" : "11px sans-serif");
      LA.text(ctx, "formulas, not brains", px + 48, kY + 58, C.muted, "10px sans-serif");

      // Calendar of days.
      var calY = narrow ? kY : kY + chh + 10, calX = narrow ? px + col2 + 12 : px, calW = narrow ? col2 : pw;
      card(calX, calY, calW, chh, "days", ch === 5);
      for (var dd = 0; dd < 8; dd++) {
        var day = s.days[dd], cxp = calX + 14 + dd * (calW - 28) / 8;
        LA.text(ctx, String(dd + 1), cxp + 6, calY + 34, C.muted, "10px sans-serif", "center");
        if (day) LA.text(ctx, day.crash ? "✕" : "✓", cxp + 6, calY + 54, day.crash ? C.orange : C.green, "bold 13px sans-serif", "center");
      }
    },
  });

  function thinkingBob(ch, f, b) {
    if (ch === 3 || ch === 4.5 || ch === 5) return ((f + b * 2) % 6 < 3 ? -2 : 0);
    return 0;
  }
})();
