/*
 * std::vector<int> growing by push_back, as libstdc++ does it: when size ==
 * capacity, allocate a block twice as large, move every element across, free
 * the old block. Capacities 1, 2, 4, 8, 16 were measured with g++ 13.
 * With reserve(16) up front there is never a reallocation.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cpp-vector");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 17;
  var BASE = [0x55a0c2e0, 0x55a0c310, 0x55a0c330, 0x55a0c360, 0x55a0c3a0, 0x55a0c3f0, 0x55a0c460];

  function events(reserve) {
    var ev = [], cap = reserve, size = 0, blocks = reserve ? 1 : 0, moved = 0;
    if (reserve) ev.push({ kind: "reserve", cap: cap, size: 0, block: 0, moved: 0 });
    for (var i = 1; i <= N; i++) {
      if (size === cap) {
        var nc = cap === 0 ? 1 : cap * 2;
        moved += size;
        ev.push({ kind: "realloc", oldCap: cap, cap: nc, size: size, block: blocks, moved: moved, value: i });
        blocks++;
        cap = nc;
      }
      size++;
      ev.push({ kind: "push", cap: cap, size: size, block: blocks - 1, moved: moved, value: i });
    }
    return ev;
  }

  function hex(n) {
    return "0x" + n.toString(16);
  }

  LA.create({
    el: host,
    fps: 1.6,
    height: function (p, w) {
      return w < 520 ? 250 : 230;
    },
    params: [
      {
        id: "reserve",
        label: "before the loop",
        value: "0",
        choices: [
          { value: "0", label: "nothing (start empty)" },
          { value: "32", label: "my_vector.reserve(32)" },
        ],
      },
    ],
    init: function (p) {
      return { ev: events(Number(p.reserve)), i: -1 };
    },
    done: function (s) {
      return s.i >= s.ev.length - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s) {
      if (s.i < 0) return "size 0, capacity 0";
      var e = s.ev[s.i];
      return "size " + e.size + ", capacity " + e.cap + "   ·   elements moved by reallocations so far: " + e.moved;
    },
    detail: function (s) {
      if (s.i < 0) return "push_back(1) … push_back(" + N + ")";
      var e = s.ev[s.i];
      if (e.kind === "reserve") return "reserve(32): one allocation of 32 ints = 128 bytes at " + hex(BASE[0]) + "\nno push_back below will ever need to reallocate";
      if (e.kind === "realloc")
        return "push_back(" + e.value + "): size " + e.size + " == capacity " + e.oldCap + " → allocate " + e.cap + " ints at " + hex(BASE[e.block]) +
          ", move " + e.size + " element" + (e.size === 1 ? "" : "s") + ", free the old block" +
          "\nevery pointer, reference or iterator into the old block is now dangling";
      return "push_back(" + e.value + "): write into slot " + (e.size - 1) + " — no allocation, O(1)";
    },
    draw: function (ctx, s, p, C, d) {
      var e = s.i >= 0 ? s.ev[s.i] : { kind: "none", cap: 0, size: 0, block: -1 };
      var perRow = d.w < 520 ? 16 : 32;
      var cw = Math.min(26, (d.w - 30) / perRow);
      var x0 = 15;
      function drawBlock(y, cap, filled, addr, fill, stroke, title) {
        LA.text(ctx, title + "  " + addr, x0, y - 10, C.muted, "11px sans-serif");
        for (var k = 0; k < cap; k++) {
          var r = Math.floor(k / perRow), c = k % perRow;
          LA.cell(ctx, x0 + c * cw, y + r * (cw + 2), cw - 3, cw - 3,
            k < filled ? fill : C.face, k < filled ? stroke : C.grid, k < filled ? k + 1 : "", C.ink, cw > 22 ? "11px sans-serif" : "9px sans-serif");
        }
        return Math.ceil(cap / perRow) * (cw + 2);
      }
      if (e.kind === "none") {
        LA.text(ctx, "empty vector: no heap block yet (data() == nullptr)", x0, 40, C.muted, "12px sans-serif");
        return;
      }
      var y = 34;
      if (e.kind === "realloc" && e.oldCap > 0) {
        var hOld = drawBlock(y, e.oldCap, e.size, hex(BASE[e.block - 1]), C.idle, C.grid, "old block (freed)");
        ctx.strokeStyle = C.orange;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x0 + 6, y + hOld + 2);
        ctx.lineTo(x0 + 6, y + hOld + 16);
        ctx.stroke();
        LA.text(ctx, "move " + e.size + " → new block", x0 + 14, y + hOld + 10, C.orange, "11px sans-serif");
        y += hOld + 36;
        drawBlock(y, e.cap, e.size, hex(BASE[e.block]), C.orangeFill, C.orange, "new block, capacity " + e.cap);
      } else {
        drawBlock(y, e.cap, e.size, hex(BASE[e.kind === "reserve" ? 0 : e.block]), C.blueFill, C.blue, "heap block, capacity " + e.cap);
        if (e.kind === "push") {
          var k = e.size - 1, r = Math.floor(k / perRow), c = k % perRow;
          ctx.strokeStyle = C.green;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x0 + c * cw - 1, y + r * (cw + 2) - 1, cw - 1, cw - 1);
        }
      }
    },
  });
})();
