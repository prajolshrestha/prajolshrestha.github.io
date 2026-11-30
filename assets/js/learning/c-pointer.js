/*
 * 2_practice_pointer_struct.c: change_person receives a pointer, so its writes
 * land in main's my_person. The alternative - passing the struct by value -
 * changes a copy that vanishes when the function returns.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-c-pointer");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var STEPS = ["main declares my_person", "call change_person", "write name", "write age", "return", "printf"];

  LA.create({
    el: host,
    fps: 0.8,
    height: function (p, w) {
      return w < 560 ? 330 : 250;
    },
    params: [
      {
        id: "mode",
        label: "change_person takes",
        value: "ptr",
        choices: [
          { value: "ptr", label: "struct Person *p (as written)" },
          { value: "val", label: "struct Person p (a copy)" },
        ],
      },
    ],
    init: function () {
      return { i: 0 };
    },
    done: function (s) {
      return s.i >= STEPS.length - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s, p) {
      return STEPS[s.i] + (p.mode === "ptr" ? "   (pass by pointer)" : "   (pass by value)");
    },
    detail: function (s, p) {
      var ptr = p.mode === "ptr";
      var t = [
        "struct Person my_person;  - 56 bytes on main's stack (char name[50], 2 bytes padding, int age), not yet initialised",
        ptr ? "change_person(&my_person, \"John\", 25): p receives the 8-byte address of my_person" : "change_person(my_person, ...): all 56 bytes are copied into the new frame",
        ptr ? "sprintf(p->name, \"%s\", new_name): p->name means (*p).name - the write lands in main's struct" : "sprintf(p.name, ...): writes into the copy",
        ptr ? "p->age = 25: again through the pointer, into my_person" : "p.age = 25: the copy now says John, 25",
        ptr ? "the frame is popped; only the pointer disappears - my_person keeps the new values" : "the frame is popped and the copy with it",
        ptr ? "Name: John\nAge: 25" : "my_person was never written: printf reads uninitialised memory (undefined behaviour)",
      ];
      return t[s.i];
    },
    draw: function (ctx, s, p, C, d) {
      var narrow = d.w < 560, ptr = p.mode === "ptr";
      var mono = "11px monospace";
      var fw = narrow ? d.w - 24 : (d.w - 60) / 2, fh = 110;
      var mx = 12, my = 26;
      var fx = narrow ? 12 : mx + fw + 36, fy = narrow ? my + fh + 50 : my;
      function frame(x, y, title, col, colFill, active) {
        LA.cell(ctx, x, y, fw, fh, active ? colFill : C.face, active ? col : C.grid, "", C.ink);
        LA.text(ctx, title, x + 8, y - 10, active ? col : C.muted, "bold 11px sans-serif");
      }
      function struct(x, y, name, age, hot) {
        LA.text(ctx, "name", x, y + 12, C.muted, "11px sans-serif");
        LA.cell(ctx, x + 40, y, fw - 70, 24, hot === "name" ? C.orangeFill : C.face, hot === "name" ? C.orange : C.grid, name, C.ink, mono);
        LA.text(ctx, "age", x, y + 46, C.muted, "11px sans-serif");
        LA.cell(ctx, x + 40, y + 34, 70, 24, hot === "age" ? C.orangeFill : C.face, hot === "age" ? C.orange : C.grid, age, C.ink, mono);
      }
      // main's frame.
      frame(mx, my, "main()  -  my_person", C.blue, C.blueFill, true);
      var mainWritten = ptr && s.i >= 2, mainAge = ptr && s.i >= 3;
      struct(mx + 12, my + 30, mainWritten ? '"John"' : "??", mainAge ? "25" : "??", ptr && s.i === 2 ? "name" : ptr && s.i === 3 ? "age" : null);
      // change_person's frame.
      var live = s.i >= 1 && s.i <= 3;
      frame(fx, fy, "change_person()", C.green, C.greenFill, live);
      if (live) {
        if (ptr) {
          LA.text(ctx, "p", fx + 12, fy + 42, C.ink, "bold 12px monospace");
          LA.cell(ctx, fx + 40, fy + 30, 130, 24, C.face, C.green, "&my_person", C.ink, mono);
          // Arrow from p to my_person.
          var ax = fx + 40, ay = fy + 42;
          var tx = narrow ? mx + fw - 30 : mx + fw, ty = narrow ? my + fh : my + 50;
          ctx.strokeStyle = C.orange;
          ctx.fillStyle = C.orange;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          if (narrow) {
            ctx.lineTo(tx, ay);
            ctx.lineTo(tx, ty + 6);
          } else {
            ctx.lineTo(tx + 6, ty);
          }
          ctx.stroke();
          var ang = narrow ? -Math.PI / 2 : Math.atan2(ty - ay, tx + 6 - ax);
          var hx = narrow ? tx : tx + 6, hy = narrow ? ty + 6 : ty;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(hx - 9 * Math.cos(ang - 0.4), hy - 9 * Math.sin(ang - 0.4));
          ctx.lineTo(hx - 9 * Math.cos(ang + 0.4), hy - 9 * Math.sin(ang + 0.4));
          ctx.fill();
          LA.text(ctx, "8 bytes: just an address", fx + 12, fy + 80, C.muted, "10px sans-serif");
        } else {
          struct(fx + 12, fy + 30, s.i >= 2 ? '"John"' : "(copy) ??", s.i >= 3 ? "25" : "??", s.i === 2 ? "name" : s.i === 3 ? "age" : null);
        }
      } else if (s.i >= 4) {
        LA.text(ctx, "frame popped", fx + fw / 2, fy + fh / 2, C.muted, "12px sans-serif", "center");
      }
    },
  });
})();
