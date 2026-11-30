/*
 * 1_practice.c, one line at a time: where each value lives and what its bytes
 * are. `lucky` sits on the stack; malloc hands back a heap block, which the
 * program fills with "hey\0" and then frees. Addresses are examples - real ones
 * change every run because of address-space layout randomisation.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-c-memory");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var CODE = [
    "int lucky = 23;",
    'printf("%p", &lucky);',
    "char *str = malloc(4);",
    "str[0] = 'h';",
    "str[1] = 'e';",
    "str[2] = 'y';",
    "str[3] = '\\0';",
    "free(str);",
    "return 0;",
  ];
  var STACK_ADDR = 0x7ffd5c2a1a4c, HEAP_ADDR = 0x55a3e1f6c2a0;
  var GARBAGE = ["3f", "b1", "00", "7c"];
  var CHARS = [["h", "68"], ["e", "65"], ["y", "79"], ["\\0", "00"]];

  function hex(n) {
    return "0x" + n.toString(16);
  }

  var DETAIL = [
    "start of main: nothing allocated yet",
    "int lucky = 23: four bytes on the stack. 23 = 0x17, stored little-endian: 17 00 00 00",
    "&lucky is the address of its first byte: " + hex(STACK_ADDR) + " (a stack address, near the top of memory)",
    "malloc(4) returns the address of 4 fresh heap bytes: " + hex(HEAP_ADDR) + "\nstr (8 bytes on the stack) now holds that address. The 4 bytes still hold whatever was there before.",
    "str[0] = 'h' writes 0x68 at " + hex(HEAP_ADDR) + "  (str[i] is *(str + i))",
    "str[1] = 'e' writes 0x65 at " + hex(HEAP_ADDR + 1),
    "str[2] = 'y' writes 0x79 at " + hex(HEAP_ADDR + 2),
    "str[3] = '\\0' writes 0x00: the terminator that tells printf and strlen where the string ends",
    "free(str) gives the block back. str still holds " + hex(HEAP_ADDR) + " - a dangling pointer; reading through it now is undefined behaviour",
    "return 0: main's stack frame is popped, so lucky and str disappear too",
  ];

  LA.create({
    el: host,
    fps: 0.9,
    height: function (p, w) {
      return w < 560 ? 430 : 270;
    },
    init: function () {
      return { i: 0 };
    },
    done: function (s) {
      return s.i >= CODE.length;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s) {
      return s.i === 0 ? "1_practice.c, stepping through main()" : "executed: " + CODE[s.i - 1];
    },
    detail: function (s) {
      return DETAIL[s.i];
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var mono = narrow ? "11px monospace" : "12px monospace";
      // Code listing.
      var cx = 12, cy = 18, lh = narrow ? 17 : 24;
      CODE.forEach(function (line, k) {
        var cur = k === s.i - 1, past = k < s.i - 1;
        if (cur) {
          ctx.fillStyle = C.orangeFill;
          ctx.fillRect(cx - 4, cy + k * lh - lh / 2, narrow ? d.w - 16 : d.w * 0.42, lh);
        }
        LA.text(ctx, line, cx, cy + k * lh, past || cur ? C.ink : C.muted, mono);
      });
      // Memory panels.
      var mx = narrow ? 12 : d.w * 0.47, my = narrow ? cy + CODE.length * lh + 14 : 16;
      var cw = narrow ? Math.min(34, (d.w - 150) / 4) : Math.min(40, (d.w - mx - 130) / 4);
      var alive = s.i < CODE.length;
      // Stack: lucky.
      LA.text(ctx, "STACK", mx, my, C.blue, "bold 11px sans-serif");
      var row1 = my + 20;
      LA.text(ctx, "lucky", mx, row1 + cw / 2, C.ink, mono);
      var bx = mx + 52;
      var luckyBytes = ["17", "00", "00", "00"];
      for (var b = 0; b < 4; b++) {
        var on = s.i >= 1 && alive;
        LA.cell(ctx, bx + b * cw, row1, cw - 3, cw - 3, on ? C.blueFill : C.idle, on ? C.blue : C.grid, on ? luckyBytes[b] : "", C.ink, mono);
      }
      if (s.i >= 2 && alive) LA.text(ctx, hex(STACK_ADDR), bx, row1 + cw + 6, C.muted, "10px monospace");
      // Stack: str pointer.
      var row2 = row1 + cw + 22;
      LA.text(ctx, "str", mx, row2 + 12, C.ink, mono);
      var pw = Math.min(150, 4 * cw - 3);
      var hasPtr = s.i >= 3 && alive;
      LA.cell(ctx, bx, row2, pw, 24, hasPtr ? (s.i >= 8 ? C.orangeFill : C.blueFill) : C.idle, hasPtr ? (s.i >= 8 ? C.orange : C.blue) : C.grid,
        hasPtr ? hex(HEAP_ADDR) : "", C.ink, "11px monospace");
      // Heap block.
      var hy = row2 + 50;
      LA.text(ctx, "HEAP", mx, hy, C.green, "bold 11px sans-serif");
      var hrow = hy + 18;
      for (var h = 0; h < 4; h++) {
        var allocated = s.i >= 3, freed = s.i >= 8;
        var written = s.i >= 4 + h;
        var lab = !allocated ? "" : written ? CHARS[h][1] : GARBAGE[h];
        var fill = !allocated ? C.idle : freed ? C.idle : written ? C.greenFill : C.face;
        var stroke = !allocated ? C.grid : freed ? C.grid : C.green;
        LA.cell(ctx, bx + h * cw, hrow, cw - 3, cw - 3, fill, stroke, lab, freed ? C.muted : C.ink, mono);
        if (written && !freed) LA.text(ctx, "'" + CHARS[h][0] + "'", bx + h * cw + (cw - 3) / 2, hrow + cw + 6, C.muted, "10px monospace", "center");
      }
      if (s.i >= 3) LA.text(ctx, s.i >= 8 ? "freed" : s.i >= 4 ? "" : "garbage", bx + 4 * cw + 6, hrow + cw / 2, C.muted, "10px sans-serif");
      // Pointer arrow from str to the heap block.
      if (hasPtr && s.i < 8) {
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx - 8, row2 + 12);
        ctx.lineTo(bx - 20, row2 + 12);
        ctx.lineTo(bx - 20, hrow + cw / 2);
        ctx.lineTo(bx - 6, hrow + cw / 2);
        ctx.stroke();
        ctx.fillStyle = C.blue;
        ctx.beginPath();
        ctx.moveTo(bx - 2, hrow + cw / 2);
        ctx.lineTo(bx - 9, hrow + cw / 2 - 4);
        ctx.lineTo(bx - 9, hrow + cw / 2 + 4);
        ctx.fill();
      }
    },
  });
})();
