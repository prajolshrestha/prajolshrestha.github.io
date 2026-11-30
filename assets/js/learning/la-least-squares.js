/*
 * Least squares as literal squares: each residual is drawn as a square, and
 * the line glides from your guess to the fit that makes their total area least.
 * Data is the notebook's example: y = [-4, 0, -3, 1, 2, 8, 5, 8] at x = 0..7.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-least-squares");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  var Y = [-4, 0, -3, 1, 2, 8, 5, 8];
  var N = Y.length;
  // Closed-form fit with intercept: slope = Sxy / Sxx, b0 = ybar - slope * xbar.
  var xbar = (N - 1) / 2;
  var ybar = Y.reduce(function (a, b) { return a + b; }, 0) / N;
  var sxy = 0, sxx = 0;
  for (var i = 0; i < N; i++) {
    sxy += (i - xbar) * (Y[i] - ybar);
    sxx += (i - xbar) * (i - xbar);
  }
  var BEST = { m: sxy / sxx, b: ybar - (sxy / sxx) * xbar };
  var CYCLE = 6;

  function sse(m, b) {
    var s = 0;
    for (var i = 0; i < N; i++) {
      var r = Y[i] - (m * i + b);
      s += r * r;
    }
    return s;
  }

  function line(s, p) {
    var u = ((s.t || 0) % CYCLE) / CYCLE;
    var k = u < 0.15 ? 0 : u < 0.55 ? G.ease((u - 0.15) / 0.4) : u < 0.85 ? 1 : 1 - G.ease((u - 0.85) / 0.15);
    return { m: p.m + (BEST.m - p.m) * k, b: p.b + (BEST.b - p.b) * k, k: k };
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 480 ? 300 : 360;
    },
    params: [
      { id: "m", label: "your slope", min: -1, max: 3, step: 0.1, value: 0.2 },
      { id: "b", label: "your intercept", min: -6, max: 6, step: 0.5, value: 2 },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function () {
      return "best fit: y = " + G.r2(BEST.m) + "x + (" + G.r2(BEST.b) + "),  total squared error " + G.r2(sse(BEST.m, BEST.b));
    },
    detail: function (s, p) {
      var L = line(s, p);
      return (
        "current line  y = " + G.r2(L.m) + "x + (" + G.r2(L.b) + ")     sum of squares = " + G.r2(sse(L.m, L.b)) +
        "\nsolve  XᵀX β = Xᵀy   →   β = [" + G.r2(BEST.b) + ", " + G.r2(BEST.m) + "]"
      );
    },
    draw: function (ctx, s, p, C, d) {
      // A data frame: x in [-1, 8], y in [-6, 10], fitted to the canvas.
      var padL = 30, padR = 12, padT = 12, padB = 24;
      var x0 = -0.8, x1 = 7.8, y0 = -6.5, y1 = 10.5;
      var sx = (d.w - padL - padR) / (x1 - x0);
      var sy = (d.h - padT - padB) / (y1 - y0);
      var wide = d.w >= 520;
      var sc = Math.min(sx, sy); // equal scale so squares look square
      var plotW = sc * (x1 - x0);
      var ox = wide ? padL + 10 : padL + ((d.w - padL - padR) - plotW) / 2;
      var oy = padT + ((d.h - padT - padB) - sc * (y1 - y0)) / 2;
      function P(x, y) {
        return [ox + (x - x0) * sc, oy + (y1 - y) * sc];
      }

      // Hairline grid with a few labels.
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.fillStyle = C.muted;
      ctx.font = "10px sans-serif";
      for (var gy = -6; gy <= 10; gy += 2) {
        var a = P(x0, gy), b = P(x1, gy);
        ctx.beginPath();
        ctx.moveTo(a[0], Math.round(a[1]) + 0.5);
        ctx.lineTo(b[0], Math.round(b[1]) + 0.5);
        ctx.stroke();
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(String(gy), a[0] - 4, a[1]);
      }

      var L = line(s, p);
      // Residual squares first, so points and line sit on top.
      for (var i = 0; i < N; i++) {
        var yhat = L.m * i + L.b;
        var r = Y[i] - yhat;
        var q1 = P(i, yhat);
        var q2 = P(i, Y[i]);
        var side = Math.abs(q2[1] - q1[1]);
        var top = Math.min(q1[1], q2[1]);
        ctx.fillStyle = L.k > 0.99 ? C.greenFill : C.orangeFill;
        ctx.globalAlpha = 0.75;
        ctx.fillRect(q1[0], top, side, side);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = L.k > 0.99 ? C.green : C.orange;
        ctx.lineWidth = 1;
        ctx.strokeRect(q1[0], top, side, side);
      }

      var e0 = P(x0, L.m * x0 + L.b), e1 = P(x1, L.m * x1 + L.b);
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(e0[0], e0[1]);
      ctx.lineTo(e1[0], e1[1]);
      ctx.stroke();

      for (var j = 0; j < N; j++) {
        var pt = P(j, Y[j]);
        ctx.fillStyle = C.face;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.ink;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 4, 0, Math.PI * 2);
        ctx.fill();
        var lx = P(j, y0);
        ctx.fillStyle = C.muted;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(String(j), lx[0], lx[1] + 4);
      }

      // Total squared error as a bar against the least achievable, using the
      // width the equal-scale plot leaves free.
      if (wide) {
        var mx0 = ox + plotW + 48;
        var mw = Math.min(260, d.w - mx0 - 24);
        if (mw > 120) {
          var cur = sse(L.m, L.b);
          var guess = sse(p.m, p.b);
          var minE = sse(BEST.m, BEST.b);
          var top = Math.max(guess, cur, minE) * 1.08;
          var by = d.h / 2 - 30;
          var at = L.k > 0.99;
          ctx.fillStyle = C.ink;
          ctx.font = "600 12px sans-serif";
          ctx.textAlign = "left";
          ctx.textBaseline = "alphabetic";
          ctx.fillText("total squared error", mx0, by - 14);
          ctx.fillStyle = C.muted;
          ctx.font = "11px sans-serif";
          ctx.fillText("the sum of the squares' areas", mx0, by + 2);
          var barY = by + 16;
          var bw = (cur / top) * mw;
          ctx.fillStyle = at ? C.green : C.orange;
          ctx.beginPath();
          var r = Math.min(4, bw);
          ctx.moveTo(mx0, barY);
          ctx.lineTo(mx0 + bw - r, barY);
          ctx.arcTo(mx0 + bw, barY, mx0 + bw, barY + r, r);
          ctx.lineTo(mx0 + bw, barY + 18 - r);
          ctx.arcTo(mx0 + bw, barY + 18, mx0 + bw - r, barY + 18, r);
          ctx.lineTo(mx0, barY + 18);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = C.ink;
          ctx.font = "600 12px sans-serif";
          ctx.textBaseline = "middle";
          ctx.fillText(cur.toFixed(1), mx0 + bw + 6, barY + 9);
          // the floor: nothing can go below the least-squares error
          var fx = Math.round(mx0 + (minE / top) * mw) + 0.5;
          ctx.strokeStyle = C.muted;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(fx, barY - 6);
          ctx.lineTo(fx, barY + 24);
          ctx.stroke();
          ctx.fillStyle = C.muted;
          ctx.font = "11px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText("least possible " + minE.toFixed(1), fx, barY + 28);
        }
      }
    },
  });
})();
