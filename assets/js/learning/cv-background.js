/*
 * Background estimation from 14_app_01.py on one pixel of the traffic video
 * (05_Optical_Flow/data/slow_traffic_small.mp4, pixel at row 230, column 330,
 * every third frame). The road is the background; passing cars make spikes.
 * The median of 25 randomly chosen frames ignores the spikes - the mean does not.
 * |value - median| > 30 marks the pixel as foreground.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cv-background");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var SERIES = [65,64,92,115,125,127,155,165,228,222,207,188,160,146,129,108,127,132,130,130,131,131,129,129,129,129,129,129,129,129,129,129,129,130,130,131,130,132,130,130,130,131,131,130,129,130,130,129,129,129,130,132,130,135,115,66,67,58,50,58,67,65,64,73,78,108,186,134,250,194,71,65,71,90,109,102,62,60,60,56,60,60,59,61,60,59,59,57,58,58,64,96,103,215,85,49,46,47,39,37,40,40,43,43,43,42,40,43,43,43,45,45,44,45,45,72,85,91,96,101,68,51,61,69,83,88,75,69,64,75,120,142,148,163,185,221,226,118,92,87,87,102,116,202,175,151,139,130,122,115,104,98,95,85,82,81,80,81,85,89,71,71,67,94,102,132,128,131,128,129,129,129,129,129,129,129,129,129,129,129,129,129,129,129,129,129,129,129,130,130,130,130,130,130,130,130,130,130,130,130,130,130,131,131,131,131,131,131,130,130,130,130,130,130,130,130,130,130,130,130,130,129,130,130,130,131,130,131,130,129,128,129,129,130,129,129,129,129,128,130,130,130,129,130,130,130,130,130,130,130,129,129,130,130,129,130,130,129,130,130,130,130,130,130,130,130,130,130,130,130,130,130,130,130,130,131,130,130,130,130,132,132,130,130,130,130,130,131,130,130,130,130,131,130,130,129,130,130,130,130,130,130,130,130,130];
  var N = SERIES.length;
  var seed = 3;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 560 ? 260 : 240;
    },
    params: [{ id: "k", label: "frames sampled", min: 3, max: 51, step: 2, value: 25 }],
    init: function (p) {
      seed = 3;
      var ids = [];
      for (var i = 0; i < p.k; i++) ids.push(Math.floor(rnd() * N));
      var vals = ids.map(function (i) {
        return SERIES[i];
      }).sort(function (a, b) {
        return a - b;
      });
      var med = vals[Math.floor(vals.length / 2)];
      var mean = vals.reduce(function (a, b) {
        return a + b;
      }, 0) / vals.length;
      return { t: 0, ids: ids, med: med, mean: mean };
    },
    label: function (s, p) {
      return "median of " + p.k + " samples = " + s.med + "   mean = " + s.mean.toFixed(1);
    },
    detail: function (s) {
      var i = Math.floor(((s.t || 0) * 12) % N), v = SERIES[i], fg = Math.abs(v - s.med) > 30;
      var fgCount = SERIES.filter(function (x) {
        return Math.abs(x - s.med) > 30;
      }).length;
      return "frame " + i * 3 + ": value " + v + ", |" + v + " − " + s.med + "| = " + Math.abs(v - s.med) + (fg ? " > 30 → foreground (a car)" : " ≤ 30 → background (road)") +
        "\nover the whole clip this pixel is foreground in " + ((100 * fgCount) / N).toFixed(0) + "% of frames";
    },
    draw: function (ctx, s, p, C, d) {
      var L = 34, Rr = d.w - 12, T = 12, Bm = d.h - 26;
      function X(i) {
        return L + (i / (N - 1)) * (Rr - L);
      }
      function Y(v) {
        return Bm - (v / 255) * (Bm - T);
      }
      ctx.fillStyle = C.idle;
      ctx.fillRect(L, Y(s.med + 30), Rr - L, Y(s.med - 30) - Y(s.med + 30));
      [0, 128, 255].forEach(function (v) {
        LA.text(ctx, String(v), L - 6, Y(v), C.muted, "10px sans-serif", "right");
      });
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      SERIES.forEach(function (v, i) {
        if (i === 0) ctx.moveTo(X(i), Y(v));
        else ctx.lineTo(X(i), Y(v));
      });
      ctx.stroke();
      s.ids.forEach(function (i) {
        ctx.fillStyle = C.violet;
        ctx.beginPath();
        ctx.arc(X(i), Y(SERIES[i]), 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(L, Y(s.med));
      ctx.lineTo(Rr, Y(s.med));
      ctx.stroke();
      ctx.strokeStyle = C.orange;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(L, Y(s.mean));
      ctx.lineTo(Rr, Y(s.mean));
      ctx.stroke();
      ctx.setLineDash([]);
      var i = Math.floor(((s.t || 0) * 12) % N), v = SERIES[i];
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X(i), T);
      ctx.lineTo(X(i), Bm);
      ctx.stroke();
      ctx.fillStyle = Math.abs(v - s.med) > 30 ? C.orange : C.green;
      ctx.beginPath();
      ctx.arc(X(i), Y(v), 5, 0, Math.PI * 2);
      ctx.fill();
      LA.text(ctx, "— median   - - mean   ● sampled frames   grey band: median ± 30", L, d.h - 10, C.muted, "10px sans-serif");
    },
  });
})();
