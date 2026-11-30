/*
 * Scaled dot-product attention, the formula in 07_transformer_translation's
 * MultiHeadAttentionBlock.attention: softmax(Q K^T / sqrt(d_k)) V. Each row of
 * the heatmap is one query; the readout shows its raw scores and the softmax.
 * Toy 4-d embeddings, with W_q = W_k = I, so similar words attend to each other.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-dl-attention");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var TOK = ["the", "cat", "sat", "on", "the", "mat"];
  var E = {
    the: [1.6, 0.0, 0.2, 0.4],
    cat: [0.0, 2.0, 0.6, 0.0],
    sat: [0.2, 0.8, 2.0, 0.0],
    on: [0.4, 0.0, 0.4, 2.0],
    mat: [0.0, 1.8, 0.2, 0.6],
  };
  var DK = 4;

  function scores(causal) {
    var n = TOK.length, S = [], P = [];
    for (var i = 0; i < n; i++) {
      S.push([]);
      for (var j = 0; j < n; j++) {
        var q = E[TOK[i]], k = E[TOK[j]];
        var dot = q[0] * k[0] + q[1] * k[1] + q[2] * k[2] + q[3] * k[3];
        S[i].push(causal && j > i ? -1e9 : dot / Math.sqrt(DK));
      }
      var m = Math.max.apply(null, S[i]);
      var e = S[i].map(function (v) {
        return Math.exp(v - m);
      });
      var z = e.reduce(function (a, b) {
        return a + b;
      }, 0);
      P.push(e.map(function (v) {
        return v / z;
      }));
    }
    return { S: S, P: P };
  }

  LA.create({
    el: host,
    fps: 0.9,
    height: function (p, w) {
      return Math.min(w - 40, 330) + 30;
    },
    params: [
      {
        id: "mask",
        label: "mask",
        value: "none",
        choices: [
          { value: "none", label: "none (encoder self-attention)" },
          { value: "causal", label: "causal (decoder self-attention)" },
        ],
      },
    ],
    init: function (p) {
      return { row: -1, a: scores(p.mask === "causal") };
    },
    step: function (s) {
      s.row = (s.row + 1) % TOK.length;
    },
    label: function (s, p) {
      return s.row < 0 ? "attention weights: row = query, column = key; each row sums to 1" : "query \"" + TOK[s.row] + "\" (position " + s.row + ")";
    },
    detail: function (s, p) {
      if (s.row < 0) return "scores = Q·Kᵀ / √d_k with d_k = 4;  masked positions get −1e9 before the softmax (masked_fill_), so their weight is 0";
      var r = s.row, S = s.a.S[r], P = s.a.P[r];
      var fmtS = S.map(function (v) {
        return v < -1e8 ? "−∞" : v.toFixed(2);
      });
      return "scores: [" + fmtS.join(", ") + "]\nsoftmax: [" + P.map(function (v) {
        return v.toFixed(2);
      }).join(", ") + "]  → output = Σ weight · value";
    },
    draw: function (ctx, s, p, C, d) {
      var n = TOK.length;
      var side = Math.min(d.w - 90, 300);
      var cw = side / n;
      var x0 = 60 + Math.max(0, (d.w - 90 - side) / 2), y0 = 34;
      for (var j = 0; j < n; j++) {
        LA.text(ctx, TOK[j], x0 + j * cw + cw / 2, y0 - 12, C.muted, "11px sans-serif", "center");
      }
      for (var i = 0; i < n; i++) {
        var active = i === s.row;
        LA.text(ctx, TOK[i], x0 - 8, y0 + i * cw + cw / 2, active ? C.orange : C.muted, (active ? "bold " : "") + "11px sans-serif", "right");
        for (j = 0; j < n; j++) {
          var w = s.a.P[i][j];
          var masked = s.a.S[i][j] < -1e8;
          ctx.globalAlpha = masked ? 1 : 0.15 + 0.85 * w;
          LA.cell(ctx, x0 + j * cw, y0 + i * cw, cw - 2, cw - 2, masked ? C.idle : C.blue, null, "", C.ink);
          ctx.globalAlpha = 1;
          if (active) {
            ctx.strokeStyle = C.orange;
            ctx.lineWidth = 2;
            ctx.strokeRect(x0 + j * cw - 1, y0 + i * cw - 1, cw, cw);
          }
          LA.text(ctx, masked ? "–" : w.toFixed(2), x0 + j * cw + (cw - 2) / 2, y0 + i * cw + (cw - 2) / 2, w > 0.5 ? C.face : C.ink, "10px monospace", "center");
        }
      }
    },
  });
})();
