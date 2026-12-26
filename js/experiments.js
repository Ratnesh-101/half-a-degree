(() => {
  const { $, simulate, state, note, write, settle, later, hush, onLang, PRESET } = App;
  const C = App.fibre($('#cvC'));

  // 2. gates
  const svg = (el, html) => { el.innerHTML = html; };
  const path = (p) => p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');
  let base = null;
  function burst(r) {
    const k = r.lesion, out = []; let q = 0;
    const t0 = r.fired[k];
    for (let i = 0; i < r.frames; i++) { const t = i * r.step - t0; if (t > -.12 && t < .42) out.push([t, r.I[i * r.nodes + k] * 1e3]); if (t < 1) q += r.I[i * r.nodes + k] * r.step; }
    return { out, q };
  }
  function plotIna(r, hold) {
    const a = burst(base), b = burst(r), top = Math.max(...a.out.map((p) => p[1]), ...b.out.map((p) => p[1])) * 1.12;
    const x = (t) => 46 + (t + .12) / .54 * 500, y = (v) => 214 - v / top * 190;
    const line = (d) => path(d.map((p) => [x(p[0]), y(p[1])]));
    const tall = matchMedia('(max-width: 51.25em)').matches; $('#inaPlot').setAttribute('viewBox', `0 0 560 ${tall ? 292 : 260}`);
    svg($('#inaPlot'), `<line x1="46" x2="546" y1="214" y2="214" stroke="#11243d"/>
      ${[0, .1, .2, .3, .4].map((t) => `<text x="${x(t)}" y="${tall ? 244 : 236}" text-anchor="middle">${t}</text>`).join('')}<text x="546" y="${tall ? 284 : 256}" text-anchor="end">${App.L.axisMs}</text>
      <text x="40" y="${y(0)}" text-anchor="end">0</text><text x="40" y="${y(5) + 5}" text-anchor="end">5</text><text x="2" y="18">nA</text>
      <path d="${line(b.out)}L${x(b.out[b.out.length - 1][0])} 214L${x(b.out[0][0])} 214Z" fill="#ffbf1f" opacity=".65"/>
      <path d="${line(a.out)}" fill="none" stroke="#1c5ba6" stroke-width="2.5" stroke-dasharray="7 5"/>
      <path d="${line(b.out)}" fill="none" stroke="#11243d" stroke-width="2.5"/>
      <line x1="330" x2="366" y1="26" y2="26" stroke="#1c5ba6" stroke-width="2.5" stroke-dasharray="7 5"/><text x="374" y="31">${App.L.at37}</text>
      <line x1="330" x2="366" y1="50" y2="50" stroke="#11243d" stroke-width="2.5"/><text x="374" y="55">${App.L.at38}</text>`);
    const ch = Math.round((b.q / a.q - 1) * 100);
    settle('#inaText', '#holdLive', App.L.charge(App.L.held[hold], ch, r.ok));
  }
  function setHold() {
    const input = $('#holds input:checked'), hold = input.value;
    simulate('C', { T: 38, ...PRESET, hold: hold || null, record: 0.01 }, (r) => {
      C.set(r, PRESET.n); state($('#okC'), r);
      const em = input.closest('label').querySelector('em'); em.dataset.ok = r.ok ? 1 : ''; em.textContent = r.ok ? App.L.okShort : App.L.lostShort; em.className = r.ok ? '' : 'lost';
      if (base) plotIna(r, hold);
    });
  }
  simulate('base', { T: 37, ...PRESET, record: 0.01 }, (r) => { base = r; setHold(); });
  $('#holds').onchange = setHold;

  // 3. degrees to spare
  const D = window.CURVES, ins = $('#ins'), TOP = 9, LOW = -7;
  const val = (a, k) => { const i = Math.min(a.length - 2, Math.floor(k)); return a[i] + (a[i + 1] - a[i]) * (k - i); };
  function setSpare() {
    const n = +$('#segs input:checked').value, k = +ins.value, c = D.fibre10[n], f = D.min * Math.pow(D.max / D.min, k / (D.points - 1));
    const pct = f < 1 ? f.toFixed(2) : f.toFixed(1);
    $('#insOut').textContent = pct + '%'; ins.setAttribute('aria-valuetext', pct + App.L.pct);
    const s = val(c.base, k), lo = val(c.lo, k), hi = val(c.hi, k);
    settle('#spareText', '#spareLive', App.L.spare(pct, n, s, TOP));
    const m = matchMedia('(max-width: 51.25em)').matches, left = m ? 84 : 66, R = 884, y0 = m ? 52 : 40, y1 = m ? 570 : 340;
    $('#sparePlot').setAttribute('viewBox', m ? '0 0 900 690' : '0 0 900 400');
    const X = (q) => left + q / (D.points - 1) * (R - left), Y = (v) => y1 - (Math.max(LOW, Math.min(TOP, v)) - LOW) / (TOP - LOW) * (y1 - y0);
    const at = (p) => Math.log(p / D.min) / Math.log(D.max / D.min) * (D.points - 1);
    const L1 = (a) => a.map((v, i) => [X(i), Y(v)]), dim = [1, 2, 3].filter((j) => j !== n);
    svg($('#sparePlot'), `<rect x="${left}" y="${Y(0)}" width="${R - left}" height="${y1 - Y(0)}" fill="#a1241b" opacity=".08"/>
      ${[-5, 0, 5].map((v) => `<line x1="${left}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#11243d" stroke-width="${v ? .5 : 1.5}" opacity="${v ? .4 : 1}"/><text x="${left - 9}" y="${Y(v) + 6}" text-anchor="end">${v > 0 ? '+' + v : v}</text>`).join('')}
      <text x="${R - 6}" y="${y1 - (m ? 16 : 10)}" text-anchor="end">${App.L.fails}</text>
      ${(m ? [.3, 1, 2, 5, 10] : [.3, .5, 1, 2, 5, 10]).map((p) => `<text x="${X(at(p))}" y="${y1 + (m ? 40 : 22)}" text-anchor="${p === 10 ? 'end' : 'middle'}">${p}%</text>`).join('')}
      <text x="${(left + R) / 2}" y="${y1 + (m ? 92 : 48)}" text-anchor="middle">${App.L.axisIns}</text>
      <path d="${path(L1(c.hi))}${path(L1(c.lo).reverse()).replace('M', 'L')}Z" fill="#ffbf1f" opacity=".45"/>
      ${dim.map((j) => `<path d="${path(L1(D.fibre10[j].base))}" fill="none" stroke="#1c5ba6" stroke-width="2" opacity=".45"/>`).join('')}
      <path d="${path(L1(c.base))}" fill="none" stroke="#11243d" stroke-width="4"/>
      <line x1="${X(k)}" x2="${X(k)}" y1="${y0}" y2="${y1}" stroke="#11243d" stroke-dasharray="3 5"/>
      <text x="${left - (m ? 74 : 58)}" y="${m ? 30 : 20}">${App.L.axisSpare}</text>${dim.map((j) => { const a = D.fibre10[j].base, i = a.findIndex((v) => v >= (j < n ? 3 : -3)); return `<text x="${X(i) + (j < n ? -10 : 12)}" y="${Y(a[i])}" text-anchor="${j < n ? 'end' : 'start'}" class="tag">${App.L.seg(j)}</text>`; }).join('')}
      <circle cx="${X(k)}" cy="${Y(s)}" r="${m ? 15 : 11}" fill="#ffbf1f" stroke="#11243d" stroke-width="4"/>`);
    $('#spareCap').textContent = App.L.cap();
  }
  $('#segs').onchange = setSpare; ins.oninput = setSpare; addEventListener('resize', () => hush(() => { setSpare(); if (base) setHold(); }));

  // 4. bursts
  const G = window.BURST, bt = $('#btemp'), bits = [...Array(10).keys()];
  let sending = [];
  ['#dSent', '#dGood', '#dBad'].forEach((id) => { $(id).innerHTML = '<i></i>'.repeat(10); });
  const dots = (id) => [...$(id).children];
  function burstNow() { const hz = $('#rates input:checked').value, T = +bt.value, gate = $('#reset input:checked').value, at = Math.round((T - 36) * 10);
    const m = (gate ? window.BURST_RESET[gate] : G)[hz][at], wild = gate ? !!window.BURST_WILD[gate][hz][at] : false;
    return { hz, T, m, gate, wild, n: bits.filter((i) => m >> i & 1).length }; }
  function mark(i, m, wild) { dots('#dSent')[i].className = 'on'; dots('#dGood')[i].className = wild ? 'maybe' : 'on'; dots('#dBad')[i].className = wild ? 'maybe' : m >> i & 1 ? 'on' : 'miss'; }
  function setBurst() {
    sending.forEach(clearTimeout); sending = [];
    const { hz, T, m, n, gate, wild } = burstNow();
    $('#btempOut').textContent = T.toFixed(1) + ' °C'; bt.setAttribute('aria-valuetext', T.toFixed(1) + App.L.deg);
    bits.forEach((i) => mark(i, m, wild)); settle('#burstText', '#burstLive', App.L.burst(T.toFixed(1), hz, n, gate, wild));
  }
  $('#burst').onclick = () => {
    setBurst(); clearTimeout(later['#burstLive']); const { hz, T, m, n, gate, wild } = burstNow(), gap = { 10: 420, 50: 340, 100: 260, 150: 200, 200: 150 }[hz];
    ['#dSent', '#dGood', '#dBad'].forEach((id) => dots(id).forEach((d) => { d.className = 'wait'; }));
    bits.forEach((i) => sending.push(setTimeout(() => { mark(i, m, wild); if (wild) note(300 + 60 * (i % 3), 0, .06); else if (m >> i & 1) note(523, 0, .12); else note(110, 0, .09); }, 60 + i * gap)));
    write('#burstText', ''); write('#burstLive', ''); sending.push(setTimeout(() => { const t = App.L.burst(T.toFixed(1), hz, n, gate, wild); write('#burstText', t); write('#burstLive', t); }, 200 + 9 * gap));
  };
  $('#rates').onchange = setBurst; $('#reset').onchange = setBurst; bt.oninput = setBurst;

  // 5. picture
  const pt = $('#ptemp'), PIC = window.Picture, sets = {};
  Object.keys(PIC.LEVELS).forEach((k) => { sets[k] = PIC.fibres(D, k); });
  function paint(cv, lost) {
    const g = cv.getContext('2d'), s = cv.width / PIC.W;
    for (let y = 0; y < PIC.H; y++) for (let x = 0; x < PIC.W; x++) {
      g.fillStyle = lost(y * PIC.W + x) ? '#a9b7c2' : PIC.ink(x, y) ? '#11243d' : '#ffe9ad';
      g.fillRect(x * s, y * s, s, s);
    }
  }
  paint($('#picA'), () => false);
  function setPicture() {
    const T = +pt.value, f = sets[$('#levels input:checked').value];
    $('#ptempOut').textContent = T.toFixed(1) + ' °C'; pt.setAttribute('aria-valuetext', T.toFixed(1) + App.L.deg);
    paint($('#picB'), (i) => f[i] <= T);
    settle('#picText', '#picLive', App.L.picture(T.toFixed(1), PIC.share(f, T) < 1 ? Math.min(99, Math.round(PIC.share(f, T) * 100)) : 100));
  }
  $('#levels').onchange = setPicture; pt.oninput = setPicture;

  // one experiment at a time; the address says which
  const rooms = ['cause', 'bursts', 'picture', 'insulation'], tabs = App.$$('.tabs a');
  function show(focus) {
    const id = rooms.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'cause';
    rooms.forEach((r) => { $('#' + r).hidden = r !== id; });
    tabs.forEach((a) => { if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (focus) { const h = $('#' + id + ' h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); }
  }
  addEventListener('hashchange', () => show(true));
  document.documentElement.classList.add('rooms'); show(false);

  onLang(() => {
    document.querySelectorAll('#holds em').forEach((m) => { if (m.textContent) m.textContent = m.dataset.ok ? App.L.okShort : App.L.lostShort; });
    if (base) setHold(); setSpare(); setBurst(); setPicture();
  });
  App.start({ rev: 'उल्टी जाँच भी यही बताती है: केवल बंद करने वाले द्वार को गर्म करने पर मॉडल के सभी 30 रूपों में संकेत खो गया। <a href="evidence.html#gates">नतीजे देखिए</a>।', title: 'प्रयोग: आधी डिग्री', h1: 'प्रयोग', tabs: 'प्रयोग चुनिए', t1: 'कारण खोजिए', t2: 'लगातार संकेत भेजिए', t3: 'तस्वीर भेजिए', t4: 'इंसुलेशन बदलिए' });
})();
