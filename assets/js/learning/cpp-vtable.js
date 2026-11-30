/*
 * Static versus dynamic dispatch, after 25polymorphism.cpp and
 * 25virtual_functions.cpp. Without virtual, a1.speak() is bound at compile
 * time from the static type Animal&. With virtual, each object carries a
 * hidden vptr (sizeof(Animal) grows from 1 to 8 bytes with g++ 13 on x86-64)
 * and the call is looked up in the object's vtable at run time.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cpp-vtable");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var CALLS = [
    { code: "d.speak();", obj: "d", type: "Dog", stat: "Dog" },
    { code: "c.speak();", obj: "c", type: "Cat", stat: "Cat" },
    { code: "Animal &a1 = d;  a1.speak();", obj: "d", type: "Dog", stat: "Animal" },
    { code: "Animal &a2 = c;  a2.speak();", obj: "c", type: "Cat", stat: "Animal" },
  ];
  var SAYS = { Dog: "Woof!", Cat: "Meow!", Animal: "Default speak function!" };

  LA.create({
    el: host,
    fps: 0.8,
    height: function (p, w) {
      return w < 520 ? 270 : 230;
    },
    params: [
      {
        id: "virt",
        label: "Animal::speak is",
        value: "plain",
        choices: [
          { value: "plain", label: "a normal member function" },
          { value: "virtual", label: "virtual" },
        ],
      },
    ],
    init: function () {
      return { i: -1, out: [] };
    },
    done: function (s) {
      return s.i >= CALLS.length - 1;
    },
    step: function (s, p) {
      s.i++;
      var c = CALLS[s.i];
      s.out.push(p.virt === "virtual" ? SAYS[c.type] : SAYS[c.stat]);
    },
    label: function (s) {
      return "output: " + (s.out.length ? s.out.join("  ") : "(nothing yet)");
    },
    detail: function (s, p) {
      var sz = p.virt === "virtual" ? "sizeof(Animal) = 8: every object carries a vptr" : "sizeof(Animal) = 1: an empty struct, no hidden data";
      if (s.i < 0) return sz;
      var c = CALLS[s.i];
      if (p.virt === "virtual") return c.code + "  →  load " + c.obj + ".vptr → " + c.type + " vtable, slot 0 → " + c.type + "::speak()\n" + sz;
      return c.code + "  →  static type is " + c.stat + ", so the compiler calls " + c.stat + "::speak() directly\n" + sz;
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 520, virt = p.virt === "virtual";
      var c = s.i >= 0 ? CALLS[s.i] : null;
      var colW = narrow ? (d.w - 36) / 3 : Math.min(200, (d.w - 60) / 3);
      var xObj = 12, xVt = xObj + colW + (narrow ? 6 : 24), xFn = xVt + colW + (narrow ? 6 : 24);
      LA.text(ctx, "objects", xObj, 14, C.muted, "11px sans-serif");
      LA.text(ctx, virt ? "vtables" : "(no vtables)", xVt, 14, C.muted, "11px sans-serif");
      LA.text(ctx, "functions", xFn, 14, C.muted, "11px sans-serif");
      var objs = [["d", "Dog"], ["c", "Cat"]];
      var fns = ["Animal::speak", "Dog::speak", "Cat::speak"];
      var fy = {};
      fns.forEach(function (f, k) {
        var y = 30 + k * 48;
        fy[f] = y + 16;
        var hot = c && ((virt && f === c.type + "::speak") || (!virt && f === c.stat + "::speak"));
        LA.cell(ctx, xFn, y, colW, 32, hot ? C.orangeFill : C.idle, hot ? C.orange : C.grid, f + "()", C.ink, narrow ? "10px monospace" : "12px monospace");
      });
      objs.forEach(function (o, k) {
        var y = 30 + k * 72;
        var hot = c && c.obj === o[0];
        LA.cell(ctx, xObj, y, colW, virt ? 46 : 30, hot ? C.blueFill : C.face, hot ? C.blue : C.grid, "", C.ink);
        LA.text(ctx, o[1] + " " + o[0], xObj + 8, y + 12, C.ink, "12px monospace");
        if (virt) {
          LA.cell(ctx, xObj + 8, y + 22, colW - 16, 18, C.violetFill, C.violet, "vptr", C.ink, "10px monospace");
          var vy = y + 4;
          LA.cell(ctx, xVt, vy, colW, 40, C.violetFill, C.violet, "", C.ink);
          LA.text(ctx, o[1] + " vtable", xVt + 6, vy + 11, C.ink, "11px sans-serif");
          LA.text(ctx, "[0] → " + o[1] + "::speak", xVt + 6, vy + 28, C.muted, narrow ? "9px monospace" : "11px monospace");
          ctx.strokeStyle = hot ? C.violet : C.grid;
          ctx.lineWidth = hot ? 2 : 1;
          ctx.beginPath();
          ctx.moveTo(xObj + colW - 8, y + 31);
          ctx.lineTo(xVt, vy + 20);
          ctx.stroke();
          if (hot) {
            ctx.strokeStyle = C.orange;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(xVt + colW, vy + 28);
            ctx.lineTo(xFn, fy[o[1] + "::speak"]);
            ctx.stroke();
          }
        } else if (hot) {
          ctx.strokeStyle = C.orange;
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(xObj + colW, y + 15);
          ctx.lineTo(xFn, fy[c.stat + "::speak"]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });
      if (c) LA.text(ctx, c.code, 12, d.h - 12, C.ink, "bold 12px monospace");
    },
  });
})();
