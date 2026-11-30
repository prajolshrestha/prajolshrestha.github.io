/*
 * Minimal animation harness for the Learning section.
 *
 * No dependencies and no network calls: everything needed to run these
 * animations is served from this repository. Each animation supplies init /
 * step / draw callbacks; this file provides the canvas, the controls
 * (play-pause, step, reset, sliders), theme-aware colours and the timing loop.
 */
(function () {
  "use strict";
  if (window.LearningAnim) return;

  var LIGHT = {
    ink: "#212529",
    muted: "#6c757d",
    grid: "#d8dcdf",
    face: "#ffffff",
    blue: "#2a78d6",
    blueFill: "#e3eefb",
    orange: "#eb6834",
    orangeFill: "#fdebe3",
    green: "#1baf7a",
    greenFill: "#ddf3ea",
    violet: "#4a3aa7",
    violetFill: "#eae8fb",
    idle: "#f1f3f5",
  };
  var DARK = {
    ink: "#e6e6e6",
    muted: "#a5a5ac",
    grid: "#45454a",
    face: "#1c1c1d",
    blue: "#3987e5",
    blueFill: "#23374f",
    orange: "#d95926",
    orangeFill: "#4b2b1f",
    green: "#199e70",
    greenFill: "#1b3c32",
    violet: "#9085e9",
    violetFill: "#393650",
    idle: "#232326",
  };

  function palette() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? DARK : LIGHT;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function create(opts) {
    var host = opts.el;
    if (!host) return;

    var params = {};
    (opts.params || []).forEach(function (p) {
      params[p.id] = p.value;
    });

    var canvas = el("canvas", "lrn-anim-canvas");
    var ctx = canvas.getContext("2d");
    host.appendChild(canvas);

    var controls = el("div", "lrn-anim-controls");
    var playBtn = el("button", "lrn-anim-btn", "Play");
    playBtn.type = "button";
    var stepBtn = el("button", "lrn-anim-btn", "Step");
    stepBtn.type = "button";
    var resetBtn = el("button", "lrn-anim-btn", "Reset");
    resetBtn.type = "button";
    controls.appendChild(playBtn);
    controls.appendChild(stepBtn);
    controls.appendChild(resetBtn);

    var status = el("span", "lrn-anim-status", "");
    controls.appendChild(status);
    host.appendChild(controls);

    // Shows the arithmetic behind the current step, as real numbers.
    var detail = el("div", "lrn-anim-detail", "");
    if (opts.detail) host.appendChild(detail);

    var sliders = el("div", "lrn-anim-sliders");
    (opts.params || []).forEach(function (p) {
      var wrap = el("label", "lrn-anim-slider");
      var name = el("span", "lrn-anim-slider-label", p.label);
      var val = el("span", "lrn-anim-slider-value", String(p.value));
      var input = document.createElement("input");
      if (p.choices) {
        input = document.createElement("select");
        p.choices.forEach(function (c) {
          var o = document.createElement("option");
          o.value = c.value;
          o.textContent = c.label;
          if (c.value === p.value) o.selected = true;
          input.appendChild(o);
        });
        val.textContent = "";
      } else {
        input.type = "range";
        input.min = p.min;
        input.max = p.max;
        input.step = p.step || 1;
        input.value = p.value;
      }
      input.className = "lrn-anim-input";
      input.addEventListener("input", function () {
        var v = p.choices ? input.value : Number(input.value);
        params[p.id] = v;
        if (!p.choices) val.textContent = String(v);
        reset();
      });
      wrap.appendChild(name);
      wrap.appendChild(input);
      wrap.appendChild(val);
      sliders.appendChild(wrap);
    });
    if ((opts.params || []).length) host.appendChild(sliders);

    var state = null;
    var playing = false;
    var finished = false;
    var timer = null;

    function size() {
      var dpr = window.devicePixelRatio || 1;
      var w = host.clientWidth || 600;
      // An animation can compute exactly the height it needs; otherwise fall
      // back to a fixed aspect ratio.
      var h = opts.height ? Math.round(opts.height(params, w)) : Math.round(w * (opts.aspect || 0.5));
      if (opts.maxHeight && h > opts.maxHeight) h = opts.maxHeight;
      canvas.style.width = "100%";
      canvas.style.height = h + "px";
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: w, h: h };
    }

    var dims = size();

    function render() {
      var C = palette();
      ctx.clearRect(0, 0, dims.w, dims.h);
      ctx.fillStyle = C.face;
      ctx.fillRect(0, 0, dims.w, dims.h);
      opts.draw(ctx, state, params, C, dims);
      if (opts.label) status.textContent = opts.label(state, params);
      if (opts.detail) detail.textContent = opts.detail(state, params) || "\u00a0";
    }

    function advance() {
      if (finished) return;
      opts.step(state, params);
      if (opts.done && opts.done(state, params)) {
        finished = true;
        pause();
        playBtn.textContent = "Replay";
      }
      render();
    }

    // Two timing modes. Discrete animations advance in steps roughly once a
    // second, so a timer is right: a rAF spin would wake 60 times a second to
    // do nothing. Continuous ones animate a smooth function of time and need
    // rAF, with dt measured so motion is frame-rate independent.
    var raf = null;
    var lastT = 0;

    function loop() {
      if (!playing) return;
      advance();
      if (playing) timer = window.setTimeout(loop, 1000 / (opts.fps || 4));
    }

    function frameLoop(now) {
      if (!playing) return;
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      state.t = (state.t || 0) + dt;
      if (opts.frame) opts.frame(state, params, dt);
      render();
      raf = window.requestAnimationFrame(frameLoop);
    }

    function play() {
      if (finished) reset();
      playing = true;
      playBtn.textContent = "Pause";
      if (opts.continuous) {
        lastT = 0;
        raf = window.requestAnimationFrame(frameLoop);
      } else {
        timer = window.setTimeout(loop, 1000 / (opts.fps || 4));
      }
    }

    function pause() {
      playing = false;
      if (timer) window.clearTimeout(timer);
      timer = null;
      if (raf) window.cancelAnimationFrame(raf);
      raf = null;
      if (!finished) playBtn.textContent = "Play";
    }

    function reset() {
      pause();
      finished = false;
      playBtn.textContent = "Play";
      state = opts.init(params);
      dims = size();
      render();
    }

    playBtn.addEventListener("click", function () {
      playing ? pause() : play();
    });
    stepBtn.addEventListener("click", function () {
      pause();
      if (opts.continuous) {
        state.t = (state.t || 0) + (opts.stepSeconds || 0.25);
        if (opts.frame) opts.frame(state, params, opts.stepSeconds || 0.25);
        render();
      } else {
        advance();
      }
    });
    resetBtn.addEventListener("click", reset);

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        dims = size();
        render();
      }, 120);
    });

    // Follow the site's light/dark toggle.
    new MutationObserver(function () {
      render();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    state = opts.init(params);
    render();

    // Respect prefers-reduced-motion: stay paused until the reader asks.
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var mayAutoplay = !reduced && opts.autoplay !== false;

    // Start when the animation is actually on screen, and stop when it leaves,
    // so a reader arriving mid-page sees it running rather than already over.
    // An animation paused only because it scrolled away resumes when it comes
    // back; one the reader paused stays paused.
    if (window.IntersectionObserver) {
      var started = false;
      var autoPaused = false;
      playBtn.addEventListener("click", function () {
        autoPaused = false;
      });
      new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              if ((!started || autoPaused) && mayAutoplay && !finished) {
                started = true;
                autoPaused = false;
                play();
              }
            } else if (playing) {
              pause();
              autoPaused = true;
            }
          });
        },
        { threshold: 0.25 }
      ).observe(host);
    } else if (mayAutoplay) {
      play();
    }
  }

  // Helper shared by several animations: rounded rectangle.
  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function cell(ctx, x, y, w, h, fill, stroke, label, textColor, font) {
    roundRect(ctx, x, y, w, h, 3);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
    if (label != null && label !== "") {
      ctx.fillStyle = textColor;
      ctx.font = font || "11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(label), x + w / 2, y + h / 2);
    }
  }

  function text(ctx, str, x, y, color, font, align) {
    ctx.fillStyle = color;
    ctx.font = font || "12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.fillText(str, x, y);
  }

  window.LearningAnim = { create: create, roundRect: roundRect, cell: cell, text: text };
})();
