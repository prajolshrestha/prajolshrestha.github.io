/*
 * The 60 bytes of 3_practice_struct_malloc.c's Person, as malloc and calloc
 * hand them over, then as the program fills them in. Shows field offsets,
 * the 2 padding bytes before `age`, little-endian ints, and why malloc'd
 * memory must be treated as garbage until written.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-c-struct");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var SIZE = 60;
  function field(b) {
    if (b < 4) return "id";
    if (b < 54) return "name";
    if (b < 56) return "pad";
    return "age";
  }
  // Deterministic "garbage" so the picture is stable between runs.
  function junk(b) {
    var v = (b * 73 + 41) % 256;
    return (v < 16 ? "0" : "") + v.toString(16);
  }
  var STEPS = ["allocate", "p->id = 1", 'strcpy(p->name, "John")', "p->age = 25"];

  LA.create({
    el: host,
    fps: 0.8,
    height: function (p, w) {
      var cols = w < 560 ? 10 : 20;
      var cw = Math.min(34, (w - 24) / cols);
      return 40 + (SIZE / cols) * cw + 40;
    },
    params: [
      {
        id: "alloc",
        label: "allocated with",
        value: "malloc",
        choices: [
          { value: "malloc", label: "malloc(sizeof(Person))" },
          { value: "calloc", label: "calloc(1, sizeof(Person))" },
        ],
      },
    ],
    init: function () {
      return { i: -1 };
    },
    done: function (s) {
      return s.i >= STEPS.length - 1;
    },
    step: function (s) {
      s.i++;
    },
    label: function (s, p) {
      return s.i < 0 ? "sizeof(Person) = 4 + 50 + 2 (padding) + 4 = 60 bytes" : STEPS[s.i];
    },
    detail: function (s, p) {
      var m = p.alloc === "malloc";
      var t = [
        m ? "malloc: 60 bytes, contents unspecified - whatever the allocator last left there" : "calloc: 60 bytes, every one set to zero",
        "id at offset 0: 1 is stored little-endian as 01 00 00 00",
        "name at offset 4: 'J' 'o' 'h' 'n' '\\0' = 4a 6f 68 6e 00. The other 45 bytes of name are untouched: " + (m ? "still garbage." : "still zero."),
        "age at offset 56: 25 = 0x19 -> 19 00 00 00. Offsets 54-55 are padding so that age starts on a multiple of 4.",
      ];
      return s.i < 0 ? "typedef struct { int id; char name[50]; int age; } Person;  - the compiler places each field at an aligned offset" : t[s.i];
    },
    draw: function (ctx, s, p, C, d) {
      var cols = d.w < 560 ? 10 : 20;
      var cw = Math.min(34, (d.w - 24) / cols);
      var x0 = 12, y0 = 30;
      var mono = cw > 26 ? "11px monospace" : "9px monospace";
      var name = [0x4a, 0x6f, 0x68, 0x6e, 0];
      for (var b = 0; b < SIZE; b++) {
        var f = field(b);
        var r = Math.floor(b / cols), c = b % cols;
        var val = "";
        if (s.i >= 0) val = p.alloc === "calloc" ? "00" : junk(b);
        if (s.i >= 1 && f === "id") val = b === 0 ? "01" : "00";
        if (s.i >= 2 && b >= 4 && b < 9) val = (name[b - 4] < 16 ? "0" : "") + name[b - 4].toString(16);
        if (s.i >= 3 && f === "age") val = b === 56 ? "19" : "00";
        var fills = { id: C.blueFill, name: C.greenFill, pad: C.idle, age: C.violetFill };
        var strokes = { id: C.blue, name: C.green, pad: C.grid, age: C.violet };
        var just = (s.i === 1 && f === "id") || (s.i === 2 && b >= 4 && b < 9) || (s.i === 3 && f === "age");
        LA.cell(ctx, x0 + c * cw, y0 + r * cw, cw - 2, cw - 2, just ? C.orangeFill : s.i >= 0 ? fills[f] : C.idle,
          just ? C.orange : s.i >= 0 ? strokes[f] : C.grid, val, C.ink, mono);
      }
      // Field legend with offsets.
      var ly = y0 + (SIZE / cols) * cw + 16;
      var items = [["id  @0", C.blue], ["name  @4", C.green], ["padding  @54", C.muted], ["age  @56", C.violet]];
      var lx = x0;
      items.forEach(function (it) {
        LA.text(ctx, "■ " + it[0], lx, ly, it[1], d.w < 560 ? "10px sans-serif" : "11px sans-serif");
        lx += d.w < 560 ? (d.w - 24) / 4 : 120;
      });
      LA.text(ctx, "byte 0", x0, y0 - 12, C.muted, "10px sans-serif");
    },
  });
})();
