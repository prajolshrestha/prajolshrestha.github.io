/*
 * Convex hull by Andrew's monotone chain, the kind of algorithm behind
 * multi_point.convex_hull. Points are sorted by x; the lower hull is built left
 * to right, the upper hull right to left. A point is popped whenever the last
 * three make a clockwise turn (cross product <= 0).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-geo-hull");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  function rng(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  function cross(o, a, b) {
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  }

  // Precompute every event so the animation can step through them.
  function events(pts) {
    var ev = [], lower = [], upper = [], i, c;
    for (i = 0; i < pts.length; i++) {
      while (lower.length >= 2 && (c = cross(lower[lower.length - 2], lower[lower.length - 1], pts[i])) <= 0) {
        ev.push({ kind: "pop", chain: "lower", stack: lower.slice(), cand: pts[i], c: c });
        lower.pop();
      }
      lower.push(pts[i]);
      ev.push({ kind: "push", chain: "lower", stack: lower.slice(), cand: pts[i], c: lower.length >= 3 ? cross(lower[lower.length - 3], lower[lower.length - 2], pts[i]) : null });
    }
    for (i = pts.length - 1; i >= 0; i--) {
      while (upper.length >= 2 && (c = cross(upper[upper.length - 2], upper[upper.length - 1], pts[i])) <= 0) {
        ev.push({ kind: "pop", chain: "upper", stack: upper.slice(), lower: lower.slice(), cand: pts[i], c: c });
        upper.pop();
      }
      upper.push(pts[i]);
      ev.push({ kind: "push", chain: "upper", stack: upper.slice(), lower: lower.slice(), cand: pts[i], c: upper.length >= 3 ? cross(upper[upper.length - 3], upper[upper.length - 2], pts[i]) : null });
    }
    var hull = lower.slice(0, -1).concat(upper.slice(0, -1));
    ev.push({ kind: "done", hull: hull, lower: lower, upper: upper });
    return ev;
  }

  LA.create({
    el: host,
    fps: 2.2,
    height: function (p, w) {
      return w < 520 ? 280 : 300;
    },
    params: [{ id: "n", label: "points", min: 6, max: 30, step: 1, value: 14 }],
    init: function (p) {
      var r = rng(11 + p.n), pts = [];
      for (var i = 0; i < p.n; i++) pts.push([Math.round(r() * 100) / 10, Math.round(r() * 60) / 10]);
      pts.sort(function (a, b) {
        return a[0] - b[0] || a[1] - b[1];
      });
      return { pts: pts, ev: events(pts), i: -1 };
    },
    done: function (s) {
      return s.i >= s.ev.length - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s) {
      var e = s.ev[Math.max(0, s.i)];
      if (s.i < 0) return s.pts.length + " points sorted by x; build the lower chain, then the upper";
      if (e.kind === "done") return "hull: " + e.hull.length + " of " + s.pts.length + " points, anticlockwise";
      return e.chain + " chain: " + (e.kind === "pop" ? "pop (right turn)" : "push") + "   stack size " + e.stack.length;
    },
    detail: function (s) {
      if (s.i < 0) return "cross(o, a, b) = (a−o)×(b−o): > 0 is a left (anticlockwise) turn, ≤ 0 a right turn or straight line";
      var e = s.ev[s.i];
      if (e.kind === "done") return "every point not on the hull was popped at least once; total work O(n log n), dominated by the sort";
      return "candidate (" + e.cand.join(", ") + ")" + (e.c == null ? "" : "   cross = " + e.c.toFixed(2) + (e.c > 0 ? "  > 0: keep the turn" : "  ≤ 0: the middle point cannot be on the hull"));
    },
    draw: function (ctx, s, p, C, d) {
      var pad = 22;
      var sc = Math.min((d.w - 2 * pad) / 10, (d.h - 2 * pad) / 6);
      var ox = (d.w - 10 * sc) / 2, oy = (d.h + 6 * sc) / 2;
      function X(x) { return ox + x * sc; }
      function Y(y) { return oy - y * sc; }
      var e = s.i >= 0 ? s.ev[s.i] : null;
      function path(list, color, w, close) {
        if (!list || list.length < 2) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        ctx.beginPath();
        list.forEach(function (q, k) {
          if (k) ctx.lineTo(X(q[0]), Y(q[1]));
          else ctx.moveTo(X(q[0]), Y(q[1]));
        });
        if (close) ctx.closePath();
        ctx.stroke();
      }
      if (e && e.kind === "done") {
        ctx.fillStyle = C.greenFill;
        ctx.beginPath();
        e.hull.forEach(function (q, k) {
          if (k) ctx.lineTo(X(q[0]), Y(q[1]));
          else ctx.moveTo(X(q[0]), Y(q[1]));
        });
        ctx.closePath();
        ctx.fill();
        path(e.hull, C.green, 2.4, true);
      } else if (e) {
        if (e.chain === "upper") path(e.lower, C.blue, 2, false);
        path(e.stack, e.chain === "lower" ? C.blue : C.violet, 2.4, false);
        if (e.kind === "pop") {
          var st = e.stack, last = st[st.length - 1];
          ctx.setLineDash([4, 3]);
          path([st[st.length - 2], e.cand], C.orange, 1.5, false);
          ctx.setLineDash([]);
          ctx.strokeStyle = C.orange;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(X(last[0]), Y(last[1]), 9, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      s.pts.forEach(function (q) {
        var isCand = e && e.cand && e.cand[0] === q[0] && e.cand[1] === q[1];
        ctx.fillStyle = isCand ? C.orange : C.ink;
        ctx.beginPath();
        ctx.arc(X(q[0]), Y(q[1]), isCand ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  });
})();
