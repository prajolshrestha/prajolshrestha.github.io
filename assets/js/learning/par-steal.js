/*
 * Work stealing, the idea behind TBB's default partitioner. One thread starts
 * with the whole range and splits it in half again and again, keeping the left
 * half and pushing the right half onto its own deque. An idle thread steals the
 * oldest (largest) piece from another thread's deque and splits that in turn.
 * Each step advances to the next moment a thread finishes a job.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-par-steal");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 64, T = 4;

  function lengths(kind) {
    var out = [];
    for (var i = 0; i < N; i++) {
      // Deterministic stand-ins for the repository's bins: rising with i.
      var bin = Math.floor(i / (N / 4));
      out.push(kind === "uneven" ? 12 + 25 * bin + ((i * 37) % 13) : 25 + ((i * 37) % 6));
    }
    return out;
  }

  function size(r) {
    return r[1] - r[0];
  }

  // Split [a, b) until it is no larger than the grain: keep the left part,
  // push each right half onto this thread's deque (newest at the end).
  function splitDown(th, r, grain, log) {
    grain = Number(grain);
    while (size(r) > grain) {
      var mid = r[0] + Math.floor(size(r) / 2);
      th.deque.push([mid, r[1]]);
      r = [r[0], mid];
    }
    th.cur = r;
    th.next = r[0];
    return log;
  }

  function init(p) {
    var len = lengths(p.kind);
    var ths = [];
    for (var k = 0; k < T; k++) ths.push({ deque: [], cur: null, next: 0, busyUntil: 0, job: -1, done: 0 });
    var owner = [];
    for (var i = 0; i < N; i++) owner.push(-1);
    var s = { len: len, ths: ths, owner: owner, now: 0, log: "thread 0 starts with [0, " + N + ") and splits it", steals: 0, finished: false };
    splitDown(ths[0], [0, N], p.grain);
    // Everyone else steals immediately.
    for (var t = 1; t < T; t++) acquire(s, t, p);
    for (var u = 0; u < T; u++) startNext(s, u, p);
    return s;
  }

  // Give thread t something to do: its own newest piece, else steal the oldest
  // piece from the thread whose oldest piece is largest.
  function acquire(s, t, p) {
    var th = s.ths[t];
    if (th.deque.length) {
      splitDown(th, th.deque.pop(), p.grain);
      return true;
    }
    var victim = -1;
    for (var v = 0; v < T; v++) {
      if (v === t || !s.ths[v].deque.length) continue;
      if (victim < 0 || size(s.ths[v].deque[0]) > size(s.ths[victim].deque[0])) victim = v;
    }
    if (victim < 0) return false;
    var piece = s.ths[victim].deque.shift();
    s.steals++;
    s.log = "thread " + t + " steals [" + piece[0] + ", " + piece[1] + ") from thread " + victim;
    splitDown(th, piece, p.grain);
    return true;
  }

  function startNext(s, t, p) {
    var th = s.ths[t];
    if (!th.cur || th.next >= th.cur[1]) {
      th.cur = null;
      if (!acquire(s, t, p)) {
        th.job = -1;
        return;
      }
    }
    th.job = th.next++;
    s.owner[th.job] = t;
    th.busyUntil = s.now + s.len[th.job];
  }

  LA.create({
    el: host,
    fps: 3,
    height: function (p, w) {
      return w < 520 ? 250 : 220;
    },
    params: [
      {
        id: "kind",
        label: "job lengths",
        value: "uneven",
        choices: [
          { value: "uneven", label: "uneven: later jobs longer" },
          { value: "even", label: "even" },
        ],
      },
      {
        id: "grain",
        label: "grain size",
        value: "4",
        choices: [
          { value: "1", label: "1 job" },
          { value: "2", label: "2 jobs" },
          { value: "4", label: "4 jobs" },
          { value: "8", label: "8 jobs" },
        ],
      },
    ],
    init: init,
    done: function (s) {
      return s.finished;
    },
    step: function (s, p) {
      var t = -1;
      for (var k = 0; k < T; k++) if (s.ths[k].job >= 0 && (t < 0 || s.ths[k].busyUntil < s.ths[t].busyUntil)) t = k;
      if (t < 0) {
        s.finished = true;
        return;
      }
      s.now = s.ths[t].busyUntil;
      s.ths[t].done += 1;
      s.ths[t].job = -1;
      var before = s.steals;
      startNext(s, t, p);
      if (s.steals === before && s.ths[t].job >= 0) s.log = "thread " + t + " finishes a job, takes job " + s.ths[t].job;
      // Threads that were idle may now find something to steal.
      for (var u = 0; u < T; u++) if (s.ths[u].job < 0 && u !== t) startNext(s, u, p);
      if (s.ths.every(function (th) { return th.job < 0; })) s.finished = true;
    },
    label: function (s) {
      var counts = s.ths.map(function (th) {
        return th.done;
      });
      return "t = " + s.now + " µs   steals so far: " + s.steals + "   jobs done per thread: " + counts.join(" / ");
    },
    detail: function (s) {
      return s.log + "\n" + s.ths.map(function (th, k) {
        return "T" + k + " deque: " + (th.deque.length ? th.deque.map(function (r) { return "[" + r[0] + "," + r[1] + ")"; }).join(" ") : "—");
      }).join("   ");
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520;
      var cols = narrow ? 32 : 64, rows = N / cols;
      var cw = Math.min(14, (d.w - 24) / cols), ch = narrow ? 18 : 22;
      var x0 = (d.w - cols * cw) / 2, y0 = 30;
      var fills = [C.blueFill, C.orangeFill, C.greenFill, C.violetFill];
      var strokes = [C.blue, C.orange, C.green, C.violet];
      var font = narrow ? "10px sans-serif" : "11px sans-serif";
      LA.text(ctx, "the 64 work items, coloured by the thread that ran them (taller bar = longer job)", x0, 14, C.muted, font);
      var maxLen = Math.max.apply(null, s.len);
      for (var i = 0; i < N; i++) {
        var r = Math.floor(i / cols), c = i % cols;
        var x = x0 + c * cw, y = y0 + r * (ch + 8);
        var o = s.owner[i];
        var running = o >= 0 && s.ths[o].job === i;
        var hh = Math.max(3, (ch * s.len[i]) / maxLen);
        ctx.fillStyle = C.idle;
        ctx.fillRect(x + 0.5, y, cw - 1, ch);
        if (o >= 0) {
          ctx.fillStyle = running ? strokes[o] : fills[o];
          ctx.fillRect(x + 0.5, y + ch - hh, cw - 1, hh);
        }
      }
      // Per-thread lanes: what range each one is working through.
      var ly = y0 + rows * (ch + 8) + 10;
      var laneH = narrow ? 22 : 24;
      s.ths.forEach(function (th, k) {
        var y = ly + k * laneH;
        LA.cell(ctx, 8, y, 30, laneH - 5, fills[k], strokes[k], "T" + k, C.ink, font);
        var txt = th.job >= 0 ? "job " + th.job + " of [" + th.cur[0] + ", " + th.cur[1] + ")" : "idle";
        LA.text(ctx, txt, 46, y + (laneH - 5) / 2, th.job >= 0 ? C.ink : C.muted, font);
        // Deque pieces as small proportional bars.
        var bx = narrow ? 170 : 220;
        th.deque.forEach(function (piece) {
          var w = Math.max(4, ((d.w - bx - 12) * size(piece)) / N);
          LA.cell(ctx, bx, y + 2, w - 2, laneH - 9, C.face, strokes[k], "", C.ink);
          bx += w;
        });
      });
    },
  });
})();
