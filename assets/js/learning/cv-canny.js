/*
 * Canny on a small synthetic image (a bright disc and a faint bar on a noisy
 * background), stage by stage: gradient magnitude, non-maximum suppression,
 * then hysteresis with the two thresholds from cv2.Canny(img, low, high).
 * Weak pixels survive only if they connect to a strong one.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cv-canny");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var W = 40, H = 26;
  // Deterministic pseudo-random noise.
  var seed = 7;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  var img = [];
  for (var y = 0; y < H; y++) {
    img.push([]);
    for (var x = 0; x < W; x++) {
      var v = 60 + (rnd() - 0.5) * 18;
      if ((x - 12) * (x - 12) + (y - 13) * (y - 13) < 64) v = 215 - 7 * (x - 4) + (rnd() - 0.5) * 18; // disc, brighter on the left
      if (x >= 26 && x <= 34 && y >= 6 && y <= 20) v = 92 + (rnd() - 0.5) * 18; // faint bar
      img[y].push(v);
    }
  }
  // Light 3x3 Gaussian blur, then Sobel.
  function at(a, y, x) {
    return a[Math.max(0, Math.min(H - 1, y))][Math.max(0, Math.min(W - 1, x))];
  }
  var G = [[1, 2, 1], [2, 4, 2], [1, 2, 1]];
  var bl = [], mag = [], dir = [];
  for (y = 0; y < H; y++) {
    bl.push([]);
    for (x = 0; x < W; x++) {
      var s = 0;
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) s += G[a + 1][b + 1] * at(img, y + a, x + b);
      bl[y].push(s / 16);
    }
  }
  var maxMag = 0;
  for (y = 0; y < H; y++) {
    mag.push([]);
    dir.push([]);
    for (x = 0; x < W; x++) {
      var gx = at(bl, y - 1, x + 1) + 2 * at(bl, y, x + 1) + at(bl, y + 1, x + 1) - at(bl, y - 1, x - 1) - 2 * at(bl, y, x - 1) - at(bl, y + 1, x - 1);
      var gy = at(bl, y + 1, x - 1) + 2 * at(bl, y + 1, x) + at(bl, y + 1, x + 1) - at(bl, y - 1, x - 1) - 2 * at(bl, y - 1, x) - at(bl, y - 1, x + 1);
      var m = Math.hypot(gx, gy);
      mag[y].push(m);
      dir[y].push(Math.atan2(gy, gx));
      if (m > maxMag) maxMag = m;
    }
  }
  // Non-maximum suppression along the gradient direction (rounded to 45 degrees).
  var nms = [];
  for (y = 0; y < H; y++) {
    nms.push([]);
    for (x = 0; x < W; x++) {
      var ang = ((dir[y][x] * 180) / Math.PI + 180) % 180;
      var dx = 0, dy = 0;
      if (ang < 22.5 || ang >= 157.5) dx = 1;
      else if (ang < 67.5) { dx = 1; dy = 1; }
      else if (ang < 112.5) dy = 1;
      else { dx = -1; dy = 1; }
      var mm = mag[y][x];
      nms[y].push(mm >= at(mag, y + dy, x + dx) && mm >= at(mag, y - dy, x - dx) ? mm : 0);
    }
  }
  function hysteresis(lo, hi) {
    var out = [], stack = [];
    for (var y = 0; y < H; y++) {
      out.push([]);
      for (var x = 0; x < W; x++) {
        var v = nms[y][x];
        out[y].push(v >= hi ? 2 : v >= lo ? 1 : 0);
        if (v >= hi) stack.push([y, x]);
      }
    }
    while (stack.length) {
      var q = stack.pop();
      for (var a = -1; a <= 1; a++) {
        for (var b = -1; b <= 1; b++) {
          var yy = q[0] + a, xx = q[1] + b;
          if (yy >= 0 && yy < H && xx >= 0 && xx < W && out[yy][xx] === 1) {
            out[yy][xx] = 3;
            stack.push([yy, xx]);
          }
        }
      }
    }
    return out; // 0 none, 1 weak (dropped), 2 strong, 3 weak kept
  }
  var STAGES = ["input (blurred)", "gradient magnitude |∇I|", "non-maximum suppression", "hysteresis: strong + connected weak"];

  LA.create({
    el: host,
    fps: 0.7,
    height: function (p, w) {
      return Math.min(w - 24, 560) * (H / W) + 34;
    },
    params: [
      { id: "lo", label: "low threshold", min: 20, max: 200, step: 10, value: 60 },
      { id: "hi", label: "high threshold", min: 40, max: 400, step: 10, value: 200 },
    ],
    init: function () {
      return { st: 0 };
    },
    step: function (s) {
      s.st = (s.st + 1) % STAGES.length;
    },
    label: function (s) {
      return "stage " + (s.st + 1) + "/4: " + STAGES[s.st];
    },
    detail: function (s, p) {
      var h = hysteresis(p.lo, p.hi), c = [0, 0, 0, 0], nz = 0;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { c[h[y][x]]++; if (nms[y][x] > 0) nz++; }
      if (s.st === 0) return "a disc whose contrast fades from ~155 (left) to ~45 (right), and a faint bar (contrast ~32), on a noisy background, " + W + "×" + H + " px";
      if (s.st === 1) return "Sobel magnitude, max " + Math.round(maxMag) + ". Edges are several pixels thick here.";
      if (s.st === 2) return "keep a pixel only if it beats both neighbours along the gradient: " + nz + " ridge pixels remain (noise ridges included)";
      return "≥ high (" + p.hi + "): " + c[2] + " strong px   between: " + (c[1] + c[3]) + " weak px, " + c[3] + " kept (touch a strong one), " + c[1] + " dropped" + (p.lo >= p.hi ? "\nlow ≥ high: there are no weak pixels at all" : "");
    },
    draw: function (ctx, s, p, C, d) {
      var size = Math.min(d.w - 24, 560), cw = size / W;
      var x0 = (d.w - size) / 2, y0 = 22;
      var h = s.st === 3 ? hysteresis(p.lo, p.hi) : null;
      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          var col;
          if (s.st === 0) {
            var g = Math.round(Math.max(0, Math.min(255, bl[y][x])));
            col = "rgb(" + g + "," + g + "," + g + ")";
          } else if (s.st === 1 || s.st === 2) {
            var v = s.st === 1 ? mag[y][x] : nms[y][x];
            var t = Math.sqrt(v / maxMag), gg = Math.round(20 + 235 * t);
            col = "rgb(" + gg + "," + gg + "," + gg + ")";
            if (s.st === 2 && v === 0) col = "rgb(20,20,20)";
          } else {
            col = h[y][x] === 2 ? C.orange : h[y][x] === 3 ? C.blue : h[y][x] === 1 ? "rgb(90,90,90)" : "rgb(20,20,20)";
          }
          ctx.fillStyle = col;
          ctx.fillRect(x0 + x * cw, y0 + y * cw, cw + 0.5, cw + 0.5);
        }
      }
      if (s.st === 3) {
        LA.text(ctx, "■ strong", x0, y0 - 11, C.orange, "11px sans-serif");
        LA.text(ctx, "■ weak, kept", x0 + 70, y0 - 11, C.blue, "11px sans-serif");
        LA.text(ctx, "■ weak, dropped", x0 + 160, y0 - 11, C.muted, "11px sans-serif");
      } else {
        LA.text(ctx, STAGES[s.st], x0, y0 - 11, C.muted, "11px sans-serif");
      }
    },
  });
})();
