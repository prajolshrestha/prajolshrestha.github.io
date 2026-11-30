/*
 * Two threads each add 1 to a shared counter, as in 35atomic.cpp but with a
 * small loop. A plain `counter += 1` is three steps — load, add, store — and
 * the scheduler may interleave them, so increments get lost. std::atomic
 * makes the read-modify-write one indivisible step (lock add on x86).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cpp-race");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var PER = 6;

  function rng(seed) {
    var x = seed >>> 0;
    return function () {
      x = (x * 1664525 + 1013904223) >>> 0;
      return x / 4294967296;
    };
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
        label: "counter",
        value: "int",
        choices: [
          { value: "int", label: "int counter (data race)" },
          { value: "atomic", label: "std::atomic<int> counter" },
        ],
      },
      { id: "seed", label: "scheduler seed", min: 1, max: 9, step: 1, value: 3 },
    ],
    init: function (p) {
      return {
        mem: 0,
        r: rng(p.seed * 7919),
        th: [{ done: 0, phase: 0, reg: 0 }, { done: 0, phase: 0, reg: 0 }],
        last: -1,
        msg: "",
        lost: 0,
      };
    },
    done: function (s) {
      return s.th[0].done >= PER && s.th[1].done >= PER;
    },
    step: function (s, p) {
      var live = [0, 1].filter(function (k) {
        return s.th[k].done < PER;
      });
      if (!live.length) return;
      var k = live.length === 1 ? live[0] : s.r() < 0.5 ? 0 : 1;
      var t = s.th[k];
      s.last = k;
      if (p.kind === "atomic") {
        s.mem += 1;
        t.done++;
        s.msg = "T" + (k + 1) + ": atomic fetch_add → counter = " + s.mem;
        return;
      }
      if (t.phase === 0) {
        t.reg = s.mem;
        t.phase = 1;
        s.msg = "T" + (k + 1) + ": load counter (" + s.mem + ") into its register";
      } else if (t.phase === 1) {
        t.reg += 1;
        t.phase = 2;
        s.msg = "T" + (k + 1) + ": add 1 in its register → " + t.reg;
      } else {
        var before = s.mem;
        s.mem = t.reg;
        t.phase = 0;
        t.done++;
        var lostNow = s.th[0].done + s.th[1].done - s.mem;
        s.msg = t.reg <= before
          ? "T" + (k + 1) + ": store " + t.reg + " over " + before + " — it loaded a stale value; " + (lostNow - s.lost) + " increment" + (lostNow - s.lost === 1 ? "" : "s") + " lost"
          : "T" + (k + 1) + ": store " + t.reg + " to counter";
        s.lost = lostNow;
      }
    },
    label: function (s, p) {
      var expect = 2 * PER;
      return "counter = " + s.mem + "   (increments completed " + (s.th[0].done + s.th[1].done) + " of " + expect + ", lost " + s.lost + ")";
    },
    detail: function (s, p) {
      if (s.last < 0) return p.kind === "atomic" ? "counter += 1 on std::atomic<int> is one indivisible read-modify-write" : "counter += 1 on a plain int compiles to load → add → store; another thread can run in between";
      return s.msg;
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520;
      var memW = narrow ? 110 : 150, memX = (d.w - memW) / 2, memY = 20;
      LA.cell(ctx, memX, memY, memW, 44, C.blueFill, C.blue, "", C.ink);
      LA.text(ctx, "counter", memX + memW / 2, memY + 13, C.muted, "11px sans-serif", "center");
      LA.text(ctx, String(s.mem), memX + memW / 2, memY + 31, C.ink, "bold 16px sans-serif", "center");
      var tw = narrow ? (d.w - 36) / 2 : 220;
      [0, 1].forEach(function (k) {
        var t = s.th[k];
        var x = k === 0 ? 12 : d.w - 12 - tw, y = 100;
        var hot = s.last === k;
        LA.cell(ctx, x, y, tw, 74, hot ? C.orangeFill : C.face, hot ? C.orange : C.grid, "", C.ink);
        LA.text(ctx, "thread T" + (k + 1), x + 8, y + 13, C.ink, "bold 12px sans-serif");
        LA.text(ctx, "done " + t.done + " / " + PER, x + tw - 8, y + 13, C.muted, "11px sans-serif", "right");
        if (p.kind === "atomic") {
          LA.text(ctx, "fetch_add(1)", x + 8, y + 40, C.ink, "12px monospace");
        } else {
          var steps = ["load", "add", "store"];
          var sw = (tw - 16) / 3;
          steps.forEach(function (nm, j) {
            var active = hot && ((t.phase === 1 && j === 0) || (t.phase === 2 && j === 1) || (t.phase === 0 && j === 2));
            LA.cell(ctx, x + 8 + j * sw, y + 26, sw - 4, 20, active ? C.orange : C.idle, active ? C.orange : C.grid, nm, active ? C.face : C.ink, "11px sans-serif");
          });
          LA.text(ctx, "register: " + (t.phase === 0 ? "—" : t.reg), x + 8, y + 60, C.muted, "11px monospace");
        }
        // link to memory
        ctx.strokeStyle = hot ? C.orange : C.grid;
        ctx.lineWidth = hot ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(x + tw / 2, y);
        ctx.lineTo(memX + memW / 2 + (k === 0 ? -20 : 20), memY + 44);
        ctx.stroke();
      });
    },
  });
})();
