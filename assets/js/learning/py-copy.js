/*
 * Assignment, shallow copy and deep copy of d_deepcopy.py's nested list,
 * drawn as Python's reference graph: names point to objects, list slots point
 * to more objects. Then copied[0][0] = 100 and copied.append([7]) show which
 * objects are shared.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-py-copy");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var MODES = {
    alias: { code: "copied = original_list", short: "copied = original" },
    shallow: { code: "copied = copy.copy(original_list)", short: "copy.copy" },
    deep: { code: "copied = copy.deepcopy(original_list)", short: "copy.deepcopy" },
  };
  var STEPS = [
    "original_list = [[1, 2, 3], [4, 5, 6]]",
    null, // the copy line, depends on mode
    "copied[0][0] = 100",
    "copied.append([7])",
  ];

  // Build the object graph after `k` steps.
  function model(mode, k) {
    var g = { names: { original: "A" }, outers: { A: ["I1", "I2"] }, inners: { I1: [1, 2, 3], I2: [4, 5, 6] }, changed: null };
    if (k >= 1) {
      if (mode === "alias") g.names.copied = "A";
      else {
        g.outers.B = mode === "deep" ? ["D1", "D2"] : ["I1", "I2"];
        g.names.copied = "B";
        if (mode === "deep") {
          g.inners.D1 = [1, 2, 3];
          g.inners.D2 = [4, 5, 6];
        }
      }
    }
    if (k >= 2) {
      var first = g.outers[g.names.copied][0];
      g.inners[first][0] = 100;
      g.changed = first;
    }
    if (k >= 3) {
      g.outers[g.names.copied].push("I7");
      g.inners.I7 = [7];
    }
    return g;
  }

  function show(g, name) {
    return "[" + g.outers[g.names[name]].map(function (id) {
      return "[" + g.inners[id].join(", ") + "]";
    }).join(", ") + "]";
  }

  LA.create({
    el: host,
    fps: 0.9,
    height: function (p, w) {
      return w < 520 ? 300 : 290;
    },
    params: [
      {
        id: "mode",
        label: "how copied is made",
        value: "shallow",
        choices: Object.keys(MODES).map(function (k) {
          return { value: k, label: MODES[k].code };
        }),
      },
    ],
    init: function () {
      return { k: 0 };
    },
    done: function (s) {
      return s.k >= STEPS.length - 1;
    },
    step: function (s) {
      s.k++;
    },
    label: function (s, p) {
      return ">>> " + (s.k === 1 ? MODES[p.mode].code : STEPS[s.k]);
    },
    detail: function (s, p) {
      var g = model(p.mode, s.k);
      var out = "original_list = " + show(g, "original");
      if (g.names.copied) {
        out += "\ncopied        = " + show(g, "copied");
        out += "      copied is original_list: " + (g.names.copied === g.names.original ? "True" : "False");
        out += ",  copied[0] is original_list[0]: " + (g.outers[g.names.copied][0] === g.outers.A[0] ? "True" : "False");
      }
      return out;
    },
    draw: function (ctx, s, p, C, d) {
      var g = model(p.mode, s.k);
      var narrow = d.w < 520;
      var cw = narrow ? 24 : 30, font = narrow ? "10px sans-serif" : "12px sans-serif";
      var nameX = 8, nameW = narrow ? 70 : 104;
      var outerX = nameX + nameW + (narrow ? 26 : 60);
      var innerX = outerX + 3 * cw + (narrow ? 34 : 80);
      var top = 20, H = d.h - 30;

      // Vertical placement.
      var outerY = { A: g.outers.B ? top + H * 0.18 : top + H * 0.42, B: top + H * 0.72 };
      var innerIds = Object.keys(g.inners);
      var innerY = {};
      var order = p.mode === "deep" && g.inners.D1 ? ["I1", "I2", "D1", "D2", "I7"] : ["I1", "I2", "I7"];
      var shown = order.filter(function (id) { return g.inners[id]; });
      shown.forEach(function (id, i) {
        innerY[id] = top + (H * (i + 0.5)) / Math.max(shown.length, 3) - cw / 2 + 4;
      });
      void innerIds;

      function arrow(x1, y1, x2, y2, col) {
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo((x1 + x2) / 2, y1, (x1 + x2) / 2, y2, x2, y2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 7, y2 - 3.5);
        ctx.lineTo(x2 - 7, y2 + 3.5);
        ctx.closePath();
        ctx.fill();
      }

      LA.text(ctx, "names", nameX, 10, C.muted, "10px sans-serif");
      LA.text(ctx, "list objects", outerX, 10, C.muted, "10px sans-serif");
      LA.text(ctx, "inner lists", innerX, 10, C.muted, "10px sans-serif");

      // Names.
      var nameY = { original: outerY.A, copied: g.outers.B ? outerY.B : outerY.A + 46 };
      Object.keys(g.names).forEach(function (n) {
        var y = nameY[n];
        LA.cell(ctx, nameX, y, nameW, cw, n === "copied" ? C.violetFill : C.idle, n === "copied" ? C.violet : C.grid, narrow ? n : n === "original" ? "original_list" : "copied", C.ink, font);
        arrow(nameX + nameW, y + cw / 2, outerX - 2, outerY[g.names[n]] + cw / 2, n === "copied" ? C.violet : C.muted);
      });

      // Outer lists with slots pointing at inner lists.
      Object.keys(g.outers).forEach(function (o) {
        var y = outerY[o];
        g.outers[o].forEach(function (id, i) {
          var x = outerX + i * cw;
          LA.cell(ctx, x, y, cw - 2, cw, C.blueFill, C.blue, "•", C.blue, font);
        });
        g.outers[o].forEach(function (id, i) {
          var x = outerX + i * cw + (cw - 2) / 2;
          arrow(x, y + cw / 2, innerX - 2, innerY[id] + cw / 2, C.blue);
        });
      });

      // Inner lists.
      shown.forEach(function (id) {
        var y = innerY[id];
        g.inners[id].forEach(function (v, i) {
          var hit = g.changed === id && i === 0;
          LA.cell(ctx, innerX + i * (cw + 6), y, cw + 4, cw, hit ? C.orangeFill : C.greenFill, hit ? C.orange : C.green, v, C.ink, font);
        });
      });
    },
  });
})();
