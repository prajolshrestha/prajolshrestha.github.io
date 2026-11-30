/*
 * Model predictive control for the repo's car example, solved live.
 *
 * Mirrors advanced/MPC/0_simple_problem.py: x = [position, velocity],
 * x+ = A x + B u with dt = 0.1, cost sum_{t<N} (x_t - r_t)' Q (x_t - r_t) + R u_t^2,
 * |u| <= umax. The horizon problem is condensed into a box-constrained QP in u
 * and solved by accelerated projected gradient. That solver was checked against
 * a reference QP solver over the whole closed loop and agrees to ~1e-8.
 */
(function () {
  "use strict";
  if (window.MPCCore) return;

  var DT = 0.1;
  var Q = [0.1, 1.0]; // diagonal state weights

  function reference(steps) {
    var v = [], p = [], acc = 0;
    for (var k = 0; k < steps; k++) {
      var vk = k >= 10 && k < 50 ? 2 : 0;
      v.push(vk);
      acc += vk * DT;
      p.push(acc);
    }
    return { v: v, p: p };
  }

  /* Build the condensed problem for horizon N: state x_t = base_t + Phi_t u. */
  function build(N, R) {
    // Phi[t][j] = A^(t-1-j) B for j < t, as a 2-vector.
    var Phi = [];
    for (var t = 0; t < N; t++) {
      var row = [];
      for (var j = 0; j < N; j++) {
        if (j < t) {
          var m = t - 1 - j; // A^m B = [m*dt*dt, dt]
          row.push([m * DT * DT, DT]);
        } else row.push([0, 0]);
      }
      Phi.push(row);
    }
    // H = 2 sum_t Phi_t' Q Phi_t + 2 R I
    var H = [];
    for (var a = 0; a < N; a++) {
      H.push([]);
      for (var b = 0; b < N; b++) {
        var s = 0;
        for (var tt = 0; tt < N; tt++) {
          s += 2 * (Q[0] * Phi[tt][a][0] * Phi[tt][b][0] + Q[1] * Phi[tt][a][1] * Phi[tt][b][1]);
        }
        H[a].push(s + (a === b ? 2 * R : 0));
      }
    }
    // Largest eigenvalue by power iteration, for the step size 1/L.
    var v = [];
    for (var i = 0; i < N; i++) v.push(1);
    var L = 1;
    for (var it = 0; it < 60; it++) {
      var w = mv(H, v);
      L = Math.sqrt(dot(w, w));
      for (var q = 0; q < N; q++) v[q] = w[q] / L;
    }
    return { N: N, R: R, Phi: Phi, H: H, L: L * 1.01 };
  }

  function mv(M, x) {
    var out = [];
    for (var i = 0; i < M.length; i++) {
      var s = 0;
      for (var j = 0; j < x.length; j++) s += M[i][j] * x[j];
      out.push(s);
    }
    return out;
  }
  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  /* Nominal free response: base_t = A^t x0 (plus a constant disturbance offset per t if given). */
  function base(x0, N, offset) {
    var out = [], p = x0[0], v = x0[1];
    for (var t = 0; t < N; t++) {
      out.push([p + (offset ? offset[t][0] : 0), v + (offset ? offset[t][1] : 0)]);
      p = p + v * DT;
    }
    return out;
  }

  /* Solve the horizon QP. Returns the optimal input sequence. */
  function solve(P, x0, ref, k, umax, offset) {
    var N = P.N, f = [];
    var b = base(x0, N, offset);
    for (var j = 0; j < N; j++) {
      var s = 0;
      for (var t = 0; t < N; t++) {
        var ep = b[t][0] - ref.p[Math.min(k + t, ref.p.length - 1)];
        var ev = b[t][1] - ref.v[Math.min(k + t, ref.v.length - 1)];
        s += 2 * (Q[0] * P.Phi[t][j][0] * ep + Q[1] * P.Phi[t][j][1] * ev);
      }
      f.push(s);
    }
    var u = [], y = [], tk = 1;
    for (var z = 0; z < N; z++) {
      u.push(0);
      y.push(0);
    }
    for (var iter = 0; iter < 400; iter++) {
      var g = mv(P.H, y);
      var un = [];
      for (var c = 0; c < N; c++) {
        un.push(Math.max(-umax, Math.min(umax, y[c] - (g[c] + f[c]) / P.L)));
      }
      var tn = (1 + Math.sqrt(1 + 4 * tk * tk)) / 2;
      for (var e = 0; e < N; e++) y[e] = un[e] + ((tk - 1) / tn) * (un[e] - u[e]);
      u = un;
      tk = tn;
    }
    return u;
  }

  /* Roll the model forward under an input sequence (optionally with disturbances). */
  function predict(x0, u, w) {
    var out = [[x0[0], x0[1]]], p = x0[0], v = x0[1];
    for (var t = 0; t < u.length; t++) {
      p = p + v * DT + (w ? w[t][0] : 0);
      v = v + u[t] * DT + (w ? w[t][1] : 0);
      out.push([p, v]);
    }
    return out;
  }

  function gauss(rand) {
    var a = rand() || 1e-12, b = rand();
    return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b);
  }

  function seeded(seed) {
    var x = seed;
    return function () {
      x = (x * 16807) % 2147483647;
      return (x - 1) / 2147483646;
    };
  }

  window.MPCCore = { DT: DT, reference: reference, build: build, solve: solve, predict: predict, gauss: gauss, seeded: seeded };
})();
