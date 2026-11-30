/*
 * A small x86-32 stepper for the course's own NASM programs. It interprets the
 * source lines exactly as written (mov, add, sub, dec, cmp, jl, jg, jmp, push,
 * pop, call, ret, int 0x80) and shows the registers, flags, stack and data
 * after each instruction. Instruction addresses come from linking each program
 * with `ld -m elf_i386`; the starting esp is an example, since the kernel
 * randomises it on every run.
 *
 * Mount points: #anim-asm-<program>, e.g. #anim-asm-intro.
 */
(function () {
  "use strict";
  if (!window.LearningAnim) return;
  var LA = window.LearningAnim;

  var ESP0 = 0xffffd5f0;
  var MONO = "12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  var MONO_S = "11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  var REGS = ["eax", "ebx", "ecx", "edx", "esp", "ebp"];

  // Each program: source lines (labels end in ':'), the address of each
  // instruction in order, and any .data symbols.
  var PROGRAMS = {
    intro: {
      file: "01_intro.asm",
      src: ["_start:", "mov eax, 1", "mov ebx, 42", "sub ebx, 29", "int 0x80"],
      addr: [0x8049000, 0x8049005, 0x804900a, 0x804900d],
    },
    hello: {
      file: "02_hello_world.asm",
      src: ["_start:", "mov eax, 4", "mov ebx, 1", "mov ecx, msg", "mov edx, len", "int 0x80", "mov eax, 1", "mov ebx, 0", "int 0x80"],
      addr: [0x8049000, 0x8049005, 0x804900a, 0x804900f, 0x8049014, 0x8049016, 0x804901b, 0x8049020],
      data: { msg: { at: 0x804a000, bytes: "Hello, world!\n" } },
      equ: { len: 14 },
    },
    jump: {
      file: "03_jump.asm",
      src: ["_start:", "mov ecx, 101", "mov ebx, 42", "mov eax, 1", "cmp ecx, 100", "jl skip", "mov ebx, 13", "skip:", "int 0x80"],
      addr: [0x8049000, 0x8049005, 0x804900a, 0x804900f, 0x8049012, 0x8049014, 0x8049019],
      param: { line: 1, label: "ecx starts at", min: 95, max: 105, value: 101 },
    },
    loop: {
      file: "04_jump1.asm",
      src: ["_start:", "mov ebx, 1", "mov ecx, 4", "label:", "add ebx, ebx", "dec ecx", "cmp ecx, 0", "jg label", "mov eax, 1", "int 0x80"],
      addr: [0x8049000, 0x8049005, 0x804900a, 0x804900c, 0x804900d, 0x8049010, 0x8049012, 0x8049017],
      param: { line: 2, label: "iterations (ecx)", min: 1, max: 7, value: 4 },
    },
    memory: {
      file: "05_memory_access.asm",
      src: ["_start:", "mov [addr], byte 'H'", "mov [addr+5], byte '!'", "mov eax, 4", "mov ebx, 1", "mov ecx, addr", "mov edx, 6", "int 0x80", "mov eax, 1", "mov ebx, 0", "int 0x80"],
      addr: [0x8049000, 0x8049007, 0x804900e, 0x8049013, 0x8049018, 0x804901d, 0x8049022, 0x8049024, 0x8049029, 0x804902e],
      data: { addr: { at: 0x804a000, bytes: "yellow" } },
    },
    stack: {
      file: "06_stack.asm",
      src: ["_start:", "sub esp, 4", "mov [esp], byte 'H'", "mov [esp+1], byte 'e'", "mov [esp+2], byte 'y'", "mov [esp+3], byte '!'", "mov eax, 4", "mov ebx, 1", "mov ecx, esp", "mov edx, 4", "int 0x80", "mov eax, 1", "mov ebx, 0", "int 0x80"],
      addr: [0x8049000, 0x8049003, 0x8049007, 0x804900c, 0x8049011, 0x8049016, 0x804901b, 0x8049020, 0x8049022, 0x8049027, 0x8049029, 0x804902e, 0x8049033],
    },
    call: {
      file: "07_function.asm",
      src: ["_start:", "call func", "mov eax, 1", "int 0x80", "func:", "mov ebx, 42", "pop eax", "jmp eax"],
      addr: [0x8049000, 0x8049005, 0x804900a, 0x804900c, 0x8049011, 0x8049012],
    },
    frame: {
      file: "08_function1.asm",
      src: ["_start:", "call func", "mov eax, 1", "mov ebx, 0", "int 0x80", "func:", "push ebp", "mov ebp, esp", "sub esp, 2", "mov [esp], byte 'H'", "mov [esp+1], byte 'i'", "mov eax, 4", "mov ebx, 1", "mov ecx, esp", "mov edx, 2", "int 0x80", "mov esp, ebp", "pop ebp", "ret"],
      addr: [0x8049000, 0x8049005, 0x804900a, 0x804900f, 0x8049011, 0x8049012, 0x8049014, 0x8049017, 0x804901b, 0x8049020, 0x8049025, 0x804902a, 0x804902c, 0x8049031, 0x8049033, 0x8049035, 0x8049036],
    },
    times2: {
      file: "09_pass_and_return_value.asm",
      src: ["_start:", "push 21", "call times2", "mov ebx, eax", "mov eax, 1", "int 0x80", "times2:", "push ebp", "mov ebp, esp", "mov eax, [ebp + 8]", "add eax, eax", "mov esp, ebp", "pop ebp", "ret"],
      addr: [0x8049000, 0x8049002, 0x8049007, 0x8049009, 0x804900e, 0x8049010, 0x8049011, 0x8049013, 0x8049016, 0x8049018, 0x804901a, 0x804901b],
      param: { line: 1, label: "argument pushed", min: 1, max: 60, value: 21 },
    },
  };

  function u32(v) {
    return v >>> 0;
  }
  function s32(v) {
    return v | 0;
  }
  function hex(v, w) {
    var h = u32(v).toString(16);
    while (h.length < (w || 8)) h = "0" + h;
    return "0x" + h;
  }

  // Build the instruction list: index -> {text, addr, line}, plus label map.
  function compile(prog, pval) {
    var ins = [], labels = {};
    prog.src.forEach(function (line, li) {
      if (/:$/.test(line)) {
        labels[line.slice(0, -1)] = ins.length;
        return;
      }
      var text = line;
      if (prog.param && li === prog.param.line && pval != null) text = text.replace(/\d+$/, String(pval));
      ins.push({ text: text, line: li, addr: prog.addr[ins.length] });
    });
    return { ins: ins, labels: labels };
  }

  function init(prog, pval) {
    var c = compile(prog, pval);
    var st = {
      c: c,
      pc: c.labels._start != null ? c.labels._start : 0,
      r: { eax: 0, ebx: 0, ecx: 0, edx: 0, esp: ESP0, ebp: 0 },
      f: { ZF: 0, SF: 0, CF: 0, OF: 0 },
      mem: {},
      out: "",
      exit: null,
      last: "",
      lastLine: -1,
      touched: {},
      steps: 0,
    };
    Object.keys(prog.data || {}).forEach(function (k) {
      var d = prog.data[k];
      for (var i = 0; i < d.bytes.length; i++) st.mem[d.at + i] = d.bytes.charCodeAt(i);
    });
    return st;
  }

  function rd8(st, a) {
    return st.mem[u32(a)] == null ? 0 : st.mem[u32(a)];
  }
  function rd32(st, a) {
    return u32(rd8(st, a) | (rd8(st, a + 1) << 8) | (rd8(st, a + 2) << 16) | (rd8(st, a + 3) << 24));
  }
  function wr8(st, a, v) {
    st.mem[u32(a)] = v & 0xff;
  }
  function wr32(st, a, v) {
    for (var i = 0; i < 4; i++) wr8(st, a + i, u32(v) >>> (8 * i));
  }

  // Evaluate an operand: returns {kind, value, addr, size}.
  function operand(st, prog, s) {
    s = s.trim();
    var size = 4;
    var m = /^byte\s+(.*)$/.exec(s);
    if (m) {
      size = 1;
      s = m[1].trim();
    }
    if (s.charAt(0) === "[") {
      var expr = s.slice(1, -1).replace(/\s+/g, "");
      var parts = expr.split("+"), a = 0;
      parts.forEach(function (p) {
        if (st.r[p] != null) a += st.r[p];
        else if (prog.data && prog.data[p]) a += prog.data[p].at;
        else a += Number(p);
      });
      return { kind: "mem", addr: u32(a), size: size };
    }
    if (st.r[s] != null) return { kind: "reg", name: s, value: st.r[s] };
    if (/^'.'$/.test(s)) return { kind: "imm", value: s.charCodeAt(1), size: size, ch: s.charAt(1) };
    if (prog.data && prog.data[s]) return { kind: "imm", value: prog.data[s].at, sym: s };
    if (prog.equ && prog.equ[s] != null) return { kind: "imm", value: prog.equ[s], sym: s };
    return { kind: "imm", value: Number(s) };
  }
  function val(st, o) {
    if (o.kind === "mem") return o.size === 1 ? rd8(st, o.addr) : rd32(st, o.addr);
    return o.value;
  }
  function setFlags(st, res, a, b, sub) {
    var r = u32(res);
    st.f.ZF = r === 0 ? 1 : 0;
    st.f.SF = r >>> 31;
    if (sub) {
      st.f.CF = u32(a) < u32(b) ? 1 : 0;
      st.f.OF = ((s32(a) ^ s32(b)) & (s32(a) ^ s32(res))) < 0 ? 1 : 0;
    } else {
      st.f.CF = u32(a) + u32(b) > 0xffffffff ? 1 : 0;
      st.f.OF = (~(s32(a) ^ s32(b)) & (s32(a) ^ s32(res))) < 0 ? 1 : 0;
    }
  }

  function exec(st, prog) {
    if (st.exit != null || st.pc >= st.c.ins.length) return;
    var I = st.c.ins[st.pc];
    var m = /^(\w+)\s*(.*)$/.exec(I.text);
    var op = m[1], args = m[2] ? m[2].split(/,(?![^\[]*\])/) : [];
    var next = st.pc + 1;
    var before = {};
    REGS.forEach(function (k) {
      before[k] = st.r[k];
    });
    st.touched = {};
    var msg = "";
    function setReg(n, v) {
      st.r[n] = u32(v);
      st.touched[n] = true;
    }
    function push(v) {
      setReg("esp", st.r.esp - 4);
      wr32(st, st.r.esp, v);
    }
    function pop() {
      var v = rd32(st, st.r.esp);
      setReg("esp", st.r.esp + 4);
      return v;
    }
    function addrOf(idx) {
      return idx < st.c.ins.length ? st.c.ins[idx].addr : 0;
    }
    function idxOf(addr) {
      for (var i = 0; i < st.c.ins.length; i++) if (st.c.ins[i].addr === addr) return i;
      return st.c.ins.length;
    }
    var d, s, a, b, r;
    switch (op) {
      case "mov":
        d = operand(st, prog, args[0]);
        s = operand(st, prog, args[1]);
        var v = val(st, s);
        if (d.kind === "reg") {
          setReg(d.name, v);
          msg = d.name + " = " + (s.kind === "mem" ? "[" + hex(s.addr) + "] = " : s.sym ? s.sym + " = " : s.kind === "reg" ? s.name + " = " : "") + (s.sym === "msg" || s.sym === "addr" || d.name === "esp" || d.name === "ebp" || s.name === "esp" ? hex(v) : u32(v));
        } else {
          var sz = s.size === 1 || d.size === 1 ? 1 : 4;
          if (sz === 1) wr8(st, d.addr, v);
          else wr32(st, d.addr, v);
          msg = "byte at " + hex(d.addr) + " = " + v + (s.ch ? " ('" + s.ch + "')" : "");
        }
        break;
      case "add":
      case "sub":
      case "cmp":
        d = operand(st, prog, args[0]);
        s = operand(st, prog, args[1]);
        a = val(st, d);
        b = val(st, s);
        r = op === "add" ? a + b : a - b;
        setFlags(st, r, a, b, op !== "add");
        if (op !== "cmp") setReg(d.name, r);
        msg = op === "cmp"
          ? "computes " + s32(a) + " − " + s32(b) + " = " + s32(r) + " and keeps only the flags"
          : d.name + " = " + (d.name === "esp" ? hex(a) : s32(a)) + (op === "add" ? " + " : " − ") + s32(b) + " = " + (d.name === "esp" ? hex(r) : s32(r));
        break;
      case "dec":
        d = operand(st, prog, args[0]);
        a = val(st, d);
        var cf = st.f.CF;
        setFlags(st, a - 1, a, 1, true);
        st.f.CF = cf; // dec leaves CF alone
        setReg(d.name, a - 1);
        msg = d.name + " = " + s32(a) + " − 1 = " + s32(a - 1);
        break;
      case "jl":
      case "jg":
      case "jmp":
        var take = op === "jmp" || (op === "jl" ? st.f.SF !== st.f.OF : st.f.ZF === 0 && st.f.SF === st.f.OF);
        var target = args[0].trim();
        if (op === "jmp" && st.r[target] != null) {
          next = idxOf(st.r[target]);
          msg = "jump to the address in " + target + ": " + hex(st.r[target]);
        } else {
          if (take) next = st.c.labels[target];
          msg = op === "jmp" ? "jump to " + target
            : op + (op === "jl" ? " (SF ≠ OF)" : " (ZF = 0 and SF = OF)") + ": " + (take ? "taken, go to " + target : "not taken, fall through");
        }
        break;
      case "push":
        s = operand(st, prog, args[0]);
        v = val(st, s);
        push(v);
        msg = "esp −= 4 → " + hex(st.r.esp) + ", store " + (s.kind === "reg" ? s.name + " = " + hex(v) : v);
        break;
      case "pop":
        d = operand(st, prog, args[0]);
        v = pop();
        setReg(d.name, v);
        msg = d.name + " = [old esp] = " + hex(v) + ", esp += 4 → " + hex(st.r.esp);
        break;
      case "call":
        push(addrOf(st.pc + 1));
        next = st.c.labels[args[0].trim()];
        msg = "push return address " + hex(addrOf(st.pc + 1)) + ", jump to " + args[0].trim();
        break;
      case "ret":
        v = pop();
        next = idxOf(v);
        msg = "pop " + hex(v) + " into eip: back to the caller";
        break;
      case "int":
        if (st.r.eax === 1) {
          st.exit = s32(st.r.ebx) & 0xff;
          msg = "sys_exit(ebx = " + s32(st.r.ebx) + "): the shell's $? is " + st.exit;
        } else if (st.r.eax === 4) {
          var txt = "";
          for (var i = 0; i < st.r.edx; i++) txt += String.fromCharCode(rd8(st, st.r.ecx + i));
          st.out += txt;
          msg = "sys_write(fd = " + st.r.ebx + ", buf = " + hex(st.r.ecx) + ", count = " + st.r.edx + ") prints " + JSON.stringify(txt);
        }
        break;
    }
    st.last = I.text + "   →   " + msg;
    st.lastLine = I.line;
    st.pc = next;
    st.steps++;
  }

  function mount(key) {
    var host = document.getElementById("anim-asm-" + key);
    if (!host || host.__asmInit) return;
    host.__asmInit = true;
    var prog = PROGRAMS[key];
    var params = [];
    if (prog.param) params.push({ id: "pv", label: prog.param.label, min: prog.param.min, max: prog.param.max, step: 1, value: prog.param.value });

    function layout(w) {
      var narrow = w < 600;
      var lines = prog.src.length;
      var srcH = 26 + lines * 17;
      var regH = 26 + 7 * 18 + 30;
      var stackH = 26 + 6 * 22 + 24;
      var dataH = prog.data ? 44 : 0;
      return { narrow: narrow, srcH: srcH, regH: regH, stackH: stackH,
        h: narrow ? srcH + Math.max(regH, stackH) + dataH + 16 : Math.max(srcH, regH, stackH + dataH) + 10 };
    }

    LA.create({
      el: host,
      fps: 1.4,
      height: function (p, w) {
        return layout(w).h;
      },
      params: params,
      init: function (p) {
        return init(prog, p.pv);
      },
      done: function (s) {
        return s.exit != null;
      },
      step: function (s) {
        exec(s, prog);
      },
      label: function (s) {
        return s.exit != null ? "exited with status " + s.exit + (s.out ? ", printed " + JSON.stringify(s.out) : "") : prog.file + " — " + s.steps + " instruction" + (s.steps === 1 ? "" : "s") + " run";
      },
      detail: function (s) {
        return s.last || "registers start at zero; esp points at the top of the stack (" + hex(ESP0) + " here — the kernel picks a new one each run)";
      },
      draw: function (ctx, s, p, C, d) {
        var L = layout(d.w);
        var srcW = L.narrow ? d.w - 20 : Math.min(250, d.w * 0.34);
        // --- source listing ---
        var x0 = 10, y0 = 14;
        LA.text(ctx, prog.file, x0, y0, C.muted, MONO_S);
        var nextLine = s.exit == null && s.pc < s.c.ins.length ? s.c.ins[s.pc].line : -1;
        var insIdx = 0;
        prog.src.forEach(function (line, li) {
          var y = y0 + 16 + li * 17;
          var isLabel = /:$/.test(line);
          if (li === nextLine) LA.cell(ctx, x0 - 4, y - 8, srcW, 16, C.orangeFill, null, "", C.ink);
          else if (li === s.lastLine) LA.cell(ctx, x0 - 4, y - 8, srcW, 16, C.idle, null, "", C.ink);
          var text = line;
          if (!isLabel) {
            text = s.c.ins[insIdx].text;
            var a = s.c.ins[insIdx].addr;
            if (!L.narrow || d.w > 420) LA.text(ctx, a.toString(16), x0, y, C.muted, MONO_S);
            insIdx++;
          }
          var tx = isLabel ? x0 + (L.narrow && d.w <= 420 ? 0 : 58) : x0 + (L.narrow && d.w <= 420 ? 14 : 72);
          LA.text(ctx, text, tx, y, isLabel ? C.violet : C.ink, isLabel ? "bold " + MONO_S : MONO_S);
          if (li === nextLine) LA.text(ctx, "▶", x0 + srcW - 16, y, C.orange, MONO_S);
        });
        // --- registers + flags ---
        var rx = L.narrow ? 10 : x0 + srcW + 18;
        var ry = L.narrow ? 12 + L.srcH : y0;
        var regW = L.narrow ? Math.min(d.w / 2 - 14, 190) : Math.min(200, (d.w - rx) * 0.48);
        LA.text(ctx, "registers", rx, ry, C.muted, MONO_S);
        REGS.forEach(function (k, i) {
          var y = ry + 16 + i * 18;
          var v = s.r[k];
          var hot = s.touched[k];
          LA.cell(ctx, rx, y - 8, regW, 16, hot ? C.orangeFill : C.idle, hot ? C.orange : null, "", C.ink);
          LA.text(ctx, k, rx + 5, y, C.blue, "bold " + MONO_S);
          LA.text(ctx, k === "esp" || k === "ebp" ? hex(v) : String(s32(v)), rx + regW - 5, y, C.ink, MONO_S, "right");
        });
        var fy = ry + 16 + 6 * 18 + 6;
        ["ZF", "SF", "CF", "OF"].forEach(function (f, i) {
          var fw = (regW - 9) / 4;
          var on = s.f[f] === 1;
          LA.cell(ctx, rx + i * (fw + 3), fy - 8, fw, 18, on ? C.violetFill : C.idle, on ? C.violet : C.grid, f + "=" + s.f[f], C.ink, MONO_S);
        });
        var out = s.out ? "stdout: " + JSON.stringify(s.out).slice(1, -1) : "stdout: (nothing yet)";
        LA.text(ctx, out, rx, fy + 24, s.out ? C.green : C.muted, MONO_S);
        if (s.exit != null) LA.text(ctx, "exit status " + s.exit, rx, fy + 40, C.orange, "bold " + MONO_S);
        // --- stack: rows of 4 bytes, high addresses on top ---
        var sx = L.narrow ? rx + regW + 14 : rx + regW + 18;
        var sw = d.w - sx - 10;
        var sy = ry;
        LA.text(ctx, "stack (grows down ↓)", sx, sy, C.muted, MONO_S);
        var bw = Math.max(14, Math.min(26, (sw - 36 - 46) / 4));
        for (var row = 0; row < 6; row++) {
          var base = ESP0 - 4 * row; // row 0 is the dword already at the starting esp
          var y = sy + 16 + row * 22;
          LA.text(ctx, (base & 0xffff).toString(16), sx, y + 1, C.muted, MONO_S);
          for (var bi = 0; bi < 4; bi++) {
            var addr = base + bi;
            var have = s.mem[u32(addr)] != null;
            var bv = rd8(s, addr);
            var lab = row === 0 ? "·" : have ? (bv >= 33 && bv < 127 ? "'" + String.fromCharCode(bv) + "'" : bv.toString(16)) : "";
            var isEsp = u32(addr) === s.r.esp, isEbp = s.r.ebp && u32(addr) === s.r.ebp;
            LA.cell(ctx, sx + 36 + bi * bw, y - 9, bw - 2, 18, row === 0 ? C.face : have ? C.blueFill : C.idle, isEsp ? C.orange : isEbp ? C.violet : C.grid, lab, row === 0 ? C.muted : C.ink, bw < 20 ? "9px monospace" : MONO_S);
          }
          // A dword view helps for return addresses and saved ebp.
          var marks = [];
          for (var q = 0; q < 4; q++) {
            if (u32(base + q) === s.r.esp) marks.push("esp" + (q ? "+" + q : ""));
            if (s.r.ebp && u32(base + q) === s.r.ebp) marks.push("ebp");
          }
          if (marks.length) LA.text(ctx, "← " + marks.join(", "), sx + 38 + 4 * bw, y, marks[0] === "ebp" ? C.violet : C.orange, MONO_S);
        }
        LA.text(ctx, "bytes shown low address → high; a dword is little-endian", sx, sy + 16 + 6 * 22 - 4, C.muted, "10px sans-serif");
        // --- .data ---
        if (prog.data) {
          var dk = Object.keys(prog.data)[0], dd = prog.data[dk];
          var dy = L.narrow ? ry + Math.max(L.regH, L.stackH) + 4 : sy + 16 + 6 * 22 + 14;
          if (L.narrow) { sx = 10; sw = d.w - 20; }
          LA.text(ctx, ".data " + dk + " @ " + hex(dd.at), sx, dy, C.muted, MONO_S);
          var n = dd.bytes.length, cw = Math.min(22, (sw - 4) / n);
          for (var k = 0; k < n; k++) {
            var ch = rd8(s, dd.at + k);
            LA.cell(ctx, sx + k * cw, dy + 8, cw - 2, 18, C.greenFill, C.green, ch === 10 ? "\\n" : String.fromCharCode(ch), C.ink, cw < 16 ? "9px monospace" : MONO_S);
          }
        }
      },
    });
  }

  Object.keys(PROGRAMS).forEach(mount);
})();
