/*
 * SSP 2.6.5: the autocorrelation R[k1, k2] as a landscape. A marker walks along
 * a line of constant lag. With a random phase the walk is level (wide-sense
 * stationary); with a random amplitude it goes up and down with the period
 * (cyclostationary).
 */
(function () {
  "use strict";
  var LA = window.LearningAnim, S = window.SSP, A3 = window.Anim3D, host = document.getElementById("anim-ssp-acf3d");
  if (!host || !LA || !S || !A3 || host.__sspInit) return;
  host.__sspInit = true;
  var R = 3, SPAN = 10, W0 = (2 * Math.PI) / 12; // world units -R..R stand for k = -10..10
  // Both processes are scaled to the same average power, 1.
  var K = {
    amp: { label: "random amplitude, fixed phase", f: function (a, b) { return Math.cos(W0 * (a - b)) + Math.cos(W0 * (a + b)); } },
    phase: { label: "fixed amplitude, random phase", f: function (a, b) { return Math.cos(W0 * (a - b)); } },
  };

  LA.create({
    el: host,
    continuous: true,
    stepSeconds: 0.4,
    height: function () { return 460; },
    params: [
      { id: "kind", label: "sinusoid with", value: "amp", choices: Object.keys(K).map(function (k) { return { value: k, label: K[k].label }; }) },
      { id: "lag", label: "lag \u03ba = k\u2081 \u2212 k\u2082", min: -6, max: 6, step: 1, value: 0 },
    ],
    init: function () { return { t: 0, trail: [] }; },
    frame: function (s, p) {
      var u = (s.t * 0.12) % 1, lim = SPAN - Math.abs(p.lag) / 2, c = -lim + 2 * lim * u;
      s.c = c;
      if (s.trail.length && c < s.trail[s.trail.length - 1]) s.trail = [];
      s.trail.push(c);
    },
    label: function (s, p) { return p.kind === "phase" ? "level walk: R depends only on the lag" : "R repeats along the walk: it depends on the lag and on where you are"; },
    detail: function (s, p) {
      var c = s.c || 0, a = c + p.lag / 2, b = c - p.lag / 2;
      return "k\u2081 = " + S.f(a, 1) + ", k\u2082 = " + S.f(b, 1) + "     R = " + S.f(K[p.kind].f(a, b), 2);
    },
    draw: function (ctx, s, p, C, d) {
      var g = K[p.kind].f, k = SPAN / R, ZS = 0.5;
      function f(x, y) { return g(x * k, y * k); }
      var cam = new A3.Camera({ yaw: 0.35 + 0.12 * Math.sin(s.t * 0.25), pitch: -0.95, dist: 9, scale: Math.min(d.w * 0.78, 395), cx: d.w / 2, cy: 178 });
      var sc = new A3.Scene(ctx, cam);
      A3.surface(sc, f, R, 34, ZS, C);
      sc.render();
      var top = new A3.Scene(ctx, cam), h = p.lag / 2;
      function pt(c) { var a = c + h, b = c - h; return [a / k, b / k, g(a, b) * ZS + 0.05]; }
      for (var i = 1; i < s.trail.length; i++) top.line(pt(s.trail[i - 1]), pt(s.trail[i]), { color: C.orange, width: 3 });
      if (s.trail.length) top.dot(pt(s.trail[s.trail.length - 1]), { color: C.orange, r: 6 });
      top.render();
      var P = S.plot(ctx, { x: 36, y: 356, w: d.w - 52, h: 76 }, [-SPAN, SPAN, -2.2, 2.2], C, { title: "height along the walk, lag fixed", zero: true, xt: [-10, -5, 0, 5, 10], yt: [-2, 2] });
      S.line(ctx, P, s.trail, s.trail.map(function (c) { return g(c + h, c - h); }), C.orange, 2.4);
    },
  });
})();
