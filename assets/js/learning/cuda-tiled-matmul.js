/* Tiled matrix multiplication: one block sweeping tiles of A and B through shared memory. */
(function () {
  "use strict";
  var host = document.getElementById("anim-tiled-matmul");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;

  var narrow = (host.clientWidth || window.innerWidth) < 560;

  // Layout shared by the height calculation and the draw call, so the canvas
  // is always exactly tall enough for the three grids.
  function geom(p, w) {
    var cw = Math.min(22, (w - 90) / (p.n * 2 + 2));
    var bSize = p.n * cw;
    return { cw: cw, bSize: bSize, gx: 60, gyTop: 34, gyBottom: 34 + bSize + 26 };
  }

  LA.create({
    el: host,
    height: function (p, w) {
      var g = geom(p, w);
      return g.gyBottom + g.bSize + 44;
    },
    fps: 0.9,
    params: [
      { id: "n", label: "matrix size n", min: 4, max: 12, step: 2, value: narrow ? 4 : 8 },
      { id: "tile", label: "tile size", min: 2, max: 4, step: 2, value: 2 },
      { id: "br", label: "block row", min: 0, max: 3, step: 1, value: narrow ? 0 : 1 },
      { id: "bc", label: "block col", min: 0, max: 3, step: 1, value: narrow ? 1 : 2 },
    ],
    init: function (p) {
      var tiles = Math.max(1, Math.floor(p.n / p.tile));
      var A = [], B = [];
      for (var r = 0; r < p.n; r++) {
        A.push([]); B.push([]);
        for (var c = 0; c < p.n; c++) {
          A[r].push(((r * 3 + c * 2) % 9) + 1);
          B[r].push(((r * 2 + c * 5) % 9) + 1);
        }
      }
      return { t: -1, tiles: tiles, A: A, B: B, acc: 0 };
    },
    done: function (s) {
      return s.t >= s.tiles - 1;
    },
    step: function (s, p) {
      if (s.t >= s.tiles - 1) return;
      s.t++;
      // Accumulate the dot product for one representative element of C.
      var row = Math.min(p.br, s.tiles - 1) * p.tile;
      var col = Math.min(p.bc, s.tiles - 1) * p.tile;
      var add = 0;
      for (var j = 0; j < p.tile; j++) {
        var k = s.t * p.tile + j;
        add += s.A[row][k] * s.B[k][col];
      }
      s.acc += add;
      s.lastAdd = add;
      s.lastRow = row;
      s.lastCol = col;
    },
    label: function (s, p) {
      var tiles = Math.max(1, Math.floor(p.n / p.tile));
      if (s.t < 0) return "each block loads one tile of A and one of B, then multiplies them";
      return (
        "tile " + (s.t + 1) + " of " + tiles +
        " — each element of A is read from global memory " + tiles +
        "× instead of " + p.n + "×"
      );
    },
    detail: function (s, p) {
      if (s.t < 0) return "temp_val += A[ty][j] * B[j][tx]   for each j in the tile";
      var terms = [];
      for (var j = 0; j < p.tile; j++) {
        var k = s.t * p.tile + j;
        terms.push(s.A[s.lastRow][k] + "\u00b7" + s.B[k][s.lastCol]);
      }
      return (
        "C[" + s.lastRow + "][" + s.lastCol + "] += " + terms.join(" + ") +
        " = " + s.lastAdd + "     running total = " + s.acc
      );
    },
    draw: function (ctx, s, p, C, d) {
      var n = p.n;
      var tile = p.tile;
      var tiles = Math.max(1, Math.floor(n / tile));
      var blocksPerSide = Math.max(1, Math.floor(n / tile));
      var br = Math.min(p.br, blocksPerSide - 1);
      var bc = Math.min(p.bc, blocksPerSide - 1);

      var g = geom(p, d.w);
      var cw = g.cw;
      var gx = g.gx;
      var gyTop = g.gyTop;
      var bSize = g.bSize;
      var gyBottom = g.gyBottom;

      function grid(ox, oy, hiCells, labelTxt, labelColor, vals) {
        for (var r = 0; r < n; r++) {
          for (var c = 0; c < n; c++) {
            var k = hiCells(r, c);
            var fill = k === 2 ? C.blueFill : k === 1 ? C.violetFill : C.idle;
            var stroke = k === 2 ? C.blue : k === 1 ? C.violet : C.grid;
            LA.cell(ctx, ox + c * cw, oy + r * cw, cw - 1.5, cw - 1.5, fill, stroke,
              cw >= 16 ? vals(r, c) : "", C.ink, "9px sans-serif");
          }
        }
        LA.text(ctx, labelTxt, ox, oy - 8, labelColor, "12px sans-serif");
      }

      // B sits above the output, A to its left - the usual tiling picture.
      grid(gx + bSize + 26, gyTop, function (r, c) {
        var inCol = Math.floor(c / tile) === bc;
        var inTile = Math.floor(r / tile) === s.t;
        if (inCol && inTile && s.t >= 0) return 2;
        if (inCol) return 1;
        return 0;
      }, "B", C.blue, function (r, c) { return s.B[r][c]; });

      grid(gx, gyBottom, function (r, c) {
        var inRow = Math.floor(r / tile) === br;
        var inTile = Math.floor(c / tile) === s.t;
        if (inRow && inTile && s.t >= 0) return 2;
        if (inRow) return 1;
        return 0;
      }, "A", C.blue, function (r, c) { return s.A[r][c]; });

      // Output block being accumulated
      var ox = gx + bSize + 26;
      var oy = gyBottom;
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          var mine = Math.floor(r / tile) === br && Math.floor(c / tile) === bc;
          var fill = mine ? (s.t >= 0 ? C.greenFill : C.idle) : C.idle;
          var stroke = mine ? C.green : C.grid;
          LA.cell(ctx, ox + c * cw, oy + r * cw, cw - 1.5, cw - 1.5, fill, stroke, "", C.ink);
        }
      }
      LA.text(ctx, "C (this block)", ox, oy - 8, C.green, "12px sans-serif");

      var footY = oy + bSize + 22;
      LA.text(
        ctx,
        s.t < 0 ? "press Play — highlighted tiles are the ones in shared memory" :
          "__syncthreads() after loading, and again after multiplying",
        gx, footY, C.muted, "11px sans-serif"
      );
    },
  });
})();
