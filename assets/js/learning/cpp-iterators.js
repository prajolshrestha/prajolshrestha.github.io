/*
 * Iterators over std::array<int, 5> {1, 2, 3, 4, 5}, as in 09iterators.cpp.
 * An iterator is a position; end() is one past the last element, so a loop
 * runs while itr < end(). rbegin()/rend() walk the same cells backwards.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cpp-iter");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var ARR = [1, 2, 3, 4, 5];
  var MODES = {
    fwd: { label: "begin() → end()", start: 0, dir: 1, code: "for (auto itr = my_array.begin(); itr < my_array.end(); itr += 1)" },
    off: { label: "begin() + 2 → end()", start: 2, dir: 1, code: "for (auto itr = my_array.begin() + 2; itr < my_array.end(); itr += 1)" },
    rev: { label: "rbegin() → rend()", start: 4, dir: -1, code: "for (auto itr = my_array.rbegin(); itr < my_array.rend(); itr += 1)" },
  };

  LA.create({
    el: host,
    fps: 1.4,
    height: function (p, w) {
      return w < 520 ? 190 : 200;
    },
    params: [
      {
        id: "mode",
        label: "loop",
        value: "fwd",
        choices: Object.keys(MODES).map(function (k) {
          return { value: k, label: MODES[k].label };
        }),
      },
    ],
    init: function (p) {
      return { pos: MODES[p.mode].start, out: [], started: false, finished: false };
    },
    done: function (s) {
      return s.finished;
    },
    step: function (s, p) {
      var m = MODES[p.mode];
      if (!s.started) {
        s.started = true;
      } else {
        s.pos += m.dir;
      }
      if (s.pos < 0 || s.pos > 4) {
        s.finished = true;
        return;
      }
      s.out.push(ARR[s.pos]);
    },
    label: function (s, p) {
      return "output: " + (s.out.length ? s.out.join(" ") : "(nothing yet)");
    },
    detail: function (s, p) {
      var m = MODES[p.mode];
      if (!s.started) return m.code + "\nthe range is half-open: [first, last) — the end position is never dereferenced";
      if (s.finished) return "itr reached " + (m.dir > 0 ? "end()" : "rend()") + ", so itr < " + (m.dir > 0 ? "end()" : "rend()") + " is false and the loop stops.\nprinted " + s.out.length + " values";
      var k = m.dir > 0 ? s.pos : 4 - s.pos;
      var name = m.dir > 0 ? "begin() + " + s.pos : "rbegin() + " + k;
      return "itr = " + name + "   →   *itr = " + ARR[s.pos] + "   (" + (m.dir > 0 ? "itr < end()" : "itr < rend()") + " is true)";
    },
    draw: function (ctx, s, p, C, d) {
      var m = MODES[p.mode];
      var cw = Math.min(64, (d.w - 40) / 7);
      var x0 = (d.w - 7 * cw) / 2 + cw, y0 = 70;
      LA.text(ctx, "std::array<int, 5> my_array", x0, 22, C.muted, "12px sans-serif");
      // Sentinel slots: rend() before the first element, end() after the last.
      LA.cell(ctx, x0 - cw, y0, cw - 6, cw - 6, C.face, C.grid, "", C.muted);
      LA.cell(ctx, x0 + 5 * cw, y0, cw - 6, cw - 6, C.face, C.grid, "", C.muted);
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = C.muted;
      ctx.strokeRect(x0 - cw + 0.5, y0 + 0.5, cw - 7, cw - 7);
      ctx.strokeRect(x0 + 5 * cw + 0.5, y0 + 0.5, cw - 7, cw - 7);
      ctx.setLineDash([]);
      LA.text(ctx, m.dir > 0 ? "end()" : "", x0 + 5 * cw + (cw - 6) / 2, y0 + cw + 10, C.muted, "11px sans-serif", "center");
      LA.text(ctx, m.dir < 0 ? "rend()" : "", x0 - cw + (cw - 6) / 2, y0 + cw + 10, C.muted, "11px sans-serif", "center");
      for (var i = 0; i < 5; i++) {
        var visited = s.out.length && (m.dir > 0 ? i >= m.start && i <= s.pos : i <= m.start && i >= s.pos);
        var cur = s.started && !s.finished && i === s.pos;
        LA.cell(ctx, x0 + i * cw, y0, cw - 6, cw - 6,
          cur ? C.orangeFill : visited ? C.greenFill : C.blueFill,
          cur ? C.orange : visited ? C.green : C.blue, ARR[i], C.ink, "bold 14px sans-serif");
        LA.text(ctx, "[" + i + "]", x0 + i * cw + (cw - 6) / 2, y0 - 10, C.muted, "10px sans-serif", "center");
      }
      // The iterator arrow.
      var pos = s.finished ? (m.dir > 0 ? 5 : -1) : s.pos;
      var ax = x0 + pos * cw + (cw - 6) / 2, ay = y0 + cw + 26;
      ctx.fillStyle = C.orange;
      ctx.beginPath();
      ctx.moveTo(ax, y0 + cw - 2);
      ctx.lineTo(ax - 7, ay - 6);
      ctx.lineTo(ax + 7, ay - 6);
      ctx.closePath();
      ctx.fill();
      LA.text(ctx, "itr", ax, ay + 6, C.orange, "bold 12px sans-serif", "center");
    },
  });
})();
