/*
 * A complex number as an arrow, and multiplication by e^{iwt} as rotation.
 * The point a * e^{iwt} circles the origin; its real part, traced against
 * time, is the cosine |a| cos(wt + angle(a)). Uses complex_number.m's a = 4 + 3i.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-phasor");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var AR = 4, AI = 3;
  var MAG = Math.hypot(AR, AI), PH = Math.atan2(AI, AR);

  function arrow(ctx, x1, y1, x2, y2, col, w) {
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = w || 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    var a = Math.atan2(y2 - y1, x2 - x1), h = 9;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4));
    ctx.lineTo(x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4));
    ctx.closePath();
    ctx.fill();
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 560 ? 420 : 280;
    },
    params: [{ id: "f", label: "frequency (turns per second)", min: 0.1, max: 1, step: 0.05, value: 0.25 }],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var th = 2 * Math.PI * p.f * (s.t || 0);
      return "a · e^(i·" + (th % (2 * Math.PI)).toFixed(2) + ")   with a = 4 + 3i,  |a| = 5,  angle(a) = 0.6435 rad (36.9°)";
    },
    detail: function (s, p) {
      var th = 2 * Math.PI * p.f * (s.t || 0);
      var re = MAG * Math.cos(th + PH), im = MAG * Math.sin(th + PH);
      return "t = " + (s.t || 0).toFixed(2) + " s:  a·e^(iωt) = " + re.toFixed(2) + (im < 0 ? " − " : " + ") + Math.abs(im).toFixed(2) + "i" +
        "     real part = 5 cos(ωt + 0.6435) = " + re.toFixed(2) +
        "\nmultiplying by e^(iθ) keeps the length (5) and adds θ to the angle - rotation is multiplication";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var th = 2 * Math.PI * p.f * (s.t || 0);
      var R = narrow ? Math.min(d.w / 2 - 30, 120) : Math.min(d.h / 2 - 26, 110);
      var ox = narrow ? d.w / 2 : R + 40, oy = narrow ? R + 26 : d.h / 2;
      var sc = R / 6;
      // Axes and the circle of radius |a|.
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ox - R - 10, oy);
      ctx.lineTo(ox + R + 10, oy);
      ctx.moveTo(ox, oy - R - 10);
      ctx.lineTo(ox, oy + R + 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ox, oy, MAG * sc, 0, Math.PI * 2);
      ctx.stroke();
      LA.text(ctx, "Re", ox + R + 4, oy - 10, C.muted, "10px sans-serif");
      LA.text(ctx, "Im", ox + 6, oy - R - 6, C.muted, "10px sans-serif");
      // The original a, faint.
      arrow(ctx, ox, oy, ox + AR * sc, oy - AI * sc, C.grid, 1.5);
      LA.text(ctx, "a = 4 + 3i", ox + AR * sc + 4, oy - AI * sc - 8, C.muted, "10px sans-serif");
      var re = MAG * Math.cos(th + PH), im = MAG * Math.sin(th + PH);
      var px = ox + re * sc, py = oy - im * sc;
      // Projections onto the axes.
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = C.muted;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, oy);
      ctx.moveTo(px, py);
      ctx.lineTo(ox, py);
      ctx.stroke();
      ctx.setLineDash([]);
      arrow(ctx, ox, oy, px, py, C.orange, 2.5);
      ctx.fillStyle = C.blue;
      ctx.beginPath();
      ctx.arc(px, oy, 4, 0, Math.PI * 2);
      ctx.fill();
      // Real part against time, scrolling.
      var gx = narrow ? 20 : ox + R + 50, gy = narrow ? oy + R + 50 : oy;
      var gw = narrow ? d.w - 40 : d.w - gx - 16, gh = narrow ? (d.h - gy - 14) * 2 : 2 * R;
      var amp = narrow ? Math.min(gh / 2, 60) / 5 : sc;
      ctx.strokeStyle = C.grid;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.stroke();
      LA.text(ctx, "Re(a·e^(iωt)) over the last 4 s", gx, gy - 5 * amp - 12, C.muted, "10px sans-serif");
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var i = 0; i <= 200; i++) {
        var tt = (s.t || 0) - 4 + (4 * i) / 200;
        var v = MAG * Math.cos(2 * Math.PI * p.f * tt + PH);
        var x = gx + (gw * i) / 200, y = gy - v * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = C.blue;
      ctx.beginPath();
      ctx.arc(gx + gw, gy - re * amp, 4, 0, Math.PI * 2);
      ctx.fill();
    },
  });
})();
