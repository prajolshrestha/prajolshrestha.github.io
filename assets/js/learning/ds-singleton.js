/*
 * Singleton::getInstance() called twice. With one thread, the second call
 * finds the instance already there. With two threads racing, both can see
 * nullptr and both construct an object. A function-local static
 * ("Meyers singleton") is initialised exactly once, and C++11 guarantees that
 * even under concurrency.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ds-singleton");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;
  var MONO_S = "11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  var A1 = "0x5c63c96ba2b0", A2 = "0x5c63c96ba2d0";

  // Each step: which caller acts, what line, instance value, objects alive, results.
  var MODES = {
    single: [
      { who: "A", line: "if (!instance)", inst: "nullptr", objs: [], res: {}, note: "first call: instance is nullptr, so create it" },
      { who: "A", line: "instance = new Singleton();", inst: A1, objs: [A1], res: {}, note: "one object on the heap at " + A1 },
      { who: "A", line: "return instance;", inst: A1, objs: [A1], res: { A: A1 }, note: "simple_singleton_1 = " + A1 },
      { who: "B", line: "if (!instance)", inst: A1, objs: [A1], res: { A: A1 }, note: "second call: instance is set, skip the new" },
      { who: "B", line: "return instance;", inst: A1, objs: [A1], res: { A: A1, B: A1 }, note: "simple_singleton_2 = " + A1 + " — the same object" },
    ],
    race: [
      { who: "A", line: "if (!instance)", inst: "nullptr", objs: [], res: {}, note: "thread A sees nullptr\u2026" },
      { who: "B", line: "if (!instance)", inst: "nullptr", objs: [], res: {}, note: "\u2026and so does thread B, before A has assigned anything" },
      { who: "A", line: "instance = new Singleton();", inst: A1, objs: [A1], res: {}, note: "A constructs " + A1 },
      { who: "A", line: "return instance;", inst: A1, objs: [A1], res: { A: A1 }, note: "A returns " + A1 },
      { who: "B", line: "instance = new Singleton();", inst: A2, objs: [A1, A2], res: { A: A1 }, note: "B constructs a second object and overwrites the pointer" },
      { who: "B", line: "return instance;", inst: A2, objs: [A1, A2], res: { A: A1, B: A2 }, note: "the two callers hold different objects: the single instance was not single. (A data race \u2014 undefined behaviour in C++.)" },
    ],
    meyers: [
      { who: "A", line: "static Singleton s;  // first time", inst: "(initialising)", objs: [], res: {}, note: "A reaches the static first and starts its initialisation" },
      { who: "B", line: "static Singleton s;  // waits", inst: "(initialising)", objs: [], res: {}, note: "B blocks: C++11 makes other threads wait for the first initialisation" },
      { who: "A", line: "return s;", inst: A1, objs: [A1], res: { A: A1 }, note: "initialisation done, exactly once" },
      { who: "B", line: "return s;", inst: A1, objs: [A1], res: { A: A1, B: A1 }, note: "B gets the same object; no lock or nullptr check in user code" },
    ],
  };

  LA.create({
    el: host,
    fps: 0.8,
    height: function (p, w) {
      return w < 560 ? 250 : 200;
    },
    params: [
      {
        id: "mode",
        label: "callers",
        value: "single",
        choices: [
          { value: "single", label: "one thread (as in 01_singleton.cpp)" },
          { value: "race", label: "two threads at once" },
          { value: "meyers", label: "two threads, static local (fix)" },
        ],
      },
    ],
    init: function () {
      return { i: 0 };
    },
    done: function (s, p) {
      return s.i >= MODES[p.mode].length - 1;
    },
    step: function (s, p) {
      if (s.i < MODES[p.mode].length - 1) s.i++;
    },
    label: function (s, p) {
      var st = MODES[p.mode][s.i];
      return "caller " + st.who + ":  " + st.line;
    },
    detail: function (s, p) {
      var st = MODES[p.mode][s.i];
      return st.note + "\nobjects constructed so far: " + st.objs.length;
    },
    draw: function (ctx, s, p, C, d) {
      var st = MODES[p.mode][s.i];
      var narrow = d.w < 560;
      var colW = narrow ? (d.w - 30) / 2 : 190;
      // Callers.
      ["A", "B"].forEach(function (who, k) {
        var x = narrow ? 10 + k * (colW + 10) : 14, y = narrow ? 14 : 20 + k * 74;
        var active = st.who === who;
        LA.cell(ctx, x, y, colW, 62, active ? C.orangeFill : C.idle, active ? C.orange : C.grid, "", C.ink);
        LA.text(ctx, (p.mode === "single" ? "call " : "thread ") + who, x + 8, y + 13, active ? C.orange : C.muted, "bold " + MONO_S);
        LA.text(ctx, active ? st.line : "", x + 8, y + 31, C.ink, narrow ? "10px monospace" : MONO_S);
        LA.text(ctx, "got: " + (st.res[who] || "—"), x + 8, y + 49, st.res[who] ? C.green : C.muted, MONO_S);
      });
      // The static pointer.
      var px = narrow ? 10 : 230, py = narrow ? 94 : 30;
      LA.text(ctx, p.mode === "meyers" ? "static Singleton s" : "Singleton::instance (static)", px, py, C.muted, MONO_S);
      LA.cell(ctx, px, py + 10, narrow ? d.w - 20 : 200, 32, C.violetFill, C.violet, st.inst, C.ink, MONO_S);
      // Heap objects.
      var hx = narrow ? 10 : 460, hy = narrow ? 156 : 30;
      LA.text(ctx, "heap: Singleton objects (" + st.objs.length + ")", hx, hy, C.muted, MONO_S);
      st.objs.forEach(function (a, k) {
        var leaked = st.inst !== a && st.inst.indexOf("0x") === 0;
        var w = narrow ? (d.w - 30) / 2 : Math.min(150, d.w - hx - 10);
        var x = narrow ? hx + k * (w + 10) : hx, y = narrow ? hy + 10 : hy + 10 + k * 42;
        LA.cell(ctx, x, y, w, 32, leaked ? C.orangeFill : C.greenFill, leaked ? C.orange : C.green, a + (leaked ? "  stray" : ""), C.ink, narrow ? "10px monospace" : MONO_S);
      });
    },
  });
})();
