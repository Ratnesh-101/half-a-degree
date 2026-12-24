// Answers come from the same model as the page, so they cannot drift apart.
(() => {
  const P = { f: 0.0194, n: 2, tstop: 4, record: 0.01 }, hi = document.documentElement.lang === 'hi', set = (id, t) => { document.getElementById(id).textContent = t; };
  let T = 36; while (T < 40 && Axon.run({ ...P, T: +T.toFixed(1), record: 0 }).ok) T += .1;
  set('aFail', T.toFixed(1) + ' °C');
  const charge = (o) => { const r = Axon.run({ ...P, ...o }), t0 = r.fired[r.lesion]; let q = 0; for (let i = 0; i < r.frames; i++) if (i * r.step - t0 < 1) q += r.I[i * r.nodes + r.lesion] * r.step; return q; };
  const base = charge({ T: 37 });
  for (const [id, hold] of [['q0', null], ['qm', 'm'], ['qh', 'h'], ['qk', 'k']]) {
    const c = Math.round((charge({ T: 38, hold }) / base - 1) * 100);
    set(id, hi ? (c ? `${Math.abs(c)}% ${c < 0 ? 'कम' : 'ज़्यादा'}` : 'लगभग बराबर') : c < 0 ? `${-c}% less` : c > 0 ? `${c}% more` : 'about the same');
  }
  const count = (m) => m.toString(2).split('1').length - 1;
  set('aBurst', [37, 37.5, 38, 38.5, 39].map((t) => { const n = count(BURST[100][Math.round((t - 36) * 10)]); return hi ? `${t.toFixed(1)} °C पर ${n}` : `${n} at ${t.toFixed(1)} °C`; }).join(', '));
})();
