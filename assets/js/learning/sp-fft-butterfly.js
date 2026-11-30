/*
 * The radix-2 FFT for N = 8. Inputs enter in bit-reversed order; three
 * stages of butterflies each combine a pair (a, b) into a + W b and a - W b.
 * Every butterfly costs one complex multiply, so the whole transform needs
 * (N/2) log2 N = 12 against N^2 = 64 for the direct DFT.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-sp-fft");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var N = 8, STAGES = 3;
  var X0 = [1, 1, 1, 1, 0, 0, 0, 0]; // a box: easy to check against the DFT
  function rev(i) {
    return ((i & 1) << 2) | (i & 2) | ((i & 4) >> 2);
  }
  function c(re, im) {
    return { re: re, im: im };
  }
  function fmt(z) {
    var re = Math.abs(z.re) < 5e-13 ? 0 : z.re, im = Math.abs(z.im) < 5e-13 ? 0 : z.im;
    if (im === 0) return re.toFixed(2);
    if (re === 0) return im.toFixed(2) + "i";
    return re.toFixed(2) + (im < 0 ? "−" : "+") + Math.abs(im).toFixed(2) + "i";
  }

  // Precompute every stage's values and the list of butterflies in order.
  function build() {
    var vals = [X0.map(function (_, i) { return c(X0[rev(i)], 0); })];
    var flies = [];
    for (var st = 0; st < STAGES; st++) {
      var half = 1 << st, size = half * 2, prev = vals[st], next = prev.slice();
      for (var start = 0; start < N; start += size) {
        for (var j = 0; j < half; j++) {
          var ang = (-2 * Math.PI * j) / size;
          var w = c(Math.cos(ang), Math.sin(ang));
          var a = prev[start + j], b = prev[start + j + half];
          var wb = c(w.re * b.re - w.im * b.im, w.re * b.im + w.im * b.re);
          next[start + j] = c(a.re + wb.re, a.im + wb.im);
          next[start + j + half] = c(a.re - wb.re, a.im - wb.im);
          flies.push({ st: st, top: start + j, bot: start + j + half, w: w, k: j, size: size, a: a, b: b, wb: wb });
        }
      }
      vals.push(next);
    }
    return { vals: vals, flies: flies };
  }
  var B = build();

  LA.create({
    el: host,
    fps: 1.6,
    height: function (p, w) {
      return w < 560 ? 300 : 300;
    },
    init: function () {
      return { i: -1 };
    },
    done: function (s) {
      return s.i >= B.flies.length - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s) {
      var m = s.i + 1;
      return "complex multiplies so far: " + m + " of (N/2)·log₂N = 12      direct DFT: N² = 64";
    },
    detail: function (s) {
      if (s.i < 0) return "input x = [1, 1, 1, 1, 0, 0, 0, 0], loaded in bit-reversed order: x0 x4 x2 x6 x1 x5 x3 x7";
      var f = B.flies[s.i];
      return "stage " + (f.st + 1) + ": W = e^(−2πi·" + f.k + "/" + f.size + ") = " + fmt(f.w) +
        "    a = " + fmt(f.a) + ",  W·b = " + fmt(f.wb) +
        "\n→ a + Wb = " + fmt(B.vals[f.st + 1][f.top]) + "   and   a − Wb = " + fmt(B.vals[f.st + 1][f.bot]) +
        (s.i === B.flies.length - 1 ? "\ndone: X = np.fft.fft(x). For N = 4096 the saving is 16.8 million multiplies against 24,576." : "");
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var L = narrow ? 44 : 70, R = d.w - (narrow ? 50 : 110), T = 24, H = d.h - 44;
      var colX = function (st) { return L + ((R - L) * st) / STAGES; };
      var rowY = function (i) { return T + (H * i) / (N - 1); };
      var cur = s.i >= 0 ? B.flies[s.i] : null;
      var doneStage = function (st, idx) {
        // a node at stage st (>0) is computed once all butterflies touching it are done
        for (var q = 0; q <= s.i; q++) {
          var f = B.flies[q];
          if (f.st === st - 1 && (f.top === idx || f.bot === idx)) return true;
        }
        return false;
      };
      // Butterfly wires.
      B.flies.forEach(function (f, q) {
        var x1 = colX(f.st), x2 = colX(f.st + 1);
        var on = q <= s.i, now = q === s.i;
        ctx.strokeStyle = now ? C.orange : on ? C.blue : C.grid;
        ctx.lineWidth = now ? 2.4 : 1.2;
        ctx.beginPath();
        ctx.moveTo(x1, rowY(f.top));
        ctx.lineTo(x2, rowY(f.top));
        ctx.moveTo(x1, rowY(f.bot));
        ctx.lineTo(x2, rowY(f.bot));
        ctx.moveTo(x1, rowY(f.top));
        ctx.lineTo(x2, rowY(f.bot));
        ctx.moveTo(x1, rowY(f.bot));
        ctx.lineTo(x2, rowY(f.top));
        ctx.stroke();
      });
      // Nodes.
      for (var st = 0; st <= STAGES; st++) {
        for (var i = 0; i < N; i++) {
          var ready = st === 0 || doneStage(st, i);
          var hot = cur && ((st === cur.st && (i === cur.top || i === cur.bot)) || (st === cur.st + 1 && (i === cur.top || i === cur.bot)));
          ctx.fillStyle = hot ? C.orange : ready ? C.blue : C.idle;
          ctx.strokeStyle = hot ? C.orange : ready ? C.blue : C.grid;
          ctx.beginPath();
          ctx.arc(colX(st), rowY(i), 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      for (var r = 0; r < N; r++) {
        LA.text(ctx, "x" + rev(r), L - 12, rowY(r), C.ink, "11px monospace", "right");
        var outReady = doneStage(STAGES, r);
        LA.text(ctx, "X" + r + (outReady && !narrow ? " = " + fmt(B.vals[STAGES][r]) : ""), R + 12, rowY(r), outReady ? C.ink : C.muted, "11px monospace");
      }
      for (var k = 1; k <= STAGES; k++) LA.text(ctx, "stage " + k, (colX(k - 1) + colX(k)) / 2, d.h - 10, C.muted, "10px sans-serif", "center");
    },
  });
})();
