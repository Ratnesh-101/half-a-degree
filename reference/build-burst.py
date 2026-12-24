# python3 reference/build-burst.py  (writes data/burst.js; one bit per signal that arrived, extras counted apart)
import csv, json, os
here = os.path.dirname(os.path.abspath(__file__)) + '/../data/'
def full(d): assert len(d) == 5 and all(len(v) == 41 for v in d.values()); return d
base, mask, wild = {}, {'h': {}, 'k': {}}, {'h': {}, 'k': {}}
for r in csv.DictReader(open(here + 'burst.csv')):
    assert r['sent'] == '10' and bin(int(r['mask'])).count('1') == int(r['arrived']), r
    base.setdefault(r['per_second'], []).append(int(r['mask']))
# wild: either fibre fired more often than it was asked to, so arrivals cannot be counted
healthy = {(r['gate'], r['per_second'], float(r['temp_c'])): r for r in csv.DictReader(open(here + 'burst-reset-healthy.csv'))}
for r in csv.DictReader(open(here + 'burst-reset.csv')):
    h, m = healthy[r['gate'], r['per_second'], float(r['temp_c'])], int(r['mask'])
    mask[r['gate']].setdefault(r['per_second'], []).append(m)
    wild[r['gate']].setdefault(r['per_second'], []).append(int(int(r['sent']) != 10 or int(h['sent']) != 10 or int(h['arrived']) != 10 or int(r['arrived']) != bin(m).count('1')))
full(base); [full(x[g]) for x in (mask, wild) for g in 'hk']
assert not any(any(v) for v in wild['h'].values())
open(here + 'burst.js', 'w').write(''.join('window.%s = %s;\n' % (n, json.dumps(v)) for n, v in (('BURST', base), ('BURST_RESET', mask), ('BURST_WILD', wild))))
print({k: sum(v) for k, v in wild['k'].items()}, 'of 41 temperatures cannot be counted')
