// Every puzzle on the Challenges page is played out in full here, with the page's own rules.
const { run } = require('../js/engine.js');
const { PUZZLES, left, tries, solved, stretch, stop } = require('../js/challenges.js');
let bad = 0;
const check = (name, ok) => { console.log((ok ? 'ok    ' : 'FAIL  ') + name); if (!ok) bad++; };
const seen = new Map(), M = .3;
const works = (o) => { const k = JSON.stringify(o); if (!seen.has(k)) seen.set(k, run({ tstop: 4, ...o })); return seen.get(k); };
const shift = (p, d) => ({ ...p, T: +(p.T + d).toFixed(2), hot: p.hot && +(p.hot + d).toFixed(2) });
const play = (p, c, d = 0) => { const q = shift(p, d); return solved(q, c, tries(q, c).map((o) => works(o).ok)); };
// each run gives the same answer 0.3 C cooler and 0.3 C warmer
const steady = (p, c) => { const at = (d) => tries(shift(p, d), c).map((o) => works(o).ok).join(); return at(0) === at(-M) && at(0) === at(M); };
const long = (p, c) => tries(p, c).every((o) => run({ ...o, tstop: 8 }).ok === works(o).ok);
const subsets = (a) => a.reduce((s, x) => [...s, ...s.map((y) => [...y, x])], [[]]);
const say = (c) => JSON.stringify(c);

check(`${PUZZLES.length} puzzles, each with its own address`, new Set(PUZZLES.map((p) => p.id)).size === PUZZLES.length);
for (const p of PUZZLES) {
  let all;
  if (p.kind === 'repair') all = subsets(Object.keys(p.base).map(Number)).filter((c) => c.length <= p.min);
  if (p.kind === 'design') all = subsets(p.free);
  if (p.kind === 'gate') all = ['m', 'h', 'k'];
  if (p.kind === 'predict') all = [0, 1];
  if (p.kind === 'share') { const s = Object.keys(p.base); all = []; const go = (i, n, c) => { if (i === s.length) return all.push(c); for (let u = 0; u <= n; u++) go(i + 1, n - u, { ...c, [s[i]]: u }); }; go(0, p.pieces, {}); }
  const win = all.filter((c) => play(p, c)), shaky = all.filter((c) => !steady(p, c)), name = p.id + ': ';
  check(`${name}${win.length} of ${all.length} tries win: ${win.map(say).join(' ')}`, win.length > 0 && win.length < all.length);
  check(`${name}no answer flips within ${M} C${shaky.length ? ', but ' + shaky.map(say).join(' ') : ''}`, !shaky.length);
  check(`${name}4 ms and 8 ms agree on the winning tries`, win.every((c) => long(p, c)));
  const lost = all.flatMap((c) => tries(p, c).map(works)).filter((r) => !r.ok).map(stop);
  check(`${name}lost signals stop at segments ${Math.min(...lost)} to ${Math.max(...lost)}`, lost.every((s) => s >= 1 && s <= 8));
  if (p.kind === 'repair') {
    const alone = all.filter((c) => !win.includes(c) && stretch(left(p, c)) < 2);
    check(`${name}fewer than ${p.min} always fails, ${p.min} can work`, win.every((c) => c.length === p.min));
    check(`${name}repairing everything works`, play(p, Object.keys(p.base).map(Number)));
    check(`${name}every lost try has damaged neighbours${p.trap ? ', or is stopped at the thin segment 1 with segment 3 damaged close behind' : ''}`, alone.every((c) => p.trap && left(p, c)[1] && left(p, c)[3] && stop(works(tries(p, c)[0])) === 1));
    if (p.trap) {
      check(`${name}repairing the thinnest segments, ${p.trap.join(' and ')}, fails`, !play(p, p.trap));
      check(`${name}every win breaks up the middle and repairs segment 1 or 3`, win.every((c) => stretch(left(p, c)) < 3 && (c.includes(1) || c.includes(3))));
    }
  }
  if (p.kind === 'gate') {
    check(`${name}lost with nothing held`, !works({ T: p.T, segments: tries(p, 'h')[0].segments }).ok);
    check(`${name}only the shutting gate saves it`, say(win) === say([p.answer]));
  }
  if (p.kind === 'predict') {
    check(`${name}the answer is fibre ${'AB'[p.answer]}`, say(win) === say([p.answer]));
    p.fibres.forEach((_, i) => { const o = (T) => works({ ...tries(p, 0)[i], T: +T.toFixed(2) }).ok; check(`${name}fibre ${'AB'[i]} fails at about ${p.fails[i]} C`, o(p.fails[i] - .1) && !o(p.fails[i] + .1)); });
  }
  if (p.kind === 'share') {
    const pair = Object.keys(p.base).filter((s) => +s !== p.lone);
    check(`${name}lost before any pieces are given`, !play(p, {}));
    check(`${name}every winning share gives both neighbours some and the lone segment none`, win.every((c) => !c[p.lone] && pair.every((s) => c[s] > 0)));
    check(`${name}the lone segment copes by itself`, works({ T: p.T, segments: { [p.lone + 10]: p.base[p.lone] / 100 } }).ok);
  }
  if (p.kind === 'design') {
    const apart = (c) => c.length > 1 && stretch(left(p, c)) === 1;
    check(`${name}exactly two wins, both three damaged segments with one healthy between`, win.length === 2 && win.every((c) => c.length === 3 && c[1] - c[0] === 2 && c[2] - c[1] === 2));
    check(`${name}hint: any two neighbours fail at ${p.T} C, any two apart still work at ${p.hot} C`, all.filter((c) => c.length === 2).every((c) => apart(c) ? works(tries(p, c)[1]).ok : !works(tries(p, c)[0]).ok));
    check(`${name}no fibre fails at ${p.T} C but works at ${p.hot} C`, all.every((c) => { const [a, b] = tries(p, c).map((o) => works(o).ok); return a || !b; }));
  }
}
const eight = PUZZLES.find((p) => p.id === 'eight-in-a-row'), pairs = subsets([1, 2, 3, 4, 5, 6, 7, 8]).filter((c) => c.length === 2);
check('eight-in-a-row: one pair of repairs works, and only it leaves no stretch longer than two', pairs.filter((c) => play(eight, c)).length === 1 && pairs.every((c) => play(eight, c) === stretch(left(eight, c)) <= 2));
const cut = PUZZLES.find((p) => p.id === 'one-cut');
check('one-cut: either middle repair works, either end repair fails', [4, 5].every((s) => play(cut, [s])) && [3, 6].every((s) => !play(cut, [s])));
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
