/*
 * What `[ $num -gt 0 ]` really runs. Bash expands $num first and splits the
 * result into words, then `[` receives those words as arguments. Empty or
 * non-numeric input makes `[` fail with status 2, which `if` treats as
 * false, so control_flow_if_else.sh reports "is zero".
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-bash-test");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var INPUTS = ["5", "-3", "0", "", "abc", "1 2"];

  function evalTest(v, op) {
    // Returns { words, status, msg } for [ $v op 0 ] with $v unquoted.
    var words = v.split(/\s+/).filter(function (x) { return x.length; });
    var argv = ["["].concat(words, [op, "0", "]"]);
    if (words.length === 0) return { argv: argv, status: 2, msg: "[: " + op + ": unary operator expected" };
    if (words.length > 1) return { argv: argv, status: 2, msg: "[: too many arguments" };
    if (!/^-?\d+$/.test(words[0])) return { argv: argv, status: 2, msg: "[: " + words[0] + ": integer expression expected" };
    var n = parseInt(words[0], 10);
    var ok = op === "-gt" ? n > 0 : n < 0;
    return { argv: argv, status: ok ? 0 : 1, msg: "" };
  }

  function show(argv) {
    return argv.map(function (w) { return "‹" + w + "›"; }).join(" ");
  }

  LA.create({
    el: host,
    fps: 0.8,
    height: function (p, w) {
      return w < 520 ? 250 : 210;
    },
    params: [
      {
        id: "v",
        label: "typed at the prompt",
        value: "",
        choices: INPUTS.map(function (v) {
          return { value: v, label: v === "" ? "(just Enter)" : v };
        }),
      },
    ],
    init: function () {
      return { k: 0 };
    },
    done: function (s) {
      return s.k >= 4;
    },
    step: function (s) {
      s.k++;
    },
    label: function (s, p) {
      var a = evalTest(p.v, "-gt"), b = evalTest(p.v, "-lt");
      var res = a.status === 0 ? "positive" : b.status === 0 ? "negative" : "zero";
      return s.k >= 4 ? "prints: \"" + p.v + " is " + res + "\"" : "num=\"" + p.v + "\"";
    },
    detail: function (s, p) {
      var a = evalTest(p.v, "-gt"), b = evalTest(p.v, "-lt");
      var out = [];
      if (s.k >= 1) out.push("after expansion, [ receives: " + show(a.argv));
      if (s.k >= 2) out.push("exit status " + a.status + (a.msg ? "  (" + a.msg + ")" : a.status ? "  (false)" : "  (true)"));
      if (s.k >= 3 && a.status !== 0) out.push("elif: " + show(b.argv) + " → status " + b.status + (b.msg ? "  (" + b.msg + ")" : ""));
      return out.join("\n") || "`if` runs the test command and branches on its exit status: 0 means true, anything else false";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520;
      var font = narrow ? "11px monospace" : "13px monospace";
      var a = evalTest(p.v, "-gt"), b = evalTest(p.v, "-lt");
      var rows = [
        { code: "if [ $num -gt 0 ]; then", r: a, out: "is positive" },
        { code: "elif [ $num -lt 0 ]; then", r: b, out: "is negative" },
        { code: "else", r: null, out: "is zero" },
      ];
      var win = a.status === 0 ? 0 : b.status === 0 ? 1 : 2;
      var x = 12, y0 = 16, lh = 44, bw = d.w - 24;
      rows.forEach(function (row, i) {
        var y = y0 + i * lh;
        var reached = i === 0 ? s.k >= 2 : i === 1 ? s.k >= 3 && win >= 1 : s.k >= 4 && win === 2;
        var isWin = s.k >= 4 && i === win;
        var err = row.r && row.r.status === 2 && reached;
        LA.cell(ctx, x, y, bw, lh - 10, isWin ? C.greenFill : err ? C.orangeFill : C.face, isWin ? C.green : err ? C.orange : C.grid, "", C.ink);
        LA.text(ctx, row.code, x + 10, y + (lh - 10) / 2, C.ink, font);
        var tag = (reached && row.r ? "status " + row.r.status : "") + (isWin ? (row.r ? "  → " : "→ ") + (narrow ? row.out : "echo \"$num " + row.out + "\"") : "");
        if (tag) {
          var tc = isWin ? C.green : row.r && row.r.status === 2 ? C.orange : C.muted;
          LA.text(ctx, tag, x + bw - 10, y + (lh - 10) / 2, tc, "bold 11px sans-serif", "right");
        }
      });
      LA.text(ctx, narrow ? "fix: validate with [[ $num =~ ^-?[0-9]+$ ]]" : "fix: [[ $num =~ ^-?[0-9]+$ ]] || { echo \"not an integer\"; exit 1; }", x, y0 + 3 * lh + 6, C.muted, narrow ? "10px monospace" : "11px monospace");
    },
  });
})();
