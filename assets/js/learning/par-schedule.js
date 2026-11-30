/*
 * Static vs dynamic scheduling as a Gantt chart. 48 jobs, laid out like the
 * repository's work_items vector: either all 20-30 us ("even"), or four sorted
 * bins of 1-25, 25-50, 50-75 and 75-100 us ("uneven"). Static hands each thread
 * one contiguous block up front; dynamic hands out chunks of two jobs to
 * whichever thread is free next. The makespan is when the last thread finishes.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-par-schedule");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 48, GRAIN = 2, RUN = 7, HOLD = 2;
  var BINS = [[1, 25], [25, 50], [50, 75], [75, 100]];

  // Small seeded generator so every reader sees the same jobs.
  function rng(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeJobs(kind) {
    var r = rng(7), jobs = [];
    for (var i = 0; i < N; i++) {
      var lo = 20, hi = 30, bin = 0;
      if (kind === "uneven") {
        bin = Math.floor(i / (N / 4));
        lo = BINS[bin][0];
        hi = BINS[bin][1];
      }
      jobs.push({ len: lo + Math.floor(r() * (hi - lo + 1)), bin: bin });
    }
    return jobs;
  }

  function schedule(jobs, T, mode) {
    var rows = [], free = [], k, i;
    for (k = 0; k < T; k++) {
      rows.push([]);
      free.push(0);
    }
    if (mode === "static") {
      for (k = 0; k < T; k++) {
        var a = Math.floor((k * N) / T), b = Math.floor(((k + 1) * N) / T), t = 0;
        for (i = a; i < b; i++) {
          rows[k].push({ job: i, start: t, end: t + jobs[i].len });
          t += jobs[i].len;
        }
        free[k] = t;
      }
    } else {
      for (i = 0; i < N; i += GRAIN) {
        var who = 0;
        for (k = 1; k < T; k++) if (free[k] < free[who]) who = k;
        for (var j = i; j < Math.min(N, i + GRAIN); j++) {
          rows[who].push({ job: j, start: free[who], end: free[who] + jobs[j].len });
          free[who] += jobs[j].len;
        }
      }
    }
    var total = jobs.reduce(function (s, j) {
      return s + j.len;
    }, 0);
    return { rows: rows, finish: free, makespan: Math.max.apply(null, free), total: total };
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return 64 + p.T * (w < 520 ? 22 : 26) + 34;
    },
    params: [
      {
        id: "kind",
        label: "job lengths",
        value: "uneven",
        choices: [
          { value: "uneven", label: "uneven: four sorted bins (1_uneven_job_length)" },
          { value: "even", label: "even: 20–30 µs each (0_even_job_length)" },
        ],
      },
      {
        id: "mode",
        label: "partitioner",
        value: "static",
        choices: [
          { value: "static", label: "static: one block per thread" },
          { value: "dynamic", label: "dynamic: next chunk to the first free thread" },
        ],
      },
      { id: "T", label: "threads", min: 2, max: 8, step: 1, value: 4 },
    ],
    init: function (p) {
      var jobs = makeJobs(p.kind);
      var st = schedule(jobs, p.T, "static"), dy = schedule(jobs, p.T, "dynamic");
      return { t: 0, jobs: jobs, sch: p.mode === "static" ? st : dy, other: p.mode === "static" ? dy : st, span: Math.max(st.makespan, dy.makespan) };
    },
    frame: function (s) {
      if (s.t > RUN + HOLD) s.t = 0;
    },
    label: function (s, p) {
      var ideal = s.sch.total / p.T;
      return "makespan " + s.sch.makespan + " µs   ideal " + ideal.toFixed(0) + " µs   efficiency " + ((100 * s.sch.total) / (p.T * s.sch.makespan)).toFixed(0) + "%";
    },
    detail: function (s, p) {
      var now = Math.min(1, (s.t || 0) / RUN) * s.span;
      var busy = 0, running = [];
      s.sch.rows.forEach(function (row, k) {
        row.forEach(function (seg) {
          busy += Math.max(0, Math.min(now, seg.end) - seg.start);
          if (seg.start <= now && now < seg.end) running.push("T" + k + ":job " + seg.job);
        });
      });
      var util = now > 0 ? (100 * busy) / (p.T * now) : 100;
      var otherName = p.mode === "static" ? "dynamic" : "static";
      return "t = " + now.toFixed(0) + " µs   threads busy " + util.toFixed(0) + "%   " + (running.length ? running.slice(0, 4).join("  ") : "all done") +
        "\nsame jobs with " + otherName + ": makespan " + s.other.makespan + " µs" +
        "   (total work " + s.sch.total + " µs over " + p.T + " threads)";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520;
      var rowH = narrow ? 22 : 26, left = narrow ? 30 : 44, right = d.w - 14, top = 30;
      var scale = (right - left) / s.span;
      var now = Math.min(1, (s.t || 0) / RUN) * s.span;
      var fills = [C.greenFill, C.blueFill, C.violetFill, C.orangeFill];
      var strokes = [C.green, C.blue, C.violet, C.orange];
      var font = narrow ? "10px sans-serif" : "11px sans-serif";
      if (p.kind === "uneven") {
        var lx = left;
        ["1–25", "25–50", "50–75", "75–100 µs"].forEach(function (name, b) {
          LA.cell(ctx, lx, 8, 10, 10, fills[b], strokes[b], "", C.ink);
          LA.text(ctx, name, lx + 14, 13, C.muted, font);
          lx += narrow ? 58 : 76;
        });
      } else {
        LA.text(ctx, "every job 20–30 µs", left, 13, C.muted, font);
      }
      s.sch.rows.forEach(function (row, k) {
        var y = top + k * rowH;
        LA.text(ctx, "T" + k, left - 6, y + rowH / 2 - 1, C.muted, font, "right");
        ctx.fillStyle = C.idle;
        ctx.fillRect(left, y + 2, right - left, rowH - 6);
        row.forEach(function (seg) {
          if (seg.start >= now) return;
          var x0 = left + seg.start * scale, x1 = left + Math.min(seg.end, now) * scale;
          var b = s.jobs[seg.job].bin;
          ctx.fillStyle = fills[b];
          ctx.fillRect(x0, y + 2, Math.max(0.5, x1 - x0), rowH - 6);
          ctx.strokeStyle = strokes[b];
          ctx.lineWidth = 0.8;
          ctx.strokeRect(x0 + 0.4, y + 2.4, Math.max(0.5, x1 - x0 - 0.8), rowH - 6.8);
        });
      });
      var bottom = top + p.T * rowH;
      // Ideal finish (total / T) and the actual makespan.
      var ideal = s.sch.total / p.T;
      var xi = left + ideal * scale, xm = left + s.sch.makespan * scale;
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(xi, top - 2);
      ctx.lineTo(xi, bottom + 4);
      ctx.stroke();
      ctx.setLineDash([]);
      LA.text(ctx, "ideal", xi, bottom + 14, C.green, font, "center");
      if (now >= s.sch.makespan) {
        ctx.strokeStyle = C.orange;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(xm, top - 2);
        ctx.lineTo(xm, bottom + 4);
        ctx.stroke();
        LA.text(ctx, "makespan", Math.min(xm, right - 30), bottom + 28, C.orange, font, "center");
      }
      // Time cursor.
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left + now * scale, top - 4);
      ctx.lineTo(left + now * scale, bottom);
      ctx.stroke();
    },
  });
})();
