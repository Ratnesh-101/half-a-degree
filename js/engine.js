// Double-cable myelinated axon after McIntyre, Richardson & Grill (2002).
// Units: uF, mS, mV, ms, uA, cm. Must stay in step with reference/mrg.c (npm test).
(function (root) {
  const P = 11, NN = 31, N = 30 * P + 1, LESION = 14;
  const lin = (x, k) => Math.abs(x / k) < 1e-6 ? k : x / (1 - Math.exp(-x / k));

  function geometry(d) {
    if (d === 5.7) {
      const st = (500 - 1 - 6 - 70) / 6;
      return { FD: 5.7, DX: 500, NL: 80, ax: 3.4,
        len: [1, 3, 35, st, st, st, st, st, st, 35, 3],
        dia: [1.9, 1.9, 3.4, 3.4, 3.4, 3.4, 3.4, 3.4, 3.4, 3.4, 1.9] };
    }
    const st = 175.1667;
    return { FD: 10, DX: 1150, NL: 120, ax: 6.9,
      len: [1, 3, 46, st, st, st, st, st, st, 46, 3],
      dia: [3.3, 3.3, 6.9, 6.9, 6.9, 6.9, 6.9, 6.9, 6.9, 6.9, 3.3] };
  }

  // T: temperature C. f: fraction of insulation left. n: damaged segments.
  // segments: { index: fraction left } damages any segments instead of n in a row from LESION.
  // pulses, period: number of signals and the gap between them in ms.
  // reset: null | 'h' | 'k', put that gate back to its resting value before each signal after the first.
  // hold: null | 'h' (sodium inactivation) | 'm' (sodium activation) | 'k' (potassium), held at its 37 C speed.
  function run({ T = 37, f = 1, n = 0, hold = null, diam = 10, dt = 0.002, tstop = 8, pre = 2, record = 0, pulses = 1, period = 0, reset = null, segments = null } = {}) {
    const g = geometry(diam), F = Float64Array;
    const Tm = hold === 'm' ? 37 : T, Th = hold === 'h' ? 37 : T, Tk = hold === 'k' ? 37 : T;
    const q1 = Math.pow(2.2, (Tm - 20) / 10), q2 = Math.pow(2.9, (Th - 20) / 10), q3 = Math.pow(3, (Tk - 36) / 10);
    const sp = [.002, .002, .004, .004, .004, .004, .004, .004, .004, .004, .002];
    const Ca = new F(N), Ga = new F(N), Cm = new F(N), Gm = new F(N), Ri = new F(N), Rp = new F(N);
    for (let i = 0; i < N; i++) {
      const j = i % P, k = (i / P) | 0, l = g.len[j] * 1e-4, d = g.dia[j] * 1e-4;
      const A = Math.PI * d * l, hurt = segments ? k in segments : k >= LESION && k < LESION + n, left = segments ? segments[k] : f;
      const Am = Math.PI * (hurt ? g.ax + (g.FD - g.ax) * left : g.FD) * 1e-4 * l, nl = g.NL * (hurt ? left : 1);
      Ca[i] = 2 * A;
      Ga[i] = (j === 1 || j === 10 ? 1e-3 : 1e-4) * 1e3 * A;
      Cm[i] = .1 / (2 * nl) * Am;
      Gm[i] = 1e-3 / (2 * nl) * 1e3 * Am;
      const r = d / 2, s = sp[j] * 1e-4;
      Ri[i] = 70 * l / (Math.PI * r * r);
      Rp[i] = 70 * l / (Math.PI * ((r + s) * (r + s) - r * r));
    }
    const gR = new F(N), hR = new F(N);
    for (let i = 0; i < N - 1; i++) {
      gR[i] = 2 / (Ri[i] + Ri[i + 1]) * 1e3;
      hR[i] = 2 / (Rp[i] + Rp[i + 1]) * 1e3;
    }
    const vi = new F(N).fill(-80), vp = new F(N);
    const m = new F(NN), p = new F(NN), h = new F(NN), s = new F(NN);
    const c0 = new F(N), c1 = new F(N), c2 = new F(N), c3 = new F(N), d0 = new F(N), d1 = new F(N);
    const peak = new F(NN).fill(-1e9), fired = new F(NN).fill(-1), charge = new F(NN), ina = new F(NN);
    const An = Ca[0] / 2, n0 = Math.trunc(pre / dt), nt = Math.trunc((tstop + period * (pulses - 1)) / dt);
    const every = record ? Math.max(1, Math.round(record / dt)) : 0;
    const frames = every ? Math.ceil(nt / every) : 0;
    const V = every ? new Float32Array(frames * NN) : null, I = every ? new Float32Array(frames * NN) : null;
    const H = every ? new Float32Array(frames * NN) : null;

    let u6 = false, u27 = false, sent = 0, arrived = 0, mask = 0;
    const rest = new F(NN), gate = reset === 'h' ? h : reset === 'k' ? s : null;
    let last = -1;
    for (let it = -n0; it < nt; it++) {
      const t = it * dt;
      if (gate && t >= 0 && period > 0) {
        const q = Math.trunc(t / period + 1e-9);
        if (q !== last && q < pulses) { last = q; if (q) gate.set(rest); else rest.set(gate); }
      }
      for (let i = 0; i < N; i++) {
        const node = i % P === 0;
        let G = Ga[i], J = G * -80;
        if (node) {
          const k = i / P, u = vi[i];
          const am = q1 * 1.86 * lin(u + 21.4, 10.3), bm = q1 * .086 * lin(-(u + 25.7), 9.16);
          const ap = q1 * .01 * lin(u + 27, 10.2), bp = q1 * .00025 * lin(-(u + 34), 10);
          const ah = q2 * .062 * lin(-(u + 114), 11), bh = q2 * 2.3 / (1 + Math.exp(-(u + 31.8) / 13.4));
          const as = q3 * .3 / (Math.exp((u + 53) / -5) + 1), bs = q3 * .03 / (Math.exp(-(u + 90)) + 1);
          if (it === -n0) {
            m[k] = am / (am + bm); p[k] = ap / (ap + bp); h[k] = ah / (ah + bh); s[k] = as / (as + bs);
          } else {
            m[k] += (am / (am + bm) - m[k]) * (1 - Math.exp(-dt * (am + bm)));
            p[k] += (ap / (ap + bp) - p[k]) * (1 - Math.exp(-dt * (ap + bp)));
            h[k] += (ah / (ah + bh) - h[k]) * (1 - Math.exp(-dt * (ah + bh)));
            s[k] += (as / (as + bs) - s[k]) * (1 - Math.exp(-dt * (as + bs)));
          }
          const gn = (3 * m[k] * m[k] * m[k] * h[k] + .01 * p[k] * p[k] * p[k]) * An * 1e3;
          const gk = .08 * s[k] * An * 1e3, gl = .007 * An * 1e3;
          ina[k] = gn * (50 - u);
          if (t >= 0) charge[k] += ina[k] * dt;
          G = gn + gk + gl;
          J = gn * 50 - gk * 90 - gl * 90;
          if (i === 0 && t >= 0) { const q = period > 0 ? Math.trunc(t / period + 1e-9) : 0; if (q < pulses && t - q * period < .1) J += 2e-3; }
        }
        const ca = Ca[i] / dt, cm = Cm[i] / dt, w = vi[i] - vp[i];
        const gl = i ? gR[i - 1] : 0, gr = gR[i], hl = i ? hR[i - 1] : 0;
        let hr = hR[i], B00 = ca + G + gl + gr, B01 = -(ca + G), B10 = B01, B11 = ca + G + cm + Gm[i] + hl + hr;
        let D0 = ca * w + J, D1 = -ca * w - J + cm * vp[i], a1 = -hl;
        if (node) { B10 = 0; B11 = 1; D1 = 0; a1 = 0; hr = 0; B01 = 0; }
        if (i) {
          B00 += gl * c0[i - 1]; B01 += gl * c1[i - 1]; B10 -= a1 * c2[i - 1]; B11 -= a1 * c3[i - 1];
          D0 += gl * d0[i - 1]; D1 -= a1 * d1[i - 1];
        }
        const de = B00 * B11 - B01 * B10;
        c0[i] = -B11 * gr / de; c1[i] = B01 * hr / de; c2[i] = B10 * gr / de; c3[i] = -B00 * hr / de;
        d0[i] = (B11 * D0 - B01 * D1) / de; d1[i] = (B00 * D1 - B10 * D0) / de;
      }
      vi[N - 1] = d0[N - 1]; vp[N - 1] = d1[N - 1];
      for (let i = N - 2; i >= 0; i--) {
        vi[i] = d0[i] - c0[i] * vi[i + 1] - c1[i] * vp[i + 1];
        vp[i] = d1[i] - c2[i] * vi[i + 1] - c3[i] * vp[i + 1];
      }
      if (t < 0) continue;
      const a = vi[6 * P], b = vi[27 * P];
      if (!u6 && a > -20) { u6 = true; sent++; } else if (u6 && a < -55) u6 = false;
      if (!u27 && b > -20) { u27 = true; arrived++; mask |= 1 << (period > 0 ? Math.trunc(t / period) : 0); } else if (u27 && b < -55) u27 = false;
      const rec = every && it % every === 0 ? it / every : -1;
      for (let k = 0; k < NN; k++) {
        const x = vi[k * P];
        if (x > peak[k]) peak[k] = x;
        if (x > -20 && fired[k] < 0) fired[k] = t;
        if (rec >= 0) { V[rec * NN + k] = x; I[rec * NN + k] = ina[k]; H[rec * NN + k] = h[k]; }
      }
    }
    return { ok: fired[27] > 0, speed: 8 * g.DX * 1e-3 / (fired[12] - fired[4]), peak, fired, charge, sent, arrived, mask,
      V, I, H, frames, step: every * dt, nodes: NN, lesion: LESION, n, T };
  }

  const api = { run, NODES: NN, LESION };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Axon = api;
})(typeof self !== 'undefined' ? self : globalThis);
