/*
 * A digital Butterworth low-pass filter as a landscape over the z-plane.
 * Height is 20 log10 |H(z)|: poles push the surface up into spikes, zeros
 * (all at z = -1 for a Butterworth) pull it down into a pit. The frequency
 * response is the height along the unit circle, traced in orange from
 * z = 1 (DC) to z = -1 (Nyquist).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-zplane");
  if (!host || !window.LearningAnim || !window.Anim3D) return;
  var LA = window.LearningAnim;
  var A3 = window.Anim3D;

  var FC = 0.2; // cutoff as a fraction of the Nyquist frequency (scipy's Wn)

  // Butterworth via the bilinear transform with pre-warping (fs = 2, as in scipy).
  function design(N) {
    var wa = 2 * Math.tan((Math.PI * FC) / 2); // pre-warped analog cutoff
    var poles = [];
    for (var k = 0; k < N; k++) {
      var th = (Math.PI * (2 * k + N + 1)) / (2 * N);
      var sr = wa * Math.cos(th), si = wa * Math.sin(th);
      // z = (2 + s) / (2 - s)
      var nr = 2 + sr, ni = si, dr = 2 - sr, di = -si;
      var den = dr * dr + di * di;
      poles.push([(nr * dr + ni * di) / den, (ni * dr - nr * di) / den]);
    }
    return { poles: poles, zeros: N };
  }
  function cmag(re, im) {
    return Math.hypot(re, im);
  }
  function Hraw(F, zr, zi) {
    var num = Math.pow(cmag(zr + 1, zi), F.zeros), den = 1;
    F.poles.forEach(function (p) {
      den *= cmag(zr - p[0], zi - p[1]);
    });
    return num / den;
  }

  LA.create({
    el: host,
    continuous: true,
    height: function (p, w) {
      return w < 560 ? 340 : 380;
    },
    params: [{ id: "N", label: "filter order", min: 1, max: 6, step: 1, value: 4 }],
    init: function (p) {
      var F = design(p.N);
      F.g = 1 / Hraw(F, 1, 0); // unit gain at DC
      return { t: 0, F: F };
    },
    label: function (s, p) {
      return "Butterworth low-pass, order " + p.N + ", cutoff 0.2·Nyquist: " + p.N + " pole" + (p.N > 1 ? "s" : "") + " inside the unit circle, " + p.N + " zero" + (p.N > 1 ? "s" : "") + " at z = −1";
    },
    detail: function (s, p) {
      var F = s.F;
      var rmax = Math.max.apply(null, F.poles.map(function (q) { return cmag(q[0], q[1]); }));
      function gainAt(frac) {
        var w = Math.PI * frac;
        return 20 * Math.log10(F.g * Hraw(F, Math.cos(w), Math.sin(w)));
      }
      return "largest pole radius " + rmax.toFixed(3) + " (< 1, so the filter is stable)     " +
        "gain at 0.1: " + gainAt(0.1).toFixed(1) + " dB, at the cutoff 0.2: " + gainAt(0.2).toFixed(1) + " dB, at 0.5: " + gainAt(0.5).toFixed(1) + " dB" +
        "\nthe unit circle is z = e^(iω): walking along it from z = 1 to z = −1 sweeps frequency from DC to Nyquist";
    },
    draw: function (ctx, s, p, C, d) {
      var F = s.F;
      var LO = -60, HI = 20, R = 1.5, ZS = 0.022;
      function db(x, y) {
        var v = 20 * Math.log10(Math.max(1e-12, F.g * Hraw(F, x, y)));
        return Math.max(LO, Math.min(HI, v));
      }
      var cam = new A3.Camera({
        yaw: -0.6 + (s.t || 0) * 0.12,
        pitch: -1.05,
        dist: 9,
        scale: Math.min(d.w * 1.15, d.h * 2.3),
        cx: d.w / 2,
        cy: d.h / 2 + 10,
      });
      var sc = new A3.Scene(ctx, cam);
      A3.surface(sc, function (x, y) { return db(x, y) - LO; }, R, d.w < 560 ? 22 : 30, ZS, C, { alpha: 0.9 });
      sc.render();
      var top = new A3.Scene(ctx, cam);
      // Unit circle on the surface: the frequency response.
      for (var i = 0; i < 120; i++) {
        var a1 = (Math.PI * 2 * i) / 120, a2 = (Math.PI * 2 * (i + 1)) / 120;
        var upper = a1 < Math.PI;
        var z1 = (db(Math.cos(a1), Math.sin(a1)) - LO) * ZS + 0.02, z2 = (db(Math.cos(a2), Math.sin(a2)) - LO) * ZS + 0.02;
        top.line([Math.cos(a1), Math.sin(a1), z1], [Math.cos(a2), Math.sin(a2), z2], { color: upper ? C.orange : C.muted, width: upper ? 2.6 : 1.2, alpha: upper ? 1 : 0.6 });
      }
      // Poles and zeros on the floor.
      F.poles.forEach(function (q) {
        var x = q[0], y = q[1], h = 0.06;
        top.line([x - h, y - h, 0], [x + h, y + h, 0], { color: C.violet, width: 2.2 });
        top.line([x - h, y + h, 0], [x + h, y - h, 0], { color: C.violet, width: 2.2 });
      });
      top.dot([-1, 0, 0], { color: C.green, r: 5 });
      top.label([1.15, 0, 0], "z = 1 (DC)", { color: C.muted, font: "10px sans-serif" });
      top.label([-1.25, 0, 0.05], "z = −1", { color: C.muted, font: "10px sans-serif" });
      top.render();
      if (d.w < 560) {
        LA.text(ctx, "height: 20 log₁₀|H(z)|, −60 to +20 dB", 10, d.h - 24, C.muted, "10px sans-serif");
        LA.text(ctx, "× poles   ● zeros   orange: |H(e^(iω))|", 10, d.h - 10, C.muted, "10px sans-serif");
      } else {
        LA.text(ctx, "height: 20 log₁₀|H(z)| from −60 to +20 dB   × poles   ● zeros   orange: |H(e^(iω))|", 10, d.h - 10, C.muted, "10px sans-serif");
      }
    },
  });
})();
