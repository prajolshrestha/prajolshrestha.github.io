/*
 * Which numbers does each normalisation average together? A batch tensor of
 * shape (N, C, H, W) drawn as N blocks of C x H x W cubes. The highlighted
 * cubes share one mean and variance.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-norm");
  if (!host || !window.LearningAnim || !window.Anim3D) return;
  var LA = window.LearningAnim;
  var A3 = window.Anim3D;

  var N = 3, Cc = 4, H = 3, W = 3, G = 2; // GroupNorm uses 2 groups of 2 channels

  var KINDS = {
    batch: { name: "BatchNorm2d", axes: "(N, H, W) for each channel", group: function (n, c) { return "c" + c; } },
    layer: { name: "LayerNorm", axes: "(C, H, W) for each sample", group: function (n) { return "n" + n; } },
    instance: { name: "InstanceNorm2d", axes: "(H, W) for each sample and channel", group: function (n, c) { return n + "," + c; } },
    group: { name: "GroupNorm(2)", axes: "(C/G, H, W) for each sample and group", group: function (n, c) { return n + ",g" + Math.floor(c / (Cc / G)); } },
    rms: { name: "RMSNorm", axes: "(C, H, W) for each sample, root-mean-square only", group: function (n) { return "n" + n; } },
  };

  LA.create({
    el: host,
    fps: 1.2,
    height: function (p, w) {
      return w < 520 ? 240 : 330;
    },
    params: [
      {
        id: "kind",
        label: "normalisation",
        value: "batch",
        choices: Object.keys(KINDS).map(function (k) {
          return { value: k, label: KINDS[k].name };
        }),
      },
    ],
    init: function () {
      return { g: 0 };
    },
    step: function (s) {
      s.g++;
    },
    label: function (s, p) {
      return KINDS[p.kind].name + " averages over " + KINDS[p.kind].axes;
    },
    detail: function (s, p) {
      var groups = {};
      for (var n = 0; n < N; n++) for (var c = 0; c < Cc; c++) groups[KINDS[p.kind].group(n, c)] = true;
      var count = Object.keys(groups).length;
      var size = (N * Cc * H * W) / count;
      return "tensor (N, C, H, W) = (" + N + ", " + Cc + ", " + H + ", " + W + "):  " + count + " separate statistics, each over " + size + " numbers" +
        (p.kind === "batch" ? "\ndepends on the other images in the batch — breaks with tiny batches" : p.kind === "rms" ? "\nno mean subtracted: x / sqrt(mean(x²) + ε) · scale" : "\neach sample normalised on its own — batch size does not matter");
    },
    draw: function (ctx, s, p, C, d) {
      var kind = KINDS[p.kind];
      var groups = [];
      for (var n = 0; n < N; n++) for (var c = 0; c < Cc; c++) {
        var g = kind.group(n, c);
        if (groups.indexOf(g) < 0) groups.push(g);
      }
      var active = groups[s.g % groups.length];
      // Fit the scene: project its bounding box at unit scale, then size and
      // centre it in the canvas (leaving room for the caption line).
      var view = { yaw: -0.38, pitch: -1.12, dist: 70 };
      var probe = new A3.Camera({ yaw: view.yaw, pitch: view.pitch, dist: view.dist, scale: 1, cx: 0, cy: 0 });
      var xs = [], ys = [], ext = (N - 1) / 2 * (W + 2.2) + W / 2;
      [-ext, ext].forEach(function (bx) {
        [-(Cc / 2) - 1.6, Cc / 2].forEach(function (by) {
          [-(H / 2) - 0.8, H / 2].forEach(function (bz) {
            var q = probe.project([bx, by, bz]);
            xs.push(q[0]);
            ys.push(q[1]);
          });
        });
      });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var sc0 = Math.min((d.w - 24) / (x1 - x0), (d.h - 44) / (y1 - y0));
      var cam = new A3.Camera({
        yaw: view.yaw, pitch: view.pitch, dist: view.dist, scale: sc0,
        cx: d.w / 2 - sc0 * (x0 + x1) / 2, cy: (d.h - 22) / 2 - sc0 * (y0 + y1) / 2,
      });
      var sc = new A3.Scene(ctx, cam);
      var cube = 0.86;
      for (var nn = 0; nn < N; nn++) {
        var ox = (nn - (N - 1) / 2) * (W + 2.2);
        for (var cc = 0; cc < Cc; cc++) {
          for (var hh = 0; hh < H; hh++) {
            for (var ww = 0; ww < W; ww++) {
              var on = kind.group(nn, cc) === active;
              var x = ox + ww - (W - 1) / 2, y = cc - (Cc - 1) / 2, z = (H - 1) / 2 - hh;
              var hs = cube / 2;
              var top = [[x - hs, y - hs, z + hs], [x + hs, y - hs, z + hs], [x + hs, y + hs, z + hs], [x - hs, y + hs, z + hs]];
              var front = [[x - hs, y - hs, z - hs], [x + hs, y - hs, z - hs], [x + hs, y - hs, z + hs], [x - hs, y - hs, z + hs]];
              var side = [[x + hs, y - hs, z - hs], [x + hs, y + hs, z - hs], [x + hs, y + hs, z + hs], [x + hs, y - hs, z + hs]];
              [top, front, side].forEach(function (face) {
                sc.poly(face, { fill: on ? C.orangeFill : C.idle, color: on ? C.orange : C.grid, width: on ? 1.2 : 0.6, alpha: on ? 1 : 0.35 });
              });
            }
          }
        }
        sc.label([ox, -(Cc / 2) - 1.4, -(H / 2) - 0.6], "sample " + (nn + 1), { color: C.muted, font: "11px sans-serif" });
      }
      sc.render();
      LA.text(ctx, "each block: one image (C × H × W);  rows of cubes run along the channels", 12, d.h - 12, C.muted, "10px sans-serif");
    },
  });
})();
