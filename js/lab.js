(() => {
  const $ = (s) => document.querySelector(s), FIRST = 11, COUNT = 8, LOW = 30, HIGH = 46;
  const EN = {
    deg: ' degrees Celsius', pct: ' percent', other: 'हिन्दी', title: document.title,
    seg: (i, bad) => `Segment ${i}, ${bad ? 'damaged' : 'healthy'}`,
    ok: (T, ms) => `At ${T} °C the signal gets through${ms >= .005 ? `, ${ms.toFixed(2)} ms later than in a healthy fibre` : ''}.`,
    lost: (T) => `At ${T} °C the signal is lost.`,
    busy: 'Finding…', find: 'Find its limit',
    limit: (t) => t === 'never' ? `This fibre still works at ${HIGH} °C, the hottest the lab goes.` : t === 'always' ? `This fibre already fails at ${LOW} °C.` : `This fibre fails at about ${t} °C.`,
    cell: (t) => t === 'never' ? `still works at ${HIGH} °C` : t === 'always' ? `fails even at ${LOW} °C` : `${t} °C`,
    copied: 'Results copied', failed: 'Copying is blocked here', copy: 'Copy results', none: 'no damage',
    fibre: (a) => a.length ? `Damaged segments: ${a.join(', ')}` : 'All segments healthy',
  };
  const HI = {
    deg: ' डिग्री सेल्सियस', pct: ' प्रतिशत', other: 'English', title: 'तंत्रिका प्रयोगशाला: आधा डिग्री',
    seg: (i, bad) => `खंड ${i}, ${bad ? 'क्षतिग्रस्त' : 'स्वस्थ'}`,
    ok: (T, ms) => `${T} °C पर संकेत पहुँच जाता है${ms >= .005 ? `, स्वस्थ तंतु से ${ms.toFixed(2)} मिलीसेकंड देर से` : ''}।`,
    lost: (T) => `${T} °C पर संकेत खो जाता है।`,
    busy: 'खोज रहे हैं…', find: 'इसकी सीमा खोजें',
    limit: (t) => t === 'never' ? `यह तंतु ${HIGH} °C पर भी काम करता है। प्रयोगशाला में इससे ज़्यादा तापमान नहीं है।` : t === 'always' ? `यह तंतु ${LOW} °C पर ही विफल हो जाता है।` : `यह तंतु लगभग ${t} °C पर विफल हो जाता है।`,
    cell: (t) => t === 'never' ? `${HIGH} °C पर भी काम करता है` : t === 'always' ? `${LOW} °C पर भी विफल` : `${t} °C`,
    copied: 'नतीजे कॉपी हो गए', failed: 'यहाँ कॉपी करना संभव नहीं है', copy: 'नतीजे कॉपी करें', none: 'कोई क्षति नहीं',
    fibre: (a) => a.length ? `क्षतिग्रस्त खंड: ${a.join(', ')}` : 'सभी खंड स्वस्थ',
    page: {
      '#home': 'आधा डिग्री', h1: 'तंत्रिका प्रयोगशाला', '.lead': 'जिस खंड को चाहें क्षतिग्रस्त कीजिए, फिर पता लगाइए कि आपका तंतु कितनी गर्मी सह सकता है।',
      '.hint': 'किसी खंड को क्षतिग्रस्त करने के लिए दबाइए। ठीक करने के लिए फिर दबाइए। गोल बिंदु खंडों के बीच के अंतराल दिखाते हैं। पीला बिंदु मतलब वह अंतराल सक्रिय हुआ। आधा भरा बिंदु मतलब वहाँ संकेत कमज़ोर था।',
      'label[for=left]': 'क्षतिग्रस्त खंडों पर बचा इंसुलेशन', 'label[for=heat]': 'तापमान', '#clear': 'सब ठीक करें', '.ask h2': 'ये सवाल आज़माइए',
      '[data-q=q1]': 'क्षति पास-पास हो तो ज़्यादा नुकसान है या दूर-दूर?', '[data-q=p1]': 'दोनों तंतुओं में दो खंडों पर 2% इंसुलेशन बचा है। दोनों की सीमा खोजिए।', '[data-q=b1a]': 'पास-पास', '[data-q=b1b]': 'बीच में एक स्वस्थ खंड',
      '[data-q=a1]': 'पास-पास होना कहीं ज़्यादा नुकसानदेह है। वह तंतु लगभग 37.9 °C पर विफल होता है, जबकि दूसरा लगभग 43.5 °C तक चलता है। पास-पास होने पर बीच का अंतराल एक रिसते खंड से आवेश पाता है और उसे दूसरे रिसते खंड तक पहुँचाना होता है, इसलिए वह मुश्किल से सक्रिय होता है। दूर होने पर हर अंतराल केवल एक रिसते खंड को छूता है। संकेत वहाँ भी कमज़ोर रहता है, पर इतना काफ़ी है कि वह फिर सँभल जाए। मॉडल के दस रूपों में बीच के एक स्वस्थ खंड से 4.5 से 6.7 °C की बढ़त मिली। यह मॉडल के एक तंतु का नतीजा है। इससे यह पता नहीं चलता कि किसी व्यक्ति में क्षति कहाँ सबसे ज़्यादा असर करती है।',
      '[data-q=q2]': 'एक ज़्यादा खराब खंड, या दो थोड़े बेहतर?', '[data-q=p2]': 'एक तंतु में एक खंड पर 1.2% इंसुलेशन है। दूसरे में दो पड़ोसी खंडों पर 2-2% है। अनुमान लगाइए कि कौन-सा तंतु ज़्यादा गर्मी सहेगा।', '[data-q=b2a]': 'एक खंड, 1.2%', '[data-q=b2b]': 'दो खंड, 2%',
      '[data-q=a2]': 'एक खंड वाला, जबकि उस पर इंसुलेशन कम है। वह लगभग 42.1 °C तक चलता है और जोड़ी वाला लगभग 37.9 °C पर विफल हो जाता है। इंसुलेशन कितना पतला है, इसके साथ यह भी मायने रखता है कि क्षतिग्रस्त हिस्सा कितना लंबा है।',
      '[data-q=q3]': 'कितना इंसुलेशन काफ़ी है?', '[data-q=p3]': 'तीन पड़ोसी खंड क्षतिग्रस्त कीजिए। वह सबसे कम इंसुलेशन खोजिए जिस पर संकेत 40 °C पर भी पहुँच जाए।', '[data-q=b3a]': 'साथ-साथ तीन खंड, 40 °C पर',
      '[data-q=a3]': 'लगभग <b id="need">…</b>। इस मॉडल में तीन क्षतिग्रस्त पड़ोसी खंडों को भी एक संकेत पहुँचाने के लिए सामान्य इंसुलेशन का छोटा-सा हिस्सा ही चाहिए।',
      '.book h2': 'आपकी नोटबुक', '#empty': 'अभी यहाँ कुछ नहीं है। नतीजा सहेजने के लिए "इसकी सीमा खोजें" दबाइए।', '[data-q=t1]': 'तंतु', '[data-q=t2]': 'बचा इंसुलेशन', '[data-q=t3]': 'संकेत किस तापमान पर विफल', '#save': 'CSV डाउनलोड करें', '#wipe': 'नोटबुक ख़ाली करें',
      '[data-q=note]': 'नोटबुक इसी टैब में रहती है और टैब बंद करने पर मिट जाती है। प्रयोगशाला का तापमान शरीर के सुरक्षित तापमान से ज़्यादा तक जाता है, ताकि दिखे कि मॉडल कहाँ विफल होता है। प्रयोगशाला में मुख्य पेज वाला ही तंत्रिका मॉडल है और सीमाएँ भी वही हैं: शरीर की मोटर तंत्रिका का एक तंतु, अकेले संकेत, और सूजन शामिल नहीं। यह चिकित्सा सलाह नहीं है।',
    },
  };
  let L = EN;

  // simulation, off the main thread when possible: one job at a time, and a newer test replaces a waiting one
  let worker = null, busy = null, queue = [];
  try { worker = new Worker('js/worker.js'); } catch { worker = null; }
  function finish(r) { const j = busy; busy = null; if (j) j.done(r); pump(); }
  if (worker) {
    worker.onmessage = (e) => finish(e.data.r);
    worker.onerror = (e) => { e.preventDefault(); worker = null; const j = busy; busy = null; if (j) queue.unshift(j); pump(); };
  }
  function pump() {
    if (busy || !queue.length) return;
    busy = queue.shift();
    if (worker) worker.postMessage({ key: 0, o: busy.o }); else setTimeout(() => finish(Axon.run(busy.o)));
  }
  const run = (o, slot = 'user') => new Promise((done) => { const job = { o, slot, done }; if (slot === 'user') queue.unshift(job); else queue.push(job); pump(); });
  const drop = () => { queue = queue.filter((j) => j.slot !== 'user'); };
  const healthy = new Map();
  async function onTime(T) { if (!healthy.has(T)) healthy.set(T, (await run({ T, n: 0 })).fired[27]); return healthy.get(T); }

  const hurt = Array(COUNT).fill(false), left = $('#left'), heat = $('#heat'), strip = $('#strip');
  strip.innerHTML = '<i></i>' + '<button type="button"></button><i></i>'.repeat(COUNT);
  const segs = [...strip.querySelectorAll('button')], gaps = [...strip.querySelectorAll('i')];
  const segments = (h, pct) => Object.fromEntries(h.flatMap((b, i) => b ? [[FIRST + i, pct / 100]] : []));
  let turn = 0, shown = null, searching = 0, limit = null, book = [];

  const COOL = [223, 234, 240], ROSE = [250, 214, 206], HOT = [255, 170, 128];
  const mix = (a, b, t) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * Math.max(0, Math.min(1, t))))})`;
  function labels() {
    segs.forEach((b, i) => { b.setAttribute('aria-pressed', String(hurt[i])); b.setAttribute('aria-label', L.seg(i + 1, hurt[i])); });
    $('#leftOut').textContent = (+left.value).toFixed(1) + '%'; left.setAttribute('aria-valuetext', (+left.value).toFixed(1) + L.pct);
    $('#heatOut').textContent = (+heat.value).toFixed(1) + ' °C'; heat.setAttribute('aria-valuetext', (+heat.value).toFixed(1) + L.deg);
    $('.lab-top').style.setProperty('--field', +heat.value < 38 ? mix(COOL, ROSE, +heat.value - 37) : mix(ROSE, HOT, (+heat.value - 38) / 6));
    $('#find').textContent = searching ? L.busy : L.find; $('#find').setAttribute('aria-disabled', String(!!searching));
  }
  let liveTimer, quiet = false;
  function write(text) {
    if ($('#result').textContent === text) return;
    $('#result').textContent = text; clearTimeout(liveTimer);
    if (quiet) $('#resultLive').textContent = ''; else liveTimer = setTimeout(() => { $('#resultLive').textContent = text; }, 600);
  }
  function say() { if (limit) write(L.limit(limit)); else if (shown) write(shown.ok ? L.ok(shown.T, shown.late) : L.lost(shown.T)); }
  function paint(r) { gaps.forEach((g, i) => { const v = r.peak[FIRST + i]; g.className = v > -20 ? 'on' : v > -50 ? 'weak' : ''; }); }
  async function test() {
    const mine = ++turn, T = +heat.value; drop(); searching = 0; limit = null; labels(); remember();
    const r = await run({ T, segments: segments(hurt, +left.value) }); if (mine !== turn) return;
    const h = await onTime(T); if (mine !== turn) return;
    paint(r); shown = { ok: r.ok, T: T.toFixed(1), late: r.fired[27] - h }; say();
  }
  async function find() {
    if (searching) return;
    const mine = ++turn, h = [...hurt], pct = h.some(Boolean) ? +left.value : 100, s = segments(h, pct);
    drop(); searching = mine; labels();
    const at = async (T) => { const r = await run({ T, segments: s }); return mine === turn ? r : null; };
    let a = LOW, b = HIGH, r = await at(LOW), out; if (!r) return;
    let end = r;
    if (!r.ok) out = 'always';
    else {
      r = end = await at(HIGH); if (!r) return;
      if (r.ok) out = 'never';
      else {
        while (b - a > .02) { const c = (a + b) / 2; r = await at(c); if (!r) return; if (r.ok) a = c; else b = c; }
        // the lowest step of the slider at which the signal is lost
        out = (Math.ceil(b * 10 - 1e-6) / 10).toFixed(1); end = await at(+out); if (!end) return;
      }
    }
    // leave the lab showing the temperature the answer is about
    heat.value = out === 'always' ? heat.min : out === 'never' ? HIGH : out;
    if (out === 'always' || +heat.value !== +out && out !== 'never') { end = await at(+heat.value); if (!end) return; }
    searching = 0; limit = out; paint(end); shown = { ok: end.ok, T: (+heat.value).toFixed(1), late: 0 }; say();
    if (!book.some((x) => x.h.join() === h.join() && x.pct === pct)) book.push({ h, pct, out });
    labels(); remember(); notebook();
  }

  function notebook() {
    try { sessionStorage.setItem('lab', JSON.stringify(book)); } catch {}
    $('#empty').hidden = book.length > 0; $('#full').hidden = !book.length;
    $('#rows').textContent = ''; $('#rows').append(...book.map((x) => {
      const tr = document.createElement('tr'); tr.setAttribute('role', 'row');
      const pic = document.createElement('span'), bad = x.h.flatMap((b, i) => b ? [i + 1] : []);
      pic.className = 'mini'; pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', L.fibre(bad));
      pic.append(...x.h.map((b) => { const e = document.createElement('b'); if (b) e.className = 'hurt'; return e; }));
      [pic, bad.length ? x.pct.toFixed(1) + '%' : L.none, L.cell(x.out)].forEach((v, i) => { const td = document.createElement('td'); td.setAttribute('role', 'cell'); td.dataset.l = $(`[data-q=t${i + 1}]`).textContent; td.append(v); tr.append(td); });
      return tr;
    }));
  }
  const rowsOf = (sep) => [['damaged_segments', 'insulation_pct', 'fails_at_c'], ...book.map((x) => {
    const bad = x.h.flatMap((b, i) => b ? [i + 1] : []);
    return [bad.join(' ') || 'none', bad.length ? x.pct.toFixed(1) : '100', x.out === 'never' ? `>${HIGH}` : x.out === 'always' ? `<${LOW}` : x.out];
  })].map((r) => r.join(sep)).join('\n');
  $('#copy').onclick = async () => {
    let t = L.copied; try { await navigator.clipboard.writeText(rowsOf('\t')); } catch { t = L.failed; }
    $('#copy').textContent = t; $('#said').textContent = t; setTimeout(() => { $('#copy').textContent = L.copy; $('#said').textContent = ''; }, 1800);
  };
  $('#save').onclick = () => {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([rowsOf(',') + '\n'], { type: 'text/csv' }));
    a.href = u; a.download = 'nerve-lab.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  };
  $('#wipe').onclick = () => { book = []; notebook(); $('#find').focus(); };

  // the address holds the fibre, so a link reopens it
  function remember() {
    const q = new URLSearchParams({ fibre: hurt.map(Number).join(''), left: left.value, temp: heat.value }); q.set('lang', L === HI ? 'hi' : 'en');
    try { history.replaceState(null, '', location.pathname + '?' + q); } catch {}
  }
  function load(bits, pct, T) {
    if (/^[01]{8}$/.test(bits || '')) [...bits].forEach((b, i) => { hurt[i] = b === '1'; });
    if (pct && Number.isFinite(+pct)) left.value = pct;
    if (T && Number.isFinite(+T)) heat.value = T;
  }
  try {
    const b = JSON.parse(sessionStorage.getItem('lab') || '[]');
    if (Array.isArray(b)) book = b.filter((x) => Array.isArray(x.h) && x.h.length === COUNT && Number.isFinite(x.pct) && typeof x.out === 'string');
  } catch {}
  segs.forEach((b, i) => { b.onclick = () => { hurt[i] = !hurt[i]; test(); }; });
  left.oninput = test; heat.oninput = test; $('#find').onclick = find;
  $('#clear').onclick = () => { hurt.fill(false); test(); };
  document.querySelectorAll('[data-set]').forEach((b) => { b.onclick = () => { load(...b.dataset.set.split('/').concat('37').slice(0, 3)); test(); $('#strip').scrollIntoView({ block: 'center' }); }; });

  // language
  const page = Object.entries(HI.page).map(([q, hi]) => ({ e: $(q), en: $(q).innerHTML, hi }));
  const sums = [...document.querySelectorAll('summary')], stripEn = strip.getAttribute('aria-label'), navEn = $('.lab-nav').getAttribute('aria-label');
  let need = '…';
  function setLang(hi) {
    L = hi ? HI : EN; document.documentElement.lang = hi ? 'hi' : 'en'; document.title = L.title;
    page.forEach((p) => { p.e.innerHTML = hi ? p.hi : p.en; }); $('#need').textContent = need;
    sums.forEach((e) => { e.textContent = hi ? 'उत्तर देखें' : 'Show the answer'; });
    strip.setAttribute('aria-label', hi ? 'तंतु के खंड। क्षतिग्रस्त या ठीक करने के लिए दबाइए।' : stripEn);
    $('.lab-nav').setAttribute('aria-label', hi ? 'पेज विकल्प' : navEn);
    $('#lang').textContent = L.other; $('#lang').lang = hi ? 'en' : 'hi'; $('#copy').textContent = L.copy; $('#home').href = 'index.html?lang=' + (hi ? 'hi' : 'en');
    labels(); quiet = true; say(); quiet = false; notebook(); remember();
  }
  $('#lang').onclick = () => { const hi = L === EN; setLang(hi); try { localStorage.setItem('lang', hi ? 'hi' : 'en'); } catch {} };
  let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
  const q = new URLSearchParams(location.search);
  load(q.get('fibre') || '00011000', q.get('left') || '2', q.get('temp') || '37');
  setLang((/^(hi|en)$/.test(q.get('lang') || '') ? q.get('lang') : saved) === 'hi'); test();
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    let now = null; try { now = localStorage.getItem('lang'); } catch {}
    if (now && (now === 'hi') !== (L === HI)) setLang(now === 'hi');
    test();
  });

  // the third answer comes from the model, not from typed text
  (async () => {
    for (let p = 10; p <= 60; p++) if ((await run({ T: 40, segments: segments([0, 0, 1, 1, 1, 0, 0, 0], p / 10) }, 'later')).ok) { need = (p / 10).toFixed(1) + '%'; break; }
    $('#need').textContent = need;
  })();
})();
