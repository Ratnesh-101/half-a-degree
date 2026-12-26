// Failure temperatures with one gate held, spacing in steps, and sodium charge in a healthy and a damaged fibre.
// node reference/limits.js > data/limits.csv
const { run } = require('../js/engine.js');
const limit = (o) => { if (run({ T: 50, ...o }).ok) return 99; let a = 25, b = 50; while (b - a > .02) { const c = (a + b) / 2; run({ T: c, ...o }).ok ? a = c : b = c; } return +a.toFixed(2); };
const crit = (T, o) => { let a = .001, b = .3; for (let k = 0; k < 16; k++) { const c = Math.sqrt(a * b); run({ T, ...o(c) }).ok ? b = c : a = c; } return b; };
console.log('test,diameter_um,damaged_segments,setting,value');
for (const diam of [10, 5.7]) for (const n of [1, 2, 3]) {
  const f = crit(37.3, (c) => ({ f: c, n, diam }));
  for (const [name, hold] of [['none', null], ['open', 'm'], ['potassium', 'k'], ['shut', 'h']]) console.log(['fails_at', diam, n, name, limit({ f, n, diam, hold })].join());
}
const at = (gap) => (c) => ({ segments: gap === null ? { 14: c } : { 14: c, [15 + gap]: c } }), f = crit(37.5, at(0));
for (const gap of [0, 1, 2, 3, null]) console.log(['spacing', 10, gap === null ? 1 : 2, gap === null ? 'one segment alone' : gap + ' healthy between', limit(at(gap)(f))].join());
for (const T of [37, 37.5, 38]) for (const [name, o] of [['healthy', { f: 1, n: 0 }], ['damaged', { f: .0194, n: 2 }]]) console.log(['charge_pct', 10, o.n, name + ' ' + T, (100 * run({ T, ...o }).charge[14] / run({ T: 37, ...o }).charge[14]).toFixed(1)].join());
for (const T of [36, 40]) console.log(['insulation_pct_failing_at', 10, 2, T, (100 * crit(T, (c) => ({ f: c, n: 2 }))).toFixed(2)].join());
