/*
 * SSP 2.3.2: the pdf of a sum of independent variables is the convolution of
 * their pdfs. The second pdf is mirrored and slid across the first; the overlap
 * at shift z is f_Z(z).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ssp-dice");
  if (!host || !window.LearningAnim || !window.SSP || host.__sspInit) return;
  host.__sspInit = true;
  var LA = window.LearningAnim, S = window.SSP;
  function seq(n, f) { var o = []; for (var i = 0; i < n; i++) o.push(f(i)); return o; }
  function norm(a) { var t = a.reduce(function (x, y) { return x + y; }, 0); return a.map(function (v) { return v / t; }); }
  // Probabilities on the integers off, off + 1, ...
  var K = {
    dice: { label: "two fair dice", a: [1, seq(6, function () { return 1 / 6; })], b: [1, seq(6, function () { return 1 / 6; })] },
    loaded: { label: "fair die + loaded die", a: [1, seq(6, function () { return 1 / 6; })], b: [1, [0.05, 0.05, 0.1, 0.1, 0.2, 0.5]] },
    echo: { label: "flat delay + decaying delay", a: [0, seq(8, function () { return 1 / 8; })], b: [0, norm(seq(12, function (i) { return Math.pow(0.7, i); }))] },
  };
  function at(q, i) { var j = i - q[0]; return j >= 0 && j < q[1].length ? q[1][j] : 0; }

  LA.create({
    el: host,
    fps: 1.6,
    height: function () { return 330; },
    params: [{ id: "kind", label: "X and Y", value: "dice", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) }],
    init: function (p) {
      var q = K[p.kind], lo = q.a[0] + q.b[0], hi = q.a[0] + q.a[1].length + q.b[0] + q.b[1].length - 2, out = [];
      for (var z = lo; z <= hi; z++) { var t = 0; for (var i = 0; i < 40; i++) t += at(q.a, i) * at(q.b, z - i); out.push(t); }
      return { lo: lo, hi: hi, z: lo, out: out };
    },
    done: function (s) { return s.z >= s.hi; },
    step: function (s) { s.z++; },
    label: function (s) { return "shift z = " + s.z; },
    detail: function (s, p) {
      var q = K[p.kind], tm = [];
      for (var i = 0; i < 40; i++) if (at(q.a, i) * at(q.b, s.z - i) > 0) tm.push(at(q.a, i).toFixed(2) + "\u00b7" + at(q.b, s.z - i).toFixed(2));
      return "f_Z(" + s.z + ") = " + (tm.length > 6 ? tm.slice(0, 5).join(" + ") + " + \u2026" : tm.join(" + ")) + " = " + s.out[s.z - s.lo].toFixed(3);
    },
    draw: function (ctx, s, p, C, d) {
      var q = K[p.kind], r0 = -6.5, r1 = Math.max(s.hi, 13) + 1.2, w = d.w - 50, mx = Math.max.apply(null, q.a[1].concat(q.b[1])) * 1.1;
      var P = S.plot(ctx, { x: 38, y: 34, w: w, h: 110 }, [r0, r1, 0, mx], C, { xt: seq(Math.floor((r1 - r0) / 3), function (i) { return -6 + 3 * i; }) });
      S.legend(ctx, [["f_X(\u03be)", C.blue], ["f_Y(z \u2212 \u03be), mirrored and shifted", C.orange]], 38, 16, C);
      for (var i = -14; i < 40; i++) {
        var a = at(q.a, i), b = at(q.b, s.z - i), x = P.X(i), bw = (P.X(1) - P.X(0)) * 0.36;
        if (a) { ctx.fillStyle = C.blue; ctx.globalAlpha = 0.75; ctx.fillRect(x - bw, P.Y(a), bw - 0.5, P.Y(0) - P.Y(a)); }
        if (b && i >= r0) { ctx.fillStyle = C.orange; ctx.globalAlpha = 0.75; ctx.fillRect(x + 0.5, P.Y(b), bw - 0.5, P.Y(0) - P.Y(b)); }
        ctx.globalAlpha = 1;
        if (a && b) { ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.strokeRect(x - bw - 1.5, P.Y(Math.max(a, b)) - 2, 2 * bw + 3, P.Y(0) - P.Y(Math.max(a, b)) + 3); }
      }
      var m2 = Math.max.apply(null, s.out) * 1.15;
      var Q = S.plot(ctx, { x: 38, y: 200, w: w, h: 95 }, [r0, r1, 0, m2], C, { title: "f_Z(z), the density of Z = X + Y", xt: seq(Math.floor((r1 - r0) / 3), function (i) { return -6 + 3 * i; }) });
      for (var z = s.lo; z <= s.z; z++) S.bars(ctx, Q, z - 0.36, 0.72, [s.out[z - s.lo]], C.green, z === s.z ? 1 : 0.55);
    },
  });
})();
