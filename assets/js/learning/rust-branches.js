/*
 * control_flow/src/main.rs's if / else if chain, evaluated one condition at a
 * time. Conditions are checked top to bottom and the first true one wins, so
 * the order matters: 12 is divisible by 4, 3 and 2, but only "by 4" prints.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-rust-branches");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var ARMS = [
    { code: "if test % 4 == 0", d: 4, out: "Test is divisible by 4!" },
    { code: "} else if test % 3 == 0 {", d: 3, out: "Test is divisible by 3!" },
    { code: "} else if test % 2 == 0 {", d: 2, out: "Test is divisible by 2!" },
    { code: "} else {", d: 0, out: "Test is not divisible by 4,3,2!" },
  ];

  function winner(test) {
    for (var i = 0; i < 3; i++) if (test % ARMS[i].d === 0) return i;
    return 3;
  }

  LA.create({
    el: host,
    fps: 1.3,
    height: function (p, w) {
      return w < 520 ? 210 : 200;
    },
    params: [{ id: "test", label: "let test =", min: 1, max: 24, step: 1, value: 6 }],
    init: function () {
      return { i: -1 };
    },
    done: function (s, p) {
      return s.i >= winner(p.test);
    },
    step: function (s) {
      s.i++;
    },
    label: function (s, p) {
      var w = winner(p.test);
      return s.i >= w ? "prints: " + ARMS[w].out : "checking the conditions in order…";
    },
    detail: function (s, p) {
      var lines = [];
      for (var k = 0; k <= Math.min(s.i, 2); k++) {
        var r = p.test % ARMS[k].d;
        lines.push(p.test + " % " + ARMS[k].d + " = " + r + "  →  " + (r === 0 ? "true: run this arm, skip the rest" : "false"));
      }
      if (s.i >= 3) lines.push("no condition was true → else arm");
      return lines.length ? lines.join("\n") : "conditions must be bool: `if test` alone would not compile";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520;
      var font = narrow ? "11px monospace" : "13px monospace";
      var x = 14, y0 = 20, lh = narrow ? 40 : 38;
      var bw = d.w - 28;
      var w = winner(p.test);
      ARMS.forEach(function (a, k) {
        var y = y0 + k * lh;
        var evaluated = k <= s.i && k < 3;
        var isWin = s.i >= w && k === w;
        var fill = isWin ? C.greenFill : evaluated ? C.idle : C.face;
        var stroke = isWin ? C.green : k === s.i ? C.orange : C.grid;
        LA.cell(ctx, x, y, bw, lh - 8, fill, stroke, "", C.ink);
        LA.text(ctx, a.code.replace(/^\} /, ""), x + 10, y + (lh - 8) / 2, C.ink, font);
        var tag = "";
        if (k < 3 && k <= s.i) tag = p.test % a.d === 0 ? "true" : "false";
        if (isWin) tag = (k < 3 ? "true → " : "") + (narrow ? "runs" : "println!(\"" + a.out + "\")");
        if (tag) LA.text(ctx, tag, x + bw - 10, y + (lh - 8) / 2, isWin ? C.green : C.muted, narrow ? "10px sans-serif" : "12px sans-serif", "right");
      });
    },
  });
})();
