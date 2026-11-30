/*
 * Rotating a pixel grid as rotate_any_matrix.py does. Forward mapping sends
 * every source pixel to a rounded destination, so some destinations get two
 * pixels and others none (holes). Inverse mapping asks, for every destination,
 * which source pixel lands there, so every pixel is filled. The repository
 * also centres on h/2 instead of (h-1)/2, which shifts the result by half a
 * pixel and drops a row at 90 degrees.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-py-rotate");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 15;
  // Picture: a filled disc-ish background with a bold "F" so orientation shows.
  function src(i, j) {
    var F = (j >= 4 && j <= 5 && i >= 3 && i <= 11) || (i >= 3 && i <= 4 && j >= 4 && j <= 10) || (i >= 7 && i <= 8 && j >= 4 && j <= 8);
    return F ? 2 : 1;
  }

  function rotate(theta, mode) {
    var r = (theta * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    var cen = mode === "asis" ? N / 2 : (N - 1) / 2;
    var out = [], i, j;
    for (i = 0; i < N; i++) {
      out.push([]);
      for (j = 0; j < N; j++) out[i].push(0);
    }
    if (mode === "inverse") {
      for (i = 0; i < N; i++) {
        for (j = 0; j < N; j++) {
          var x = j - cen, y = i - cen;
          // Inverse of [[c, s], [-s, c]] is its transpose.
          var ox = c * x - s * y, oy = s * x + c * y;
          var oi = Math.round(oy + cen), oj = Math.round(ox + cen);
          if (oi >= 0 && oi < N && oj >= 0 && oj < N) out[i][j] = src(oi, oj);
        }
      }
    } else {
      for (i = 0; i < N; i++) {
        for (j = 0; j < N; j++) {
          var xx = j - cen, yy = i - cen;
          var nx = c * xx + s * yy, ny = -s * xx + c * yy;
          var ni = Math.round(ny + cen), nj = Math.round(nx + cen);
          if (ni >= 0 && ni < N && nj >= 0 && nj < N) out[ni][nj] = src(i, j);
        }
      }
    }
    return out;
  }

  // A destination pixel "should" be filled if inverse mapping finds a source.
  function holes(theta, mode) {
    var got = rotate(theta, mode), want = rotate(theta, "inverse"), h = 0;
    for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) if (want[i][j] && !got[i][j]) h++;
    return h;
  }

  LA.create({
    el: host,
    fps: 1.6,
    height: function (p, w) {
      var stacked = w < 520;
      var cw = Math.min(14, stacked ? (w - 40) / N : (w - 80) / (2 * N));
      return stacked ? 2 * N * cw + 70 : N * cw + 50;
    },
    params: [
      {
        id: "mode",
        label: "method",
        value: "asis",
        choices: [
          { value: "asis", label: "forward mapping, centre h/2 (as written)" },
          { value: "forward", label: "forward mapping, centre (h−1)/2" },
          { value: "inverse", label: "inverse mapping, centre (h−1)/2" },
        ],
      },
    ],
    init: function () {
      return { th: 0 };
    },
    done: function (s) {
      return s.th >= 90;
    },
    step: function (s) {
      s.th += 5;
    },
    label: function (s, p) {
      return "θ = " + s.th + "°   holes: " + holes(s.th, p.mode) + " pixels";
    },
    detail: function (s, p) {
      var r = (s.th * Math.PI) / 180;
      var m = "R = [[" + Math.cos(r).toFixed(3) + ", " + Math.sin(r).toFixed(3) + "], [" + (-Math.sin(r)).toFixed(3) + ", " + Math.cos(r).toFixed(3) + "]]";
      return m + "\n" + (p.mode === "inverse"
        ? "for each output pixel: rotate back, round, copy the source — nothing is skipped"
        : "for each input pixel: rotate, round, write — two inputs can round to one output, leaving holes (orange)");
    },
    draw: function (ctx, s, p, C, d) {
      var stacked = d.w < 520;
      var cw = Math.min(14, stacked ? (d.w - 40) / N : (d.w - 80) / (2 * N));
      var ax = 20, ay = 24;
      var bx = stacked ? ax : ax + N * cw + 40, by = stacked ? ay + N * cw + 30 : ay;
      var out = rotate(s.th, p.mode), want = rotate(s.th, "inverse");
      function col(v) {
        return v === 2 ? C.blue : v === 1 ? C.blueFill : C.face;
      }
      LA.text(ctx, "input", ax, ay - 12, C.muted, "11px sans-serif");
      LA.text(ctx, "output", bx, by - 12, C.muted, "11px sans-serif");
      for (var i = 0; i < N; i++) {
        for (var j = 0; j < N; j++) {
          ctx.fillStyle = col(src(i, j));
          ctx.fillRect(ax + j * cw, ay + i * cw, cw - 1, cw - 1);
          var v = out[i][j];
          var hole = !v && want[i][j];
          ctx.fillStyle = hole ? C.orange : v ? col(v) : C.idle;
          ctx.fillRect(bx + j * cw, by + i * cw, cw - 1, cw - 1);
        }
      }
    },
  });
})();
