// A picture sent through many fibres, one per square. Each fibre gets its own insulation;
// its failure temperature comes from the same curve as the "Degrees to spare" chart.
(function (root) {
  const W = 28, H = 28, SPREAD = 0.1;
  const LEVELS = { mild: 3, medium: 2.3, severe: 2 };
  // letter E, as on a sight chart
  const ink = (x, y) => x >= 6 && x < 22 && y >= 4 && y < 24 && (x < 10 || y < 8 || y >= 20 || (y >= 12 && y < 16));
  function random(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // same random numbers at every damage level, so only the damage changes
  function fibres(curves, level) {
    const r = random(7), a = curves.fibre10[2].base, out = [];
    for (let i = 0; i < W * H; i++) {
      const g = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
      const pct = LEVELS[level] * Math.exp(SPREAD * g);
      const k = Math.max(0, Math.min(curves.points - 1.001, Math.log(pct / curves.min) / Math.log(curves.max / curves.min) * (curves.points - 1))), j = Math.floor(k);
      out.push(37 + a[j] + (a[j + 1] - a[j]) * (k - j));
    }
    return out;
  }
  const share = (f, T) => f.filter((b) => b > T).length / f.length;
  const api = { W, H, LEVELS, SPREAD, ink, fibres, share };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Picture = api;
})(typeof self !== 'undefined' ? self : globalThis);
