// Shared by every page: language, simulation queue, fibre drawing, sound, storage.
window.App = (() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const PRESET = { f: 0.0194, n: 2 };
  const FIRST = 8, LAST = 22, SLOW = 2000, SHOW = 2.1, REST = 0.35;
  const EN = {
    deg: ' degrees Celsius', pct: ' percent',
    pause: 'Pause', play: 'Play', soundOn: 'Turn sound off', soundOff: 'Turn sound on',
    ok: 'Signal gets through', lost: 'Signal lost', okShort: 'gets through', lostShort: 'lost',
    live: (T, ok) => `${T} degrees. Damaged fibre: ${ok ? 'signal gets through' : 'signal lost'}.`,
    held: { '': 'With nothing held', m: 'With the opening gate held', h: 'With the shutting gate held', k: 'With the potassium gate held' },
    charge: (held, ch, ok) => `${held}, the surge carries ${ch < 0 ? `${-ch}% less` : ch > 0 ? `${ch}% more` : 'about the same'} charge ${ch ? 'than' : 'as'} at 37 °C, and the signal ${ok ? 'gets through' : 'is lost'}.`,
    axisMs: 'milliseconds after firing', at37: 'at 37 °C', at38: 'now, at 38 °C',
    burst: (T, hz, n, gate, wild) => wild ? `With the potassium gate reset, at ${T} °C and ${hz} signals a second the fibres fire by themselves. Arrivals cannot be counted.`
      : `${{ '': '', h: 'With the shutting gate reset, at', k: 'With the potassium gate reset, at' }[gate] || 'At'} ${T} °C and ${hz} signals a second, ${n === 10 ? 'all 10' : n === 0 ? 'none of the 10' : `${n} of 10`} get${n === 1 ? 's' : ''} through the damaged fibre.`,
    spare: (pct, n, s, top) => `With ${pct}% of the insulation left on ${n === 1 ? 'one damaged segment' : `${n === 2 ? 'two' : 'three'} damaged segments`}, ${s >= top ? 'the signal still gets through at 46 °C' : s < 0 ? 'the signal already fails at 37 °C' : `the fibre has ${s.toFixed(1)} degrees to spare`}.`,
    picture: (T, pct) => `At ${T} °C, ${pct}% of the fibres get their signal through.`,
    fails: 'fails at or below 37 °C', axisIns: 'insulation left, compared with a healthy segment',
    cap: () => `Yellow band: the range across five sets of assumptions. The chart stops at 9 degrees to spare and 7 below.`,
    axisSpare: 'Degrees to spare', seg: (j) => `${j} damaged`,
    title: document.title,
  };
  let L = EN;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // write a live region only when it changes, and only once the person stops moving a slider
  const later = {};
  let touched = false;
  const hush = (f) => { const was = touched; touched = false; f(); touched = was; };
  ['input', 'change', 'click'].forEach((e) => document.addEventListener(e, () => { touched = true; }, true));
  function write(id, text) { if ($(id).textContent !== text) $(id).textContent = text; }
  function settle(id, live, text) { write(id, text); if (!touched) return; clearTimeout(later[live]); later[live] = setTimeout(() => write(live, text), 600); }

  // simulation queue: newest request per view wins
  const cache = new Map(), waiting = new Map();
  let worker = null, busy = null;
  try { worker = new Worker('js/worker.js'); } catch { worker = null; }
  if (worker) {
    worker.onmessage = (e) => finish(e.data.key, e.data.r);
    worker.onerror = (e) => { e.preventDefault(); worker = null; const b = busy; busy = null; if (b) waiting.set(b.slot, waiting.get(b.slot) || b); pump(); };
  }
  function finish(key, r) {
    if (cache.size > 160) cache.delete(cache.keys().next().value);
    cache.set(key, r);
    const b = busy; busy = null;
    if (b) b.done(r);
    pump();
  }
  function pump() {
    if (busy || !waiting.size) return;
    const [slot, job] = waiting.entries().next().value;
    waiting.delete(slot); busy = job;
    if (worker) worker.postMessage({ key: job.key, o: job.o });
    else setTimeout(() => finish(job.key, Axon.run(job.o)));
  }
  function simulate(slot, o, done) {
    const full = { tstop: 4, record: 0.02, ...o }, key = JSON.stringify(full);
    if (cache.has(key)) { waiting.delete(slot); if (busy && busy.slot === slot) busy.done = () => {}; return done(cache.get(key)); }
    waiting.set(slot, { slot, key, o: full, done }); pump();
  }

  const run = (o, slot = {}) => new Promise((done) => simulate(slot, o, done));

  // drawing
  const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
  const rgb = (c) => `rgb(${c})`;
  const REST_C = [178, 199, 212], FIRE_C = [255, 191, 31];
  // highest voltage each gap has reached so far
  function trail(r) {
    const M = new Float32Array(r.V);
    for (let i = r.nodes; i < M.length; i++) M[i] = Math.max(M[i], M[i - r.nodes]);
    return M;
  }
  class Fibre {
    constructor(canvas) {
      this.cv = canvas; this.g = canvas.getContext('2d'); this.r = null; this.seen = false;
      new ResizeObserver(() => { this.size(); this.draw(clock); }).observe(canvas);
      new IntersectionObserver((e) => { this.seen = e[0].isIntersecting; if (this.seen) this.draw(Math.min(clock, SHOW)); wake(); }).observe(canvas);
    }
    size() {
      const d = Math.min(devicePixelRatio || 1, 2), b = this.cv.getBoundingClientRect();
      this.w = b.width; this.h = b.height; this.cv.width = b.width * d; this.cv.height = b.height * d; this.d = d;
    }
    set(r, segs) { this.r = r; this.segs = segs; this.trail = trail(r); this.draw(clock); }
    at(k, t) {
      const { V, frames, step, nodes } = this.r, x = Math.min(t / step, frames - 1.001), i = Math.floor(x), u = x - i;
      return V[i * nodes + k] * (1 - u) + V[(i + 1) * nodes + k] * u;
    }
    draw(t) {
      const { g, w, h, r } = this; if (!r || !w) return;
      g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, w, h);
      const first = w < 600 ? 11 : FIRST, last = w < 600 ? 20 : LAST, gap = w / (last - first), X = (k) => (k - first) * gap;
      const tube = Math.min(h * .17, 26), y = h - tube * 1.35, top = h * .06, room = y - tube * 1.25 - top;
      const level = (k) => Math.max(0, (this.at(k, t) + 82) / 118);
      const wave = (x) => { const k = Math.max(0, Math.min(29.999, x / gap + first)), i = Math.floor(k); return level(i) + (level(i + 1) - level(i)) * (k - i); };

      const fr = Math.min(r.frames - 1, Math.round(t / r.step)) * r.nodes, high = (k) => Math.max(0, (this.trail[fr + k] + 82) / 118);
      g.beginPath(); g.moveTo(0, y - tube * 1.25);
      for (let x = 0; x <= w; x += 3) { const k = Math.min(29.999, x / gap + first), i = Math.floor(k); g.lineTo(x, y - tube * 1.25 - (high(i) + (high(i + 1) - high(i)) * (k - i)) * room); }
      g.lineTo(w, y - tube * 1.25); g.closePath(); g.fillStyle = 'rgba(17,36,61,.11)'; g.fill();

      // voltage along the fibre
      g.beginPath(); g.moveTo(0, y - tube * 1.25);
      const pts = [];
      for (let x = 0; x <= w; x += 3) pts.push([x, y - tube * 1.25 - wave(x) * room]);
      pts.forEach((p) => g.lineTo(...p)); g.lineTo(w, y - tube * 1.25); g.closePath();
      g.fillStyle = 'rgba(255,191,31,.8)'; g.fill();
      g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
      g.strokeStyle = '#11243d'; g.lineWidth = 2; g.stroke();

      // axon core
      const core = tube * .42;
      for (let x = 0; x < w; x += 3) { g.fillStyle = rgb(mix(REST_C, FIRE_C, Math.min(1, wave(x) * 1.15))); g.fillRect(x, y - core, 3.5, core * 2); }

      // myelin
      for (let k = first; k < last; k++) {
        const hurt = Array.isArray(this.segs) ? this.segs.includes(k) : k >= r.lesion && k < r.lesion + this.segs, a = X(k) + Math.max(3, gap * .06), b = X(k + 1) - Math.max(3, gap * .06);
        if (!hurt) {
          for (const s of [-1, 1]) for (let j = 0; j < 5; j++) {
            const inset = j * gap * .012, yy = y + s * (core + 1.5 + j * (tube - core) / 5);
            g.strokeStyle = '#1c5ba6'; g.lineWidth = (tube - core) / 5 * .74; g.lineCap = 'round';
            g.beginPath(); g.moveTo(a + inset, yy); g.lineTo(b - inset, yy); g.stroke();
          }
        } else {
          g.strokeStyle = '#7d3c8c'; g.lineWidth = 1.8; g.lineCap = 'round';
          for (const s of [-1, 1]) for (let q = 0; q < 6; q++) {
            const x0 = a + (b - a) * (q + .12 + .05 * ((q * 7 + k) % 3)) / 6, x1 = x0 + (b - a) * .095;
            g.beginPath(); g.moveTo(x0, y + s * (core + 2.5)); g.lineTo(x1, y + s * (core + 2.5 + ((q + k) % 3) * 1.6)); g.stroke();
          }
        }
      }
      // sodium burst at each gap
      const { I, nodes, frames, step } = r, fi = Math.min(frames - 1, Math.round(t / step));
      for (let k = first; k <= last; k++) {
        const s = Math.min(1, I[fi * nodes + k] / 0.018); if (s < .05) continue;
        g.beginPath(); g.arc(X(k), y, core + s * tube * .75, 0, 7); g.strokeStyle = `rgba(17,36,61,${.25 + s * .75})`; g.lineWidth = 1 + 2.5 * s; g.stroke();
      }
    }
  }
  const all = [];
  const fibre = (canvas) => { const f = new Fibre(canvas); all.push(f); return f; };

  // one shared clock
  let clock = still.matches ? 1.02 : 0, last = 0, playing = !still.matches, raf = 0;
  function wake() { if (playing && !raf && all.some((f) => f.seen)) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    const was = clock; raf = 0; if (last) clock += Math.min(60, now - last) / SLOW; last = now;
    if (clock > SHOW + REST) clock = 0; else { const s = all.find((f) => f.sings && f.seen && f.r); if (s) chime(s.r, was, clock); }
    all.forEach((f) => f.seen && f.draw(Math.min(clock, SHOW)));
    wakeNext();
  }
  // sound: one note each time a gap on the damaged fibre fires. Where there is a sound button it starts on, but a
  // browser only allows audio once the visitor has clicked, tapped or pressed a key, so nothing is made before that.
  let audio = null, loud = false, cut = false;
  const sounding = new Set();
  const silence = () => { sounding.forEach((o) => o.stop()); sounding.clear(); };
  function note(hz, when = 0, len = .16) {
    if (!loud || !audio || cut || document.hidden) return;
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + when;
    o.type = 'triangle'; o.frequency.value = hz; o.connect(v).connect(audio.destination);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.16, t + .008); v.gain.exponentialRampToValueAtTime(.0005, t + len);
    o.start(t); o.stop(t + len + .02); sounding.add(o); o.onended = () => sounding.delete(o);
  }
  const SCALE = [0, 2, 4, 7, 9], pitch = (k) => 220 * Math.pow(2, (SCALE[k % 5] + 12 * Math.floor(k / 5)) / 12);
  function chime(r, a, b) { for (let k = FIRST; k <= LAST; k++) if (r.fired[k] > a && r.fired[k] <= b) note(pitch(k - FIRST)); }
  // keep the address, so a skip never changes the open experiment, lesson or puzzle
  $('.skip').onclick = (e) => { e.preventDefault(); $('#main').focus(); };
  const soundButton = $('#sound');
  const label = () => { soundButton.classList.toggle('on', loud); soundButton.textContent = loud ? L.soundOn : L.soundOff; };
  function unlock() {
    if (!loud || (navigator.userActivation && !navigator.userActivation.isActive)) return;
    if (!audio) { const A = window.AudioContext || window.webkitAudioContext; if (A) audio = new A(); }
    if (audio && audio.state !== 'running') audio.resume().catch(() => {});
  }
  function quiet() { silence(); if (audio) audio.suspend().catch(() => {}); }
  if (soundButton) {
    soundButton.onclick = () => {
      loud = !loud; store.set('sound', loud);
      if (loud) unlock(); else quiet();
      label();
      if (loud && !playing) note(440);
    };
    // any first gesture starts the audio, except one on the sound button: that press is turning it off
    ['pointerup', 'touchend', 'click', 'keydown'].forEach((type) => document.addEventListener(type, (e) => {
      if (type === 'click') cut = false;
      if (e.key !== 'Escape' && !(e.target.closest && e.target.closest('#sound'))) unlock();
    }, true));
    document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); else if (audio) unlock(); });
  }
  function wakeNext() { if (playing && all.some((f) => f.seen)) raf = requestAnimationFrame(tick); }
  const plays = $$('[data-play]');
  function setPlay(on) { playing = on; plays.forEach((b) => { b.textContent = on ? L.pause : L.play; }); if (on) wake(); else { cancelAnimationFrame(raf); raf = 0; } }
  plays.forEach((b) => { b.onclick = () => { setPlay(!playing); if (!playing) { cut = true; silence(); } }; }); setPlay(playing);
  still.addEventListener?.('change', () => { if (still.matches) setPlay(false); });

  function state(el, r) {
    el.className = 'state ' + (r.ok ? 'ok' : 'lost');
    el.textContent = r.ok ? L.ok : L.lost;
  }
  const COOL = [216, 232, 241], ROSE = [250, 214, 206], HOT = [255, 170, 128];
  const field = (T) => rgb(T < 37 ? COOL : T < 38 ? mix(COOL, ROSE, Math.min(1, (T - 37) / .5)) : mix(ROSE, HOT, Math.min(1, (T - 38) / 2)));

  // kept on this device only; a blocked or broken store just means nothing is remembered
  const store = {
    get(k, or) { try { const v = JSON.parse(localStorage.getItem('hd-' + k)); return v === null ? or : v; } catch { return or; } },
    set(k, v) { try { localStorage.setItem('hd-' + k, JSON.stringify(v)); } catch {} },
  };

  // the saved sound choice wins; without one it is on, unless the visitor asks for reduced motion
  if (soundButton) {
    const choice = store.get('sound', null);
    loud = typeof choice === 'boolean' ? choice : !still.matches; label();
    // a page brought back by Back, or open in another tab, follows a choice made elsewhere
    const follow = () => { const v = store.get('sound', null); if (typeof v !== 'boolean' || v === loud) return; loud = v; if (!loud) quiet(); label(); };
    addEventListener('pageshow', (e) => { if (e.persisted) follow(); }); addEventListener('storage', follow);
  }

  // language: [data-t] holds English in the page and Hindi in a dictionary; [data-ta] does the same for aria-label
  const words = {}, texts = [], arias = [], hooks = [];
  let ready = false;
  function translate(dict) {
    Object.assign(words, dict);
    $$('[data-t]').forEach((e) => { if (dict[e.dataset.t] !== undefined && !texts.some((t) => t.e === e)) texts.push({ e, en: e.innerHTML, hi: dict[e.dataset.t] }); });
    $$('[data-ta]').forEach((e) => { if (dict[e.dataset.ta] !== undefined && !arias.some((t) => t.e === e)) arias.push({ e, en: e.getAttribute('aria-label'), hi: dict[e.dataset.ta] }); });
    if (dict.title) titleHi = dict.title;
  }
  const SHELL = {
    skip: 'मुख्य सामग्री पर जाएँ', brand: 'आधी डिग्री', menu: 'मुख्य मेनू',
    navHome: 'होम', navExp: 'प्रयोग', navLab: 'तंत्रिका लैब', navChal: 'चुनौतियाँ', navLearn: 'सीखें', navEv: 'प्रमाण', navCls: 'कक्षा',
    footNote: 'यह एक तंत्रिका तंतु का मॉडल है, चिकित्सा सलाह नहीं। अगर गर्मी का आप पर असर होता है, तो <a href="https://mstrust.org.uk/node/870">MS Trust की मार्गदर्शिका</a> (अंग्रेज़ी में) पढ़ें या अपने डॉक्टर या MS टीम से पूछें।',
    footReport: 'शोध रिपोर्ट (PDF, अंग्रेज़ी में)', footCode: 'कोड और डेटा',
  };
  const titleEn = document.title; let titleHi = titleEn;
  function links() {
    $$('a[href]').forEach((a) => {
      const m = /^((?:index|experiments|lab|challenges|learn|evidence|classroom)\.html)(\?[^#]*)?(#.*)?$/.exec(a.getAttribute('href')); if (!m) return;
      const q = new URLSearchParams(m[2] || ''); if (L === EN) q.delete('lang'); else q.set('lang', 'hi');
      a.setAttribute('href', m[1] + (q.toString() ? '?' + q : '') + (m[3] || ''));
    });
  }
  function setLang(hi) {
    L = hi && window.HI ? { ...EN, ...window.HI.say } : EN; document.documentElement.lang = hi ? 'hi' : 'en'; document.title = hi ? titleHi : titleEn;
    texts.forEach((t) => { t.e.innerHTML = hi ? t.hi : t.en; });
    arias.forEach((t) => t.e.setAttribute('aria-label', hi ? t.hi : t.en));
    if (window.CURVES) $$('[data-c]').forEach((e) => { e.textContent = window.CURVES[e.dataset.c]; });
    const b = $('#lang'); b.textContent = hi ? 'English' : 'हिन्दी'; b.lang = hi ? 'en' : 'hi';
    if (soundButton) soundButton.textContent = loud ? L.soundOn : L.soundOff;
    plays.forEach((p) => { p.textContent = playing ? L.pause : L.play; });
    Object.values(later).forEach(clearTimeout); $$('.sr[aria-live]').forEach((e) => { e.textContent = ''; });
    hush(() => hooks.forEach((f) => f(hi)));
    links();
  }
  const remember = (hi) => { try { localStorage.setItem('lang', hi ? 'hi' : 'en'); } catch {} };
  const recall = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
  $('#lang').onclick = () => {
    const hi = L === EN; remember(hi); setLang(hi);
    const q = new URLSearchParams(location.search); hi ? q.set('lang', 'hi') : q.delete('lang');
    try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + (location.hash === '#hi' ? '' : location.hash)); } catch {}
  };
  addEventListener('hashchange', () => { if (location.hash === '#hi' && L === EN) setLang(true); });
  // each page calls start() once, after its own setup
  function start(dict = {}) {
    translate(SHELL); translate(dict);
    if (window.HI) {
      window.HI.page.forEach(([q, hi]) => { const e = $(q); if (e) texts.push({ e, en: e.innerHTML, hi }); });
      Object.entries(window.HI.say.aria).forEach(([id, hi]) => { const e = document.getElementById(id); if (e) arias.push({ e, en: e.getAttribute('aria-label'), hi }); });
    }
    const asked = (/[?&]lang=(hi|en)\b/.exec(location.search) || [])[1] || (location.hash === '#hi' ? 'hi' : null);
    const back = (performance.getEntriesByType('navigation')[0] || {}).type === 'back_forward', want = back && recall() || asked || recall();
    if (asked && !back) remember(asked === 'hi');
    ready = true; setLang(want === 'hi');
  }
  addEventListener('pageshow', (e) => {
    if (!ready) return; const now = recall();
    if (e.persisted && now && (now === 'hi') !== (L !== EN)) setLang(now === 'hi'); else hush(() => hooks.forEach((f) => f(L !== EN)));
  });

  // the site still opens without a connection after the first visit
  if ('serviceWorker' in navigator && isSecureContext) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

  return { $, $$, PRESET, get L() { return L; }, get hi() { return L !== EN; }, get touched() { return touched; }, get clock() { return clock; },
    simulate, run, waiting, fibre, state, field, mix, rgb, note, setPlay, write, settle, later, hush, store, onLang: (f) => hooks.push(f), links, start, still };
})();
