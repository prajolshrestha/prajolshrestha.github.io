/*
 * Copy, reference and pointer, line by line, after 12references.cpp and
 * 13pointers.cpp. Stack slots are drawn with addresses: a copy gets a new
 * slot, a reference is a second name on the same slot, and a pointer is a new
 * 8-byte slot that holds the other variable's address.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cpp-refptr");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var A = "0x7ffd3c41a4c8", B = "0x7ffd3c41a4cc", P = "0x7ffd3c41a4d0";

  var PROGRAMS = {
    copy: [
      { code: "int a = 5;", slots: [{ names: ["a"], addr: A, val: 5 }], note: "a gets 4 bytes on the stack" },
      { code: "int b = a;", slots: [{ names: ["a"], addr: A, val: 5 }, { names: ["b"], addr: B, val: 5, hot: true }], note: "b is a new int: the value 5 is copied into a new slot" },
      { code: "b += 1;", slots: [{ names: ["a"], addr: A, val: 5 }, { names: ["b"], addr: B, val: 6, hot: true }], note: "only b's slot changes; a is still 5" },
      { code: "// prints a = 5, b = 6", slots: [{ names: ["a"], addr: A, val: 5 }, { names: ["b"], addr: B, val: 6 }], note: "&a != &b: two different addresses" },
    ],
    ref: [
      { code: "int c = 5;", slots: [{ names: ["c"], addr: A, val: 5 }], note: "c gets 4 bytes on the stack" },
      { code: "int &d = c;", slots: [{ names: ["c", "d"], addr: A, val: 5, hot: true }], note: "no new int: d is another name for c's slot" },
      { code: "d += 1;", slots: [{ names: ["c", "d"], addr: A, val: 6, hot: true }], note: "writing through d writes c" },
      { code: "// prints c = 6, d = 6", slots: [{ names: ["c", "d"], addr: A, val: 6 }], note: "&c == &d: one address, two names" },
    ],
    ptr: [
      { code: "int a = 5;", slots: [{ names: ["a"], addr: A, val: 5 }], note: "a gets 4 bytes on the stack" },
      { code: "int *b = &a;", slots: [{ names: ["a"], addr: A, val: 5 }, { names: ["b"], addr: P, val: A, ptr: true, hot: true }], note: "b is a new 8-byte variable whose value is a's address" },
      { code: "*b += 1;", slots: [{ names: ["a"], addr: A, val: 6, hot: true }, { names: ["b"], addr: P, val: A, ptr: true }], note: "*b follows the address and changes a" },
      { code: "// prints a = 6, b = " + A, slots: [{ names: ["a"], addr: A, val: 6 }, { names: ["b"], addr: P, val: A, ptr: true }], note: "printing b prints the address it holds, not 6" },
    ],
  };

  LA.create({
    el: host,
    fps: 0.9,
    height: function (p, w) {
      return w < 520 ? 230 : 200;
    },
    params: [
      {
        id: "mode",
        label: "program",
        value: "copy",
        choices: [
          { value: "copy", label: "copy: int b = a" },
          { value: "ref", label: "reference: int &d = c" },
          { value: "ptr", label: "pointer: int *b = &a" },
        ],
      },
    ],
    init: function () {
      return { i: 0 };
    },
    done: function (s, p) {
      return s.i >= PROGRAMS[p.mode].length - 1;
    },
    step: function (s, p) {
      if (s.i < PROGRAMS[p.mode].length - 1) s.i++;
    },
    label: function (s, p) {
      return "line " + (s.i + 1) + ":  " + PROGRAMS[p.mode][s.i].code;
    },
    detail: function (s, p) {
      return PROGRAMS[p.mode][s.i].note;
    },
    draw: function (ctx, s, p, C, d) {
      var st = PROGRAMS[p.mode][s.i];
      var narrow = d.w < 520;
      // Code listing on top.
      var prog = PROGRAMS[p.mode];
      for (var l = 0; l < prog.length; l++) {
        LA.text(ctx, prog[l].code, 14, 16 + l * 16, l === s.i ? C.orange : l < s.i ? C.ink : C.muted, (l === s.i ? "bold " : "") + "12px monospace");
      }
      var y = narrow ? 100 : 88, slotW = narrow ? (d.w - 40) / 2 : 190, gap = narrow ? 12 : 60, h = 46;
      var xs = [];
      st.slots.forEach(function (sl, k) {
        var x = 14 + k * (slotW + gap);
        xs.push(x);
        LA.cell(ctx, x, y, slotW, h, sl.hot ? C.orangeFill : sl.ptr ? C.violetFill : C.blueFill, sl.hot ? C.orange : sl.ptr ? C.violet : C.blue,
          String(sl.val), C.ink, sl.ptr ? (narrow ? "10px monospace" : "12px monospace") : "bold 16px sans-serif");
        LA.text(ctx, sl.names.join(" / ") + (sl.ptr ? "  (int*, 8 bytes)" : "  (int, 4 bytes)"), x, y - 9, C.ink, "12px sans-serif");
        LA.text(ctx, "@ " + sl.addr, x, y + h + 12, C.muted, "11px monospace");
      });
      // Arrow from the pointer to its target.
      var pi = -1;
      st.slots.forEach(function (sl, k) {
        if (sl.ptr) pi = k;
      });
      if (pi >= 0) {
        var fx = xs[pi] + slotW / 2, tx = xs[0] + slotW / 2, yy = y + h + 26;
        ctx.strokeStyle = C.violet;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fx, y + h);
        ctx.lineTo(fx, yy);
        ctx.lineTo(tx, yy);
        ctx.lineTo(tx, y + h + 18);
        ctx.stroke();
        ctx.fillStyle = C.violet;
        ctx.beginPath();
        ctx.moveTo(tx, y + h + 16);
        ctx.lineTo(tx - 5, y + h + 24);
        ctx.lineTo(tx + 5, y + h + 24);
        ctx.closePath();
        ctx.fill();
      }
    },
  });
})();
