# python3 reference/build-curves.py  (reads data/curves.csv, writes data/curves.js)
import csv, json, os
here = os.path.dirname(os.path.abspath(__file__)) + '/../data/'
d = {}
for diam, n, var, pct, bt in csv.reader(open(here + 'curves.csv')):
    if diam == 'diameter_um': continue
    b = float(bt)
    spare = 9.0 if b > 46 else -12.0 if b < 0 else round(b - 37, 2)
    d.setdefault((diam, int(n)), {}).setdefault(var, []).append((float(pct), spare))
def crit(rows):
    for (p0, s0), (p1, s1) in zip(rows, rows[1:]):
        if s0 < 0 <= s1: return p0 + (p1 - p0) * (0 - s0) / (s1 - s0)
out = {'min': .3, 'max': 10, 'points': 37}
for diam, key in (('10', 'fibre10'), ('5.7', 'fibre57')):
    out[key] = {}
    for n in (1, 2, 3):
        v = {k: [s for _, s in r] for k, r in d[(diam, n)].items()}
        out[key][n] = {'base': v['base'], 'lo': [min(x) for x in zip(*v.values())], 'hi': [max(x) for x in zip(*v.values())]}
for n in (1, 2): out['crit%d' % n] = '%.1f%%' % crit(d[('10', n)]['base'])
open(here + 'curves.js', 'w').write('window.CURVES = ' + json.dumps(out) + ';\n')
print(out['crit1'], out['crit2'])
