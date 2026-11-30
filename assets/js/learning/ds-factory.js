/*
 * ProductFactory::createProduct(ID) from 02_factory.cpp. The caller asks for
 * an ID and gets back a Product*; which class it really is, and therefore which
 * print_product() runs, is decided inside the factory and dispatched through
 * the vtable. ID 2 returns nullptr, and calling through it crashes.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ds-factory");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;
  var MONO_S = "11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

  var CALLS = [0, 1, 2];
  var PHASES = ["ask", "branch", "return", "call"];

  LA.create({
    el: host,
    fps: 1,
    height: function (p, w) {
      return w < 560 ? 290 : 220;
    },
    init: function () {
      return { k: 0, ph: 0, leaked: 0, out: [] };
    },
    done: function (s) {
      return s.k === CALLS.length - 1 && s.ph === PHASES.length - 1;
    },
    step: function (s) {
      if (s.ph < PHASES.length - 1) {
        s.ph++;
        if (PHASES[s.ph] === "return" && CALLS[s.k] < 2) s.leaked++;
        if (PHASES[s.ph] === "call") s.out.push(CALLS[s.k] < 2 ? "Hello from product " + (CALLS[s.k] + 1) + "." : "Segmentation fault");
      } else if (s.k < CALLS.length - 1) {
        s.k++;
        s.ph = 0;
      }
    },
    label: function (s) {
      var id = CALLS[s.k];
      return "p = pf->createProduct(" + id + ");  p->print_product();";
    },
    detail: function (s) {
      var id = CALLS[s.k], ph = PHASES[s.ph];
      var cls = id === 0 ? "Product1" : id === 1 ? "Product2" : null;
      var txt = {
        ask: "the caller only knows the ID " + id + " and the base type Product*",
        branch: id < 2 ? "ID == " + id + " → return new " + cls + "();" : "no branch matches ID 2 → return nullptr;",
        return: id < 2 ? "p points at a " + cls + ", typed as Product*. Objects never deleted so far: " + s.leaked : "p = nullptr, and main() does not check it",
        call: id < 2 ? "p->print_product() looks up " + cls + "'s vtable entry: \"Hello from product " + (id + 1) + ".\"" : "calling through nullptr: the vtable lookup reads address 0 and the program crashes",
      }[ph];
      return txt + "\nstdout: " + (s.out.length ? s.out.join(" | ") : "(nothing yet)");
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560;
      var id = CALLS[s.k], ph = s.ph;
      var bw = narrow ? (d.w - 40) / 3 : Math.min(170, (d.w - 80) / 4);
      var y0 = 24;
      // Caller.
      LA.cell(ctx, 10, y0, bw, 48, ph === 0 ? C.orangeFill : C.idle, ph === 0 ? C.orange : C.grid, "", C.ink);
      LA.text(ctx, "main()", 10 + bw / 2, y0 + 14, C.muted, MONO_S, "center");
      LA.text(ctx, "ID = " + id, 10 + bw / 2, y0 + 33, C.ink, "bold 13px sans-serif", "center");
      // Factory.
      var fx = 10 + bw + 20;
      LA.cell(ctx, fx, y0, bw, 48, ph === 1 ? C.orangeFill : C.violetFill, ph === 1 ? C.orange : C.violet, "", C.ink);
      LA.text(ctx, "ProductFactory", fx + bw / 2, y0 + 14, C.violet, "bold " + MONO_S, "center");
      LA.text(ctx, "createProduct(" + id + ")", fx + bw / 2, y0 + 33, C.ink, MONO_S, "center");
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(10 + bw, y0 + 24);
      ctx.lineTo(fx, y0 + 24);
      ctx.stroke();
      // Products.
      var px = narrow ? 10 : fx + bw + 30;
      var py = narrow ? y0 + 70 : y0 - 10;
      var names = ["Product1", "Product2", "nullptr"];
      names.forEach(function (nm, k) {
        var chosen = k === id && ph >= 1;
        var bad = k === 2;
        var x = narrow ? px + k * (bw + 10) : px, y = narrow ? py : py + k * 40;
        var w = narrow ? bw : Math.min(150, d.w - px - 10);
        LA.cell(ctx, x, y, w, 32, chosen ? (bad ? C.orangeFill : C.greenFill) : C.idle, chosen ? (bad ? C.orange : C.green) : C.grid, nm, chosen ? C.ink : C.muted, MONO_S);
        if (chosen && !narrow) {
          ctx.strokeStyle = bad ? C.orange : C.green;
          ctx.beginPath();
          ctx.moveTo(fx + bw, y0 + 24);
          ctx.lineTo(x, y + 16);
          ctx.stroke();
        }
      });
      // Pointer and output.
      var oy = narrow ? py + 54 : y0 + 120;
      LA.text(ctx, "Product *p = " + (ph >= 2 ? (id < 2 ? "new " + names[id] : "nullptr") : "?"), 10, oy, C.ink, MONO_S);
      var last = s.out.length && ph === 3 ? s.out[s.out.length - 1] : "";
      LA.text(ctx, last ? "p->print_product()  →  " + last : "", 10, oy + 20, id === 2 ? C.orange : C.green, "bold " + MONO_S);
      LA.text(ctx, "products created and never deleted: " + s.leaked, 10, oy + 40, s.leaked ? C.orange : C.muted, MONO_S);
    },
  });
})();
