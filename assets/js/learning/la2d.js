/*
 * Shared 2D drawing for the maths animations: a coordinate frame centred on
 * the canvas, plus grid, axes, arrows, lines, points and labels in world units.
 */
(function () {
  "use strict";
  if (window.LA2D) return;

  var FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  /* A frame maps world (x, y) to canvas pixels. `span` is the half-width of
     the visible world along the shorter canvas side. */
  function Frame(ctx, d, span, ox, oy) {
    this.ctx = ctx;
    this.d = d;
    this.unit = Math.min(d.w, d.h) / (2 * (span || 4));
    this.cx = d.w / 2 + (ox || 0);
    this.cy = d.h / 2 + (oy || 0);
  }

  Frame.prototype.p = function (x, y) {
    return [this.cx + x * this.unit, this.cy - y * this.unit];
  };

  Frame.prototype.grid = function (color, alpha, step) {
    var ctx = this.ctx;
    var s = step || 1;
    var nx = Math.ceil(this.d.w / this.unit / 2) + 1;
    var ny = Math.ceil(this.d.h / this.unit / 2) + 1;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha == null ? 0.5 : alpha;
    ctx.lineWidth = 1;
    for (var i = -nx; i <= nx; i += s) {
      this.seg([i, -ny], [i, ny]);
    }
    for (var j = -ny; j <= ny; j += s) {
      this.seg([-nx, j], [nx, j]);
    }
    ctx.restore();
  };

  /* Grid lines transformed by a 2x2 matrix [a, b, c, d] (columns = images of e1, e2). */
  Frame.prototype.mgrid = function (m, color, alpha, extent) {
    var ctx = this.ctx;
    var R = extent || 8;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha == null ? 0.55 : alpha;
    ctx.lineWidth = 1.1;
    for (var i = -R; i <= R; i++) {
      this.seg(mul(m, [i, -R]), mul(m, [i, R]));
      this.seg(mul(m, [-R, i]), mul(m, [R, i]));
    }
    ctx.restore();
  };

  Frame.prototype.axes = function (color) {
    var ctx = this.ctx;
    var nx = this.d.w / this.unit / 2 + 1;
    var ny = this.d.h / this.unit / 2 + 1;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = 0.8;
    this.seg([-nx, 0], [nx, 0]);
    this.seg([0, -ny], [0, ny]);
    ctx.restore();
  };

  Frame.prototype.seg = function (a, b) {
    var pa = this.p(a[0], a[1]);
    var pb = this.p(b[0], b[1]);
    this.ctx.beginPath();
    this.ctx.moveTo(pa[0], pa[1]);
    this.ctx.lineTo(pb[0], pb[1]);
    this.ctx.stroke();
  };

  Frame.prototype.line = function (a, b, color, width, dash, alpha) {
    var ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1.5;
    if (dash) ctx.setLineDash(dash);
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    this.seg(a, b);
    ctx.restore();
  };

  /* An infinite line through `pt` in direction `dir`, clipped to the view. */
  Frame.prototype.span = function (pt, dir, color, width, dash, alpha) {
    var n = Math.sqrt(dir[0] * dir[0] + dir[1] * dir[1]) || 1;
    var L = (Math.max(this.d.w, this.d.h) / this.unit) * 1.5;
    var ux = (dir[0] / n) * L;
    var uy = (dir[1] / n) * L;
    this.line([pt[0] - ux, pt[1] - uy], [pt[0] + ux, pt[1] + uy], color, width, dash, alpha);
  };

  Frame.prototype.arrow = function (a, b, color, width) {
    var pa = this.p(a[0], a[1]);
    var pb = this.p(b[0], b[1]);
    var ctx = this.ctx;
    var dx = pb[0] - pa[0];
    var dy = pb[1] - pa[1];
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 0.5) return;
    var head = Math.min(12, len * 0.32);
    var ux = dx / len;
    var uy = dy / len;
    var bx = pb[0] - ux * head;
    var by = pb[1] - uy * head;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width || 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(pa[0], pa[1]);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pb[0], pb[1]);
    ctx.lineTo(bx - uy * head * 0.4, by + ux * head * 0.4);
    ctx.lineTo(bx + uy * head * 0.4, by - ux * head * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  Frame.prototype.dot = function (pt, color, r, ring) {
    var p = this.p(pt[0], pt[1]);
    var ctx = this.ctx;
    if (ring) {
      ctx.fillStyle = ring;
      ctx.beginPath();
      ctx.arc(p[0], p[1], (r || 4) + 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p[0], p[1], r || 4, 0, Math.PI * 2);
    ctx.fill();
  };

  Frame.prototype.poly = function (pts, fill, stroke, alpha) {
    var ctx = this.ctx;
    var self = this;
    ctx.save();
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.beginPath();
    pts.forEach(function (q, i) {
      var p = self.p(q[0], q[1]);
      if (i) ctx.lineTo(p[0], p[1]);
      else ctx.moveTo(p[0], p[1]);
    });
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  };

  Frame.prototype.curve = function (fn, t0, t1, n, color, width, alpha) {
    var ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1.5;
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (var i = 0; i <= n; i++) {
      var t = t0 + ((t1 - t0) * i) / n;
      var q = fn(t);
      var p = this.p(q[0], q[1]);
      if (i) ctx.lineTo(p[0], p[1]);
      else ctx.moveTo(p[0], p[1]);
    }
    ctx.stroke();
    ctx.restore();
  };

  Frame.prototype.label = function (pt, str, color, opts) {
    var o = opts || {};
    var p = this.p(pt[0], pt[1]);
    var ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.font = (o.bold ? "bold " : "") + (o.size || 12) + "px " + FONT;
    ctx.textAlign = o.align || "left";
    ctx.textBaseline = "middle";
    ctx.fillText(str, p[0] + (o.dx == null ? 8 : o.dx), p[1] + (o.dy == null ? -8 : o.dy));
  };

  // Text pinned to the canvas, not the world.
  function hud(ctx, lines, x, y, color, size) {
    ctx.fillStyle = color;
    ctx.font = (size || 12) + "px SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    lines.forEach(function (s, i) {
      ctx.fillText(s, x, y + i * ((size || 12) + 5));
    });
  }

  function mul(m, v) {
    return [m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]];
  }
  function mmul(a, b) {
    return [
      a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3],
      a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3],
    ];
  }
  function lerp(a, b, t) {
    return a.map(function (v, i) {
      return v + (b[i] - v) * t;
    });
  }
  function ease(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return t * t * (3 - 2 * t);
  }
  function r2(x) {
    var v = Math.round(x * 100) / 100;
    return (Object.is(v, -0) ? 0 : v).toFixed(2);
  }
  function norm(v) {
    return Math.sqrt(v[0] * v[0] + v[1] * v[1]);
  }
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1];
  }

  window.LA2D = {
    Frame: Frame,
    hud: hud,
    mul: mul,
    mmul: mmul,
    lerp: lerp,
    ease: ease,
    r2: r2,
    norm: norm,
    dot: dot,
    I: [1, 0, 0, 1],
  };
})();
