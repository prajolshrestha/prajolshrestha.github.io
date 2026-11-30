/*
 * Who owns the heap block? Stack variables on the left, heap on the right.
 * unique_ptr: exactly one owner, transferred by std::move (21move.cpp).
 * shared_ptr: a control block counts owners; the last one out frees the
 * memory (16shared_ptr.cpp; use_count 2 → 3 → 2 measured with g++ 13).
 * Raw new without delete: the block outlives every name for it — a leak.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cpp-smart");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var SCRIPTS = {
    unique: [
      { code: "auto ptr1 = std::make_unique<int[]>(10);", vars: [["ptr1", 0]], heap: "alive", count: null, note: "ptr1 owns 10 ints (40 bytes). sizeof(ptr1) is 8: it is just a pointer" },
      { code: "auto ptr2 = ptr1;  // does not compile", vars: [["ptr1", 0]], heap: "alive", count: null, note: "copying is deleted: two owners would both try to free the block", bad: true },
      { code: "auto ptr2 = std::move(ptr1);", vars: [["ptr1", null], ["ptr2", 0]], heap: "alive", count: null, note: "ownership moves: ptr1.get() is now 0 (nullptr), ptr2 holds the old address" },
      { code: "}  // end of scope", vars: [], heap: "freed", count: null, note: "ptr2's destructor calls delete[] — no explicit cleanup in the program" },
    ],
    shared: [
      { code: "auto ptr3 = std::make_shared<int[]>(10);", vars: [["ptr3", 0]], heap: "alive", count: 1, note: "block + control block; sizeof(ptr3) is 16: data pointer and control-block pointer" },
      { code: "auto ptr4 = ptr3;", vars: [["ptr3", 0], ["ptr4", 0]], heap: "alive", count: 2, note: "copying is allowed: use_count() goes 1 → 2 (the program prints 2)" },
      { code: "{ auto r = ptr3;", vars: [["ptr3", 0], ["ptr4", 0], ["r", 0]], heap: "alive", count: 3, note: "a third owner in an inner scope: use_count() is 3" },
      { code: "}  // r destroyed", vars: [["ptr3", 0], ["ptr4", 0]], heap: "alive", count: 2, note: "r's destructor decrements the count to 2; the block stays" },
      { code: "}  // end of main", vars: [], heap: "freed", count: 0, note: "the last owner decrements to 0 and frees the array" },
    ],
    raw: [
      { code: "int *int_ptr = new int[10];", vars: [["int_ptr", 0]], heap: "alive", count: null, note: "a raw pointer: nothing records that someone must free this" },
      { code: "int_ptr = nullptr;  // or return early", vars: [["int_ptr", null]], heap: "leaked", count: null, note: "the address is gone, the 40 bytes are not: a leak", bad: true },
      { code: "}  // end of scope", vars: [], heap: "leaked", count: null, note: "LeakSanitizer reports it; 14dynamic_allocation.cpp avoids it with an explicit delete[]", bad: true },
    ],
  };

  LA.create({
    el: host,
    fps: 0.8,
    height: function (p, w) {
      return w < 520 ? 250 : 210;
    },
    params: [
      {
        id: "kind",
        label: "owner",
        value: "unique",
        choices: [
          { value: "unique", label: "std::unique_ptr" },
          { value: "shared", label: "std::shared_ptr" },
          { value: "raw", label: "raw new, no delete" },
        ],
      },
    ],
    init: function () {
      return { i: 0 };
    },
    done: function (s, p) {
      return s.i >= SCRIPTS[p.kind].length - 1;
    },
    step: function (s, p) {
      if (s.i < SCRIPTS[p.kind].length - 1) s.i++;
    },
    label: function (s, p) {
      return SCRIPTS[p.kind][s.i].code;
    },
    detail: function (s, p) {
      var st = SCRIPTS[p.kind][s.i];
      return st.note + (st.count != null ? "\nuse_count() = " + st.count : "");
    },
    draw: function (ctx, s, p, C, d) {
      var st = SCRIPTS[p.kind][s.i];
      var narrow = d.w < 520;
      var stackX = 10, stackW = narrow ? 128 : 160, heapX = narrow ? d.w - 146 : d.w * 0.55, heapW = narrow ? 136 : 220;
      LA.text(ctx, "stack", stackX, 16, C.muted, "11px sans-serif");
      LA.text(ctx, "heap", heapX, 16, C.muted, "11px sans-serif");
      var hy = 44, hh = 56;
      var hFill = st.heap === "alive" ? C.greenFill : st.heap === "leaked" ? C.orangeFill : C.idle;
      var hStroke = st.heap === "alive" ? C.green : st.heap === "leaked" ? C.orange : C.grid;
      LA.cell(ctx, heapX, hy, heapW, hh, hFill, hStroke, "", C.ink);
      LA.text(ctx, st.heap === "freed" ? "freed" : "int[10] · 40 bytes", heapX + heapW / 2, hy + hh / 2 - (st.count != null ? 8 : 0), st.heap === "freed" ? C.muted : C.ink, "12px sans-serif", "center");
      if (st.heap === "leaked") LA.text(ctx, "leaked: no owner", heapX + heapW / 2, hy + hh + 14, C.orange, "bold 11px sans-serif", "center");
      if (st.count != null) {
        LA.cell(ctx, heapX + 8, hy + hh / 2 + 4, heapW - 16, 18, C.violetFill, C.violet, (narrow ? "use_count = " : "control block: use_count = ") + st.count, C.ink, narrow ? "10px sans-serif" : "11px sans-serif");
      }
      st.vars.forEach(function (v, k) {
        var y = 34 + k * 44;
        var owns = v[1] === 0;
        LA.cell(ctx, stackX, y, stackW, 32, owns ? C.blueFill : C.face, owns ? C.blue : C.grid, v[0] + (owns ? "" : " = nullptr"), C.ink, "12px monospace");
        if (owns && st.heap !== "freed") {
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(stackX + stackW, y + 16);
          ctx.lineTo(heapX - 4, hy + 10 + k * 12);
          ctx.stroke();
          ctx.fillStyle = C.blue;
          ctx.beginPath();
          ctx.arc(heapX - 4, hy + 10 + k * 12, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      if (!st.vars.length) LA.text(ctx, "(scope ended: no variables)", stackX, 50, C.muted, "11px sans-serif");
      if (st.bad) LA.text(ctx, st.heap === "leaked" ? "" : "✗ compile error", stackX, d.h - 14, C.orange, "bold 12px sans-serif");
    },
  });
})();
