/*
 * Lagrangian duality, live. Left: the Lagrangian L(x, lam) = f(x) + lam * h(x)
 * as lam sweeps - the constraint term tilts the curve, and its lowest value is
 * the dual function g(lam). Right: g traced out, always below the primal
 * optimum p*. Convex problem: g touches p* (strong duality). Non-convex
 * problem: g stays below - a duality gap.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-co-duality");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var PROBLEMS = {
    convex: {
      name: "min x²  s.t.  x ≥ 1",
      f: function (x) { return x * x; },
      h: function (x) { return 1 - x; }, // h(x) <= 0, multiplier lam >= 0
      xr: [-1.5, 3], yr: [-1.5, 4], lr: [0, 4], gr: [-0.3, 1.3],
      pstar: 1, xstar: 1, lamName: "λ",
    },
    nonconvex: {
      name: "min x²(1−x)²  s.t.  x = 0.5",
      f: function (x) { return x * x * (1 - x) * (1 - x); },
      h: function (x) { return x - 0.5; }, // equality, multiplier nu free
      xr: [-0.6, 1.6], yr: [-0.12, 0.2], lr: [-0.3, 0.3], gr: [-0.17, 0.09],
      pstar: 0.0625, xstar: 0.5, lamName: "ν",
    },
  };

  function dual(P, lam) {
    var best = Infinity, bx = 0;
    for (var i = 0; i <= 600; i++) {
      var x = P.xr[0] - 1 + ((P.xr[1] - P.xr[0] + 2) * i) / 600;
      var L = P.f(x) + lam * P.h(x);
      if (L < best) {
        best = L;
        bx = x;
      }
    }
    return { g: best, x: bx };
  }

  // The dual curve never changes for a given problem, so compute it once.
  var CACHE = {};
  function curveOf(key) {
    if (CACHE[key]) return CACHE[key];
    var P = PROBLEMS[key], pts = [], best = -Infinity;
    for (var i = 0; i <= 200; i++) {
      var l = P.lr[0] + ((P.lr[1] - P.lr[0]) * i) / 200;
      var g = dual(P, l).g;
      pts.push([l, g]);
      best = Math.max(best, g);
    }
    CACHE[key] = { pts: pts, best: best };
    return CACHE[key];
  }

  function lamAt(s, P) {
    var u = 0.5 - 0.5 * Math.cos((s.t || 0) * 0.55);
    return P.lr[0] + (P.lr[1] - P.lr[0]) * u;
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 560 ? 520 : 300;
    },
    params: [
      {
        id: "prob",
        label: "problem",
        value: "convex",
        choices: [
          { value: "convex", label: "convex: x² with x ≥ 1" },
          { value: "nonconvex", label: "non-convex: the repo's x²(1−x)²" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var P = PROBLEMS[p.prob];
      var best = curveOf(p.prob).best;
      var gap = P.pstar - best;
      return P.name + ":   p* = " + P.pstar + ",   max g = " + best.toFixed(4) + ",   gap = " + (gap < 1e-3 ? "0 (strong duality)" : gap.toFixed(4));
    },
    detail: function (s, p) {
      var P = PROBLEMS[p.prob];
      var lam = lamAt(s, P);
      var r = dual(P, lam);
      return P.lamName + " = " + lam.toFixed(3) + "    g(" + P.lamName + ") = minₓ L(x, " + P.lamName + ") = " + r.g.toFixed(4) +
        "  at x = " + r.x.toFixed(3) + "    ≤ p* = " + P.pstar + "  (weak duality, always)";
    },
    draw: function (ctx, s, p, C, d) {
      var P = PROBLEMS[p.prob];
      var lam = lamAt(s, P);
      var stacked = d.w < 560;
      var gap = 34;
      var bw = stacked ? d.w - 50 : (d.w - 50 - gap) / 2;
      var bh = stacked ? (d.h - 70) / 2 : d.h - 46;
      var left = { x: 40, y: 22, w: bw, h: bh };
      var right = stacked ? { x: 40, y: 22 + bh + 40, w: bw, h: bh } : { x: 40 + bw + gap, y: 22, w: bw, h: bh };

      function frame(box, xr, yr, title, xl) {
        ctx.strokeStyle = C.grid;
        ctx.lineWidth = 1;
        ctx.strokeRect(box.x + 0.5, box.y + 0.5, box.w, box.h);
        ctx.fillStyle = C.ink;
        ctx.font = "600 11px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.fillText(title, box.x, box.y - 7);
        ctx.fillStyle = C.muted;
        ctx.font = "10px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(xl, box.x + box.w, box.y + box.h + 13);
        return function (x, y) {
          return [box.x + ((x - xr[0]) / (xr[1] - xr[0])) * box.w, box.y + box.h - ((y - yr[0]) / (yr[1] - yr[0])) * box.h];
        };
      }
      function curve(T, fn, a, b, color, w, dash) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        for (var i = 0; i <= 160; i++) {
          var x = a + ((b - a) * i) / 160;
          var q = T(x, fn(x));
          i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
        }
        ctx.stroke();
        ctx.restore();
      }
      function hline(T, y, x0, x1, color, dash, txt) {
        var a = T(x0, y), b = T(x1, y);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.3;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
        ctx.restore();
        if (txt) {
          ctx.fillStyle = C.muted;
          ctx.font = "10px sans-serif";
          ctx.textAlign = "right";
          ctx.textBaseline = "bottom";
          ctx.fillText(txt, b[0] - 2, b[1] - 2);
        }
      }
      function dot(q, color) {
        ctx.fillStyle = C.face;
        ctx.beginPath();
        ctx.arc(q[0], q[1], 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(q[0], q[1], 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      // Left panel: f and the Lagrangian.
      var L = frame(left, P.xr, P.yr, "f(x) and the Lagrangian L(x, " + P.lamName + ")", "x");
      ctx.beginPath();
      ctx.rect(left.x, left.y, left.w, left.h);
      ctx.clip();
      hline(L, 0, P.xr[0], P.xr[1], C.grid);
      curve(L, P.f, P.xr[0], P.xr[1], C.muted, 1.6);
      curve(L, function (x) { return P.f(x) + lam * P.h(x); }, P.xr[0], P.xr[1], C.blue, 2.4);
      var r = dual(P, lam);
      dot(L(r.x, r.g), C.orange);
      dot(L(P.xstar, P.pstar), C.ink);
      ctx.restore();

      // Right panel: the dual function so far.
      ctx.save();
      var R = frame(right, P.lr, P.gr, "dual function g(" + P.lamName + ") = minₓ L", P.lamName);
      ctx.beginPath();
      ctx.rect(right.x, right.y, right.w, right.h);
      ctx.clip();
      hline(R, P.pstar, P.lr[0], P.lr[1], C.ink, [5, 4], "p* = " + P.pstar);
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      curveOf(p.prob).pts.forEach(function (q, i) {
        if (q[0] > lam) return;
        var z = R(q[0], q[1]);
        i ? ctx.lineTo(z[0], z[1]) : ctx.moveTo(z[0], z[1]);
      });
      ctx.stroke();
      dot(R(lam, r.g), C.orange);
      ctx.restore();
    },
  });
})();
