/*
 * Shared helpers for the statistical signal processing animations: seeded
 * random numbers, small plotting primitives, and a symmetric eigen-solver.
 * Everything is deterministic for a given seed, so Reset replays the same run.
 */
(function () {
  "use strict";
  if (window.SSP) return;
  var FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) {
    return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  }
  function npdf(x, m, s) {
    var z = (x - m) / s;
    return Math.exp(-0.5 * z * z) / (s * Math.sqrt(2 * Math.PI));
  }
  // Normal cdf through the Abramowitz-Stegun 7.1.26 erf (error below 1.5e-7).
  function ncdf(z) {
    var x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
    var e = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return z >= 0 ? 0.5 * (1 + e) : 0.5 * (1 - e);
  }
  // Numbers with a real minus sign.
  function f(v, d) {
    var s = Math.abs(v).toFixed(d == null ? 2 : d);
    return (v < 0 && Number(s) !== 0 ? "\u2212" : "") + s;
  }
  // Tick labels in units of pi.
  function pi(v) {
    return v === 0 ? "0" : Math.abs(v) === 1 ? (v < 0 ? "\u2212" : "") + "\u03c0" : f(v, 1) + "\u03c0";
  }
  function text(ctx, s, x, y, color, size, align, bold) {
    window.LearningAnim.text(ctx, s, x, y, color, (bold ? "600 " : "") + (size || 11) + "px " + FONT, align);
  }

  /*
   * A plot area. b = {x, y, w, h} in pixels, r = [x0, x1, y0, y1] in data units.
   * o: title, xt / yt (tick values), xl (label at the right end), zero (draw y = 0).
   */
  function plot(ctx, b, r, C, o) {
    o = o || {};
    var P = {
      b: b,
      r: r,
      X: function (v) { return b.x + ((v - r[0]) / (r[1] - r[0])) * b.w; },
      Y: function (v) { return b.y + b.h - ((v - r[2]) / (r[3] - r[2])) * b.h; },
    };
    ctx.lineWidth = 1;
    (o.yt || []).forEach(function (v) {
      ctx.strokeStyle = C.grid;
      ctx.beginPath();
      ctx.moveTo(b.x, P.Y(v));
      ctx.lineTo(b.x + b.w, P.Y(v));
      ctx.stroke();
      text(ctx, o.yf ? o.yf(v) : f(v, v % 1 ? 1 : 0), b.x - 5, P.Y(v), C.muted, 10, "right");
    });
    var base = o.zero ? P.Y(0) : b.y + b.h;
    ctx.strokeStyle = C.muted;
    ctx.beginPath();
    ctx.moveTo(b.x, base);
    ctx.lineTo(b.x + b.w, base);
    ctx.stroke();
    (o.xt || []).forEach(function (v) {
      ctx.beginPath();
      ctx.moveTo(P.X(v), b.y + b.h);
      ctx.lineTo(P.X(v), b.y + b.h + 3);
      ctx.stroke();
      text(ctx, o.xf ? o.xf(v) : f(v, v % 1 ? 1 : 0), P.X(v), b.y + b.h + 11, C.muted, 10, "center");
    });
    if (o.xl) text(ctx, o.xl, b.x + b.w, b.y + b.h + 23, C.muted, 10, "right");
    if (o.title) text(ctx, o.title, b.x, b.y - 10, C.ink, 11, "left", true);
    return P;
  }
  function clip(ctx, P, fn) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(P.b.x, P.b.y - 1, P.b.w, P.b.h + 2);
    ctx.clip();
    fn();
    ctx.restore();
  }
  function line(ctx, P, xs, ys, color, width, dash) {
    clip(ctx, P, function () {
      ctx.strokeStyle = color;
      ctx.lineWidth = width || 2;
      ctx.setLineDash(dash || []);
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (var i = 0; i < ys.length; i++) {
        var x = P.X(xs ? xs[i] : i), y = P.Y(ys[i]);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }
  function fn(ctx, P, g, color, width, dash, n) {
    var xs = [], ys = [];
    n = n || 160;
    for (var i = 0; i <= n; i++) {
      xs.push(P.r[0] + ((P.r[1] - P.r[0]) * i) / n);
      ys.push(g(xs[i]));
    }
    line(ctx, P, xs, ys, color, width, dash);
  }
  function area(ctx, P, g, a, b, fill, alpha) {
    if (b <= a) return;
    clip(ctx, P, function () {
      ctx.globalAlpha = alpha == null ? 1 : alpha;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(P.X(a), P.Y(Math.max(0, P.r[2])));
      for (var i = 0; i <= 80; i++) {
        var x = a + ((b - a) * i) / 80;
        ctx.lineTo(P.X(x), P.Y(g(x)));
      }
      ctx.lineTo(P.X(b), P.Y(Math.max(0, P.r[2])));
      ctx.closePath();
      ctx.fill();
    });
  }
  function vline(ctx, P, x, color, width, dash) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1;
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    ctx.moveTo(P.X(x), P.b.y);
    ctx.lineTo(P.X(x), P.b.y + P.b.h);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function hline(ctx, P, y, color, width, dash) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1;
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    ctx.moveTo(P.b.x, P.Y(y));
    ctx.lineTo(P.b.x + P.b.w, P.Y(y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function dot(ctx, x, y, r, color, alpha) {
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Bars of width dx starting at x0.
  function bars(ctx, P, x0, dx, ys, fill, alpha) {
    var gap = Math.min(2, (P.X(dx) - P.X(0)) * 0.25);
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = fill;
    for (var i = 0; i < ys.length; i++) {
      if (!ys[i]) continue;
      var a = P.X(x0 + i * dx), b = P.X(x0 + (i + 1) * dx), y = Math.max(P.b.y, P.Y(ys[i]));
      ctx.fillRect(a + gap / 2, y, b - a - gap, P.Y(0) - y);
    }
    ctx.globalAlpha = 1;
  }
  // Stems, the usual picture of a discrete-time signal.
  function stems(ctx, P, xs, ys, color, r) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    for (var i = 0; i < ys.length; i++) {
      var x = P.X(xs ? xs[i] : i), y = Math.max(P.b.y, Math.min(P.b.y + P.b.h, P.Y(ys[i])));
      ctx.beginPath();
      ctx.moveTo(x, P.Y(0));
      ctx.lineTo(x, y);
      ctx.stroke();
      if (r !== 0) dot(ctx, x, y, r || 2.4, color);
    }
  }
  function hist(data, lo, hi, n) {
    var h = new Array(n).fill(0), dx = (hi - lo) / n;
    data.forEach(function (v) {
      var i = Math.floor((v - lo) / dx);
      if (i >= 0 && i < n) h[i]++;
    });
    return h.map(function (c) { return data.length ? c / (data.length * dx) : 0; });
  }
  function arrow(ctx, x1, y1, x2, y2, color, width) {
    var L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 1) return;
    var ux = (x2 - x1) / L, uy = (y2 - y1) / L, k = Math.min(8, L * 0.5);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width || 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - ux * k * 0.8, y2 - uy * k * 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * k - uy * k * 0.5, y2 - uy * k + ux * k * 0.5);
    ctx.lineTo(x2 - ux * k + uy * k * 0.5, y2 - uy * k - ux * k * 0.5);
    ctx.closePath();
    ctx.fill();
  }
  function legend(ctx, items, x, y, C, gap) {
    items.forEach(function (it) {
      ctx.strokeStyle = it[1];
      ctx.lineWidth = 3;
      ctx.setLineDash(it[2] || []);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 14, y);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, it[0], x + 19, y, C.muted, 10.5);
      ctx.font = "10.5px " + FONT;
      x += 19 + ctx.measureText(it[0]).width + (gap || 14);
    });
  }
  // Eigenvalues (descending) and vectors of [[a, b], [b, c]].
  function eig2(a, b, c) {
    var m = (a + c) / 2, d = Math.hypot((a - c) / 2, b), t = 0.5 * Math.atan2(2 * b, a - c);
    return { l: [m + d, m - d], t: t };
  }
  // Contour of constant Mahalanobis distance k for mean m, covariance [a, b, c].
  function ellipse(ctx, P, m, S, k, color, width, dash) {
    var e = eig2(S[0], S[1], S[2]), c = Math.cos(e.t), s = Math.sin(e.t);
    var A = k * Math.sqrt(Math.max(0, e.l[0])), B = k * Math.sqrt(Math.max(0, e.l[1])), xs = [], ys = [];
    for (var i = 0; i <= 72; i++) {
      var u = (i / 72) * 2 * Math.PI, p = A * Math.cos(u), q = B * Math.sin(u);
      xs.push(m[0] + p * c - q * s);
      ys.push(m[1] + p * s + q * c);
    }
    line(ctx, P, xs, ys, color, width || 1.6, dash);
  }
  // Cyclic Jacobi for a real symmetric matrix: values descending, vectors as rows.
  function eigSym(A) {
    var n = A.length, M = A.map(function (r) { return r.slice(); });
    var V = M.map(function (_, i) { return M.map(function (_, j) { return i === j ? 1 : 0; }); });
    for (var sweep = 0; sweep < 30; sweep++) {
      var off = 0, p, q, k;
      for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) off += M[p][q] * M[p][q];
      if (off < 1e-18) break;
      for (p = 0; p < n; p++) {
        for (q = p + 1; q < n; q++) {
          if (Math.abs(M[p][q]) < 1e-14) continue;
          var th = (M[q][q] - M[p][p]) / (2 * M[p][q]);
          var t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1));
          var c = 1 / Math.sqrt(t * t + 1), s = t * c;
          for (k = 0; k < n; k++) {
            var a = M[k][p], b = M[k][q];
            M[k][p] = c * a - s * b;
            M[k][q] = s * a + c * b;
          }
          for (k = 0; k < n; k++) {
            a = M[p][k]; b = M[q][k];
            M[p][k] = c * a - s * b;
            M[q][k] = s * a + c * b;
            a = V[p][k]; b = V[q][k];
            V[p][k] = c * a - s * b;
            V[q][k] = s * a + c * b;
          }
        }
      }
    }
    var idx = M.map(function (_, i) { return i; }).sort(function (i, j) { return M[j][j] - M[i][i]; });
    return { values: idx.map(function (i) { return M[i][i]; }), vectors: idx.map(function (i) { return V[i]; }) };
  }

  /* The course mascot: a small bat. x, y is the body centre, u the wing phase. */
  function bat(ctx, x, y, k, u, C, dir) {
    var up = Math.sin(u) * 0.45;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir < 0 ? -k : k, k);
    ctx.fillStyle = C.violet;
    [-1, 1].forEach(function (s) {
      ctx.beginPath();
      ctx.moveTo(s * 3, -3);
      ctx.quadraticCurveTo(s * 13, -12 - 14 * up, s * 26, -6 - 22 * up);
      ctx.quadraticCurveTo(s * 21, 0 - 12 * up, s * 19, 5 - 12 * up);
      ctx.quadraticCurveTo(s * 14, 0 - 5 * up, s * 11, 6 - 5 * up);
      ctx.quadraticCurveTo(s * 7, 2, s * 3, 5);
      ctx.closePath();
      ctx.fill();
    });
    ctx.beginPath();
    ctx.ellipse(0, 1, 5, 8, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -8, 5, 0, 2 * Math.PI);
    ctx.fill();
    [-1, 1].forEach(function (s) {
      ctx.beginPath();
      ctx.moveTo(s * 1, -11);
      ctx.lineTo(s * 5.5, -18);
      ctx.lineTo(s * 5, -8);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = C.face;
    ctx.beginPath();
    ctx.arc(-2, -8.5, 1.1, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(2, -8.5, 1.1, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }

  /* Unicycle robot from the side: one wheel, a post and a box with an eye. */
  function uni(ctx, x, y, k, roll, C, lean) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -10, 10, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    for (var i = 0; i < 3; i++) {
      var a = roll + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(-9 * Math.cos(a), -10 - 9 * Math.sin(a));
      ctx.lineTo(9 * Math.cos(a), -10 + 9 * Math.sin(a));
      ctx.stroke();
    }
    ctx.translate(0, -10);
    ctx.rotate(lean || 0);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -16);
    ctx.stroke();
    ctx.fillStyle = C.blue;
    window.LearningAnim.roundRect(ctx, -9, -34, 18, 19, 4);
    ctx.fill();
    dot(ctx, 4, -26, 3, C.face);
    dot(ctx, 5, -26, 1.4, C.ink);
    ctx.restore();
  }

  /*
   * Humanoid robot from the side, walking to the right. Feet are at y; u is the
   * gait phase in steps (one unit = one footfall).
   */
  function humanoid(ctx, x, y, k, u, C) {
    var L = 17, H = 33, bounce = 1.6 * Math.cos(2 * Math.PI * u);
    ctx.save();
    ctx.translate(x, y - bounce * k);
    ctx.scale(k, k);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    function leg(ph, col) {
      // Foot path: on the ground for half the cycle, lifted for the other half.
      var c = ((ph % 2) + 2) % 2, stance = c < 1, fx = stance ? 11 - 22 * c : -11 + 22 * (c - 1), fy = (stance ? 0 : -8 * Math.sin(Math.PI * (c - 1))) + bounce;
      var d = Math.min(2 * L - 0.1, Math.hypot(fx, fy + H)), mx = fx / 2, my = (fy - H) / 2, h = Math.sqrt(Math.max(0, L * L - (d * d) / 4));
      var kx = mx + (h * (fy + H)) / d, ky = my - (h * fx) / d;
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -H);
      ctx.lineTo(kx, ky);
      ctx.lineTo(fx, fy - 2);
      ctx.lineTo(fx + 6, fy - 2);
      ctx.stroke();
    }
    function arm(a, col) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -H - 22);
      ctx.lineTo(9 * Math.sin(a), -H - 22 + 11);
      ctx.lineTo(9 * Math.sin(a) + 8 * Math.sin(a + 0.6), -H - 11 + 8);
      ctx.stroke();
    }
    var sw = 0.6 * Math.cos(Math.PI * u);
    leg(u + 1, C.muted);
    arm(sw, C.muted);
    ctx.fillStyle = C.blue;
    window.LearningAnim.roundRect(ctx, -6.5, -H - 26, 13, 27, 4);
    ctx.fill();
    leg(u, C.ink);
    arm(-sw, C.ink);
    ctx.fillStyle = C.blue;
    window.LearningAnim.roundRect(ctx, -6, -H - 40, 13, 12, 4);
    ctx.fill();
    dot(ctx, 3.5, -H - 34, 2.4, C.face);
    ctx.restore();
  }

  window.SSP = {
    FONT: FONT, rng: rng, gauss: gauss, npdf: npdf, ncdf: ncdf, f: f, pi: pi, text: text, plot: plot, clip: clip,
    line: line, fn: fn, area: area, vline: vline, hline: hline, dot: dot, bars: bars, stems: stems, hist: hist,
    arrow: arrow, legend: legend, eig2: eig2, ellipse: ellipse, eigSym: eigSym, bat: bat, uni: uni, humanoid: humanoid,
  };
})();
