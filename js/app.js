(() => {
  const $ = (s) => document.querySelector(s);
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
        const hurt = k >= r.lesion && k < r.lesion + this.segs, a = X(k) + Math.max(3, gap * .06), b = X(k + 1) - Math.max(3, gap * .06);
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
  const A = new Fibre($('#cvA')), B = new Fibre($('#cvB')), C = new Fibre($('#cvC')), all = [A, B, C];

  // one shared clock
  let clock = still.matches ? 1.02 : 0, last = 0, playing = !still.matches, raf = 0;
  function wake() { if (playing && !raf && all.some((f) => f.seen)) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    const was = clock; raf = 0; if (last) clock += Math.min(60, now - last) / SLOW; last = now;
    if (clock > SHOW + REST) clock = 0; else if (B.seen && B.r) chime(B.r, was, clock);
    all.forEach((f) => f.seen && f.draw(Math.min(clock, SHOW)));
    wakeNext();
  }
  // sound: one note each time a gap on the damaged fibre fires
  let audio = null, loud = false;
  function note(hz, when = 0, len = .16) {
    if (!loud || !audio) return;
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + when;
    o.type = 'triangle'; o.frequency.value = hz; o.connect(v).connect(audio.destination);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.16, t + .008); v.gain.exponentialRampToValueAtTime(.0005, t + len);
    o.start(t); o.stop(t + len + .02);
  }
  const SCALE = [0, 2, 4, 7, 9], pitch = (k) => 220 * Math.pow(2, (SCALE[k % 5] + 12 * Math.floor(k / 5)) / 12);
  function chime(r, a, b) { for (let k = FIRST; k <= LAST; k++) if (r.fired[k] > a && r.fired[k] <= b) note(pitch(k - FIRST)); }
  $('#sound').onclick = () => {
    loud = !loud;
    if (loud && !audio) { const A = window.AudioContext || window.webkitAudioContext; if (A) audio = new A(); }
    if (audio) loud ? audio.resume() : audio.suspend();
    $('#sound').classList.toggle('on', loud); $('#sound').textContent = loud ? L.soundOn : L.soundOff;
    if (loud && !playing) note(440);
  };
  function wakeNext() { if (playing && all.some((f) => f.seen)) raf = requestAnimationFrame(tick); }
  const play = $('#play');
  function setPlay(on) { playing = on; play.textContent = on ? L.pause : L.play; if (on) wake(); else { cancelAnimationFrame(raf); raf = 0; } }
  play.onclick = () => setPlay(!playing); setPlay(playing);
  still.addEventListener?.('change', () => { if (still.matches) setPlay(false); });

  function state(el, r) {
    el.className = 'state ' + (r.ok ? 'ok' : 'lost');
    el.textContent = r.ok ? L.ok : L.lost;
  }

  // 1. warm it
  const temp = $('#temp'), stage = $('#stage'), COOL = [216, 232, 241], ROSE = [250, 214, 206], HOT = [255, 170, 128];
  const field = (T) => T < 37 ? COOL : T < 38 ? mix(COOL, ROSE, Math.min(1, (T - 37) / .5)) : mix(ROSE, HOT, Math.min(1, (T - 38) / 2));
  let sayTimer = 0;
  function setTemp() {
    const silent = !touched;
    const T = +temp.value; $('#tempOut').textContent = T.toFixed(1) + ' °C';
    temp.setAttribute('aria-valuetext', T.toFixed(1) + L.deg);
    stage.style.setProperty('--field', rgb(field(T)));
    simulate('B', { T, ...PRESET }, (r) => {
      B.set(r, PRESET.n); state($('#okB'), r);
      clearTimeout(sayTimer); sayTimer = !silent && touched && setTimeout(() => { write('#live', L.live(r.T.toFixed(1), r.ok)); }, 500);
    });
    simulate('A', { T }, (r) => { A.set(r, 0); state($('#okA'), r); });
  }
  const nudge = (d) => { temp.value = (+temp.value + d).toFixed(1); setTemp(); };
  temp.oninput = setTemp; $('#cooler').onclick = () => nudge(-.1); $('#warmer').onclick = () => nudge(.1);
  setTemp();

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
      ${[0, .1, .2, .3, .4].map((t) => `<text x="${x(t)}" y="${tall ? 244 : 236}" text-anchor="middle">${t}</text>`).join('')}<text x="546" y="${tall ? 284 : 256}" text-anchor="end">${L.axisMs}</text>
      <text x="40" y="${y(0)}" text-anchor="end">0</text><text x="40" y="${y(5) + 5}" text-anchor="end">5</text><text x="2" y="18">nA</text>
      <path d="${line(b.out)}L${x(b.out[b.out.length - 1][0])} 214L${x(b.out[0][0])} 214Z" fill="#ffbf1f" opacity=".65"/>
      <path d="${line(a.out)}" fill="none" stroke="#1c5ba6" stroke-width="2.5" stroke-dasharray="7 5"/>
      <path d="${line(b.out)}" fill="none" stroke="#11243d" stroke-width="2.5"/>
      <line x1="330" x2="366" y1="26" y2="26" stroke="#1c5ba6" stroke-width="2.5" stroke-dasharray="7 5"/><text x="374" y="31">${L.at37}</text>
      <line x1="330" x2="366" y1="50" y2="50" stroke="#11243d" stroke-width="2.5"/><text x="374" y="55">${L.at38}</text>`);
    const ch = Math.round((b.q / a.q - 1) * 100);
    settle('#inaText', '#holdLive', L.charge(L.held[hold], ch, r.ok));
  }
  function setHold() {
    const input = $('#holds input:checked'), hold = input.value;
    simulate('C', { T: 38, ...PRESET, hold: hold || null, record: 0.01 }, (r) => {
      C.set(r, PRESET.n); state($('#okC'), r);
      const em = input.closest('label').querySelector('em'); em.dataset.ok = r.ok ? 1 : ''; em.textContent = r.ok ? L.okShort : L.lostShort; em.className = r.ok ? '' : 'lost';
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
    $('#insOut').textContent = pct + '%'; ins.setAttribute('aria-valuetext', pct + L.pct);
    const s = val(c.base, k), lo = val(c.lo, k), hi = val(c.hi, k);
    settle('#spareText', '#spareLive', L.spare(pct, n, s, TOP));
    const m = matchMedia('(max-width: 51.25em)').matches, left = m ? 84 : 66, R = 884, y0 = m ? 52 : 40, y1 = m ? 570 : 340;
    $('#sparePlot').setAttribute('viewBox', m ? '0 0 900 690' : '0 0 900 400');
    const X = (q) => left + q / (D.points - 1) * (R - left), Y = (v) => y1 - (Math.max(LOW, Math.min(TOP, v)) - LOW) / (TOP - LOW) * (y1 - y0);
    const at = (p) => Math.log(p / D.min) / Math.log(D.max / D.min) * (D.points - 1);
    const L1 = (a) => a.map((v, i) => [X(i), Y(v)]), dim = [1, 2, 3].filter((j) => j !== n);
    svg($('#sparePlot'), `<rect x="${left}" y="${Y(0)}" width="${R - left}" height="${y1 - Y(0)}" fill="#a1241b" opacity=".08"/>
      ${[-5, 0, 5].map((v) => `<line x1="${left}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#11243d" stroke-width="${v ? .5 : 1.5}" opacity="${v ? .4 : 1}"/><text x="${left - 9}" y="${Y(v) + 6}" text-anchor="end">${v > 0 ? '+' + v : v}</text>`).join('')}
      <text x="${R - 6}" y="${y1 - (m ? 16 : 10)}" text-anchor="end">${L.fails}</text>
      ${(m ? [.3, 1, 2, 5, 10] : [.3, .5, 1, 2, 5, 10]).map((p) => `<text x="${X(at(p))}" y="${y1 + (m ? 40 : 22)}" text-anchor="${p === 10 ? 'end' : 'middle'}">${p}%</text>`).join('')}
      <text x="${(left + R) / 2}" y="${y1 + (m ? 92 : 48)}" text-anchor="middle">${L.axisIns}</text>
      <path d="${path(L1(c.hi))}${path(L1(c.lo).reverse()).replace('M', 'L')}Z" fill="#ffbf1f" opacity=".45"/>
      ${dim.map((j) => `<path d="${path(L1(D.fibre10[j].base))}" fill="none" stroke="#1c5ba6" stroke-width="2" opacity=".45"/>`).join('')}
      <path d="${path(L1(c.base))}" fill="none" stroke="#11243d" stroke-width="4"/>
      <line x1="${X(k)}" x2="${X(k)}" y1="${y0}" y2="${y1}" stroke="#11243d" stroke-dasharray="3 5"/>
      <text x="${left - (m ? 74 : 58)}" y="${m ? 30 : 20}">${L.axisSpare}</text>${dim.map((j) => { const a = D.fibre10[j].base, i = a.findIndex((v) => v >= (j < n ? 3 : -3)); return `<text x="${X(i) + (j < n ? -10 : 12)}" y="${Y(a[i])}" text-anchor="${j < n ? 'end' : 'start'}" class="tag">${L.seg(j)}</text>`; }).join('')}
      <circle cx="${X(k)}" cy="${Y(s)}" r="${m ? 15 : 11}" fill="#ffbf1f" stroke="#11243d" stroke-width="4"/>`);
    $('#spareCap').textContent = L.cap();
  }
  $('#segs').onchange = setSpare; ins.oninput = setSpare; addEventListener('resize', () => hush(() => { setSpare(); if (base) setHold(); })); setSpare();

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
    $('#btempOut').textContent = T.toFixed(1) + ' °C'; bt.setAttribute('aria-valuetext', T.toFixed(1) + L.deg);
    bits.forEach((i) => mark(i, m, wild)); settle('#burstText', '#burstLive', L.burst(T.toFixed(1), hz, n, gate, wild));
  }
  $('#burst').onclick = () => {
    setBurst(); clearTimeout(later['#burstLive']); const { hz, T, m, n, gate, wild } = burstNow(), gap = { 10: 420, 50: 340, 100: 260, 150: 200, 200: 150 }[hz];
    ['#dSent', '#dGood', '#dBad'].forEach((id) => dots(id).forEach((d) => { d.className = 'wait'; }));
    bits.forEach((i) => sending.push(setTimeout(() => { mark(i, m, wild); if (wild) note(300 + 60 * (i % 3), 0, .06); else if (m >> i & 1) note(523, 0, .12); else note(110, 0, .09); }, 60 + i * gap)));
    write('#burstText', ''); write('#burstLive', ''); sending.push(setTimeout(() => { const t = L.burst(T.toFixed(1), hz, n, gate, wild); write('#burstText', t); write('#burstLive', t); }, 200 + 9 * gap));
  };
  $('#rates').onchange = setBurst; $('#reset').onchange = setBurst; bt.oninput = setBurst; setBurst();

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
    $('#ptempOut').textContent = T.toFixed(1) + ' °C'; pt.setAttribute('aria-valuetext', T.toFixed(1) + L.deg);
    paint($('#picB'), (i) => f[i] <= T);
    settle('#picText', '#picLive', L.picture(T.toFixed(1), PIC.share(f, T) < 1 ? Math.min(99, Math.round(PIC.share(f, T) * 100)) : 100));
  }
  $('#levels').onchange = setPicture; pt.oninput = setPicture; setPicture();

  // language
  const page = window.HI.page.map(([q, hi]) => { const e = $(q); return { e, en: e.innerHTML, hi }; });
  const ariaEn = {}, named = (k) => k === 'tools' ? $('.tools') : $('#' + k);
  Object.keys(window.HI.say.aria).forEach((k) => { ariaEn[k] = named(k).getAttribute('aria-label'); });
  function setLang(hi) {
    L = hi ? window.HI.say : EN; document.documentElement.lang = hi ? 'hi' : 'en'; document.title = L.title;
    page.forEach((p) => { p.e.innerHTML = hi ? p.hi : p.en; });
    Object.keys(ariaEn).forEach((k) => named(k).setAttribute('aria-label', hi ? window.HI.say.aria[k] : ariaEn[k]));
    document.querySelectorAll('[data-c]').forEach((e) => { e.textContent = D[e.dataset.c]; });
    $('#lang').textContent = hi ? 'English' : 'हिन्दी'; $('#lang').lang = hi ? 'en' : 'hi';
    $('#sound').textContent = loud ? L.soundOn : L.soundOff; play.textContent = playing ? L.pause : L.play;
    const heads = [...document.querySelectorAll('.sure th')].map((e) => e.textContent);
    document.querySelectorAll('.sure td').forEach((e, i) => { e.dataset.l = heads[i % 2]; });
    document.querySelectorAll('#holds em').forEach((e) => { if (e.textContent) e.textContent = e.dataset.ok ? L.okShort : L.lostShort; });
    [sayTimer, ...Object.values(later)].forEach(clearTimeout); ['#live', '#spareLive', '#burstLive', '#picLive', '#holdLive'].forEach((id) => write(id, ''));
    hush(() => { setTemp(); if (base) setHold(); setSpare(); setBurst(); setPicture(); });
    try { localStorage.setItem('lang', hi ? 'hi' : 'en'); } catch {}
  }
  let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
  $('#lang').onclick = () => {
    const hi = L === EN; setLang(hi);
    try { history.replaceState(null, '', location.pathname + (hi ? '?lang=hi' : '') + (location.hash === '#hi' ? '' : location.hash)); } catch {}
  };
  addEventListener('hashchange', () => { if (location.hash === '#hi' && L === EN) setLang(true); });
  const asked = (/[?&]lang=(hi|en)\b/.exec(location.search) || [])[1] || (location.hash === '#hi' ? 'hi' : null);
  setLang((asked || saved) === 'hi');

  // controls restored by the browser (Back button), and printing
  addEventListener('pageshow', (e) => {
    let now = null; try { now = localStorage.getItem('lang'); } catch {}
    if (e.persisted && now && (now === 'hi') !== (L !== EN)) setLang(now === 'hi');
  });
  addEventListener('pageshow', () => hush(() => { setTemp(); if (base) setHold(); setSpare(); setBurst(); setPicture(); }));
  const more = $('#evidence'); let wasOpen = false;
  addEventListener('beforeprint', () => { wasOpen = more.open; more.open = true; setBurst(); });
  addEventListener('afterprint', () => { more.open = wasOpen; });
})();
