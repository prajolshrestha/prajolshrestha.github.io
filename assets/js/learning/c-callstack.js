/*
 * factorial.c's recursion on the call stack: one frame per call going down,
 * then the multiplications on the way back up. Results are computed in a
 * 32-bit int exactly as the C program does, so from 13! on the value wraps.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-c-callstack");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var INT_MAX = 2147483647;
  function trueFact(n) {
    var r = BigInt(1);
    for (var k = 2; k <= n; k++) r *= BigInt(k);
    return r;
  }
  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  LA.create({
    el: host,
    fps: 2,
    height: function (p, w) {
      return 60 + (p.n + 1) * 22 + 10;
    },
    params: [{ id: "n", label: "n", min: 1, max: 15, step: 1, value: 13 }],
    init: function (p) {
      // phase "down": frames 0..depth pushed; phase "up": results filled from the bottom.
      return { depth: 0, up: -1, vals: [] };
    },
    done: function (s, p) {
      return s.up >= p.n;
    },
    step: function (s, p) {
      if (s.depth < p.n) {
        s.depth++;
        return;
      }
      if (s.up < p.n) {
        s.up++;
        var k = s.up; // the frame for factorial(k) returns
        s.vals[k] = k === 0 ? 1 : Math.imul(k, s.vals[k - 1]);
      }
    },
    label: function (s, p) {
      if (s.up < 0) return "calling down: factorial(" + (p.n - s.depth) + ") is the newest frame, " + (s.depth + 1) + " frames on the stack";
      return "returning: factorial(" + s.up + ") = " + fmt(s.vals[s.up]);
    },
    detail: function (s, p) {
      if (s.up < 0) return "each call waits for factorial(n - 1) before it can multiply, so every frame stays on the stack\nfactorial(0) hits the base case and returns 1 without recursing";
      var k = s.up, v = s.vals[k], t = trueFact(k);
      if (k === 0) return "base case: factorial(0) returns 1";
      var line = "factorial(" + k + ") = " + k + " × " + fmt(s.vals[k - 1]);
      if (t > BigInt(INT_MAX)) return line + " = " + fmt(t) + " mathematically,\nbut that exceeds INT_MAX = 2,147,483,647, so the 32-bit int holds " + fmt(v) + " (signed overflow: undefined behaviour in C; on x86 it wraps)";
      return line + " = " + fmt(v) + "   (fits: INT_MAX is 2,147,483,647)";
    },
    draw: function (ctx, s, p, C, d) {
      var x0 = 12, y0 = 30, rh = 22;
      var fw = Math.min(420, d.w - 24);
      LA.text(ctx, "call stack (grows downward)", x0, 14, C.muted, "11px sans-serif");
      for (var k = 0; k <= s.depth; k++) {
        var arg = p.n - k; // frame k is factorial(n - k)
        var returned = s.up >= arg;
        var active = s.up < 0 ? k === s.depth : arg === s.up;
        var v = returned ? s.vals[arg] : null;
        var bad = returned && trueFact(arg) > BigInt(INT_MAX);
        var fill = active ? C.orangeFill : returned ? (bad ? C.idle : C.greenFill) : C.blueFill;
        var stroke = active ? C.orange : returned ? (bad ? C.orange : C.green) : C.blue;
        if (returned && s.up > arg) {
          fill = C.face;
          stroke = C.grid;
        }
        LA.cell(ctx, x0, y0 + k * rh, fw, rh - 3, fill, stroke, "", C.ink);
        LA.text(ctx, "factorial(" + arg + ")", x0 + 8, y0 + k * rh + (rh - 3) / 2, s.up > arg ? C.muted : C.ink, "12px monospace");
        var right = returned ? "returns " + fmt(v) + (bad ? "  ⚠ overflow" : "") : arg === 0 ? "base case" : "waiting for factorial(" + (arg - 1) + ")";
        LA.text(ctx, right, x0 + fw - 8, y0 + k * rh + (rh - 3) / 2, bad ? C.orange : C.muted, "11px monospace", "right");
      }
    },
  });
})();
