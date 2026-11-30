/*
 * A very small 3D renderer for the Learning section.
 *
 * Enough to draw axes, deformable grids, vectors and translucent planes with
 * correct back-to-front ordering. No dependencies, no WebGL — just 2D canvas
 * and a perspective projection, so it runs anywhere and ships from this repo.
 */
(function () {
  "use strict";
  if (window.Anim3D) return;

  function mul(m, v) {
    return [
      m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
      m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
      m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
    ];
  }

  function matmul(a, b) {
    var out = new Array(9);
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        out[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
      }
    }
    return out;
  }

  function rotY(a) {
    var c = Math.cos(a), s = Math.sin(a);
    return [c, 0, s, 0, 1, 0, -s, 0, c];
  }

  function rotX(a) {
    var c = Math.cos(a), s = Math.sin(a);
    return [1, 0, 0, 0, c, -s, 0, s, c];
  }

  function rotZ(a) {
    var c = Math.cos(a), s = Math.sin(a);
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  }

  function lerpM(a, b, t) {
    var out = new Array(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] + (b[i] - a[i]) * t;
    return out;
  }

  /* Camera: rotates the world, then projects with a simple perspective divide. */
  function Camera(opts) {
    this.yaw = opts.yaw || 0;
    this.pitch = opts.pitch || 0;
    this.dist = opts.dist || 6;
    this.scale = opts.scale || 120;
    this.cx = opts.cx || 0;
    this.cy = opts.cy || 0;
  }

  // Yaw orbits about the z axis, so the xy-plane reads as the ground plane and
  // never collapses to a line. Pitch then tips the camera down towards it.
  Camera.prototype.view = function () {
    return matmul(rotX(this.pitch), rotZ(this.yaw));
  };

  // Returns [screenX, screenY, depth]; depth is distance from the camera.
  Camera.prototype.project = function (p, view) {
    var v = mul(view || this.view(), p);
    var z = v[2] + this.dist;
    if (z < 0.25) z = 0.25;
    var f = this.scale / z;
    return [this.cx + v[0] * f, this.cy - v[1] * f, z];
  };

  /* A painter's-algorithm scene: collect items, sort by depth, draw far first. */
  function Scene(ctx, cam) {
    this.ctx = ctx;
    this.cam = cam;
    this.view = cam.view();
    this.items = [];
  }

  Scene.prototype.line = function (a, b, style) {
    var pa = this.cam.project(a, this.view);
    var pb = this.cam.project(b, this.view);
    this.items.push({ z: (pa[2] + pb[2]) / 2, kind: "line", a: pa, b: pb, s: style || {} });
  };

  Scene.prototype.poly = function (pts, style) {
    var self = this;
    var pp = pts.map(function (p) {
      return self.cam.project(p, self.view);
    });
    var z = pp.reduce(function (acc, p) {
      return acc + p[2];
    }, 0) / pp.length;
    this.items.push({ z: z, kind: "poly", pts: pp, s: style || {} });
  };

  Scene.prototype.dot = function (p, style) {
    var pp = this.cam.project(p, this.view);
    this.items.push({ z: pp[2], kind: "dot", p: pp, s: style || {} });
  };

  Scene.prototype.label = function (p, str, style) {
    var pp = this.cam.project(p, this.view);
    this.items.push({ z: pp[2] - 0.01, kind: "label", p: pp, text: str, s: style || {} });
  };

  // Vector arrow with a head that scales with the projection.
  Scene.prototype.arrow = function (from, to, style) {
    var pa = this.cam.project(from, this.view);
    var pb = this.cam.project(to, this.view);
    this.items.push({ z: Math.min(pa[2], pb[2]) - 0.02, kind: "arrow", a: pa, b: pb, s: style || {} });
  };

  Scene.prototype.render = function () {
    var ctx = this.ctx;
    this.items.sort(function (a, b) {
      return b.z - a.z; // far away first
    });
    this.items.forEach(function (it) {
      var s = it.s;
      ctx.save();
      ctx.globalAlpha = s.alpha == null ? 1 : s.alpha;
      if (it.kind === "line") {
        ctx.strokeStyle = s.color || "#888";
        ctx.lineWidth = s.width || 1;
        if (s.dash) ctx.setLineDash(s.dash);
        ctx.beginPath();
        ctx.moveTo(it.a[0], it.a[1]);
        ctx.lineTo(it.b[0], it.b[1]);
        ctx.stroke();
      } else if (it.kind === "poly") {
        ctx.beginPath();
        ctx.moveTo(it.pts[0][0], it.pts[0][1]);
        for (var i = 1; i < it.pts.length; i++) ctx.lineTo(it.pts[i][0], it.pts[i][1]);
        ctx.closePath();
        if (s.fill) {
          ctx.fillStyle = s.fill;
          ctx.fill();
        }
        if (s.color) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.width || 1;
          ctx.stroke();
        }
      } else if (it.kind === "dot") {
        ctx.fillStyle = s.color || "#888";
        ctx.beginPath();
        ctx.arc(it.p[0], it.p[1], s.r || 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (it.kind === "label") {
        ctx.fillStyle = s.color || "#888";
        ctx.font = s.font || "12px sans-serif";
        ctx.textAlign = s.align || "center";
        ctx.textBaseline = "middle";
        ctx.fillText(it.text, it.p[0] + (s.dx || 0), it.p[1] + (s.dy || 0));
      } else if (it.kind === "arrow") {
        var dx = it.b[0] - it.a[0];
        var dy = it.b[1] - it.a[1];
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var head = Math.min(11, len * 0.3);
        var ux = dx / len;
        var uy = dy / len;
        var bx = it.b[0] - ux * head;
        var by = it.b[1] - uy * head;
        ctx.strokeStyle = s.color || "#888";
        ctx.lineWidth = s.width || 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(it.a[0], it.a[1]);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.fillStyle = s.color || "#888";
        ctx.beginPath();
        ctx.moveTo(it.b[0], it.b[1]);
        ctx.lineTo(bx - uy * head * 0.38, by + ux * head * 0.38);
        ctx.lineTo(bx + uy * head * 0.38, by - ux * head * 0.38);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    });
    this.items.length = 0;
  };

  /* Draws the x/y/z axes with the usual basis-vector colouring. */
  function axes(scene, n, C, labels) {
    var a = n || 2.2;
    scene.line([-a, 0, 0], [a, 0, 0], { color: C.muted, width: 1, alpha: 0.5 });
    scene.line([0, -a, 0], [0, a, 0], { color: C.muted, width: 1, alpha: 0.5 });
    scene.line([0, 0, -a], [0, 0, a], { color: C.muted, width: 1, alpha: 0.5 });
    if (labels !== false) {
      scene.label([a + 0.22, 0, 0], "x", { color: C.muted, font: "11px sans-serif" });
      scene.label([0, a + 0.22, 0], "y", { color: C.muted, font: "11px sans-serif" });
      scene.label([0, 0, a + 0.22], "z", { color: C.muted, font: "11px sans-serif" });
    }
  }

  /* A grid plane deformed by a 3x3 matrix, drawn as lines. */
  function gridLines(scene, M, half, step, style) {
    var h = half;
    for (var i = -h; i <= h; i += step) {
      var segA = [];
      var segB = [];
      for (var t = -h; t <= h; t += step / 4) {
        segA.push(mul(M, [i, t, 0]));
        segB.push(mul(M, [t, i, 0]));
      }
      for (var k = 1; k < segA.length; k++) {
        scene.line(segA[k - 1], segA[k], style);
        scene.line(segB[k - 1], segB[k], style);
      }
    }
  }

  function det3(m) {
    return (
      m[0] * (m[4] * m[8] - m[5] * m[7]) -
      m[1] * (m[3] * m[8] - m[5] * m[6]) +
      m[2] * (m[3] * m[7] - m[4] * m[6])
    );
  }

  /* Height colour: one hue blended continuously from its tint to full colour. */
  function hexRGB(c) {
    var n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function heightColor(lo, hi, u) {
    var a = hexRGB(lo);
    var b = hexRGB(hi);
    var k = Math.pow(Math.max(0, Math.min(1, u)), 0.8) * 0.85;
    return "rgb(" + [0, 1, 2].map(function (i) {
      return Math.round(a[i] + (b[i] - a[i]) * k);
    }).join(",") + ")";
  }

  /* A surface z = f(x, y) over [-R, R]^2 as n x n depth-sorted quads.
     Heights are multiplied by zs for display. Returns the height range. */
  function surface(scene, f, R, n, zs, C, opts) {
    var o = opts || {};
    var step = (2 * R) / n;
    var zmin = Infinity, zmax = -Infinity;
    var Z = [];
    for (var i = 0; i <= n; i++) {
      Z.push([]);
      for (var j = 0; j <= n; j++) {
        var z = f(-R + i * step, -R + j * step);
        Z[i].push(z);
        zmin = Math.min(zmin, z);
        zmax = Math.max(zmax, z);
      }
    }
    for (var a = 0; a < n; a++) {
      for (var b = 0; b < n; b++) {
        var x0 = -R + a * step, y0 = -R + b * step;
        var zc = (Z[a][b] + Z[a + 1][b] + Z[a + 1][b + 1] + Z[a][b + 1]) / 4;
        scene.poly(
          [
            [x0, y0, Z[a][b] * zs],
            [x0 + step, y0, Z[a + 1][b] * zs],
            [x0 + step, y0 + step, Z[a + 1][b + 1] * zs],
            [x0, y0 + step, Z[a][b + 1] * zs],
          ],
          {
            fill: heightColor(o.lo || C.blueFill, o.hi || C.blue, (zc - zmin) / (zmax - zmin || 1)),
            color: C.grid,
            width: 0.5,
            alpha: o.alpha == null ? 0.93 : o.alpha,
          }
        );
      }
    }
    return { zmin: zmin, zmax: zmax };
  }

  // Smooth ease so transformations start and end at rest.
  function ease(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return t * t * (3 - 2 * t);
  }

  window.Anim3D = {
    Camera: Camera,
    Scene: Scene,
    mul: mul,
    matmul: matmul,
    rotX: rotX,
    rotY: rotY,
    rotZ: rotZ,
    lerpM: lerpM,
    axes: axes,
    gridLines: gridLines,
    det3: det3,
    ease: ease,
    surface: surface,
    heightColor: heightColor,
    IDENT: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  };
})();
