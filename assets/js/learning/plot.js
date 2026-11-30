/*
 * Data-driven charts for the Learning section.
 *
 * Every element with class "lrn-plot-mount" and a data-plot JSON attribute is
 * rendered on load. Two forms:
 *   bars  - horizontal bars, one series, value at each tip (comparisons)
 *   lines - one or more series over x, crosshair tooltip (trends, convergence)
 *
 * Follows the site's chart rules: bars <= 24px with 4px rounded data-ends, 2px
 * lines, hairline solid gridlines, text in ink tokens (never series colour),
 * a legend only for 2+ series, hover tooltips, and a data table for every chart.
 * No dependencies and no network requests.
 */
(function () {
  "use strict";
  if (window.LearningPlot) return;

  // Validated categorical order (light + dark, see the dataviz validator).
  var THEMES = {
    light: {
      series: ["#2A78D6", "#EB6834", "#1BAF7A", "#4A3AA7"],
      ink: "#212529",
      muted: "#6c757d",
      grid: "#e9ecef",
      ref: "#adb5bd",
      surface: "#ffffff",
    },
    dark: {
      series: ["#3987E5", "#D95926", "#199E70", "#9085E9"],
      ink: "#e6e6e6",
      muted: "#a5a5ac",
      grid: "#2c2c2e",
      ref: "#5a5a60",
      surface: "#1c1c1d",
    },
  };
  var FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  function theme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? THEMES.dark : THEMES.light;
  }

  function fmt(v, unit) {
    var a = Math.abs(v);
    var s;
    if (a >= 1e6) s = (v / 1e6).toFixed(2).replace(/\.?0+$/, "") + "M";
    else if (a >= 10000) s = (v / 1000).toFixed(a >= 100000 ? 0 : 1) + "K";
    else if (a >= 100 || Number.isInteger(v)) s = String(Math.round(v * 100) / 100);
    else s = (Math.round(v * 100) / 100).toString();
    return s + (unit || "");
  }

  // Round tick steps: 1, 2, 5 x 10^k.
  function niceTicks(lo, hi, count) {
    if (hi === lo) hi = lo + 1;
    var raw = (hi - lo) / Math.max(1, count);
    var mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var norm = raw / mag;
    var step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    var start = Math.floor(lo / step) * step;
    var ticks = [];
    for (var t = start; t <= hi + step * 0.5; t += step) ticks.push(Math.round(t / step) * step);
    return ticks;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function roundedBar(ctx, x, y, w, h, r) {
    // Square at the baseline (left), rounded at the data end (right).
    var rr = Math.min(r, h / 2, Math.max(0, w));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - rr, y);
    ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  }

  /* -------------------------------------------------------------- data table */
  function table(host, spec) {
    var det = el("details", "lrn-plot-table");
    det.appendChild(el("summary", null, "Data table"));
    var t = el("table");
    var thead = el("thead");
    var tr = el("tr");
    var tbody = el("tbody");
    if (spec.type === "bars") {
      tr.appendChild(el("th", null, spec.labelHeader || "Item"));
      tr.appendChild(el("th", null, spec.valueHeader || "Value"));
      spec.items.forEach(function (it) {
        var r = el("tr");
        r.appendChild(el("td", null, it.label));
        r.appendChild(el("td", null, fmt(it.value, spec.unit)));
        tbody.appendChild(r);
      });
    } else {
      tr.appendChild(el("th", null, spec.xlabel || "x"));
      spec.series.forEach(function (s) {
        tr.appendChild(el("th", null, s.label));
      });
      spec.x.forEach(function (xv, i) {
        var r = el("tr");
        r.appendChild(el("td", null, String(xv)));
        spec.series.forEach(function (s) {
          r.appendChild(el("td", null, s.y[i] == null ? "—" : fmt(s.y[i])));
        });
        tbody.appendChild(r);
      });
    }
    thead.appendChild(tr);
    t.appendChild(thead);
    t.appendChild(tbody);
    det.appendChild(t);
    host.appendChild(det);
  }

  /* ----------------------------------------------------------------- render */
  function mount(host) {
    var spec;
    try {
      var src = host.querySelector("script.lrn-plot-data");
      spec = JSON.parse(src ? src.textContent : host.getAttribute("data-plot"));
    } catch (e) {
      return;
    }
    if (!spec || !spec.type) return;

    if (spec.title) host.appendChild(el("div", "lrn-plot-title", spec.title));
    if (spec.subtitle) host.appendChild(el("div", "lrn-plot-subtitle", spec.subtitle));

    var legend = null;
    if (spec.type === "lines" && spec.series.length >= 2) {
      legend = el("div", "lrn-plot-legend");
      host.appendChild(legend);
    }

    var wrap = el("div", "lrn-plot-canvas-wrap");
    var canvas = el("canvas", "lrn-plot-canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", spec.title || "chart");
    var tip = el("div", "lrn-plot-tip");
    tip.hidden = true;
    wrap.appendChild(canvas);
    wrap.appendChild(tip);
    host.appendChild(wrap);
    table(host, spec);

    var ctx = canvas.getContext("2d");
    var progress = 1;
    var hover = null;
    var geom = null;

    function drawLegend(T) {
      if (!legend) return;
      legend.textContent = "";
      spec.series.forEach(function (s, i) {
        var item = el("span", "lrn-plot-legend-item");
        var key = el("span", "lrn-plot-legend-key");
        key.style.background = T.series[i % T.series.length];
        item.appendChild(key);
        item.appendChild(document.createTextNode(s.label));
        legend.appendChild(item);
      });
    }

    function render() {
      var T = theme();
      drawLegend(T);
      var dpr = window.devicePixelRatio || 1;
      var w = wrap.clientWidth || 600;
      var h = spec.type === "bars" ? 18 + spec.items.length * 36 + (spec.baseline != null ? 22 : 8) : spec.height || (w < 480 ? 230 : 280);
      canvas.style.width = "100%";
      canvas.style.height = h + "px";
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (spec.type === "bars") geom = drawBars(ctx, spec, T, w, h, progress, hover);
      else geom = drawLines(ctx, spec, T, w, h, progress, hover);
    }

    function showTip(x, y, rows) {
      tip.textContent = "";
      rows.forEach(function (r) {
        var line = el("div", "lrn-plot-tip-row");
        if (r.color) {
          var key = el("span", "lrn-plot-tip-key");
          key.style.background = r.color;
          line.appendChild(key);
        }
        line.appendChild(el("strong", null, r.value));
        if (r.label) line.appendChild(el("span", "lrn-plot-tip-label", r.label));
        tip.appendChild(line);
      });
      tip.hidden = false;
      var ww = wrap.clientWidth;
      var tw = tip.offsetWidth;
      var left = x + 14;
      if (left + tw > ww) left = x - tw - 14;
      tip.style.left = Math.max(0, left) + "px";
      tip.style.top = Math.max(0, y - 12) + "px";
    }

    function onMove(e) {
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var T = theme();
      if (spec.type === "bars") {
        var hit = -1;
        geom.bars.forEach(function (b, i) {
          // Hit band is the whole row, bigger than the painted bar.
          if (y >= b.rowTop && y < b.rowTop + b.rowH) hit = i;
        });
        if (hit !== hover) {
          hover = hit < 0 ? null : hit;
          render();
        }
        if (hit >= 0) {
          var it = spec.items[hit];
          showTip(x, y, [{ value: fmt(it.value, spec.unit), label: it.label + (it.note ? " — " + it.note : "") }]);
        } else tip.hidden = true;
      } else {
        if (x < geom.left || x > geom.right) {
          tip.hidden = true;
          if (hover != null) {
            hover = null;
            render();
          }
          return;
        }
        var idx = geom.nearest(x);
        if (idx !== hover) {
          hover = idx;
          render();
        }
        var rows = spec.series.map(function (s, i) {
          return {
            color: T.series[i % T.series.length],
            value: s.y[idx] == null ? "—" : fmt(s.y[idx], spec.unit),
            label: s.label,
          };
        });
        rows.unshift({ value: (spec.xlabel ? spec.xlabel + " " : "x = ") + spec.x[idx] });
        showTip(geom.xAt(idx), y, rows);
      }
    }

    function onLeave() {
      tip.hidden = true;
      if (hover != null) {
        hover = null;
        render();
      }
    }

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    window.addEventListener("resize", function () {
      window.clearTimeout(host._rt);
      host._rt = window.setTimeout(render, 120);
    });
    new MutationObserver(render).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Grow in once, when first seen; static for readers who prefer less motion.
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !window.IntersectionObserver) {
      progress = 1;
      render();
      return;
    }
    progress = 0;
    render();
    var io = new IntersectionObserver(
      function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        var t0 = null;
        function frame(now) {
          if (!t0) t0 = now;
          var u = Math.min(1, (now - t0) / 700);
          progress = 1 - Math.pow(1 - u, 3);
          render();
          if (u < 1) window.requestAnimationFrame(frame);
        }
        window.requestAnimationFrame(frame);
      },
      { threshold: 0.3 }
    );
    io.observe(host);
  }

  /* ------------------------------------------------------------------- bars */
  function drawBars(ctx, spec, T, w, h, progress, hover) {
    var items = spec.items;
    ctx.font = "12px " + FONT;
    var labelW = 0;
    items.forEach(function (it) {
      labelW = Math.max(labelW, ctx.measureText(it.label).width);
    });
    labelW = Math.min(labelW + 12, w * 0.42);
    var valueRoom = 46;
    var left = labelW;
    var right = w - valueRoom;
    var max = spec.max || Math.max.apply(null, items.map(function (i) { return i.value; }));
    if (spec.baseline != null) max = Math.max(max, spec.baseline);
    var scale = (right - left) / (max || 1);
    var rowH = 36;
    var top = 8;
    var barH = Math.min(24, rowH * 0.58);
    var bars = [];

    // Reference line, e.g. the 1x baseline every speedup is measured against.
    if (spec.baseline != null) {
      var rx = left + spec.baseline * scale;
      ctx.strokeStyle = T.ref;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.round(rx) + 0.5, top);
      ctx.lineTo(Math.round(rx) + 0.5, top + items.length * rowH);
      ctx.stroke();
      ctx.fillStyle = T.muted;
      ctx.font = "11px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(spec.baselineLabel || fmt(spec.baseline, spec.unit), rx, top + items.length * rowH + 4);
    }

    items.forEach(function (it, i) {
      var rowTop = top + i * rowH;
      var y = rowTop + (rowH - barH) / 2;
      var bw = Math.max(0, it.value * scale * progress);
      var color = T.series[0];
      ctx.save();
      if (hover != null && hover !== i) ctx.globalAlpha = 0.45;
      ctx.fillStyle = color;
      roundedBar(ctx, left, y, bw, barH, 4);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = T.ink;
      ctx.font = "12px " + FONT;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(it.label, left - 10, y + barH / 2);

      // Value at the tip, in ink, never the bar colour.
      if (progress > 0.6) {
        ctx.fillStyle = T.ink;
        ctx.font = "600 12px " + FONT;
        ctx.textAlign = "left";
        ctx.fillText(fmt(it.value, spec.unit), left + bw + 6, y + barH / 2);
      }
      bars.push({ rowTop: rowTop, rowH: rowH });
    });
    return { bars: bars };
  }

  /* ------------------------------------------------------------------ lines */
  function drawLines(ctx, spec, T, w, h, progress, hover) {
    var xs = spec.x;
    var all = [];
    spec.series.forEach(function (s) {
      s.y.forEach(function (v) {
        if (v != null) all.push(v);
      });
    });
    var ylo = spec.ymin != null ? spec.ymin : Math.min(0, Math.min.apply(null, all));
    var yhi = spec.ymax != null ? spec.ymax : Math.max.apply(null, all);
    var yt = niceTicks(ylo, yhi, 4);
    ylo = Math.min(ylo, yt[0]);
    yhi = Math.max(yhi, yt[yt.length - 1]);

    ctx.font = "11px " + FONT;
    var tickW = 0;
    yt.forEach(function (t) {
      tickW = Math.max(tickW, ctx.measureText(fmt(t)).width);
    });
    var top = 10;
    var bottom = h - (spec.xlabel ? 38 : 24);
    function yPix(v) {
      return bottom - ((v - ylo) / (yhi - ylo || 1)) * (bottom - top);
    }

    // Direct end-labels only when there are few series AND they don't collide.
    // Converging lines get the legend + tooltip instead of nudged labels.
    var endLabels = spec.series.length <= 4 && spec.endLabels !== false;
    if (endLabels) {
      var ends = spec.series
        .map(function (s) {
          for (var q = s.y.length - 1; q >= 0; q--) if (s.y[q] != null) return yPix(s.y[q]);
          return null;
        })
        .filter(function (v) {
          return v != null;
        })
        .sort(function (a, b) {
          return a - b;
        });
      for (var e = 1; e < ends.length; e++) if (ends[e] - ends[e - 1] < 14) endLabels = false;
    }
    var endW = 0;
    if (endLabels) {
      ctx.font = "11px " + FONT;
      spec.series.forEach(function (s) {
        endW = Math.max(endW, ctx.measureText(s.label).width);
      });
      endW = Math.min(endW + 14, w * 0.28);
    }
    var left = tickW + 12;
    var right = w - (endLabels ? endW : 12);

    var numericX = xs.every(function (v) { return typeof v === "number"; });
    var xlo = numericX ? Math.min.apply(null, xs) : 0;
    var xhi = numericX ? Math.max.apply(null, xs) : xs.length - 1;
    function xAt(i) {
      var v = numericX ? xs[i] : i;
      return left + ((v - xlo) / (xhi - xlo || 1)) * (right - left);
    }
    function yAt(v) {
      return bottom - ((v - ylo) / (yhi - ylo || 1)) * (bottom - top);
    }

    // Hairline solid grid + y ticks.
    ctx.lineWidth = 1;
    yt.forEach(function (t) {
      var y = Math.round(yAt(t)) + 0.5;
      ctx.strokeStyle = T.grid;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
      ctx.fillStyle = T.muted;
      ctx.font = "11px " + FONT;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(fmt(t), left - 6, y);
    });

    // X ticks: a handful, evenly picked.
    var every = Math.max(1, Math.ceil(xs.length / Math.max(2, Math.floor((right - left) / 70))));
    ctx.fillStyle = T.muted;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (var i = 0; i < xs.length; i += every) ctx.fillText(String(xs[i]), xAt(i), bottom + 6);
    if (spec.xlabel) ctx.fillText(spec.xlabel, (left + right) / 2, bottom + 22);

    if (hover != null) {
      ctx.strokeStyle = T.ref;
      ctx.beginPath();
      ctx.moveTo(Math.round(xAt(hover)) + 0.5, top);
      ctx.lineTo(Math.round(xAt(hover)) + 0.5, bottom);
      ctx.stroke();
    }

    var lastIdx = Math.max(1, Math.round((xs.length - 1) * progress));
    spec.series.forEach(function (s, si) {
      var color = T.series[si % T.series.length];
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      var started = false;
      for (var k = 0; k <= lastIdx; k++) {
        if (s.y[k] == null) continue;
        var px = xAt(k);
        var py = yAt(s.y[k]);
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // End marker with a surface ring, plus a direct label in ink.
      var end = Math.min(lastIdx, s.y.length - 1);
      while (end > 0 && s.y[end] == null) end--;
      var ex = xAt(end);
      var ey = yAt(s.y[end]);
      ctx.fillStyle = T.surface;
      ctx.beginPath();
      ctx.arc(ex, ey, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(ex, ey, 4, 0, Math.PI * 2);
      ctx.fill();
      if (endLabels && progress >= 1) {
        ctx.fillStyle = T.ink;
        ctx.font = "11px " + FONT;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(s.label, ex + 9, ey);
      }

      if (hover != null && s.y[hover] != null) {
        ctx.fillStyle = T.surface;
        ctx.beginPath();
        ctx.arc(xAt(hover), yAt(s.y[hover]), 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(xAt(hover), yAt(s.y[hover]), 4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    return {
      left: left,
      right: right,
      xAt: xAt,
      nearest: function (px) {
        var best = 0;
        var bd = Infinity;
        for (var q = 0; q < xs.length; q++) {
          var dd = Math.abs(xAt(q) - px);
          if (dd < bd) {
            bd = dd;
            best = q;
          }
        }
        return best;
      },
    };
  }

  function init() {
    var nodes = document.querySelectorAll(".lrn-plot-mount");
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i]._plotted) {
        nodes[i]._plotted = true;
        mount(nodes[i]);
      }
    }
  }

  window.LearningPlot = { init: init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
