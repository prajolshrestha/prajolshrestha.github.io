/*
 * A singly linked list, operation by operation: push_back, push_front,
 * remove and an in-place reverse. Each step shows which pointer changes.
 * The operations and their order are the lesson's main() exactly; node
 * addresses are illustrative heap addresses.
 */
(function () {
  "use strict";
  var host = document.getElementById("anim-ds-list");
  if (!host || !window.LearningAnim) return;
  var LA = window.LearningAnim;
  var MONO_S = "11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

  // Build the whole timeline up front by simulating the list.
  function timeline() {
    var nodes = {}; // id -> {v, next, addr}
    var head = null, nextId = 0, steps = [];
    function addr(id) {
      return "0x5f2a" + (0x10 + id * 0x20).toString(16).padStart(3, "0");
    }
    function order() {
      var out = [], n = head, guard = 0;
      while (n != null && guard++ < 20) {
        out.push(n);
        n = nodes[n].next;
      }
      return out;
    }
    function snap(text, code, extra) {
      var s = { text: text, code: code, head: head, nodes: {}, layout: extra && extra.layout ? extra.layout : order(), marks: (extra && extra.marks) || {}, hot: (extra && extra.hot) || null, free: (extra && extra.free) || null };
      Object.keys(nodes).forEach(function (k) {
        s.nodes[k] = { v: nodes[k].v, next: nodes[k].next, addr: nodes[k].addr };
      });
      steps.push(s);
    }
    function mk(v) {
      var id = nextId++;
      nodes[id] = { v: v, next: null, addr: addr(id) };
      return id;
    }
    snap("empty list: head = nullptr", "SinglyLinkedList list;");
    // push_back(2), push_back(3)
    [2, 3].forEach(function (v) {
      var id = mk(v);
      var o = order();
      if (!o.length) {
        head = id;
        snap("push_back(" + v + "): the list is empty, so the link to change is head itself", "*link = new Node{" + v + ", nullptr};", { hot: id });
      } else {
        nodes[o[o.length - 1]].next = id;
        snap("push_back(" + v + "): walk to the last node, then set its next = " + nodes[id].addr, "*link = new Node{" + v + ", nullptr};", { hot: id });
      }
    });
    // push_front(1)
    var f = mk(1);
    nodes[f].next = head;
    snap("push_front(1): new node's next = old head (" + nodes[head].addr + ")", "head = new Node{1, head};", { hot: f, layout: [f].concat(order()) });
    head = f;
    snap("push_front(1): head = " + nodes[f].addr + " — one pointer, O(1)", "head = new Node{1, head};", { hot: f });
    // push_back(4)
    var b = mk(4);
    var o2 = order();
    nodes[o2[o2.length - 1]].next = b;
    snap("push_back(4): three hops to reach the tail, O(n)", "*link = new Node{4, nullptr};", { hot: b });
    // remove(3)
    var lay = order(), target = lay[2], before = lay[1];
    snap("remove(3): find the link that points at 3 — node 2's next", "if ((*link)->value == 3)", { hot: target, marks: { link: before } });
    nodes[before].next = nodes[target].next;
    snap("remove(3): *link = dead->next, so 2 now points at 4", "*link = dead->next;", { layout: lay, hot: before, marks: { dead: target } });
    var deadAddr = nodes[target].addr;
    delete nodes[target];
    snap("remove(3): delete dead — " + deadAddr + " goes back to the heap", "delete dead;", { free: deadAddr });
    // reverse
    var fixed = order();
    var prev = null, cur = head, guard = 0;
    snap("reverse(): prev = nullptr, cur = head", "Node *prev = nullptr, *cur = head;", { layout: fixed, marks: { cur: cur } });
    while (cur != null && guard++ < 10) {
      var nx = nodes[cur].next;
      snap("next = cur->next: remember the rest of the list", "Node *next = cur->next;", { layout: fixed, marks: { prev: prev, cur: cur, next: nx } });
      nodes[cur].next = prev;
      snap("cur->next = prev: flip one arrow (" + nodes[cur].v + " now points " + (prev == null ? "to nullptr" : "back at " + nodes[prev].v) + ")", "cur->next = prev;", { layout: fixed, hot: cur, marks: { prev: prev, cur: cur, next: nx } });
      prev = cur;
      cur = nx;
      snap("prev = cur, cur = next: move both one node along", "prev = cur; cur = next;", { layout: fixed, marks: { prev: prev, cur: cur } });
    }
    head = prev;
    snap("head = prev: the list now reads 4 → 2 → 1 → nullptr", "head = prev;", { layout: fixed, marks: { prev: prev } });
    return steps;
  }

  var STEPS = timeline();

  LA.create({
    el: host,
    fps: 0.9,
    height: function (p, w) {
      return w < 560 ? 230 : 210;
    },
    init: function () {
      return { i: 0 };
    },
    done: function (s) {
      return s.i >= STEPS.length - 1;
    },
    step: function (s) {
      if (s.i < STEPS.length - 1) s.i++;
    },
    label: function (s) {
      return "step " + (s.i + 1) + " of " + STEPS.length + ":  " + STEPS[s.i].code;
    },
    detail: function (s) {
      var st = STEPS[s.i], parts = [], n = st.head, g = 0;
      while (n != null && st.nodes[n] && g++ < 10) {
        parts.push(st.nodes[n].v);
        n = st.nodes[n].next;
      }
      return st.text + "\nreading from head: " + (parts.length ? parts.join(" → ") + " → null" : "null");
    },
    draw: function (ctx, s, p, C, d) {
      var st = STEPS[s.i];
      var narrow = d.w < 560;
      var ids = st.layout.filter(function (id) {
        return st.nodes[id];
      });
      var n = Math.max(ids.length, 1);
      var left = narrow ? 46 : 70;
      var gap = narrow ? 22 : 40;
      var bw = Math.min(110, (d.w - left - 20 - (n - 1) * gap) / n);
      var bh = 44, y = narrow ? 92 : 84;
      var pos = {};
      ids.forEach(function (id, k) {
        pos[id] = { x: left + k * (bw + gap), y: y };
      });
      // head pointer
      LA.cell(ctx, 8, y + 8, narrow ? 34 : 46, 28, C.violetFill, C.violet, "head", C.ink, MONO_S);
      function arrow(x1, y1, x2, y2, col, bend) {
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (bend || 0);
        ctx.quadraticCurveTo(mx, my, x2, y2);
        ctx.stroke();
        var ang = Math.atan2(y2 - my, x2 - mx);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 8 * Math.cos(ang - 0.4), y2 - 8 * Math.sin(ang - 0.4));
        ctx.lineTo(x2 - 8 * Math.cos(ang + 0.4), y2 - 8 * Math.sin(ang + 0.4));
        ctx.closePath();
        ctx.fill();
      }
      var hx = 8 + (narrow ? 34 : 46);
      if (st.head != null && pos[st.head]) {
        var hp = pos[st.head];
        arrow(hx, y + 22, hp.x - 2, y + 22, C.violet, hp.x - hx > bw ? 40 : 0);
      } else {
        LA.text(ctx, "→ null", hx + 4, y + 22, C.muted, MONO_S);
      }
      ids.forEach(function (id) {
        var nd = st.nodes[id], P = pos[id];
        var hot = st.hot === id || st.hot === Number(id);
        LA.cell(ctx, P.x, P.y, bw * 0.55, bh, hot ? C.orangeFill : C.blueFill, hot ? C.orange : C.blue, nd.v, C.ink, "bold 14px sans-serif");
        LA.cell(ctx, P.x + bw * 0.55, P.y, bw * 0.45, bh, C.idle, hot ? C.orange : C.blue, "", C.ink);
        LA.text(ctx, "next", P.x + bw * 0.775, P.y + 12, C.muted, "10px sans-serif", "center");
        LA.text(ctx, nd.addr, P.x + bw / 2, P.y + bh + 12, C.muted, narrow ? "9px monospace" : MONO_S, "center");
        var sx = P.x + bw * 0.775, sy = P.y + bh * 0.68;
        if (nd.next == null) {
          LA.text(ctx, "∅", sx, sy, C.muted, "13px sans-serif", "center");
        } else if (pos[nd.next]) {
          var T = pos[nd.next];
          if (T.x > P.x) arrow(sx + 6, sy, T.x - 2, T.y + bh * 0.6, C.ink, 0);
          else arrow(sx, P.y + bh + 2, T.x + bw * 0.3, T.y + bh + 2, C.green, 34);
        }
      });
      // Markers above nodes.
      var colors = { prev: C.violet, cur: C.orange, next: C.green, link: C.blue, dead: C.orange };
      var stack = {};
      Object.keys(st.marks).forEach(function (m) {
        var id = st.marks[m];
        if (id == null || !pos[id]) {
          if (m === "prev" && id == null) LA.text(ctx, "prev = null", 8, y - 34, colors.prev, MONO_S);
          if (m === "next" && id == null) LA.text(ctx, "next = null", narrow ? 8 : 110, y - (narrow ? 50 : 34), colors.next, MONO_S);
          return;
        }
        var P = pos[id];
        var k = stack[id] = (stack[id] || 0) + 1;
        LA.text(ctx, m + " ↓", P.x + bw * 0.27, y - 10 - (k - 1) * 14, colors[m], "bold " + MONO_S, "center");
      });
      if (st.free) LA.text(ctx, "freed: " + st.free, d.w - 10, 18, C.orange, MONO_S, "right");
    },
  });
})();
