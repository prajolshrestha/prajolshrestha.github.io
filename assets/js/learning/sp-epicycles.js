/*
 * Building a square wave from rotating circles. Each odd harmonic n adds a
 * circle of radius 4/(pi n) spinning n times as fast; the height of the tip of
 * the chain traces the partial Fourier sum. More circles sharpen the edges, but
 * the overshoot near each jump stays at about 9% of the jump (Gibbs).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-epicycles");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var F0 = 0.25; // fundamental, turns per second
  function partial(x, K) {
    var s = 0;
    for (var k = 0; k < K; k++) {
      var n = 2 * k + 1;
      s += (4 / (Math.PI * n)) * Math.sin(n * x);
    }
    return s;
  }
  function overshoot(K) {
    // peak of the partial sum just after the jump at x = 0
    var best = 0;
    for (var i = 1; i <= 2000; i++) {
      var x = (Math.PI * i) / 2000;
      best = Math.max(best, partial(x, K));
    }
    return best;
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 560 ? 300 : 280;
    },
    params: [{ id: "K", label: "circles (odd harmonics)", min: 1, max: 20, step: 1, value: 4 }],
    init: function (p) {
      return { t: 0, peak: overshoot(p.K) };
    },
    label: function (s, p) {
      var last = 2 * p.K - 1;
      return p.K + " term" + (p.K > 1 ? "s" : "") + ": harmonics 1, 3, …, " + last + "   radii 4/(πn): " +
        [1, 3, 5].slice(0, Math.min(3, p.K)).map(function (n) { return (4 / (Math.PI * n)).toFixed(3); }).join(", ") + (p.K > 3 ? ", …" : "");
    },
    detail: function (s, p) {
      var x = 2 * Math.PI * F0 * (s.t || 0);
      return "tip height now = Σ (4/πn) sin(n·" + (x % (2 * Math.PI)).toFixed(2) + ") = " + partial(x, p.K).toFixed(3) +
        "\npeak just after each jump = " + s.peak.toFixed(3) + ": an overshoot of " + ((s.peak - 1) / 2 * 100).toFixed(1) + "% of the jump from \u22121 to +1. More circles squeeze it closer to the edge, but it tends to 8.9%, not 0 (Gibbs)";
    },
    draw: function (ctx, s, p, C, d) {
      var x = 2 * Math.PI * F0 * (s.t || 0);
      var A = Math.min(d.h * 0.3, 70);
      var cx = Math.min(d.w * 0.22, 130), cy = d.h / 2;
      // Chain of circles.
      var px = cx, py = cy;
      for (var k = 0; k < p.K; k++) {
        var n = 2 * k + 1, r = (4 / (Math.PI * n)) * A;
        ctx.strokeStyle = C.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.stroke();
        var nx = px + r * Math.cos(n * x), ny = py - r * Math.sin(n * x);
        ctx.strokeStyle = k === 0 ? C.violet : C.blue;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        px = nx;
        py = ny;
      }
      // Trace: the wave scrolls to the right of the circles.
      var gx = cx + 1.45 * A + 20, gw = d.w - gx - 12;
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = C.muted;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(gx, py);
      ctx.stroke();
      ctx.setLineDash([]);
      // Target square wave, faint.
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (var i = 0; i <= 300; i++) {
        var xx = x - (i / 300) * 4 * Math.PI;
        var v = Math.sin(xx) >= 0 ? 1 : -1;
        if (i === 0) ctx.moveTo(gx + (gw * i) / 300, cy - v * A);
        else ctx.lineTo(gx + (gw * i) / 300, cy - v * A);
      }
      ctx.stroke();
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var j = 0; j <= 400; j++) {
        var x2 = x - (j / 400) * 4 * Math.PI;
        var y = cy - partial(x2, p.K) * A;
        if (j === 0) ctx.moveTo(gx + (gw * j) / 400, y);
        else ctx.lineTo(gx + (gw * j) / 400, y);
      }
      ctx.stroke();
      ctx.fillStyle = C.orange;
      ctx.beginPath();
      ctx.arc(gx, py, 4, 0, Math.PI * 2);
      ctx.fill();
      LA.text(ctx, "+1", gx - 4, cy - A, C.muted, "10px sans-serif", "right");
      LA.text(ctx, "−1", gx - 4, cy + A, C.muted, "10px sans-serif", "right");
    },
  });
})();
