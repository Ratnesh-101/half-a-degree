const { run } = require('../js/engine.js');
const ref = require('./reference.json');
const hold = [null, 'h', 'm', 'k'];
let bad = 0, dcv = 0, dpk = 0;
for (const c of ref) {
  const r = run({ T: c.T, f: c.f, n: c.n, diam: c.diam, hold: hold[c.hold], pulses: c.pulses || 1, period: c.period || 0 });
  dcv = Math.max(dcv, Math.abs(r.speed - c.cv)); dpk = Math.max(dpk, Math.abs(r.peak[8] - c.pk));
  if (r.ok !== !!c.ok || (c.pulses && (r.sent !== c.sent || r.arrived !== c.arrived || r.mask !== c.mask)) || Math.abs(r.speed - c.cv) > 1e-3 || Math.abs(r.peak[8] - c.pk) > 1e-3) { bad++; console.log('MISMATCH', c, r.ok, r.speed, r.peak[8]); }
}
console.log(`${ref.length - bad}/${ref.length} cases match C. Largest difference: speed ${dcv.toExponential(1)} m/s, peak ${dpk.toExponential(1)} mV`);
process.exit(bad ? 1 : 0);
