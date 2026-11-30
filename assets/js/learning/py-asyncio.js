/*
 * f_async.py's count_up and cound_down coroutines on a timeline. Each one
 * sleeps for a second before every print. Run one after the other they take
 * 10 s; under asyncio.gather the event loop switches to whichever coroutine's
 * sleep has finished, the waits overlap, and the whole thing takes 5 s.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-py-async");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  function events(mode) {
    // Each print: { t, lane, text }.
    var ev = [];
    for (var i = 1; i <= 5; i++) {
      var tu = mode === "gather" ? i : i;
      var td = mode === "gather" ? i : 5 + i;
      ev.push({ t: tu, lane: 0, text: "Counting up: " + i });
      ev.push({ t: td, lane: 1, text: "Counting down: " + (6 - i) });
    }
    ev.sort(function (a, b) {
      return a.t - b.t || a.lane - b.lane;
    });
    return ev;
  }

  LA.create({
    el: host,
    fps: 4,
    height: function (p, w) {
      return w < 520 ? 230 : 210;
    },
    params: [
      {
        id: "mode",
        label: "main() runs",
        value: "gather",
        choices: [
          { value: "gather", label: "await asyncio.gather(count_up(), cound_down())" },
          { value: "seq", label: "await count_up(); await cound_down()" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    done: function (s, p) {
      return s.t >= (p.mode === "gather" ? 5 : 10);
    },
    step: function (s) {
      s.t = Math.round((s.t + 0.25) * 100) / 100;
    },
    label: function (s, p) {
      return "clock " + s.t.toFixed(2) + " s" + (s.t >= (p.mode === "gather" ? 5 : 10) ? "   finished: " + (p.mode === "gather" ? "5" : "10") + " s in total" : "");
    },
    detail: function (s, p) {
      var printed = events(p.mode).filter(function (e) {
        return e.t <= s.t + 1e-9;
      });
      var last = printed.slice(-4).map(function (e) {
        return e.t.toFixed(2) + " s  " + e.text;
      });
      return last.length ? last.join("\n") : "(nothing printed yet: both coroutines are inside asyncio.sleep(1))";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520;
      var left = narrow ? 78 : 120, right = d.w - 16;
      var top = 28, laneH = 40;
      var T = 10;
      function X(t) {
        return left + (t / T) * (right - left);
      }
      var lanes = [narrow ? "count_up" : "count_up()", narrow ? "cound_down" : "cound_down()"];
      // Axis.
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (var k = 0; k <= T; k++) {
        ctx.beginPath();
        ctx.moveTo(X(k) + 0.5, top - 6);
        ctx.lineTo(X(k) + 0.5, top + 2 * laneH + 34);
        ctx.stroke();
        if (!narrow || k % 2 === 0) LA.text(ctx, k + " s", X(k), top + 2 * laneH + 44, C.muted, "10px sans-serif", "center");
      }
      lanes.forEach(function (name, lane) {
        var y = top + lane * laneH;
        LA.text(ctx, name, 6, y + 13, C.ink, narrow ? "10px monospace" : "12px monospace");
        var start = p.mode === "gather" ? 0 : lane * 5;
        for (var i = 0; i < 5; i++) {
          var a = start + i, b = a + 1;
          var vis = Math.min(b, s.t) - a;
          // Pending sleep outline.
          LA.cell(ctx, X(a) + 1, y + 2, X(b) - X(a) - 3, 22, C.idle, C.grid, "", C.ink);
          if (vis > 0) {
            LA.cell(ctx, X(a) + 1, y + 2, (X(b) - X(a) - 3) * Math.min(1, vis), 22, lane ? C.violetFill : C.blueFill, lane ? C.violet : C.blue, "", C.ink);
          }
          if (s.t >= b - 1e-9) {
            ctx.fillStyle = lane ? C.violet : C.blue;
            ctx.beginPath();
            ctx.arc(X(b) - 2, y + 13, 4.5, 0, Math.PI * 2);
            ctx.fill();
            if (!narrow) LA.text(ctx, String(lane ? 5 - i : i + 1), X(b) - 10, y + 13, C.ink, "10px sans-serif", "right");
          }
        }
      });
      // Event loop lane: a tick wherever a coroutine resumes.
      var y2 = top + 2 * laneH + 6;
      LA.text(ctx, narrow ? "loop" : "event loop", 6, y2 + 8, C.muted, narrow ? "10px monospace" : "12px monospace");
      events(p.mode).forEach(function (e) {
        if (e.t > s.t + 1e-9) return;
        ctx.fillStyle = C.orange;
        ctx.fillRect(X(e.t) - 3, y2 + (e.lane ? 8 : 0), 3, 8);
      });
      // Now line.
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(X(s.t), top - 10);
      ctx.lineTo(X(s.t), top + 2 * laneH + 34);
      ctx.stroke();
      LA.text(ctx, "bars: awaiting asyncio.sleep(1)    dots: print", left, 12, C.muted, "10px sans-serif");
    },
  });
})();
