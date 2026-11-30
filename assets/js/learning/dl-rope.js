/*
 * Rotary position embeddings, as in GemmaRotaryEmbedding: each pair of
 * dimensions of q and k is rotated by (position x theta_i). The attention
 * score q.k then depends only on how far apart the two tokens are - shift
 * both positions together and the score does not change.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-rope");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var Q = [1.0, 0.35], K = [0.8, -0.5];
  var THETA = 0.35; // radians per position for this dimension pair

  function rot(v, a) {
    var c = Math.cos(a), s = Math.sin(a);
    return [c * v[0] - s * v[1], s * v[0] + c * v[1]];
  }

  LA.create({
    el: host,
    fps: 1,
    height: function (p, w) {
      return w < 560 ? 300 : 260;
    },
    params: [{ id: "gap", label: "distance n − m", min: 0, max: 6, step: 1, value: 2 }],
    init: function () {
      return { m: 0 };
    },
    step: function (s) {
      s.m = (s.m + 1) % 8;
    },
    label: function (s, p) {
      return "query at position " + (s.m + p.gap) + ", key at position " + s.m + "  (distance " + p.gap + ")";
    },
    detail: function (s, p) {
      var n = s.m + p.gap;
      var q = rot(Q, n * THETA), k = rot(K, s.m * THETA);
      var score = q[0] * k[0] + q[1] * k[1];
      var base = Q[0] * K[0] + Q[1] * K[1];
      return "q rotated by " + n + "·θ, k rotated by " + s.m + "·θ (θ = " + THETA + " rad):  q·k = " + score.toFixed(4) +
        "\nthe angle between them is always " + p.gap + "·θ, so the score is the same for every m. (Unrotated q·k = " + base.toFixed(4) + ")";
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var cx = narrow ? d.w / 2 : d.w * 0.3, cy = d.h / 2 + 4, R = Math.min(d.h * 0.38, narrow ? d.w * 0.35 : 110);
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.moveTo(cx - R - 10, cy);
      ctx.lineTo(cx + R + 10, cy);
      ctx.moveTo(cx, cy - R - 10);
      ctx.lineTo(cx, cy + R + 10);
      ctx.stroke();
      var n = s.m + p.gap;
      var q = rot(Q, n * THETA), k = rot(K, s.m * THETA);
      function arrow(v, col, name) {
        var sc = R / 1.1;
        var x = cx + v[0] * sc, y = cy - v[1] * sc;
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x, y);
        ctx.stroke();
        var ang = Math.atan2(y - cy, x - cx);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 10 * Math.cos(ang - 0.4), y - 10 * Math.sin(ang - 0.4));
        ctx.lineTo(x - 10 * Math.cos(ang + 0.4), y - 10 * Math.sin(ang + 0.4));
        ctx.fill();
        LA.text(ctx, name, x + 10 * Math.cos(ang), y + 10 * Math.sin(ang), col, "bold 12px sans-serif", "center");
      }
      arrow(k, C.violet, "k");
      arrow(q, C.orange, "q");
      // Angle arc between them.
      var aq = Math.atan2(q[1], q[0]), ak = Math.atan2(k[1], k[0]);
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.3, -aq, -ak, aq < ak);
      ctx.stroke();
      if (!narrow) {
        // Score for every starting position m at this distance: a flat line.
        var gx = d.w * 0.58, gw = d.w * 0.36, gy = cy - 60, gh = 120;
        LA.text(ctx, "q·k for m = 0 … 7 at distance " + p.gap, gx, gy - 14, C.muted, "11px sans-serif");
        ctx.strokeStyle = C.grid;
        ctx.strokeRect(gx, gy, gw, gh);
        for (var m = 0; m < 8; m++) {
          var qq = rot(Q, (m + p.gap) * THETA), kk = rot(K, m * THETA);
          var sc2 = qq[0] * kk[0] + qq[1] * kk[1];
          var X = gx + ((m + 0.5) / 8) * gw, Y = gy + gh / 2 - sc2 * (gh / 2.6);
          ctx.fillStyle = m === s.m ? C.orange : C.blue;
          ctx.beginPath();
          ctx.arc(X, Y, m === s.m ? 6 : 4, 0, Math.PI * 2);
          ctx.fill();
        }
        LA.text(ctx, "0", gx - 6, gy + gh / 2, C.muted, "10px sans-serif", "right");
      }
    },
  });
})();
