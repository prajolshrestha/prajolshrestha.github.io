/*
 * File descriptors and redirection. Every process starts with fd 0 (stdin),
 * 1 (stdout) and 2 (stderr). Bash applies redirections left to right, each
 * one rewiring a single fd, so `> f 2>&1` and `2>&1 > f` are different.
 * The command f prints "out" to stdout and "err" to stderr.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-bash-redirect");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  // Each redirection: [text, fd, target] where target "&1" copies fd 1's target.
  var CMDS = {
    a: { cmd: "f > out.txt 2>&1", ops: [["> out.txt", 1, "out.txt"], ["2>&1", 2, "&1"]] },
    b: { cmd: "f 2>&1 > out.txt", ops: [["2>&1", 2, "&1"], ["> out.txt", 1, "out.txt"]] },
    c: { cmd: "f 2> /dev/null", ops: [["2> /dev/null", 2, "/dev/null"]] },
    d: { cmd: "f | tr a-z A-Z", ops: [["|", 1, "pipe → tr"]] },
    e: { cmd: "f &> out.txt", ops: [["&> out.txt (stdout)", 1, "out.txt"], ["&> out.txt (stderr)", 2, "out.txt"]] },
    g: { cmd: "read num < file.txt", ops: [["< file.txt", 0, "file.txt"]] },
  };
  var TARGETS = ["keyboard", "terminal", "out.txt", "/dev/null", "pipe → tr", "file.txt"];

  function table(c, k) {
    var t = { 0: "keyboard", 1: "terminal", 2: "terminal" };
    for (var i = 0; i < Math.min(k, c.ops.length); i++) {
      var op = c.ops[i];
      t[op[1]] = op[2] === "&1" ? t[1] : op[2];
    }
    return t;
  }

  LA.create({
    el: host,
    fps: 0.9,
    height: function (p, w) {
      return w < 520 ? 250 : 230;
    },
    params: [
      {
        id: "c",
        label: "command",
        value: "a",
        choices: Object.keys(CMDS).map(function (k) {
          return { value: k, label: CMDS[k].cmd };
        }),
      },
    ],
    init: function () {
      return { k: 0 };
    },
    done: function (s, p) {
      return s.k >= CMDS[p.c].ops.length + 1;
    },
    step: function (s) {
      s.k++;
    },
    label: function (s, p) {
      var c = CMDS[p.c];
      if (s.k === 0) return "$ " + c.cmd + "   — every process starts wired to the terminal";
      if (s.k <= c.ops.length) return "apply " + c.ops[s.k - 1][0] + ": rewires fd " + c.ops[s.k - 1][1];
      return "run the command with the final wiring";
    },
    detail: function (s, p) {
      var c = CMDS[p.c], t = table(c, s.k);
      var base = "fd 0 → " + t[0] + "    fd 1 → " + t[1] + "    fd 2 → " + t[2];
      if (s.k <= c.ops.length || p.c === "g") return base + (p.c === "g" && s.k > c.ops.length ? "\nread takes its line from file.txt instead of the keyboard" : "");
      var term = [], file = [];
      if (t[1] === "terminal") term.push("out");
      if (t[2] === "terminal") term.push("err");
      if (t[1] === "out.txt") file.push("out");
      if (t[2] === "out.txt") file.push("err");
      var piped = t[1] === "pipe → tr" ? "OUT (upper-cased by tr)" : "";
      return base + "\nterminal shows: " + (term.concat(piped ? [piped] : []).join(", ") || "nothing") + (file.length ? "    out.txt contains: " + file.join(", ") : "");
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520;
      var c = CMDS[p.c], t = table(c, s.k);
      var font = narrow ? "10px sans-serif" : "12px sans-serif";
      var px = 14, py = 30, pw = narrow ? 92 : 130, ph = 3 * 40;
      LA.cell(ctx, px, py - 20, pw, ph + 26, C.idle, C.grid, "", C.ink);
      LA.text(ctx, p.c === "g" ? "read" : "f", px + 8, py - 8, C.ink, "bold 12px monospace");
      var names = ["0 stdin", "1 stdout", "2 stderr"];
      var tx = narrow ? d.w - 108 : d.w - 170, tw = narrow ? 96 : 150;
      var used = TARGETS.filter(function (x) {
        return x === "terminal" || x === "keyboard" || x === t[0] || x === t[1] || x === t[2] || c.ops.some(function (o) { return o[2] === x; });
      });
      var ty = {};
      used.forEach(function (x, i) {
        ty[x] = 14 + i * ((d.h - 40) / Math.max(used.length, 3)) ;
        var hot = x === t[0] || x === t[1] || x === t[2];
        LA.cell(ctx, tx, ty[x], tw, 28, hot ? (x === "terminal" || x === "keyboard" ? C.blueFill : C.greenFill) : C.face, hot ? (x === "terminal" || x === "keyboard" ? C.blue : C.green) : C.grid, x, C.ink, font);
      });
      for (var fd = 0; fd < 3; fd++) {
        var y = py + fd * 40 + 6;
        var changed = c.ops.slice(0, s.k).some(function (o) { return o[1] === fd; });
        LA.cell(ctx, px + 8, y, pw - 16, 26, changed ? C.orangeFill : C.face, changed ? C.orange : C.grid, names[fd], C.ink, font);
        var dest = ty[t[fd]];
        var x1 = px + pw - 8, y1 = y + 13, x2 = tx - 2, y2 = dest + 14;
        var col = fd === 2 ? C.orange : fd === 1 ? C.blue : C.muted;
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (fd === 0) {
          // stdin flows into the process.
          ctx.moveTo(x2, y2);
          ctx.bezierCurveTo((x1 + x2) / 2, y2, (x1 + x2) / 2, y1, x1, y1);
        } else {
          ctx.moveTo(x1, y1);
          ctx.bezierCurveTo((x1 + x2) / 2, y1, (x1 + x2) / 2, y2, x2, y2);
        }
        ctx.stroke();
        var ax = fd === 0 ? x1 : x2, ay = fd === 0 ? y1 : y2, dir = fd === 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax - 7 * dir, ay - 3.5);
        ctx.lineTo(ax - 7 * dir, ay + 3.5);
        ctx.closePath();
        ctx.fill();
        // Data travelling once the command runs.
        if (s.k > c.ops.length && fd > 0 && p.c !== "g") {
          LA.text(ctx, fd === 1 ? "\"out\"" : "\"err\"", (x1 + x2) / 2, (y1 + y2) / 2 - 8, col, "bold 11px monospace", "center");
        }
      }
    },
  });
})();
