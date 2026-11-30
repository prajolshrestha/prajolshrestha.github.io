/*
 * What cmp really does: it subtracts, throws the result away, and keeps four
 * flags. Every conditional jump is just a test on those flags - signed jumps
 * (jl, jg) read SF and OF, unsigned ones (jb, ja) read CF. The pairs below
 * include the course's own comparisons and the cases where signed and
 * unsigned disagree.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-asm-flags");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;
  var MONO = "12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  var MONO_S = "11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

  var PAIRS = [
    { a: 101, b: 100, note: "03_jump.asm: 101 is not less than 100, so jl falls through" },
    { a: 100, b: 100, note: "equal: the difference is zero, so ZF = 1" },
    { a: 99, b: 100, note: "99 < 100 both ways: SF = 1 and a borrow, CF = 1" },
    { a: 0, b: 0, note: "04_jump1.asm's last test: ecx = 0, so jg falls through and the loop ends" },
    { a: -1, b: 1, note: "signed: −1 < 1 (jl taken). Unsigned: 0xffffffff > 1 (jb not taken)" },
    { a: 1, b: -1, note: "signed 1 > −1, but unsigned 1 < 0xffffffff: jg and jb are both taken" },
    { a: -2147483648, b: 1, note: "INT_MIN − 1 overflows to INT_MAX: SF = 0 but OF = 1, so jl is still right" },
  ];

  var JUMPS = [
    { op: "je", test: "ZF = 1", f: function (F) { return F.ZF === 1; } },
    { op: "jne", test: "ZF = 0", f: function (F) { return F.ZF === 0; } },
    { op: "jl", test: "SF ≠ OF", f: function (F) { return F.SF !== F.OF; } },
    { op: "jg", test: "ZF = 0, SF = OF", f: function (F) { return F.ZF === 0 && F.SF === F.OF; } },
    { op: "jb", test: "CF = 1", f: function (F) { return F.CF === 1; } },
    { op: "ja", test: "CF = 0, ZF = 0", f: function (F) { return F.CF === 0 && F.ZF === 0; } },
  ];

  function hex(v) {
    var h = (v >>> 0).toString(16);
    while (h.length < 8) h = "0" + h;
    return "0x" + h;
  }

  function flags(a, b) {
    var r = (a - b) | 0;
    return {
      r: r,
      ZF: r === 0 ? 1 : 0,
      SF: r < 0 ? 1 : 0,
      CF: (a >>> 0) < (b >>> 0) ? 1 : 0,
      OF: ((a ^ b) & (a ^ r)) < 0 ? 1 : 0,
    };
  }

  LA.create({
    el: host,
    fps: 0.5,
    height: function (p, w) {
      return w < 560 ? 300 : 230;
    },
    init: function () {
      return { i: 0 };
    },
    step: function (s) {
      s.i = (s.i + 1) % PAIRS.length;
    },
    label: function (s) {
      var P = PAIRS[s.i];
      return "cmp " + P.a + ", " + P.b + "   (example " + (s.i + 1) + " of " + PAIRS.length + ")";
    },
    detail: function (s) {
      var P = PAIRS[s.i], F = flags(P.a, P.b);
      return P.note + "\n" + hex(P.a) + " − " + hex(P.b) + " = " + hex(F.r) + "  (signed " + F.r + ")";
    },
    draw: function (ctx, s, p, C, d) {
      var P = PAIRS[s.i], F = flags(P.a, P.b);
      var narrow = d.w < 560;
      var x = 12, y = 22;
      LA.text(ctx, "cmp a, b  computes a − b, discards it, keeps the flags", x, y, C.muted, MONO_S);
      var rows = [
        ["a", P.a, hex(P.a)],
        ["b", P.b, hex(P.b)],
        ["a − b", F.r, hex(F.r)],
      ];
      rows.forEach(function (r, i) {
        var yy = y + 26 + i * 22;
        LA.text(ctx, r[0], x, yy, i === 2 ? C.orange : C.blue, "bold " + MONO);
        LA.text(ctx, String(r[1]), x + 70, yy, C.ink, MONO);
        LA.text(ctx, r[2], x + (narrow ? 190 : 200), yy, C.muted, MONO);
      });
      // Flags.
      var fx = narrow ? x : x + 330, fy = narrow ? y + 104 : y + 18;
      var names = { ZF: "zero", SF: "sign", CF: "carry/borrow", OF: "overflow" };
      ["ZF", "SF", "CF", "OF"].forEach(function (f, i) {
        var on = F[f] === 1;
        var bw = narrow ? (d.w - 24 - 18) / 4 : 92;
        var bx = fx + i * (bw + 6);
        LA.cell(ctx, bx, fy, bw, 40, on ? C.violetFill : C.idle, on ? C.violet : C.grid, "", C.ink);
        LA.text(ctx, f + " = " + F[f], bx + bw / 2, fy + 14, C.ink, "bold " + MONO_S, "center");
        LA.text(ctx, names[f], bx + bw / 2, fy + 29, C.muted, "10px sans-serif", "center");
      });
      // Jumps.
      var jy = narrow ? fy + 58 : y + 100;
      var cols = narrow ? 3 : 6;
      var jw = (d.w - 24 - (cols - 1) * 6) / cols;
      JUMPS.forEach(function (J, i) {
        var taken = J.f(F);
        var cx = 12 + (i % cols) * (jw + 6), cy = jy + Math.floor(i / cols) * 54;
        LA.cell(ctx, cx, cy, jw, 46, taken ? C.greenFill : C.idle, taken ? C.green : C.grid, "", C.ink);
        LA.text(ctx, J.op + (taken ? "  taken" : "  falls through"), cx + jw / 2, cy + 14, taken ? C.green : C.muted, "bold " + MONO_S, "center");
        LA.text(ctx, J.test, cx + jw / 2, cy + 32, C.muted, MONO_S, "center");
      });
      LA.text(ctx, "signed: jl, jg      unsigned: jb, ja", 12, jy + (narrow ? 2 : 1) * 54 + 8, C.muted, "10px sans-serif");
    },
  });
})();
