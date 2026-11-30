/*
 * std::vector<S> receiving five emplace_back calls. On each reallocation the
 * existing elements must reach the new block. If S's move constructor is not
 * noexcept, libstdc++ copies them instead (to keep the strong exception
 * guarantee): 7 copies and 0 moves for five elements, measured with g++ 13.
 * Marking the move constructor noexcept turns those into 7 moves.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cpp-move");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 5;

  function events() {
    var ev = [], cap = 0, size = 0;
    for (var i = 0; i < N; i++) {
      if (size === cap) {
        var nc = cap === 0 ? 1 : cap * 2;
        for (var k = 0; k < size; k++) ev.push({ kind: "transfer", k: k, oldCap: cap, cap: nc, size: size, value: i });
        cap = nc;
      }
      ev.push({ kind: "emplace", k: size, cap: cap, size: size + 1, value: i });
      size++;
    }
    return ev;
  }

  LA.create({
    el: host,
    fps: 1.6,
    height: function (p, w) {
      return w < 520 ? 220 : 200;
    },
    params: [
      {
        id: "nx",
        label: "move constructor",
        value: "plain",
        choices: [
          { value: "plain", label: "S(S&&)  (as in the repository)" },
          { value: "noexcept", label: "S(S&&) noexcept" },
        ],
      },
    ],
    init: function () {
      return { ev: events(), i: -1, copies: 0, moves: 0, ctors: 0 };
    },
    done: function (s) {
      return s.i >= s.ev.length - 1;
    },
    step: function (s, p) {
      s.i++;
      var e = s.ev[s.i];
      if (e.kind === "emplace") s.ctors++;
      else if (p.nx === "noexcept") s.moves++;
      else s.copies++;
    },
    label: function (s) {
      return "Constructor! ×" + s.ctors + "   Copy constructor! ×" + s.copies + "   Move Constructor! ×" + s.moves;
    },
    detail: function (s, p) {
      if (s.i < 0) return "for (int i = 0; i < 5; i++) v.emplace_back(i);";
      var e = s.ev[s.i];
      if (e.kind === "emplace") return "emplace_back(" + e.value + "): S(int) runs directly in slot " + e.k + " — no temporary, no copy, no move";
      var how = p.nx === "noexcept" ? "moved (noexcept, so it cannot throw halfway)" : "COPIED: the move constructor might throw, so vector falls back to copying";
      return "capacity " + e.oldCap + " is full → new block of " + e.cap + ". element " + e.k + " is " + how;
    },
    draw: function (ctx, s, p, C, d) {
      var cw = Math.min(54, (d.w - 40) / 9);
      var x0 = 16;
      var e = s.i >= 0 ? s.ev[s.i] : null;
      if (!e) {
        LA.text(ctx, "std::vector<S> v;   (empty)", x0, 40, C.muted, "12px sans-serif");
        return;
      }
      function row(y, cap, title, fn) {
        LA.text(ctx, title, x0, y - 10, C.muted, "11px sans-serif");
        for (var k = 0; k < cap; k++) {
          var c = fn(k);
          LA.cell(ctx, x0 + k * (cw + 4), y, cw, cw * 0.8, c[0], c[1], c[2], c[3] || C.ink, cw < 48 ? "10px sans-serif" : "12px sans-serif");
        }
      }
      if (e.kind === "transfer") {
        row(34, e.oldCap, "old block (capacity " + e.oldCap + ")", function (k) {
          if (k < e.k) return p.nx === "noexcept" ? [C.face, C.grid, "moved", C.muted] : [C.blueFill, C.blue, "S" + k];
          if (k === e.k) return [C.orangeFill, C.orange, "S" + k];
          return [C.blueFill, C.blue, "S" + k];
        });
        row(34 + cw + 40, e.cap, "new block (capacity " + e.cap + ")", function (k) {
          if (k <= e.k) return k === e.k ? [C.orangeFill, C.orange, p.nx === "noexcept" ? "move" : "copy"] : [C.greenFill, C.green, "S" + k];
          return [C.face, C.grid, ""];
        });
      } else {
        row(34, e.cap, "block (capacity " + e.cap + ")", function (k) {
          if (k === e.k) return [C.orangeFill, C.orange, "S" + k];
          if (k < e.size) return [C.greenFill, C.green, "S" + k];
          return [C.face, C.grid, ""];
        });
      }
    },
  });
})();
