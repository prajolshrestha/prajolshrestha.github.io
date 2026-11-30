/*
 * The centroid of a LineString is not the average of its vertices: it is the
 * average of the segment midpoints, weighted by segment length. The third
 * vertex circles around while both points are recomputed.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-geo-centroid");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var P1 = [2.2, 4.2], P2 = [7.2, -25.1];

  function third(t) {
    // At t = 0 the third vertex sits at the notebook's (9.26, -2.456).
    var u = 0.6 * t;
    return [9.26 + 6 * Math.sin(u), -2.456 - 8 * (1 - Math.cos(u))];
  }

  function stats(pts) {
    var L = 0, mx = 0, my = 0, segs = [];
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i];
      var l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ l: l, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] });
      L += l;
      mx += l * (a[0] + b[0]) / 2;
      my += l * (a[1] + b[1]) / 2;
    }
    var vx = 0, vy = 0;
    pts.forEach(function (q) {
      vx += q[0] / pts.length;
      vy += q[1] / pts.length;
    });
    return { L: L, c: [mx / L, my / L], v: [vx, vy], segs: segs };
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 520 ? 300 : 300;
    },
    init: function () {
      return { t: 0 };
    },
    label: function (s) {
      var st = stats([P1, P2, third(s.t || 0)]);
      return "line.length = " + st.L.toFixed(2) + "   centroid (" + st.c[0].toFixed(2) + ", " + st.c[1].toFixed(2) + ")   vertex average (" + st.v[0].toFixed(2) + ", " + st.v[1].toFixed(2) + ")";
    },
    detail: function (s) {
      var st = stats([P1, P2, third(s.t || 0)]);
      return "segment lengths " + st.segs.map(function (g) { return g.l.toFixed(2); }).join(" + ") + " = " + st.L.toFixed(2) +
        "\ncentroid = (" + st.segs.map(function (g) { return g.l.toFixed(1) + "·m"; }).join(" + ") + ") / " + st.L.toFixed(1) + "  — the longer segment pulls harder";
    },
    draw: function (ctx, s, p, C, d) {
      var pts = [P1, P2, third(s.t || 0)];
      var st = stats(pts);
      // Fixed window so the view does not jump: x in [-1, 17], y in [-27, 6].
      var x0 = -1, x1 = 17, y0 = -27, y1 = 6, pad = 16;
      var sc = Math.min((d.w - 2 * pad) / (x1 - x0), (d.h - 2 * pad) / (y1 - y0));
      var ox = (d.w - (x1 - x0) * sc) / 2 - x0 * sc, oy = (d.h + (y1 - y0) * sc) / 2 + y0 * sc;
      function X(x) { return ox + x * sc; }
      function Y(y) { return oy - y * sc; }
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach(function (q, k) {
        if (k) ctx.lineTo(X(q[0]), Y(q[1]));
        else ctx.moveTo(X(q[0]), Y(q[1]));
      });
      ctx.stroke();
      // Segment midpoints, sized by their weight.
      st.segs.forEach(function (g) {
        ctx.fillStyle = C.blueFill;
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(X(g.m[0]), Y(g.m[1]), 3 + g.l / 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      pts.forEach(function (q, k) {
        ctx.fillStyle = C.ink;
        ctx.beginPath();
        ctx.arc(X(q[0]), Y(q[1]), 3.5, 0, Math.PI * 2);
        ctx.fill();
        LA.text(ctx, "p" + (k + 1), X(q[0]) + 7, Y(q[1]) - 7, C.muted, "11px sans-serif");
      });
      function marker(q, color, name, dy) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(X(q[0]), Y(q[1]) - 7);
        ctx.lineTo(X(q[0]) + 7, Y(q[1]));
        ctx.lineTo(X(q[0]), Y(q[1]) + 7);
        ctx.lineTo(X(q[0]) - 7, Y(q[1]));
        ctx.closePath();
        ctx.fill();
        LA.text(ctx, name, X(q[0]) - 12, Y(q[1]) + dy, color, "11px sans-serif", "right");
      }
      marker(st.v, C.orange, "vertex average", st.v[1] > st.c[1] ? -10 : 10);
      marker(st.c, C.green, "line.centroid", st.v[1] > st.c[1] ? 10 : -10);
    },
  });
})();
