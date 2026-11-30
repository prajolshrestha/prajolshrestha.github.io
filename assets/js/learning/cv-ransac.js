/*
 * RANSAC, the loop in ransac.py, on the simplest model: a line through
 * 2 sampled points. 40 points, 24 on a line (with noise) and 16 outliers.
 * Each step draws a minimal sample, counts points within the threshold, and
 * keeps the best model so far. The readout compares with the iteration count
 * N = log(1 - p) / log(1 - w^s) needed for 99% confidence.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cv-ransac");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var seed = 11;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  var PTS = [];
  for (var i = 0; i < 24; i++) {
    var x = 0.05 + 0.9 * rnd();
    PTS.push({ x: x, y: 0.25 + 0.5 * x + (rnd() - 0.5) * 0.05, inlier: true });
  }
  for (i = 0; i < 16; i++) PTS.push({ x: 0.05 + 0.9 * rnd(), y: 0.05 + 0.9 * rnd(), inlier: false });

  function lineFrom(a, b) {
    // n . p = c with unit normal n
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
    var n = [-dy / L, dx / L];
    return { n: n, c: n[0] * a.x + n[1] * a.y };
  }
  function count(line, thr) {
    var k = 0;
    PTS.forEach(function (q) {
      if (Math.abs(line.n[0] * q.x + line.n[1] * q.y - line.c) < thr) k++;
    });
    return k;
  }

  LA.create({
    el: host,
    fps: 1.6,
    height: function (p, w) {
      return Math.min(w - 24, 340) * 0.75 + 30;
    },
    params: [{ id: "thr", label: "inlier threshold", min: 0.01, max: 0.08, step: 0.01, value: 0.03 }],
    init: function () {
      seed = 99;
      return { it: 0, cur: null, best: null, bestN: 0, sample: null, n: 0 };
    },
    done: function (s) {
      return s.it >= 15;
    },
    step: function (s, p) {
      var a = Math.floor(rnd() * PTS.length), b;
      do b = Math.floor(rnd() * PTS.length); while (b === a);
      s.sample = [a, b];
      s.cur = lineFrom(PTS[a], PTS[b]);
      s.n = count(s.cur, p.thr);
      if (s.n > s.bestN) {
        s.bestN = s.n;
        s.best = s.cur;
      }
      s.it++;
    },
    label: function (s) {
      return s.it === 0 ? "40 points: 24 near a line, 16 outliers (w = 0.6)" : "iteration " + s.it + ": this sample " + s.n + " inliers, best so far " + s.bestN;
    },
    detail: function (s) {
      var w = 0.6, need2 = Math.ceil(Math.log(0.01) / Math.log(1 - w * w)), need4 = Math.ceil(Math.log(0.01) / Math.log(1 - Math.pow(w, 4))), need8 = Math.ceil(Math.log(0.01) / Math.log(1 - Math.pow(w, 8)));
      var good = s.sample ? PTS[s.sample[0]].inlier && PTS[s.sample[1]].inlier : null;
      return (s.sample ? "sample: " + (good ? "both points are true inliers" : "contains an outlier") + "\n" : "") +
        "for 99% confidence with w = 0.6: line (s = 2) needs " + need2 + " draws, homography (s = 4) " + need4 + ", fundamental matrix (s = 8) " + need8;
    },
    draw: function (ctx, s, p, C, d) {
      var size = Math.min(d.w - 24, 340), x0 = (d.w - size) / 2, y0 = 14, hh = size * 0.75;
      function X(v) {
        return x0 + v * size;
      }
      function Y(v) {
        return y0 + (1 - v) * hh;
      }
      ctx.strokeStyle = C.grid;
      ctx.strokeRect(x0, y0, size, hh);
      function drawLine(line, col, width, band) {
        // intersect with x = 0 and x = 1
        var n = line.n, c = line.c, pts = [];
        if (Math.abs(n[1]) > 1e-6) {
          pts = [[0, c / n[1]], [1, (c - n[0]) / n[1]]];
        } else {
          pts = [[c / n[0], 0], [c / n[0], 1]];
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, y0, size, hh);
        ctx.clip();
        if (band) {
          ctx.strokeStyle = band;
          ctx.lineWidth = (2 * p.thr * hh) / Math.max(Math.abs(n[1]), 0.2);
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          ctx.moveTo(X(pts[0][0]), Y(pts[0][1]));
          ctx.lineTo(X(pts[1][0]), Y(pts[1][1]));
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(X(pts[0][0]), Y(pts[0][1]));
        ctx.lineTo(X(pts[1][0]), Y(pts[1][1]));
        ctx.stroke();
        ctx.restore();
      }
      if (s.best) drawLine(s.best, C.green, 2.5, C.greenFill);
      if (s.cur && s.cur !== s.best) drawLine(s.cur, C.orange, 1.5, null);
      PTS.forEach(function (q, k) {
        var inBest = s.best && Math.abs(s.best.n[0] * q.x + s.best.n[1] * q.y - s.best.c) < p.thr;
        var sampled = s.sample && (s.sample[0] === k || s.sample[1] === k);
        ctx.fillStyle = sampled ? C.orange : inBest ? C.green : C.muted;
        ctx.beginPath();
        ctx.arc(X(q.x), Y(q.y), sampled ? 5.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
      LA.text(ctx, "● sample   — best line + inliers", x0 + 6, y0 + hh + 10, C.muted, "10px sans-serif");
    },
  });
})();
