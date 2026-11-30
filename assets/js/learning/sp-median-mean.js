/*
 * Running mean versus running median on a slow signal hit by spikes, the
 * situation in median_filter.m. A window slides along; the mean is dragged
 * towards every spike it touches, the median simply ignores a minority of
 * outliers.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-median");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 90;
  var SIG = [];
  for (var i = 0; i < N; i++) {
    var noise = Math.sin(i * 12.9898) * 43758.5453;
    noise = (noise - Math.floor(noise) - 0.5) * 0.25;
    SIG.push(Math.sin((2 * Math.PI * i) / 60) + 0.4 * Math.sin((2 * Math.PI * i) / 23) + noise);
  }
  [11, 12, 33, 52, 70, 71].forEach(function (k, j) {
    SIG[k] += j % 2 ? -3.2 : 3.6;
  });

  function win(n, k) {
    var lo = Math.max(0, n - k), hi = Math.min(N - 1, n + k);
    return SIG.slice(lo, hi + 1);
  }
  function mean(a) {
    return a.reduce(function (x, y) { return x + y; }, 0) / a.length;
  }
  function median(a) {
    var b = a.slice().sort(function (x, y) { return x - y; });
    var m = b.length >> 1;
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }

  LA.create({
    el: host,
    fps: 7,
    height: function (p, w) {
      return w < 560 ? 230 : 250;
    },
    params: [{ id: "k", label: "half-width k (window 2k + 1)", min: 1, max: 6, step: 1, value: 3 }],
    init: function () {
      return { n: -1, mean: [], med: [] };
    },
    done: function (s) {
      return s.n >= N - 1;
    },
    step: function (s, p) {
      s.n++;
      var w = win(s.n, p.k);
      s.mean.push(mean(w));
      s.med.push(median(w));
    },
    label: function (s, p) {
      return "window of " + (2 * p.k + 1) + " samples at n = " + Math.max(0, s.n);
    },
    detail: function (s, p) {
      if (s.n < 0) return "six spikes of ±3.2–3.6 on a smooth signal; both filters replace each sample with a statistic of its window";
      var w = win(s.n, p.k), sorted = w.slice().sort(function (x, y) { return x - y; });
      return "sorted window: [" + sorted.map(function (v) { return v.toFixed(2); }).join(", ") + "]" +
        "\nmean = " + mean(w).toFixed(2) + "    median = " + median(w).toFixed(2) + "    (the median is the middle value, so up to " + p.k + " outliers in the window cannot move it far)";
    },
    draw: function (ctx, s, p, C, d) {
      var L = 12, R = d.w - 12, mid = d.h / 2, A = d.h * 0.11;
      function X(n) {
        return L + ((R - L) * n) / (N - 1);
      }
      function Y(v) {
        return mid - v * A;
      }
      if (s.n >= 0) {
        var lo = Math.max(0, s.n - p.k), hi = Math.min(N - 1, s.n + p.k);
        ctx.fillStyle = C.orangeFill;
        ctx.fillRect(X(lo) - 3, 6, X(hi) - X(lo) + 6, d.h - 24);
      }
      ctx.fillStyle = C.muted;
      SIG.forEach(function (v, n) {
        ctx.beginPath();
        ctx.arc(X(n), Y(v), 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
      function line(arr, col, w) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.beginPath();
        arr.forEach(function (v, n) {
          if (n === 0) ctx.moveTo(X(n), Y(v));
          else ctx.lineTo(X(n), Y(v));
        });
        ctx.stroke();
      }
      line(s.mean, C.orange, 2);
      line(s.med, C.green, 2.4);
      LA.text(ctx, "— running mean", L, d.h - 8, C.orange, "11px sans-serif");
      LA.text(ctx, "— running median", L + 120, d.h - 8, C.green, "11px sans-serif");
      LA.text(ctx, "• samples", L + 250, d.h - 8, C.muted, "11px sans-serif");
    },
  });
})();
