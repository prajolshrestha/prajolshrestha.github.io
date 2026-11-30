/* Convolution: the mask window sliding along the array, including off-the-end reads. */
(function () {
  "use strict";
  var host = document.getElementById("anim-convolution");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  LA.create({
    el: host,
    height: function () {
      return 228;
    },
    fps: 1.3,
    params: [
      { id: "n", label: "array length", min: 8, max: 20, step: 1, value: 14 },
      { id: "m", label: "mask length", min: 3, max: 7, step: 2, value: 5 },
    ],
    init: function (p) {
      var arr = [];
      for (var i = 0; i < p.n; i++) arr.push(((i * 7) % 9) + 1);
      var mask = [];
      for (var j = 0; j < p.m; j++) mask.push(j === Math.floor(p.m / 2) ? 2 : 1);
      return { arr: arr, mask: mask, i: -1, out: new Array(p.n).fill(null) };
    },
    done: function (s, p) {
      return s.i >= p.n - 1;
    },
    step: function (s, p) {
      if (s.i >= p.n - 1) return;
      s.i++;
      var r = Math.floor(p.m / 2);
      var start = s.i - r;
      var sum = 0;
      for (var j = 0; j < p.m; j++) {
        var k = start + j;
        if (k >= 0 && k < p.n) sum += s.arr[k] * s.mask[j];
      }
      s.out[s.i] = sum;
    },
    label: function (s, p) {
      var r = Math.floor(p.m / 2);
      if (s.i < 0) return "radius r = " + p.m + "/2 = " + r + "; each thread starts at tid - r";
      var start = s.i - r;
      var oob = Math.max(0, -start) + Math.max(0, start + p.m - p.n);
      return (
        "thread " + s.i + ": window [" + start + " … " + (start + p.m - 1) + "]" +
        (oob ? ", " + oob + " position(s) off the end → treated as 0" : "")
      );
    },
    detail: function (s, p) {
      if (s.i < 0) return "result[i] = sum of array[i-r+j] * mask[j]";
      var r = Math.floor(p.m / 2);
      var start = s.i - r;
      var terms = [];
      for (var j = 0; j < p.m; j++) {
        var k = start + j;
        var a = k >= 0 && k < p.n ? s.arr[k] : 0;
        terms.push(a + "\u00b7" + s.mask[j]);
      }
      return "result[" + s.i + "] = " + terms.join(" + ") + " = " + s.out[s.i];
    },
    draw: function (ctx, s, p, C, d) {
      var n = p.n;
      var m = p.m;
      var r = Math.floor(m / 2);
      var pad = 10;
      var gap = 4;
      var cw = Math.min(36, (d.w - 2 * pad - (n - 1) * gap) / n);
      var yIn = 52;
      var yMask = 112;
      var yOut = 176;
      var ch = 30;
      var start = s.i - r;

      LA.text(ctx, "input array", pad, 30, C.muted, "12px sans-serif");
      for (var i = 0; i < n; i++) {
        var x = pad + i * (cw + gap);
        var inWin = s.i >= 0 && i >= start && i < start + m;
        LA.cell(
          ctx, x, yIn, cw, ch,
          inWin ? C.blueFill : C.idle,
          inWin ? C.blue : C.grid,
          s.arr[i], C.ink, "11px sans-serif"
        );
      }

      // Mask, drawn under the window it currently covers
      if (s.i >= 0) {
        LA.text(ctx, "mask", pad, yMask + ch / 2, C.muted, "11px sans-serif");
        for (var j = 0; j < m; j++) {
          var k = start + j;
          var mx = pad + k * (cw + gap);
          var outside = k < 0 || k >= n;
          if (outside) {
            // Show the zero that the boundary check substitutes.
            LA.cell(ctx, mx, yMask, cw, ch, C.idle, C.orange, "0", C.orange, "11px sans-serif");
          } else {
            LA.cell(ctx, mx, yMask, cw, ch, C.orangeFill, C.orange, s.mask[j], C.ink, "11px sans-serif");
          }
        }
      }

      LA.text(ctx, "result", pad, yOut - 14, C.muted, "12px sans-serif");
      for (var o = 0; o < n; o++) {
        var ox = pad + o * (cw + gap);
        var filled = s.out[o] != null;
        LA.cell(
          ctx, ox, yOut, cw, ch,
          filled ? C.greenFill : C.idle,
          o === s.i ? C.green : filled ? C.green : C.grid,
          filled ? s.out[o] : "", C.ink, "11px sans-serif"
        );
      }
    },
  });
})();
