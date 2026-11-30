/*
 * The repository's SFML snake game, ported to a canvas with the same rules
 * and the same 16×16 textures:
 *   - a 640×352 window (40×22 tiles of 16 px) with a wall around the edge;
 *   - four pieces starting at (16..64, 16), moving right one tile every 0.1 s;
 *   - food at a random pixel position, clamped to [16, size − 32] as in
 *     GamePlay::Update; eating means the head's box overlaps the food's box;
 *   - eating grows the snake at the head instead of moving (+10 points);
 *   - hitting a wall or the snake's own body ends the game.
 * Like Snake::Move, a move recycles the tail piece into the new head.
 * One difference: direction changes are applied once per tick, so two quick
 * key presses cannot reverse the snake into itself (see the lesson).
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-cpp-snake");
  if (!host) return;

  var W = 640, H = 352, T = 16, STEP = 0.1;
  // Textures live next to the site's other learning images; derive the path
  // from this script's own URL so it works under any base URL.
  var me = document.currentScript;
  var base = me && me.src ? me.src.replace(/js\/learning\/[^/]*$/, "img/learning/cpp/") : "/assets/img/learning/cpp/";
  var tex = {};
  var pending = 4;
  ["grass", "wall", "snake", "food"].forEach(function (n) {
    var im = new Image();
    im.onload = im.onerror = function () {
      pending--;
      if (!pending) render();
    };
    im.src = base + n + ".png";
    tex[n] = im;
  });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var canvas = el("canvas", "lrn-anim-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "Snake game. Arrow keys or the buttons below steer; Space pauses.");
  canvas.style.outline = "none";
  canvas.style.touchAction = "none";
  host.appendChild(canvas);
  var ctx = canvas.getContext("2d");

  var controls = el("div", "lrn-anim-controls");
  var playBtn = el("button", "lrn-anim-btn", "Play");
  var resetBtn = el("button", "lrn-anim-btn", "Restart");
  var status = el("span", "lrn-anim-status", "Score : 0");
  [playBtn, resetBtn].forEach(function (b) {
    b.type = "button";
    controls.appendChild(b);
  });
  controls.appendChild(status);
  host.appendChild(controls);

  var pad = el("div", "lrn-anim-controls");
  pad.style.justifyContent = "center";
  var dirs = [["←", -1, 0], ["↑", 0, -1], ["↓", 0, 1], ["→", 1, 0]];
  dirs.forEach(function (d) {
    var b = el("button", "lrn-anim-btn", d[0]);
    b.type = "button";
    b.style.minWidth = "3rem";
    b.style.fontSize = "1.1rem";
    b.addEventListener("click", function () {
      turn(d[1], d[2]);
      if (state === "menu" || state === "over") start();
    });
    pad.appendChild(b);
  });
  host.appendChild(pad);

  var detail = el("div", "lrn-anim-detail", "");
  host.appendChild(detail);

  // ---- game state (pixel coordinates, as in the SFML version) ----
  var state = "menu"; // menu | play | paused | over
  var body, dir, queued, food, score, acc, best = 0;

  function newGame() {
    // m_body(4) laid out from x = 16 in steps of 16 at y = 16; head is the last.
    body = [];
    for (var i = 0; i < 4; i++) body.push({ x: 16 + 16 * i, y: 16 });
    dir = { x: 16, y: 0 };
    queued = null;
    food = { x: W / 2, y: H / 2 };
    score = 0;
    acc = 0;
  }

  function overlap(a, b) {
    // sf::Rect::intersects: strict, so touching edges do not count.
    return a.x < b.x + T && b.x < a.x + T && a.y < b.y + T && b.y < a.y + T;
  }

  function head() {
    return body[body.length - 1];
  }

  function hitsWall(h) {
    return h.x < T || h.y < T || h.x > W - 2 * T || h.y > H - 2 * T;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function tick() {
    if (queued) {
      // Same 180° guard as GamePlay::ProcessInput, applied once per tick.
      if (Math.abs(dir.x) !== Math.abs(queued.x) || Math.abs(dir.y) !== Math.abs(queued.y)) dir = queued;
      queued = null;
    }
    var h = head();
    if (hitsWall(h)) return gameOver("hit the wall");
    var next = { x: h.x + dir.x, y: h.y + dir.y };
    if (overlap(h, food)) {
      body.push(next); // Snake::Grow: new piece in front of the head
      food = {
        x: clamp(Math.floor(Math.random() * W), 16, W - 2 * 16),
        y: clamp(Math.floor(Math.random() * H), 16, H - 2 * 16),
      };
      score += 10;
    } else {
      body.shift(); // Snake::Move: the tail piece becomes the new head
      body.push(next);
    }
    var nh = head();
    for (var i = 0; i < body.length - 1; i++) {
      if (overlap(nh, body[i])) return gameOver("ran into itself");
    }
  }

  var reason = "";
  function gameOver(why) {
    state = "over";
    reason = why;
    best = Math.max(best, score);
    playBtn.textContent = "Retry";
  }

  function turn(dx, dy) {
    queued = { x: dx * 16, y: dy * 16 };
  }

  function start() {
    if (state === "over" || state === "menu") newGame();
    state = "play";
    playBtn.textContent = "Pause";
    canvas.focus({ preventScroll: true });
    last = 0;
    raf = window.requestAnimationFrame(loop);
  }

  function pause() {
    if (state !== "play") return;
    state = "paused";
    playBtn.textContent = "Resume";
  }

  var raf = null, last = 0;
  function loop(now) {
    if (state !== "play") {
      render();
      return;
    }
    if (!last) last = now;
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    while (acc > STEP && state === "play") {
      acc -= STEP;
      tick();
    }
    render();
    raf = window.requestAnimationFrame(loop);
  }

  playBtn.addEventListener("click", function () {
    if (state === "play") pause();
    else start();
  });
  resetBtn.addEventListener("click", function () {
    state = "menu";
    newGame();
    playBtn.textContent = "Play";
    render();
  });

  var KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  canvas.addEventListener("keydown", function (e) {
    if (KEYS[e.key]) {
      e.preventDefault();
      turn(KEYS[e.key][0], KEYS[e.key][1]);
      if (state === "menu" || state === "over") start();
    } else if (e.key === " " || e.key === "Escape") {
      e.preventDefault();
      if (state === "play") pause();
      else start();
    } else if (e.key === "Enter" && (state === "menu" || state === "over")) {
      e.preventDefault();
      start();
    }
  });
  canvas.addEventListener("click", function () {
    canvas.focus({ preventScroll: true });
    if (state !== "play") start();
  });

  // Swipe to steer on touch screens.
  var t0 = null;
  canvas.addEventListener("touchstart", function (e) {
    t0 = e.touches[0];
  }, { passive: true });
  canvas.addEventListener("touchend", function (e) {
    if (!t0) return;
    var t1 = e.changedTouches[0], dx = t1.clientX - t0.clientX, dy = t1.clientY - t0.clientY;
    t0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0);
    else turn(0, dy > 0 ? 1 : -1);
    if (state !== "play") start();
  });

  // Leave the page quietly: pause when scrolled away or the tab is hidden.
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pause();
  });
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) pause();
      });
    }, { threshold: 0.2 }).observe(host);
  }

  function size() {
    var dpr = window.devicePixelRatio || 1;
    var w = host.clientWidth || 600;
    var cssW = Math.min(w, W * 1.25);
    var cssH = cssW * (H / W);
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    canvas.style.display = "block";
    canvas.style.margin = "0 auto";
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform((cssW * dpr) / W, 0, 0, (cssH * dpr) / H, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }

  function tile(img, x, y, w, h) {
    if (!img.complete || !img.naturalWidth) {
      ctx.fillStyle = "#888";
      ctx.fillRect(x, y, w, h);
      return;
    }
    for (var yy = y; yy < y + h; yy += T) {
      for (var xx = x; xx < x + w; xx += T) ctx.drawImage(img, xx, yy, T, T);
    }
  }

  function banner(title, sub) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 44px sans-serif";
    ctx.fillText(title, W / 2, H / 2 - 22);
    ctx.font = "18px sans-serif";
    ctx.fillText(sub, W / 2, H / 2 + 26);
  }

  function render() {
    tile(tex.grass, 0, 0, W, H);
    tile(tex.wall, 0, 0, W, T);
    tile(tex.wall, 0, H - T, W, T);
    tile(tex.wall, 0, 0, T, H);
    tile(tex.wall, W - T, 0, T, H);
    if (tex.food.complete && tex.food.naturalWidth) ctx.drawImage(tex.food, food.x, food.y, T, T);
    body.forEach(function (p) {
      if (tex.snake.complete && tex.snake.naturalWidth) ctx.drawImage(tex.snake, p.x, p.y, T, T);
      else {
        ctx.fillStyle = "#0026ff";
        ctx.fillRect(p.x, p.y, T, T);
      }
    });
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = "15px sans-serif";
    ctx.fillText("Score : " + score, 2, 0);
    if (state === "menu") banner("Snake Game", "press Play, an arrow key, or swipe");
    else if (state === "paused") banner("Paused", "Space or Resume to continue");
    else if (state === "over") banner("Game Over", reason + " — score " + score + ". Retry?");
    status.textContent = "Score : " + score + (best ? "   best " + best : "");
    var h = head();
    detail.textContent = "head (" + h.x + ", " + h.y + ")   direction (" + dir.x + ", " + dir.y + ")   length " + body.length +
      "   food (" + food.x + ", " + food.y + ")\nstate: " + state + " — tick every 0.1 s, as m_elapsedTime > 0.1 in GamePlay::Update";
  }

  newGame();
  size();
  render();
  window.addEventListener("resize", function () {
    size();
    render();
  });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
