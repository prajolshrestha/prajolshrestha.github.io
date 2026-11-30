/*
 * Stepping through loops/src/main.rs: `loop` with a break, `while`, a `for`
 * over an array iterator and a `for` over the half-open range 1..6. The
 * highlighted line is the one about to run; the panel shows id and the output.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-rust-loops");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var CODE = [
    "let mut id = 0;",
    "loop {",
    "    if id == 10 { break; }",
    "    id += 1;",
    "}",
    "while id != 0 {",
    "    id -= 1;",
    "}",
    "for element in array.iter() { println!(…) }",
    "for number in 1..6 { println!(…) }",
  ];

  // Precompute the execution trace: { line, id, out }.
  var TRACE = (function () {
    var t = [], id = 0, out = [];
    function push(line, msg) {
      if (msg) out = out.concat([msg]);
      t.push({ line: line, id: id, out: out });
    }
    push(0);
    for (;;) {
      push(1);
      push(2);
      if (id === 10) break;
      id += 1;
      push(3);
    }
    push(4, "The value of id is " + id);
    while (true) {
      push(5);
      if (id === 0) break;
      id -= 1;
      push(6);
    }
    push(7, "The value of id is " + id);
    [1, 2, 3, 4, 5].forEach(function (e) {
      push(8, "Element from array: " + e);
    });
    for (var n = 1; n < 6; n++) push(9, "Number from range: " + n);
    return t;
  })();

  LA.create({
    el: host,
    fps: 5,
    height: function (p, w) {
      return w < 520 ? 380 : 260;
    },
    init: function () {
      return { k: 0 };
    },
    done: function (s) {
      return s.k >= TRACE.length - 1;
    },
    step: function (s) {
      s.k++;
    },
    label: function (s) {
      return "step " + (s.k + 1) + " of " + TRACE.length + "   id = " + TRACE[s.k].id;
    },
    detail: function (s) {
      var line = TRACE[s.k].line;
      if (line === 2) return "id == 10 is " + (TRACE[s.k].id === 10) + (TRACE[s.k].id === 10 ? ": break leaves the loop" : ": keep going");
      if (line === 5) return "id != 0 is " + (TRACE[s.k].id !== 0);
      if (line === 9) return "1..6 is half-open: it yields 1, 2, 3, 4, 5 and never 6";
      if (line === 8) return "array.iter() borrows each element in turn; the array itself is untouched";
      return "loop repeats until break; while checks its condition before each pass";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520;
      var font = narrow ? "10px monospace" : "12px monospace";
      var lh = narrow ? 19 : 21;
      var cx = 10, cy = 14;
      var cur = TRACE[s.k];
      CODE.forEach(function (line, i) {
        var y = cy + i * lh;
        if (i === cur.line) {
          LA.cell(ctx, cx - 4, y - 2, (narrow ? d.w - 12 : d.w * 0.56) , lh - 2, C.orangeFill, C.orange, "", C.ink);
        }
        LA.text(ctx, line, cx, y + lh / 2 - 1, i === cur.line ? C.ink : C.muted, font);
      });
      // Variable panel and console.
      var px = narrow ? 10 : d.w * 0.6 + 6, py = narrow ? cy + CODE.length * lh + 14 : cy;
      var pw = narrow ? d.w - 20 : d.w - px - 10;
      LA.text(ctx, "id", px, py + 8, C.muted, "11px sans-serif");
      for (var k = 0; k < 10; k++) {
        LA.cell(ctx, px + 22 + k * ((pw - 26) / 10), py, (pw - 26) / 10 - 3, 16, k < cur.id ? C.blue : C.idle, k < cur.id ? C.blue : C.grid, "", C.ink);
      }
      LA.text(ctx, String(cur.id), px + pw, py + 26, C.blue, "bold 12px sans-serif", "right");
      LA.text(ctx, "output", px, py + 44, C.muted, "11px sans-serif");
      var shown = cur.out.slice(-5);
      shown.forEach(function (o, i) {
        LA.text(ctx, o, px, py + 62 + i * 17, i === shown.length - 1 ? C.ink : C.muted, font);
      });
    },
  });
})();
