/*
 * The same twelve numbers in memory, viewed as different shapes. reshape/view
 * re-reads the same row-major strip; transpose changes the order you walk it
 * (the strides) without moving a single number.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-views");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var OPS = [
    { label: "torch.arange(12)", shape: [12], perm: null },
    { label: ".view(3, 4)", shape: [3, 4], perm: null },
    { label: ".view(4, 3)", shape: [4, 3], perm: null },
    { label: ".view(2, 6)", shape: [2, 6], perm: null },
    { label: ".view(3, 4).T  (transpose)", shape: [4, 3], perm: "T" },
    { label: ".view(2, 2, 3)", shape: [2, 2, 3], perm: null },
  ];

  // Value at each displayed cell (r, c) in the shown 2D layout.
  function valueAt(op, r, c) {
    if (op.perm === "T") return c * 4 + r; // transpose of a (3, 4) view
    var sh = op.shape;
    if (sh.length === 1) return c;
    if (sh.length === 2) return r * sh[1] + c;
    // (2, 2, 3) drawn as two 2x3 slabs side by side
    return r * 3 + c;
  }

  function strides(op) {
    if (op.perm === "T") return "(1, 4)";
    var sh = op.shape, s = [], acc = 1;
    for (var i = sh.length - 1; i >= 0; i--) {
      s.unshift(acc);
      acc *= sh[i];
    }
    return "(" + s.join(", ") + ")";
  }

  LA.create({
    el: host,
    fps: 0.8,
    height: function (p, w) {
      return 80 + 5 * Math.min(40, (w - 40) / 13);
    },
    init: function () {
      return { i: 0 };
    },
    step: function (s) {
      s.i = (s.i + 1) % OPS.length;
    },
    label: function (s) {
      var op = OPS[s.i];
      return "x" + op.label + "   shape (" + op.shape.join(", ") + ")   strides " + strides(op);
    },
    detail: function (s) {
      var op = OPS[s.i];
      return op.perm === "T"
        ? "transpose only swaps the strides: the memory strip is untouched, but rows now jump by 4.\n.is_contiguous() is now False, so .view() would fail; .reshape() would copy."
        : "every view reads the same strip in row-major order: element [i][j] sits at i*stride0 + j*stride1.\nno data is copied, so changing a value through one view changes it in all of them.";
    },
    draw: function (ctx, s, p, C, d) {
      var op = OPS[s.i];
      var cw = Math.min(40, (d.w - 40) / 13);
      // The memory strip, always the same.
      var sx = (d.w - 12 * cw) / 2, sy = 26;
      LA.text(ctx, "memory (never moves)", sx, 14, C.muted, "11px sans-serif");
      for (var k = 0; k < 12; k++) {
        LA.cell(ctx, sx + k * cw, sy, cw - 2, cw - 2, C.idle, C.grid, k, C.ink, cw > 32 ? "13px sans-serif" : "11px sans-serif");
      }
      // The current view.
      var rows, cols, slabs = 1;
      if (op.shape.length === 1) { rows = 1; cols = 12; }
      else if (op.shape.length === 2) { rows = op.shape[0]; cols = op.shape[1]; }
      else { slabs = 2; rows = 2; cols = 3; }
      var gw = cols * cw * slabs + (slabs - 1) * 24;
      var gx = (d.w - gw) / 2, gy = sy + cw + 34;
      LA.text(ctx, "view: shape (" + op.shape.join(", ") + ")", gx, gy - 12, C.ink, "11px sans-serif");
      for (var sl = 0; sl < slabs; sl++) {
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            var v = slabs > 1 ? sl * 6 + valueAt(op, r, c) : valueAt(op, r, c);
            var x = gx + sl * (cols * cw + 24) + c * cw;
            var y = gy + r * cw;
            var fill = op.perm === "T" ? C.orangeFill : C.blueFill;
            var stroke = op.perm === "T" ? C.orange : C.blue;
            LA.cell(ctx, x, y, cw - 2, cw - 2, fill, stroke, v, C.ink, cw > 32 ? "13px sans-serif" : "11px sans-serif");
          }
        }
      }
    },
  });
})();
