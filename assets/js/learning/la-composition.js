/* Matrix multiplication as composition: apply B, then A. Swap the order to see AB != BA. */
(function () {
  "use strict";
  var host = document.getElementById("anim-composition");
  if (!host || !window.LearningAnim || !window.LA2D) return;
  var LA = window.LearningAnim;
  var G = window.LA2D;

  var PRESETS = {
    rot: { name: "rotate 90°", m: [0, -1, 1, 0] },
    rot45: { name: "rotate 45°", m: [Math.SQRT1_2, -Math.SQRT1_2, Math.SQRT1_2, Math.SQRT1_2] },
    shear: { name: "shear", m: [1, 1, 0, 1] },
    stretch: { name: "stretch x by 2", m: [2, 0, 0, 1] },
    flip: { name: "reflect in y = x", m: [0, 1, 1, 0] },
  };
  var CHOICES = Object.keys(PRESETS).map(function (k) {
    return { value: k, label: PRESETS[k].name };
  });
  var CYCLE = 7.5;

  function stage(t) {
    var u = (t % CYCLE) / CYCLE;
    // 0: identity -> first, hold, first -> both, hold, back to identity
    if (u < 0.2) return { k1: G.ease(u / 0.2), k2: 0 };
    if (u < 0.32) return { k1: 1, k2: 0 };
    if (u < 0.52) return { k1: 1, k2: G.ease((u - 0.32) / 0.2) };
    if (u < 0.78) return { k1: 1, k2: 1 };
    var r = 1 - G.ease((u - 0.78) / 0.22);
    return { k1: r, k2: r };
  }

  function mats(p) {
    var A = PRESETS[p.A].m;
    var B = PRESETS[p.B].m;
    // "AB" means: apply B first, then A.
    return p.order === "AB" ? { first: B, second: A, fN: p.B, sN: p.A } : { first: A, second: B, fN: p.A, sN: p.B };
  }

  LA.create({
    el: host,
    continuous: true,
    height: function () {
      return 340;
    },
    params: [
      { id: "A", label: "A", value: "rot", choices: CHOICES },
      { id: "B", label: "B", value: "shear", choices: CHOICES },
      {
        id: "order",
        label: "product",
        value: "AB",
        choices: [
          { value: "AB", label: "AB (B first, then A)" },
          { value: "BA", label: "BA (A first, then B)" },
        ],
      },
    ],
    init: function () {
      return { t: 0 };
    },
    label: function (s, p) {
      var A = PRESETS[p.A].m;
      var B = PRESETS[p.B].m;
      var AB = G.mmul(A, B);
      var BA = G.mmul(B, A);
      var same = AB.every(function (v, i) {
        return Math.abs(v - BA[i]) < 1e-9;
      });
      return same ? "AB = BA for this pair — they commute" : "AB ≠ BA — order changes the result";
    },
    detail: function (s, p) {
      var m = mats(p);
      var P = G.mmul(m.second, m.first);
      function f(M) {
        var r = M.map(function (v) {
          return G.r2(v);
        });
        return "[" + r[0] + " " + r[1] + "; " + r[2] + " " + r[3] + "]";
      }
      return (
        "first " + PRESETS[m.fN].name + " " + f(m.first) + ",  then " + PRESETS[m.sN].name + " " + f(m.second) +
        "\n" + p.order + " = " + f(m.second) + " · " + f(m.first) + " = " + f(P)
      );
    },
    draw: function (ctx, s, p, C, d) {
      var F = new G.Frame(ctx, d, 3.6);
      var st = stage(s.t || 0);
      var m = mats(p);
      var M1 = G.lerp(G.I, m.first, st.k1);
      var M2 = G.lerp(G.I, m.second, st.k2);
      var M = G.mmul(M2, M1);

      F.grid(C.grid, 0.4);
      F.mgrid(M, C.blue, 0.5);
      F.axes(C.muted);

      // Unit square image, then the two basis vectors.
      F.poly([[0, 0], G.mul(M, [1, 0]), G.mul(M, [1, 1]), G.mul(M, [0, 1])], C.violetFill, null, 0.7);
      F.arrow([0, 0], G.mul(M, [1, 0]), C.green, 2.4);
      F.arrow([0, 0], G.mul(M, [0, 1]), C.orange, 2.4);
      F.label(G.mul(M, [1, 0]), "î", C.green, { bold: true, size: 13 });
      F.label(G.mul(M, [0, 1]), "ĵ", C.orange, { bold: true, size: 13 });

      var phase = st.k2 > 0 ? "applying " + PRESETS[m.sN].name : st.k1 > 0 ? "applying " + PRESETS[m.fN].name : "start";
      G.hud(ctx, [phase], 12, 18, C.ink);
    },
  });
})();
