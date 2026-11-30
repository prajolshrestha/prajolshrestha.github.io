/*
 * Non-maximum suppression, the clean-up after every detector in this course:
 * sort boxes by score, keep the best, drop every other box that overlaps it
 * by more than an IoU threshold, repeat. IoU = area of intersection / area of union.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cv-nms");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  // Two cars and a cyclist, each found several times (x, y, w, h in a 100 x 60 frame).
  var BOXES = [
    { b: [8, 18, 30, 22], s: 0.94 }, { b: [11, 20, 29, 21], s: 0.81 }, { b: [5, 15, 33, 26], s: 0.62 },
    { b: [52, 22, 28, 20], s: 0.88 }, { b: [55, 20, 27, 22], s: 0.71 }, { b: [47, 24, 26, 19], s: 0.45 },
    { b: [38, 10, 10, 24], s: 0.67 }, { b: [40, 12, 9, 22], s: 0.52 },
  ];
  function iou(a, b) {
    var x1 = Math.max(a[0], b[0]), y1 = Math.max(a[1], b[1]);
    var x2 = Math.min(a[0] + a[2], b[0] + b[2]), y2 = Math.min(a[1] + a[3], b[1] + b[3]);
    var inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
    return inter / (a[2] * a[3] + b[2] * b[3] - inter);
  }
  function plan(thr) {
    var order = BOXES.map(function (_, i) {
      return i;
    }).sort(function (i, j) {
      return BOXES[j].s - BOXES[i].s;
    });
    var state = order.map(function () {
      return "open";
    }), steps = [], st = {};
    order.forEach(function (i) {
      st[i] = "open";
    });
    order.forEach(function (i) {
      if (st[i] !== "open") return;
      st[i] = "kept";
      var drops = [];
      order.forEach(function (j) {
        if (st[j] === "open") {
          var v = iou(BOXES[i].b, BOXES[j].b);
          drops.push([j, v]);
          if (v > thr) st[j] = "dropped";
        }
      });
      steps.push({ keep: i, cmp: drops, snapshot: JSON.parse(JSON.stringify(st)) });
    });
    return steps;
  }

  LA.create({
    el: host,
    fps: 0.8,
    height: function (p, w) {
      return Math.min(w - 24, 460) * 0.6 + 30;
    },
    params: [{ id: "thr", label: "IoU threshold", min: 0.1, max: 0.9, step: 0.05, value: 0.5 }],
    init: function (p) {
      return { k: -1, plan: plan(p.thr) };
    },
    done: function (s) {
      return s.k >= s.plan.length - 1;
    },
    step: function (s) {
      s.k++;
    },
    label: function (s) {
      if (s.k < 0) return BOXES.length + " raw detections, scores 0.45 - 0.94";
      var kept = 0;
      for (var i in s.plan[s.k].snapshot) if (s.plan[s.k].snapshot[i] === "kept") kept++;
      return "round " + (s.k + 1) + ": keep the best remaining box (score " + BOXES[s.plan[s.k].keep].s.toFixed(2) + "); " + kept + " kept so far";
    },
    detail: function (s, p) {
      if (s.k < 0) return "IoU = |A ∩ B| / |A ∪ B|: 1 for identical boxes, 0 for disjoint ones";
      var st = s.plan[s.k];
      if (!st.cmp.length) return "nothing left to compare";
      return st.cmp.map(function (c) {
        return "IoU with " + BOXES[c[0]].s.toFixed(2) + ": " + c[1].toFixed(2) + (c[1] > p.thr ? " > " + p.thr.toFixed(2) + " → drop" : " → keep for later");
      }).join("   ");
    },
    draw: function (ctx, s, p, C, d) {
      var size = Math.min(d.w - 24, 460), sc = size / 100, x0 = (d.w - size) / 2, y0 = 14;
      ctx.strokeStyle = C.grid;
      ctx.strokeRect(x0, y0, size, 60 * sc);
      var snap = s.k >= 0 ? s.plan[s.k].snapshot : null, cur = s.k >= 0 ? s.plan[s.k].keep : -1;
      BOXES.forEach(function (o, i) {
        var stt = snap ? snap[i] : "open";
        if (stt === "dropped") return;
        var col = i === cur ? C.orange : stt === "kept" ? C.green : C.blue;
        ctx.strokeStyle = col;
        ctx.lineWidth = i === cur || stt === "kept" ? 2.5 : 1.2;
        ctx.setLineDash(stt === "open" ? [5, 3] : []);
        ctx.strokeRect(x0 + o.b[0] * sc, y0 + o.b[1] * sc, o.b[2] * sc, o.b[3] * sc);
        ctx.setLineDash([]);
        LA.text(ctx, o.s.toFixed(2), x0 + o.b[0] * sc + 3, y0 + o.b[1] * sc + 8, col, "10px sans-serif");
      });
      LA.text(ctx, "— kept   - - - not yet decided   (dropped boxes vanish)", x0, y0 + 60 * sc + 12, C.muted, "10px sans-serif");
    },
  });
})();
