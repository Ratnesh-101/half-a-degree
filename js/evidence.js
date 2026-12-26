(() => {
  const { $, $$, settle, onLang } = App;
  const low = (s) => s[0].toLowerCase() + s.slice(1);
  const EN = {
    sets: ['Main model', 'Wider gap under the insulation', 'Parts without gates warm too', '20% less sodium current', '20% more sodium current'],
    about: ['The version used across this site.', 'The gap under the damaged insulation is five times wider.', 'Warming also changes the parts of the fibre that have no gates, by a factor of 1.3 for every 10 °C.', 'Each gap carries 20% less sodium current.', 'Each gap carries 20% more sodium current.'],
    all: 'All five sets', size: (d) => `${d} µm fibre`, segs: (n) => `${n} damaged segment${n === '1' ? '' : 's'}`,
    held: { none: 'With nothing held', open: 'With the opening gate held', shut: 'With the shutting gate held', potassium: 'With the potassium gate held' },
    gate: { none: 'Nothing', open: 'Opening gate', shut: 'Shutting gate', potassium: 'Potassium gate' },
    gates: (held, k, n) => `${held}, the signal gets through at every temperature from 38 to 44 °C in ${k} of ${n} version${n === 1 ? '' : 's'}.`,
    counts: (n) => `How many of ${n} version${n === 1 ? '' : 's'} get the signal through`, gateHead: 'Gate held', warmHead: 'Gate warmed', warmed: { open: 'Opening gate', shut: 'Shutting gate', potassium: 'Potassium gate', none: 'No gate' }, segHead: 'Damaged segments',
    ok: 'signal gets through', lost: 'signal lost',
    cell: (T, ok) => `${T} °C, ${ok ? 'signal gets through' : 'signal lost'}`,
    open: (d, n, a, about, held, T, ok) => `${held}, the signal ${ok ? 'gets through' : 'is lost'} at ${T} °C. This is a ${d} µm fibre with ${n} damaged segment${n === '1' ? '' : 's'}. Set of assumptions: ${low(a)}. ${about}`,
    micro: 'µm means a thousandth of a millimetre.',
    rate: (hz) => `${hz} a second`, got: (n) => `${n} of 10`, wild: 'cannot be counted',
    burst: (T, good, list, wild) => `At ${T} °C, ${list ? `the ${good ? 'healthy' : 'damaged'} fibre passes ${list}.` : ''}${wild ? `${list ? ' At' : ''} ${wild} a second, arrivals cannot be counted.` : ''}`.replace(/,  /, ', at '),
    part: (n, hz) => `${n === 10 ? 'all ten' : n || 'none'} at ${hz} a second`, and: ' and ', body: 'Body temperature', degrees: ' degrees Celsius',
    notes: { bad: 'Each bar is one test, every 0.1 °C. At 10 a second, every signal arrives up to 38.8 °C and none from 38.9 °C.', good: 'The healthy fibre was tested every 0.5 °C.', h: 'Only a model can do this. The shutting gate is set back to its resting state before each signal.', k: 'Striped bars cannot be counted. There, the healthy fibre fires by itself once the potassium gate is reset, so nobody can tell which signals were sent and which were extra.' },
    bCap: 'Signals that arrive out of ten sent', bHead: 'Temperature (°C)',
    side: 'Side by side', one: 'One healthy segment between', two: 'Two healthy segments between', still: 'still conducts at 46 °C', more: (x) => `+${x} °C`,
    space: (one, lo, hi, k, n, still) => {
      const who = one ? 'one healthy segment' : 'two healthy segments';
      return (k ? `With ${who} between, ${k === n ? `all ${n} versions last` : `${k} of ${n} versions last`} ${lo === hi ? lo : `${lo} to ${hi}`} °C longer than side by side.` : '') + (still ? `${k ? ' The other' : `With ${who} between,`} ${still} still conduct${still === 1 ? 's' : ''} at 46 °C, the hottest test.` : '');
    },
    sCap: 'Temperature at which the signal fails (°C)', version: 'Version', left: 'Insulation left',
    loading: 'Loading the data.', failed: 'The data could not be loaded. Check your connection and try again. If the site is working without a connection, open this page once while you are online.', again: 'Try again',
  };
  const HI = {
    sets: ['मुख्य मॉडल', 'इंसुलेशन के नीचे चौड़ी जगह', 'बिना द्वार वाले हिस्से भी गर्म', '20% कम सोडियम धारा', '20% ज़्यादा सोडियम धारा'],
    about: ['यही रूप पूरी वेबसाइट पर इस्तेमाल होता है।', 'क्षतिग्रस्त इंसुलेशन के नीचे की जगह पाँच गुना चौड़ी है।', 'गर्मी तंतु के उन हिस्सों को भी बदलती है जिनमें द्वार नहीं हैं, हर 10 °C पर 1.3 गुना।', 'हर अंतराल पर सोडियम धारा 20% कम है।', 'हर अंतराल पर सोडियम धारा 20% ज़्यादा है।'],
    all: 'पाँचों समूह', size: (d) => `${d} µm का तंतु`, segs: (n) => `${n} क्षतिग्रस्त खंड`,
    held: { none: 'किसी द्वार की गति 37 °C जितनी न रखने पर', open: 'खोलने वाले द्वार की गति 37 °C जितनी रखने पर', shut: 'बंद करने वाले द्वार की गति 37 °C जितनी रखने पर', potassium: 'पोटैशियम द्वार की गति 37 °C जितनी रखने पर' },
    gate: { none: 'कुछ नहीं', open: 'खोलने वाला द्वार', shut: 'बंद करने वाला द्वार', potassium: 'पोटैशियम द्वार' },
    gates: (held, k, n) => `${held}, 38 से 44 °C तक हर तापमान पर संकेत ${n} में से ${k} रूपों में पहुँचता है।`,
    counts: (n) => `${n} में से कितने रूपों में संकेत पहुँचता है`, gateHead: '37 °C की गति पर', warmHead: 'गर्म किया गया द्वार', warmed: { open: 'खोलने वाला द्वार', shut: 'बंद करने वाला द्वार', potassium: 'पोटैशियम द्वार', none: 'कोई द्वार नहीं' }, segHead: 'क्षतिग्रस्त खंड',
    ok: 'संकेत पहुँच गया', lost: 'संकेत खो गया',
    cell: (T, ok) => `${T} °C, ${ok ? 'संकेत पहुँच गया' : 'संकेत खो गया'}`,
    open: (d, n, a, about, held, T, ok) => `${held}, ${T} °C पर संकेत ${ok ? 'पहुँच जाता है' : 'खो जाता है'}। यह ${d} µm का तंतु है, जिसमें ${n} क्षतिग्रस्त खंड ${n === '1' ? 'है' : 'हैं'}। मान्यताओं का समूह: ${a}। ${about}`,
    micro: 'µm यानी एक मिलीमीटर का हज़ारवाँ हिस्सा।',
    rate: (hz) => `${hz} प्रति सेकंड`, got: (n) => `10 में से ${n}`, wild: 'गिने नहीं जा सकते',
    burst: (T, good, list, wild) => `${T} °C पर ${good ? 'स्वस्थ' : 'क्षतिग्रस्त'} तंतु में ${list ? `पहुँचे संकेत: ${list}। ` : ''}${wild ? `${wild} प्रति सेकंड पर पहुँचे संकेत गिने नहीं जा सकते।` : ''}`.trim(),
    part: (n, hz) => `${hz} प्रति सेकंड पर ${n === 10 ? 'सभी दस' : n || 'एक भी नहीं'}`, and: ' और ', body: 'शरीर का तापमान', degrees: ' डिग्री सेल्सियस',
    notes: { bad: 'हर पट्टी एक जाँच है, हर 0.1 °C पर। 10 प्रति सेकंड पर 38.8 °C तक हर संकेत पहुँचता है और 38.9 °C से एक भी नहीं।', good: 'स्वस्थ तंतु की जाँच हर 0.5 °C पर की गई।', h: 'ऐसा केवल मॉडल में हो सकता है। हर संकेत से पहले बंद करने वाले द्वार को उसकी विराम अवस्था में लौटाया जाता है।', k: 'धारीदार पट्टियों को गिना नहीं जा सकता। वहाँ पोटैशियम द्वार रीसेट करने पर स्वस्थ तंतु अपने आप संकेत बनाने लगता है, इसलिए यह नहीं बताया जा सकता कि कौन-से संकेत भेजे गए थे और कौन-से अतिरिक्त थे।' },
    bCap: 'भेजे गए दस संकेतों में से कितने पहुँचे', bHead: 'तापमान (°C)',
    side: 'पास-पास', one: 'बीच में एक स्वस्थ खंड', two: 'बीच में दो स्वस्थ खंड', still: '46 °C पर भी पहुँचता है', more: (x) => `+${x} °C`,
    space: (one, lo, hi, k, n, still) => {
      const who = one ? 'बीच में एक स्वस्थ खंड होने पर' : 'बीच में दो स्वस्थ खंड होने पर';
      return (k ? `${who} ${k === n ? `सभी ${n} रूप` : `${n} में से ${k} रूप`} पास-पास वाली क्षति से ${lo === hi ? lo : `${lo} से ${hi}`} °C ज़्यादा तक चलते हैं।` : '') + (still ? `${k ? ' बाक़ी' : who} ${still} में संकेत 46 °C पर भी पहुँचता है, जो जाँच का सबसे ऊँचा तापमान है।` : '');
    },
    sCap: 'संकेत किस तापमान पर विफल होता है (°C)', version: 'रूप', left: 'बचा इंसुलेशन',
    loading: 'डेटा लोड हो रहा है।', failed: 'डेटा लोड नहीं हो सका। अपना कनेक्शन जाँचिए और फिर कोशिश कीजिए। अगर वेबसाइट बिना कनेक्शन के चल रही है, तो यह पेज एक बार ऑनलाइन रहते हुए खोलिए।', again: 'फिर कोशिश करें',
  };
  let L = EN;
  const picked = (id) => $(id + ' input:checked').value;
  const icon = (p) => `<svg class="fib" viewBox="0 0 ${p.length * 14 + 6} 14" width="${p.length * 14 + 6}" height="14" aria-hidden="true"><path d="M0 7H${p.length * 14 + 6}" stroke="#b2c7d4" stroke-width="4"/>${[...p].map((c, i) => c === '1'
    ? `<path d="M${i * 14 + 7} 2.500h10M${i * 14 + 7} 11.500h10" stroke="#7d3c8c" stroke-width="2.500" stroke-dasharray="4 2"/>` : `<path d="M${i * 14 + 7} 3h10M${i * 14 + 7} 11h10" stroke="#1c5ba6" stroke-width="4"/>`).join('')}</svg>`;
  const DAMAGE = { 1: '00100', 2: '01100', 3: '01110' };

  // data files, each read once and checked before use
  const files = {};
  function read(name, head) {
    files[name] ||= fetch('data/' + name, window.AbortSignal && AbortSignal.timeout ? { signal: AbortSignal.timeout(15000) } : {}).then((r) => { if (!r.ok) throw new Error(name); return r.text(); }).then((text) => {
      const [first, ...lines] = text.trim().split(/\r?\n/), cols = first.split(',');
      if (first !== head || !lines.length || lines.some((l) => l.split(',').length !== cols.length)) throw new Error(name);
      return lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v])));
    });
    files[name].catch(() => { delete files[name]; });
    return files[name];
  }
  const probes = [];
  function probe(id, list, draw) {
    const box = $(id), p = { state: '', draw() { if (p.state === 'ok') draw(...p.rows); else p.tell(); },
      tell() {
        const s = box.querySelector('.status'); s.textContent = '';
        if (p.state === 'wait' || p.state === 'bad') { const t = document.createElement('p'); t.textContent = p.state === 'wait' ? L.loading : L.failed; s.append(t); }
        if (p.state === 'bad') { const b = document.createElement('button'); b.type = 'button'; b.className = 'plain'; b.textContent = L.again; b.onclick = () => p.load(true); s.append(b); }
      },
      load(again) {
        if (p.state === 'ok' || p.state === 'wait') return;
        const h = box.querySelector('h3'); if (again) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
        p.state = 'wait'; p.tell();
        return Promise.all(list.map((f) => read(...f))).then((rows) => { p.rows = rows; p.state = 'ok'; p.tell(); box.querySelector('.live').hidden = false; App.hush(() => draw(...rows)); })
          .catch(() => { p.state = 'bad'; p.tell(); if (again && document.activeElement === h) box.querySelector('.status button').focus(); });
      } };
    probes.push(p); box.querySelector('.live').onchange = () => p.draw();
    return p;
  }

  // the gate experiment
  const TEMPS = [37, 38, 39, 40, 41, 42, 43, 44];
  let opened = '';
  const heads = (first, list) => `<tr role="row"><th role="columnheader" scope="col">${first}</th>${list.map((t) => `<th role="columnheader" scope="col">${t}</th>`).join('')}</tr>`;
  function details(key, rows) {
    const [d, a, n, T] = key.split('|'), gate = picked('#gHold'), r = rows.find((x) => x.diameter_um === d && x.assumptions === a && x.damaged_segments === n && x.setting === gate);
    return L.open(d, n, L.sets[a], L.about[a], L.held[gate], T, r.result[T - 37] === '1');
  }
  function showCell(rows) {
    $$('#gGrid .about').forEach((e) => e.remove());
    $$('#gGrid button').forEach((b) => b.setAttribute('aria-expanded', b.dataset.key === opened));
    const b = $$('#gGrid button').find((x) => x.dataset.key === opened); if (!b) { opened = ''; return ''; }
    const p = document.createElement('p'); p.className = 'about'; p.textContent = details(opened, rows); b.closest('table').after(p);
    return p.textContent;
  }
  const gates = probe('#gates', [['gate-variants.csv', 'test,diameter_um,assumptions,damaged_segments,setting,result'], ['gate-only.csv', 'diameter_um,assumptions,damaged_segments,warmed,conducts_37_to_44']], (all, reverse) => {
    const gate = picked('#gHold'), size = picked('#gSize'), segs = picked('#gSegs'), set = $('#gSet').value;
    const rows = all.filter((r) => r.test === 'gate' && (!size || r.diameter_um === size) && (!segs || r.damaged_segments === segs) && (!set || r.assumptions === set));
    const mine = (g) => rows.filter((r) => r.setting === g), now = mine(gate), n = now.length;
    settle('#gText', '#gLive', L.gates(L.held[gate], now.filter((r) => !r.result.slice(1).includes('0')).length, n));
    $('#gCounts').innerHTML = `<caption>${L.counts(n)}</caption><thead>${heads(L.gateHead, TEMPS.map((t) => t + '°'))}</thead><tbody>${['none', 'open', 'shut', 'potassium'].map((g) => `<tr${g === gate ? ' class="now"' : ''}><th scope="row">${L.gate[g]}</th>${TEMPS.map((t, i) => { const k = mine(g).filter((r) => r.result[i] === '1').length; return `<td class="${k ? k === n ? 'full' : 'some' : 'zero'}">${k}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
    const back = reverse.filter((r) => (!size || r.diameter_um === size) && (!segs || r.damaged_segments === segs) && (!set || r.assumptions === set));
    $('#gReverse').innerHTML = `<caption>${L.counts(n)}</caption><thead>${heads(L.warmHead, TEMPS.map((t) => t + '°'))}</thead><tbody>${['none', 'open', 'shut', 'potassium'].map((g) => `<tr><th scope="row">${L.warmed[g]}</th>${TEMPS.map((t, i) => { const k = back.filter((r) => r.warmed === g && r.conducts_37_to_44[i] === '1').length; return `<td class="${k ? k === n ? 'full' : 'some' : 'zero'}">${k}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
    const groups = [...new Set(now.map((r) => r.assumptions + '|' + r.diameter_um))].sort((x, y) => x[0] - y[0] || parseFloat(y.slice(2)) - parseFloat(x.slice(2)));
    $('#gGrid').classList.toggle('single', !!size);
    $('#gGrid').innerHTML = groups.map((g) => { const [a, d] = g.split('|');
      return `<div><table role="grid"><caption>${L.size(d)}: ${low(L.sets[a])}</caption><thead role="rowgroup">${heads(`<span class="sr">${L.segHead}</span>`, TEMPS.map((t) => t + '°'))}</thead><tbody role="rowgroup">${now.filter((r) => r.assumptions === a && r.diameter_um === d).map((r, y) => `<tr role="row"><th role="rowheader" scope="row"><span aria-hidden="true">${r.damaged_segments}</span>${icon(DAMAGE[r.damaged_segments])}<span class="sr">${L.segs(r.damaged_segments)}</span></th>${TEMPS.map((t, i) => { const ok = r.result[i] === '1'; return `<td role="gridcell"><button type="button" class="${ok ? 'ok' : 'no'}" data-key="${d}|${a}|${r.damaged_segments}|${t}" tabindex="${y || i ? -1 : 0}" aria-expanded="false" aria-label="${L.cell(t, ok)}">${ok ? '✓' : '✕'}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`; }).join('');
    showCell(all);
    $('#gSets').innerHTML = L.sets.map((s, i) => `<div><dt>${s}</dt><dd>${L.about[i]}</dd></div>`).join('') + `<div><dt>10 µm, 5.7 µm</dt><dd>${L.micro}</dd></div>`;
  });
  const rove = (b) => { b.closest('table').querySelectorAll('button').forEach((x) => { x.tabIndex = x === b ? 0 : -1; }); };
  $('#gGrid').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const was = b.getBoundingClientRect().top;
    opened = opened === b.dataset.key ? '' : b.dataset.key; rove(b); $('#gCell').textContent = showCell(gates.rows[0]);
    scrollBy({ top: b.getBoundingClientRect().top - was, behavior: 'instant' });
  };
  $('#gGrid').onkeydown = (e) => {
    const b = e.target.closest('button'); if (!b || e.ctrlKey || e.metaKey || e.altKey) return;
    const all = [...b.closest('table').querySelectorAll('button')], at = all.indexOf(b), col = at % 8;
    const to = { ArrowRight: col < 7 ? at + 1 : at, ArrowLeft: col ? at - 1 : at, ArrowDown: at + 8, ArrowUp: at - 8, Home: at - col, End: at - col + 7 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); if (all[to]) { rove(all[to]); all[to].focus(); }
  };

  // bursts
  const RATES = ['10', '50', '100', '150', '200'], one = (x) => (+x).toFixed(1);
  let temp = 38, built = '';
  const BURST = 'per_second,temp_c,sent,arrived,mask', RESET = 'gate,' + BURST;
  const ones = (m) => (+m).toString(2).split('1').length - 1;
  probe('#burstdata', [['burst.csv', BURST], ['burst-healthy.csv', BURST], ['burst-reset.csv', RESET], ['burst-reset-healthy.csv', RESET]], (bad, good, badReset, goodReset) => {
    const healthy = picked('#bFibre') === 'good', gate = picked('#bReset'), rows = (gate ? healthy ? goodReset : badReset : healthy ? good : bad).filter((r) => !gate || r.gate === gate);
    const step = healthy && !gate ? .5 : .1, temps = [...new Set(rows.map((r) => one(r.temp_c)))], at = new Map(rows.map((r) => [r.per_second + '/' + one(r.temp_c), r]));
    // if either fibre fires more often than it is asked to, arrivals cannot be counted
    const check = new Map(gate ? goodReset.filter((r) => r.gate === gate).map((r) => [r.per_second + '/' + one(r.temp_c), r]) : []);
    const extra = (r) => r && +r.arrived !== ones(r.mask);
    const value = (hz, T) => { const k = hz + '/' + T, r = at.get(k), h = check.get(k); return extra(r) || (h && +h.arrived !== 10) ? null : +r.arrived; };
    if (!temps.includes(one(temp))) temp = Math.round(temp * 2) / 2;
    const T = one(temp), id = [healthy, gate, L === HI].join();
    if (built !== id) {
      built = id;
      $('#bStrips').innerHTML = RATES.map((hz) => `<div class="strip-row"><b>${L.rate(hz)}</b><div class="bars" data-hz="${hz}" aria-hidden="true">${temps.map((t) => { const v = value(hz, t); return `<i data-t="${t}" data-v="${v === null ? 'x' : v}"></i>`; }).join('')}</div><span class="got"></span></div>`).join('')
        + `<div class="strip-row scale"><b></b><div class="ticks" aria-hidden="true">${[36, 37, 38, 39, 40].map((t) => `<span>${t}</span>`).join('')}</div><span></span></div><div class="strip-row slide"><label for="bTemp">${L.body}</label><div><input type="range" id="bTemp" min="36" max="40"></div><output for="bTemp" id="bOut" aria-live="off"></output></div>`;
      $$('#bStrips i').forEach((i) => { if (i.dataset.v !== 'x') i.style.height = i.dataset.v * 10 + '%'; });
      $('#bTable').innerHTML = `<caption>${L.bCap}</caption><thead>${heads(L.bHead, RATES.map(L.rate))}</thead><tbody>${temps.map((t) => `<tr><th scope="row">${t}</th>${RATES.map((hz) => { const v = value(hz, t); return `<td>${v === null ? L.wild : v}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
      $('#bNote').textContent = L.notes[healthy && !gate ? 'good' : gate || 'bad'];
    }
    const slide = $('#bTemp'); slide.step = step; slide.value = temp; slide.setAttribute('aria-valuetext', T + L.degrees); $('#bOut').textContent = T + ' °C';
    $$('#bStrips .bars').forEach((b) => { const v = value(b.dataset.hz, T), g = b.nextElementSibling; g.textContent = v === null ? L.wild : L.got(v); });
    $$('#bStrips i').forEach((i) => i.classList.toggle('now', i.dataset.t === T));
    const join = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + L.and + a[a.length - 1], known = RATES.filter((hz) => value(hz, T) !== null);
    settle('#bText', '#bLive', L.burst(T, healthy, [...new Set(known.map((hz) => value(hz, T)))].map((v) => L.part(v, join(known.filter((hz) => value(hz, T) === v)))).join(', '), join(RATES.filter((hz) => !known.includes(hz)))));
  });
  $('#bStrips').oninput = (e) => { if (e.target.id === 'bTemp') { temp = +e.target.value; probes[1].draw(); } };
  $('#bStrips').onclick = (e) => { const b = e.target.closest('.bars'); if (!b) return; const r = b.getBoundingClientRect(), all = b.children; temp = +all[Math.max(0, Math.min(all.length - 1, Math.floor((e.clientX - r.left) / r.width * all.length)))].dataset.t; probes[1].draw(); };

  // spacing
  const PAIR = { 0: '0011000', 1: '0010100', 2: '0010010' };
  probe('#spacing', [['spacing.csv', 'diameter_um,assumptions,insulation_pct,side_by_side_c,one_between_c,two_between_c']], (all) => {
    const gap = picked('#sGap'), size = picked('#sSize'), col = gap === '1' ? 'one_between_c' : 'two_between_c', rows = all.filter((r) => !size || r.diameter_um === size);
    const ends = rows.filter((r) => +r[col] < 90), gain = ends.map((r) => r[col] - r.side_by_side_c);
    settle('#sText', '#sLive', L.space(gap === '1', Math.min(...gain).toFixed(1), Math.max(...gain).toFixed(1), ends.length, rows.length, rows.length - ends.length));
    $('#sKey').innerHTML = `<p><i class="dot side"></i>${icon(PAIR[0])}<span>${L.side}</span></p><p><i class="dot apart"></i>${icon(PAIR[gap])}<span>${gap === '1' ? L.one : L.two}</span></p>`;
    $('#sTracks').innerHTML = rows.map((r) => { const still = +r[col] > 90;
      return `<div class="strip-row"><b>${L.sets[r.assumptions]}, ${r.diameter_um}\u00a0µm</b><div class="track"><i class="line" data-a="${r.side_by_side_c}" data-b="${still ? 46 : r[col]}"></i><i class="dot side" data-a="${r.side_by_side_c}"></i><i class="dot apart${still ? ' still' : ''}" data-a="${still ? 46 : r[col]}"></i></div><span class="got">${still ? L.still : L.more((r[col] - r.side_by_side_c).toFixed(1))}</span></div>`; }).join('')
      + `<div class="strip-row scale"><b></b><div class="track axis">${[37, 40, 43, 46].map((t) => `<span data-a="${t}">${t} °C</span>`).join('')}</div><span></span></div>`;
    const X = (t) => (t - 36.7) / 9.7 * 100;
    $$('#sTracks [data-a]').forEach((e) => { e.style.left = X(+e.dataset.a) + '%'; if (e.dataset.b) e.style.width = X(+e.dataset.b) - X(+e.dataset.a) + '%'; });
    const show = (v) => +v > 90 ? L.still : v;
    $('#sTable').innerHTML = `<caption>${L.sCap}</caption><thead>${heads(L.version, [L.side, L.one, L.two])}</thead><tbody>${rows.map((r) => `<tr><th scope="row">${L.sets[r.assumptions]}, ${r.diameter_um}\u00a0µm</th><td>${r.side_by_side_c}</td><td>${show(r.one_between_c)}</td><td>${show(r.two_between_c)}</td></tr>`).join('')}</tbody>`;
  });

  // one part at a time; the address can name a part or anything inside it, such as a reference
  const rooms = ['sure', 'explore', 'method'], tabs = $$('.tabs a');
  let from = null, inside = false, moved = false;
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { moved = true; }, { passive: true }));
  const reach = (el) => el.scrollIntoView({ block: el.matches('li') ? 'center' : 'start', behavior: 'instant' });
  function show(focus) {
    let el = null; try { el = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {}
    const room = el && el.closest('section[id]'), id = room ? room.id : 'sure', back = !inside ? null : from;
    rooms.forEach((r) => { $('#' + r).hidden = r !== id; });
    tabs.forEach((a) => { if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    inside = !!room && el !== room; moved = false;
    // the charts push the page down as they arrive, so go to the target again unless the person has moved on
    if (id === 'explore') { const at = location.hash; Promise.all(probes.map((p) => p.load())).then(() => { if (at === location.hash && inside && !moved) reach(el); }); }
    if (inside) { if (focus || !App.touched) { el.tabIndex = -1; el.focus({ preventScroll: true }); reach(el); } }
    else if (focus && back && back.isConnected && back.closest('section[id]').id === id) { back.focus({ preventScroll: true }); back.scrollIntoView({ block: 'center', behavior: 'instant' }); }
    else if (focus) { const h = $('#' + id + ' h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); }
    if (!inside) from = null;
  }
  document.addEventListener('click', (e) => { const a = e.target.closest('main a[href^="#"]'); if (a) from = /^#r\d$/.test(a.hash) ? a : null; });
  addEventListener('hashchange', () => { if (location.hash !== '#hi') show(true); });

  onLang((hi) => {
    L = hi ? HI : EN;
    ['th1', 'th2'].forEach((k, i) => $$(`#compare td:nth-child(${i + 1})`).forEach((td) => { td.dataset.l = $(`[data-t=${k}]`).textContent; }));
    $$('#gSet option').forEach((o) => { o.textContent = o.value ? L.sets[o.value] : L.all; });
    built = ''; probes.forEach((p) => p.draw());
  });
  App.start({ title: 'प्रमाण: आधी डिग्री', h1: 'प्रमाण', tabs: 'प्रमाण का भाग चुनिए', t1: 'हमें कितना भरोसा है?', t2: 'डेटा ख़ुद जाँचिए', t3: 'विधि और स्रोत',
    sureH: 'हमें कितना भरोसा है?',
    g1t: 'सबसे पक्का',
    prior: 'यह विचार नया नहीं है। 2016 की एक समीक्षा सोडियम चैनलों के जल्दी बंद होने और पोटैशियम चैनलों के जल्दी खुलने को संभावित कारण बताती है <a href="#r7">[7]</a>। हमने इसमें हर द्वार की अलग-अलग जाँच जोड़ी, दोनों दिशाओं में, एक ही मॉडल के 30 रूपों पर।',
    test3: 'हमने उल्टी जाँच भी की: एक तरह के द्वार को गर्म किया और बाक़ी दो की गति 37 °C जितनी रखी। केवल बंद करने वाले द्वार को गर्म करने पर सभी 30 रूपों में 38 से 44 °C तक हर पूरी डिग्री पर संकेत खो गया। केवल खोलने वाले द्वार को गर्म करने पर संकेत कभी नहीं खोया। केवल पोटैशियम द्वार को गर्म करने पर 7 रूपों में 39 °C से संकेत खो गया। उनमें से 6 में तंतु के बिना द्वार वाले हिस्से भी गर्म होते हैं, और अकेले वही काफ़ी था।',
    lim5: 'यह इंसुलेशन को एक सतत मात्रा मानता है। यहाँ के सबसे कम मान माइलिन की एक असली परत से भी कम हैं, इसलिए उन्हें क्षति का पैमाना समझिए, शरीर की असली बनावट नहीं।',
    revH: 'उल्टी जाँच: केवल एक द्वार को गर्म कीजिए', revP: 'बाक़ी दो द्वारों की गति 37 °C जितनी रहती है। 6 रूपों में तंतु के बिना द्वार वाले हिस्से भी गर्म होते हैं। कोई द्वार गर्म न हो, तब भी अकेले वही 39 °C से संकेत रोक देता है।', more: 'चुनिए कि कौन-से रूप शामिल हों', gGet2: 'उल्टी जाँच का डेटा (CSV)',
    g1d: 'इस मॉडल के भीतर, एक द्वार। उसकी गति 37 °C जितनी रखने पर सभी 30 रूपों में संकेत बच गया, और केवल उसे गर्म करने पर सभी 30 में खो गया। ये सभी एक ही बुनियादी मॉडल पर बने हैं, इसलिए इनका एक जैसा होना स्वतंत्र प्रमाण नहीं है।',
    g2t: 'सबसे कम पक्का',
    g2d: 'सटीक आँकड़े। हमारे दो तंतुओं में से मोटे तंतु में एक क्षतिग्रस्त खंड सामान्य इंसुलेशन के लगभग <span data-c="crit1"></span> पर विफल होता है। पतले तंतु में यह लगभग 0.4% है। प्रकाशित आँकड़ा 2.7% है।',
    g3t: 'क्या शामिल नहीं है',
    g3d: 'पूरा इंसान। यह मोटर तंत्रिका के मॉडल का एक तंतु है, MS वाला मस्तिष्क नहीं।',
    th1: 'प्रकाशित निष्कर्ष',
    th2: 'यह मॉडल क्या करता है',
    c1a: '0.5 °C गर्म करने से क्षतिग्रस्त तंतु में संकेत कुछ समय के लिए रुक सकता है <a href="#r1">[1]</a>',
    c1b: 'कुछ तंतु 37.0 °C पर संकेत पहुँचाते हैं और 37.5 °C पर नहीं, पर ऐसा क्षति के बहुत छोटे दायरे में ही होता है। जिस भी मॉडल में विफलता का तापमान धीरे-धीरे बदलता है, उसमें ऐसा दायरा मिलेगा, इसलिए यह अपने आप में प्रमाण नहीं है।',
    c2a: 'एक क्षतिग्रस्त खंड तब तक संकेत पहुँचाता है जब तक माइलिन सामान्य के 2.7% से कम न हो जाए <a href="#r2">[2]</a>',
    c2b: 'रुझान वही है, पर 10 µm के तंतु में 37 °C पर आँकड़ा लगभग <span data-c="crit1"></span> है, यानी उनके आँकड़े का एक तिहाई।',
    c3a: 'दो क्षतिग्रस्त खंड, पास-पास हों या बीच में एक स्वस्थ खंड हो, दोनों के अलग-अलग असर के जोड़ से ज़्यादा नुकसान करते हैं <a href="#r2">[2]</a>',
    c3b: 'देरी के लिए हाँ। 3% इंसुलेशन बचने पर पास-पास के दो खंड एक खंड की तुलना में 2.3 गुना देरी करते हैं, और बीच में स्वस्थ खंड होने पर 2.2 गुना। गर्मी के मामले में दूरी ज़्यादा मायने रखती है: दूर वाली जोड़ी दस रूपों में 4.5 से 6.7 °C ज़्यादा तक चली।',
    c4a: '29 से 38 °C के बीच स्वस्थ तंत्रिकाओं में संकेत की गति हर डिग्री पर लगभग 5% बढ़ती है <a href="#r6">[6]</a>',
    c4b: 'दिशा सही है, पर असर कम है: लगभग 4% प्रति डिग्री।',
    c5a: 'क्षति के साथ विफलता का तापमान तेज़ी से बदलता है <a href="#r3">[3]</a>',
    c5b: 'हाँ। <a href="experiments.html#insulation">चार्ट</a> देखिए।',
    testH: 'हमने क्या जाँचा',
    test1: 'द्वार वाले प्रयोग का नतीजा सभी 30 रूपों में एक जैसा रहा: दो मोटाई के तंतु, एक से तीन क्षतिग्रस्त खंड, और मान्यताओं के पाँच समूह। 38 से 44 °C तक हर पूरी डिग्री पर केवल सोडियम चैनल बंद करने वाले द्वार की गति 37 °C जितनी रखने से संकेत बचा। जब हमने बदला कि तापमान सोडियम द्वारों को कितना तेज़ करता है, तब भी एक तंतु पर आठ और संयोजनों में यही नतीजा रहा। इंसुलेशन के सटीक आँकड़े अलग-अलग रूपों में काफ़ी बदलते हैं। दिशा नहीं बदलती।',
    test2: 'कई संकेतों वाली जाँच के लिए हमने ऐसे तंतु लिए जिनमें अकेला संकेत 39 °C पर रुकता है, और उन्हें 100 या 200 प्रति सेकंड की दर से दस संकेत भेजे। 24 रूपों में हर बार 37 °C की तुलना में 38.5 °C पर कम संकेत पहुँचे। इस कमी का कुछ हिस्सा हमारे चुनाव से ही आता है, क्योंकि 38.5 °C तय की गई सीमा के पास है। इन्हीं 24 रूपों में बंद करने वाले द्वार को हर संकेत से पहले रीसेट करने पर सभी 48 जाँचों में ज़्यादा संकेत पहुँचे, और 44 में पूरे दस। बाक़ी छह रूप हमने छोड़ दिए। उनमें ज़्यादा सोडियम चैनल माने गए हैं और एक ही उत्तेजना से कई संकेत बन सकते थे। एक पुराने मॉडल में भी पाया गया था कि क्षतिग्रस्त तंतु कम दर पर ही विफल होने लगते हैं <a href="#r3">[3]</a>।',
    limH: 'यह क्या नहीं दिखाता',
    lim1: 'यह मॉडल शरीर की मोटर तंत्रिकाओं के लिए बना था। MS मस्तिष्क, मेरुरज्जु और दृष्टि तंत्रिकाओं को नुकसान पहुँचाता है, जिनके तंतु अलग होते हैं।',
    lim2: '36 से 40 °C के बीच क्षति के एक बहुत छोटे दायरे वाले तंतु ही बदलते हैं। इसलिए केवल इससे यह नहीं समझाया जा सकता कि गर्मी से कितने लोगों के लक्षण बढ़ते हैं या कितना बढ़ते हैं।',
    lim3: 'इसमें सूजन, क्षति के बाद चैनलों में होने वाले बदलाव, और क्षति से उजागर हो जाने वाले तेज़ पोटैशियम चैनल शामिल नहीं हैं। MS में नष्ट हो जाने वाले तंतु भी इसमें नहीं हैं, और ठंडा करने से वे वापस नहीं आ सकते।',
    lim4: 'दूसरे कारण भी सुझाए गए हैं। एक यह है कि गर्मी तंतु की विराम अवस्था के वोल्टेज को बदल देती है <a href="#r4">[4]</a>। जब हमने प्रति डिग्री 1 से 3 mV का नीचे की ओर बदलाव जोड़ा, तो एक क्षतिग्रस्त खंड वाले दो परीक्षण तंतु 0.5 से 0.9 °C पहले विफल हुए, यानी यह असर को और बढ़ाएगा।',
    heatH: 'अगर गर्मी का आप पर असर होता है',
    heatP: 'यह पेज एक संभावित कारण समझाता है और यह नहीं बता सकता कि आपके लक्षणों का कारण क्या है। MS Trust की <a href="https://mstrust.org.uk/node/870">गर्मी के प्रति संवेदनशीलता पर मार्गदर्शिका</a> (अंग्रेज़ी में) पढ़िए। अगर लक्षण नए हों या बहुत बढ़ गए हों, सामान्य से ज़्यादा देर रहें, ठंडा होने पर भी कम न हों, या साथ में बुख़ार या संक्रमण के लक्षण हों, तो अपने डॉक्टर या MS टीम से संपर्क कीजिए।',
    metH: 'विधि और स्रोत',
    met1: 'संकेतों की गणना आपके ब्राउज़र में मैकइंटायर, रिचर्डसन और ग्रिल के तंत्रिका मॉडल से होती है <a href="#r5">[5]</a>। इसे जावास्क्रिप्ट में दोबारा लिखा गया और उसी मॉडल के C संस्करण से 214 मामलों में मिलाया गया। इससे कोड की जाँच होती है, जीवविज्ञान की नहीं। कोड, जाँच और डेटा <span id="repo"><a href="https://github.com/Ratnesh-101/half-a-degree">प्रोजेक्ट रिपॉज़िटरी में</a></span> हैं, और पूरी विधि और नतीजे <a href="report.pdf" download>शोध रिपोर्ट</a> (अंग्रेज़ी में) में हैं।',
    met2: 'विचार, कोड, जाँच, विश्लेषण, लेखन और हिंदी अनुवाद में AI टूल (Claude) की मदद ली गई। एक जाँच फ़ाइल Adaption (मॉडल glm-5.2) ने लिखी, Antigravity के ज़रिए एक Gemini मॉडल ने उसकी समीक्षा की, और Antigravity ने README के एक बदलाव का मसौदा बनाया और वीडियो की पटकथा व स्क्रीनशॉट जाँचे। ASI:One ने संख्याओं और पहुँच-क्षमता की समीक्षा की और हिन्दी की प्रूफ़रीडिंग की।',
    met3: 'कई संकेतों वाले नतीजे पहले से गणना किए गए हैं।',
    cmpH: 'प्रकाशित शोध से तुलना', toData: '<a href="#explore">ये नतीजे ख़ुद जाँचिए</a>',
    expH: 'डेटा ख़ुद जाँचिए', expP: 'इस वेबसाइट के दावे इन्हीं नतीजों पर टिके हैं, जिनकी गणना पहले से की गई है। चार्ट वही फ़ाइलें पढ़ते हैं जिन्हें आप डाउनलोड कर सकते हैं। सेटिंग बदलिए और दावे ख़ुद जाँचिए।',
    j1: 'क्या हर बार वही द्वार कारण है?', j2: 'दस में से कितने संकेत पहुँचते हैं?', j3: 'क्या पास-पास की क्षति ज़्यादा बुरी है?',
    gH: 'क्या हर बार वही द्वार कारण है?', gP: 'यह चार्ट दिखाता है कि गर्म होने पर क्षतिग्रस्त तंतु के किन रूपों में संकेत पहुँचता है, जब एक तरह के द्वार की गति 37&nbsp;°C जितनी रखी जाए। हर रूप में शुरुआती क्षति इतनी है कि 37&nbsp;°C पर संकेत मुश्किल से पहुँचता है।',
    gHold: '37 °C वाली गति पर रखें', h0: 'कुछ नहीं', hm: 'खोलने वाला द्वार', hh: 'बंद करने वाला द्वार', hk: 'पोटैशियम द्वार', size: 'तंतु की मोटाई', both: 'दोनों', segs: 'क्षतिग्रस्त खंड', any: 'कोई भी', set: 'मान्यताओं का समूह',
    gAll: 'इस जाँच का हर रूप, एक-एक खाने में', gKey: '✓ का मतलब है कि संकेत पहुँच गया और ✕ का मतलब है कि वह खो गया। किसी भी खाने को दबाकर देखिए कि वह क्या है।', setsH: 'मान्यताओं के पाँच समूह क्या हैं?', gGet: 'द्वार वाला डेटा डाउनलोड कीजिए (CSV)',
    bH: 'दस में से कितने संकेत पहुँचते हैं?', bP: 'यह चार्ट दिखाता है कि तंतु गर्म होने पर, पाँच अलग दरों पर, दस में से कितने संकेत पहुँचते हैं। पट्टी जितनी ऊँची, उतने ज़्यादा संकेत पहुँचे।', fibre: 'तंतु', bad: 'क्षतिग्रस्त', good: 'स्वस्थ', reset: 'हर संकेत से पहले रीसेट करें', table: 'आँकड़े तालिका में देखिए',
    bGet1: 'क्षतिग्रस्त तंतु का डेटा डाउनलोड कीजिए (CSV)', bGet2: 'स्वस्थ तंतु (CSV)', bGet3: 'क्षतिग्रस्त तंतु, द्वार रीसेट के साथ (CSV)', bGet4: 'स्वस्थ तंतु, द्वार रीसेट के साथ (CSV)',
    sH: 'क्या पास-पास की क्षति ज़्यादा बुरी है?', sP: 'यह चार्ट दिखाता है कि संकेत विफल होने से पहले तंतु कितना गर्म हो सकता है, जब वही दो क्षतिग्रस्त खंड पास-पास हों या दूर। हर रूप में इंसुलेशन इतना रखा गया कि पास-पास वाला तंतु 37.5&nbsp;°C पर विफल हो।', sGap: 'पास-पास की तुलना इससे करें', one: 'बीच में एक स्वस्थ खंड', two: 'बीच में दो स्वस्थ खंड', sEnd: 'यह नतीजा एक मॉडल तंतु के बारे में है। यह नहीं बताता कि किसी इंसान में कहाँ की क्षति सबसे ज़्यादा असर करती है।', sGet: 'दूरी वाला डेटा डाउनलोड कीजिए (CSV)',
    howH: 'संकेतों की गणना कैसे होती है', report: 'शोध रिपोर्ट डाउनलोड कीजिए (PDF, अंग्रेज़ी में)', aiH: 'AI टूल', refH: 'संदर्भ (अंग्रेज़ी में)' });
  document.documentElement.classList.add('rooms'); show(false);
  if (inside) addEventListener('load', () => { if (!App.touched) show(false); });
})();
