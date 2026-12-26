(() => {
  // insulation is in percent of a healthy segment; segment 1 on the page is segment 11 of the fibre
  const PUZZLES = [
    { id: 'first-repair', kind: 'repair', T: 39, base: { 4: 2, 5: 2 }, min: 1 },
    { id: 'two-or-four', kind: 'predict', T: 39, fibres: [{ 4: 2, 5: 2 }, { 2: 2, 4: 2, 6: 2, 8: 2 }], answer: 1, fails: [37.9, 40.6] },
    { id: 'one-cut', kind: 'repair', T: 39, base: { 3: 2.5, 4: 2.5, 5: 2.5, 6: 2.5 }, min: 1 },
    { id: 'which-gate', kind: 'gate', T: 39, base: { 3: 2.5, 4: 2.5, 5: 2.5 }, answer: 'h' },
    { id: 'short-or-long', kind: 'predict', T: 39, fibres: [{ 4: 2, 5: 2 }, { 4: 3, 5: 3, 6: 3 }], answer: 1, fails: [37.9, 40.5] },
    { id: 'share-out', kind: 'share', T: 38.5, base: { 2: 1.4, 3: 1.4, 6: 1.4 }, pieces: 4, size: .4, lone: 6 },
    { id: 'eight-in-a-row', kind: 'repair', T: 37, base: { 1: 2.5, 2: 2.5, 3: 2.5, 4: 2.5, 5: 2.5, 6: 2.5, 7: 2.5, 8: 2.5 }, min: 2 },
    { id: 'just-right', kind: 'design', T: 40, hot: 42, free: [2, 3, 4, 5, 6, 7], left: 2 },
    { id: 'thin-ends', kind: 'repair', T: 38.6, base: { 1: 1.2, 3: 2.5, 4: 2.5, 5: 2.5, 6: 2.5, 8: 1.2 }, min: 2, trap: [1, 8] },
  ];
  const OFF = 10;

  // what each segment has left after the person's change; c is a list of segments, pieces per segment, or a gate
  function left(p, c) {
    if (p.kind === 'repair') return Object.fromEntries(Object.entries(p.base).filter(([s]) => !c.includes(+s)));
    if (p.kind === 'design') return Object.fromEntries(c.map((s) => [s, p.left]));
    if (p.kind === 'share') return Object.fromEntries(Object.entries(p.base).map(([s, v]) => [s, +(v + p.size * (c[s] || 0)).toFixed(2)]));
    return p.base;
  }
  const inside = (o) => Object.fromEntries(Object.entries(o).map(([s, v]) => [+s + OFF, v / 100]));
  // the simulations that settle a try
  function tries(p, c) {
    if (p.kind === 'predict') return p.fibres.map((f) => ({ T: p.T, segments: inside(f) }));
    const segments = inside(left(p, c));
    if (p.kind === 'design') return [{ T: p.T, segments }, { T: p.hot, segments }];
    return [p.kind === 'gate' ? { T: p.T, segments, hold: c } : { T: p.T, segments }];
  }
  function solved(p, c, ok) {
    if (p.kind === 'predict') return ok[c] && !ok[1 - c];
    if (p.kind === 'design') return ok[0] && !ok[1];
    return ok[0];
  }
  // longest run of damaged neighbours
  const stretch = (o) => { let top = 0, n = 0; for (let s = 1; s <= 8; s++) { n = s in o ? n + 1 : 0; top = Math.max(top, n); } return top; };
  // the segment the signal could not cross: the last gap that fired sits just before it
  const stop = (r) => { let k = 0; while (k < r.fired.length && r.fired[k] >= 0) k++; return k - 1 - OFF; };

  if (typeof module !== 'undefined' && module.exports) { module.exports = { PUZZLES, left, tries, solved, stretch, stop }; return; }

  const { $, $$, store } = App;
  const EN = {
    p: {
      'first-repair': ['The first repair', 'At 39 °C the signal is lost in this fibre. Repair as few damaged segments as you can so that it gets through.', 'Press a damaged segment to give it full insulation. What happens if the two are no longer side by side?', 'With 2% of its insulation, one damaged segment on its own is easy to cross in this model. Two side by side are not.'],
      'two-or-four': ['Two or four?', 'Every damaged segment here has 2% of its insulation. Which fibre keeps working to a higher temperature?', 'Do not count the damaged segments. Look at which ones touch.', 'Damage side by side is worse than damage spread out. Fibre A fails at about 37.9 °C. Fibre B has twice as many damaged segments, and lasts to about 40.6 °C.'],
      'one-cut': ['One good cut', 'Four damaged segments sit in a row, and the signal is lost at 39 °C. Repair as few as you can so that it gets through.', 'One repair can turn a long damaged stretch into two shorter ones. Where would you put it?', 'Where you repair matters. A repair in the middle breaks up the stretch. A repair at either end leaves three damaged segments in a row, and the signal is still lost.'],
      'which-gate': ['Which gate?', 'Heat speeds up all three kinds of gate, and at 39 °C this fibre loses its signal. Slow one gate back to its 37 °C speed so that the signal gets through.', 'Each gap needs a surge of sodium that lasts long enough to charge the next stretch. Which gate ends the surge?', 'The gate that shuts sodium channels is the one that matters here. In the heat it shuts sooner and cuts the surge short. You can only hold a gate like this in a model.'],
      'short-or-long': ['Short or long?', 'Fibre A has two damaged segments with 2% of their insulation. Fibre B has three with 3%. Which one keeps working to a higher temperature?', 'Two things matter: how long the damaged stretch is, and how thin its insulation is.', 'A longer stretch is not always worse. Fibre A fails at about 37.9 °C and fibre B at about 40.5 °C. A little more insulation made up for one more damaged segment.'],
      'share-out': ['Share it out', 'You have four pieces of insulation, and each adds 0.4%. Share them among the damaged segments so that the signal gets through at 38.5 °C.', 'One of these segments stands alone. Does it need your help?', 'The lone segment can manage with what it has. The two neighbours are the hard part, and both of them need some of the extra insulation.'],
      'eight-in-a-row': ['Eight in a row', 'All eight segments are damaged, and the signal is lost even at 37 °C. Repair as few as you can so that it gets through.', 'It can be done with two repairs. Try to leave no long stretch anywhere.', 'Two repairs in the right places are enough, and six damaged segments can stay. Any other two repairs fail. Only this pair leaves no stretch longer than two.'],
      'just-right': ['Just right', 'Build a fibre that works at 40 °C and fails at 42 °C. Each segment you damage keeps 2% of its insulation.', 'Two damaged neighbours already fail at 40 °C. Two that do not touch still work at 42 °C. Try something between.', 'Three damaged segments with one healthy segment between each fail between 40 and 42 °C. Of the 64 fibres you could build here, only two do that, and they have the same pattern.'],
      'thin-ends': ['The thin ends', 'The two end segments have the least insulation. The signal is lost at 38.6 °C. Repair as few as you can so that it gets through.', 'The thinnest segments stand alone. The four in the middle do not. Look at how soon they follow segment 1, too.', 'Repairing the two thinnest segments does not work here. Every answer does two jobs: it breaks up the long stretch in the middle, and it repairs segment 1 or 3, so that a very thin segment is not followed so soon by another damaged one. Even that is not always enough: repairing 1 and 4, or 3 and 4, still fails.'],
    },
    open: (n, name, done) => `Puzzle ${n}: ${name}, ${done ? 'solved' : 'not solved yet'}`,
    count: (a, b) => a === b ? `All ${b} solved.` : `${a} of ${b} solved.`,
    done: 'Solved', todo: 'Not solved yet', reps: (n) => n === 1 ? '1 repair' : `${n} repairs`,
    best: (n, min) => `Your best: ${n === 1 ? '1 repair' : `${n} repairs`}. ${n <= min ? 'That is the fewest possible.' : 'It can be done with fewer.'}`,
    at: (T) => `Fibre at ${T} °C`, fib: (i, d) => `Fibre ${'AB'[i]}: ${d}`, desc: (n, together) => `${['', 'one', 'two', 'three', 'four'][n]} damaged, ${together ? 'side by side' : 'spread out'}`,
    ins: (o) => { const v = Object.values(o); return !v.length ? 'No segment is damaged.' : new Set(v).size === 1 ? `Insulation left on damaged segments: ${v[0]}%.` : `Insulation left: ${Object.entries(o).map(([s, x]) => `segment ${s}, ${x}%`).join('; ')}.`; },
    fix: (s, v) => `${s}, ${v}% insulation left: repair this segment`, hurt: (s) => `${s}: damage this segment`, segs: 'Segments you can change',
    how: { repair: 'Press a segment to repair it. Press again to undo.', design: 'Press a segment to damage it. Press again to undo.' },
    used: (n) => `Repairs: ${n}`, made: (n) => `Damaged segments: ${n}`,
    pieces: (n) => `Pieces left: ${n}`, seg: (s) => `Segment ${s}`, more: (s) => `Add a piece to segment ${s}`, less: (s) => `Take a piece from segment ${s}`,
    gates: ['The gate that opens sodium channels', 'The gate that shuts sodium channels', 'The slow potassium gate'], gateQ: 'Slow to its 37 °C speed', pickQ: 'Which one lasts to a higher temperature?', fibre: (i) => `Fibre ${'AB'[i]}`,
    send: 'Send the signal', both: 'Run both fibres', test: 'Test at both temperatures', busy: 'Sending…', choose: 'Choose one first.', again: 'Start again', hint: 'Show a hint', unhint: 'Hide the hint',
    next: 'Next puzzle', cv: (i, T) => `Signal in fibre ${i ? '2' : '1'} at ${T} degrees`,
    through: (T) => `The signal gets through at ${T} °C.`, died: (T, s) => `The signal is lost at ${T} °C. ${s < 1 ? 'It faded before the first damaged segment.' : s > 8 ? 'It faded past the last damaged segment.' : `It could not get across segment ${s}.`}`,
    min: 'You used the fewest repairs possible.', fewer: (n) => `You used ${n} repairs. It can be done with fewer.`,
    row: (n) => n < 2 ? 'No two damaged segments touch, but segment 1 is very thin. With segment 3 damaged so close behind it, the signal cannot get past the two together.' : `There are still ${n} damaged segments in a row, so the gaps between them get a weak push and must feed another leaky segment.`,
    close: 'No long stretch is left, but it is still too much at this temperature. Which segments you repair matters, not only how many.', over: ['All nine solved', 'Where the damage sits matters as much as how much there is. And in the heat, one gate decides.'], skip: 'Skip this puzzle',
    clear: (n) => n === 0 ? 'Every segment is healthy.' : n === 1 ? 'No two damaged segments touch, so each gap has only one leaky segment to deal with.' : `The longest damaged stretch is now ${n} segments, which it can cross at this temperature.`,
    gate: { m: 'Slowing the opening gate does not help. The shutting gate is still fast, so the surge still ends early.', h: 'The sodium channels stay open a little longer, so the surge lasts long enough to charge the next stretch.', k: 'The potassium gate is slow, and it makes almost no difference to a single signal.' },
    right: (i, T) => [`Yes, fibre ${'AB'[i]}.`, `At ${T} °C it still works, and fibre ${'AB'[1 - i]} has already lost its signal.`], wrong: (i, T) => ['No, the other one.', `At ${T} °C fibre ${'AB'[i]} has already lost its signal, and fibre ${'AB'[1 - i]} still works.`],
    share: (a, b, spent) => `The two neighbours now have ${a}% and ${b}%. ${spent ? 'You also gave insulation to the lone segment, which can manage without it.' : ''}`, unused: 'You still have pieces to give.',
    weak: (T) => [`The signal is already lost at ${T} °C.`, 'There is too much damage, or too much of it side by side.'], strong: (T) => [`The signal still gets through at ${T} °C.`, 'The fibre copes too well. Add some damage.'], justR: (T, H) => `It works at ${T} °C and fails at ${H} °C.`,
    cleared: 'Your progress is cleared.',
  };
  const HI = {
    p: {
      'first-repair': ['पहली मरम्मत', '39 °C पर इस तंतु में संकेत खो जाता है। जितने कम हो सकें, उतने क्षतिग्रस्त खंड ठीक कीजिए, ताकि संकेत पहुँच जाए।', 'किसी क्षतिग्रस्त खंड को दबाइए, तो उसका पूरा इंसुलेशन लौट आएगा। अगर दोनों साथ-साथ न रहें, तो क्या होगा?', 'इस मॉडल में 2% इंसुलेशन वाला अकेला क्षतिग्रस्त खंड आसानी से पार हो जाता है। साथ-साथ दो खंड नहीं।'],
      'two-or-four': ['दो या चार?', 'यहाँ हर क्षतिग्रस्त खंड पर 2% इंसुलेशन बचा है। कौन-सा तंतु ज़्यादा तापमान तक काम करता है?', 'क्षतिग्रस्त खंड गिनिए मत। देखिए कि कौन-से खंड एक-दूसरे से सटे हैं।', 'साथ-साथ की क्षति, दूर-दूर की क्षति से ज़्यादा नुकसान करती है। तंतु A लगभग 37.9 °C पर विफल होता है। तंतु B में दोगुने क्षतिग्रस्त खंड हैं, फिर भी वह लगभग 40.6 °C तक चलता है।'],
      'one-cut': ['एक सही जगह', 'चार क्षतिग्रस्त खंड एक कतार में हैं और 39 °C पर संकेत खो जाता है। कम से कम खंड ठीक कीजिए, ताकि संकेत पहुँच जाए।', 'एक मरम्मत लंबे क्षतिग्रस्त हिस्से को दो छोटे हिस्सों में बाँट सकती है। आप उसे कहाँ करेंगे?', 'मरम्मत कहाँ की जाए, यह मायने रखता है। बीच की मरम्मत क्षतिग्रस्त हिस्से को तोड़ देती है। किनारे की मरम्मत के बाद तीन क्षतिग्रस्त खंड साथ-साथ रह जाते हैं और संकेत फिर भी खो जाता है।'],
      'which-gate': ['कौन-सा द्वार?', 'गर्मी तीनों तरह के द्वारों को तेज़ कर देती है और 39 °C पर इस तंतु का संकेत खो जाता है। किसी एक द्वार को 37 °C वाली गति पर लाइए, ताकि संकेत पहुँच जाए।', 'हर अंतराल पर सोडियम की लहर इतनी देर चलनी चाहिए कि अगला हिस्सा आवेशित हो जाए। इस लहर को कौन-सा द्वार ख़त्म करता है?', 'यहाँ सोडियम चैनल बंद करने वाला द्वार ही फ़र्क़ डालता है। गर्मी में वह जल्दी बंद होता है और लहर छोटी रह जाती है। किसी द्वार को इस तरह केवल मॉडल में ही रोका जा सकता है।'],
      'short-or-long': ['छोटा या लंबा?', 'तंतु A में दो क्षतिग्रस्त खंड हैं, जिन पर 2% इंसुलेशन है। तंतु B में तीन हैं, जिन पर 3% है। कौन-सा तंतु ज़्यादा तापमान तक काम करता है?', 'दो बातें मायने रखती हैं: क्षतिग्रस्त हिस्सा कितना लंबा है और उसका इंसुलेशन कितना पतला है।', 'लंबा हिस्सा हमेशा ज़्यादा बुरा नहीं होता। तंतु A लगभग 37.9 °C पर और तंतु B लगभग 40.5 °C पर विफल होता है। थोड़े ज़्यादा इंसुलेशन ने एक और क्षतिग्रस्त खंड की भरपाई कर दी।'],
      'share-out': ['बाँटकर दीजिए', 'आपके पास इंसुलेशन के चार टुकड़े हैं और हर टुकड़ा 0.4% जोड़ता है। इन्हें क्षतिग्रस्त खंडों में ऐसे बाँटिए कि 38.5 °C पर संकेत पहुँच जाए।', 'इनमें से एक खंड अकेला है। क्या उसे आपकी मदद चाहिए?', 'अकेला खंड अपने बचे इंसुलेशन से ही काम चला लेता है। मुश्किल दो पड़ोसी खंडों में है, और उन दोनों को थोड़ा-थोड़ा अतिरिक्त इंसुलेशन चाहिए।'],
      'eight-in-a-row': ['एक कतार में आठ', 'आठों खंड क्षतिग्रस्त हैं और 37 °C पर भी संकेत खो जाता है। कम से कम खंड ठीक कीजिए, ताकि संकेत पहुँच जाए।', 'यह दो मरम्मत में हो सकता है। कोशिश कीजिए कि कहीं भी लंबा क्षतिग्रस्त हिस्सा न बचे।', 'सही जगह पर दो मरम्मत काफ़ी हैं, और छह खंड क्षतिग्रस्त रह सकते हैं। कोई और दो मरम्मत काम नहीं करतीं। केवल इसी जोड़ी से दो से लंबा कोई क्षतिग्रस्त हिस्सा नहीं बचता।'],
      'just-right': ['बिल्कुल सही', 'ऐसा तंतु बनाइए जो 40 °C पर काम करे और 42 °C पर विफल हो जाए। आप जिस खंड को क्षतिग्रस्त करेंगे, उस पर 2% इंसुलेशन बचेगा।', 'सटे हुए दो क्षतिग्रस्त खंड 40 °C पर ही विफल हो जाते हैं। दूर-दूर के दो खंड 42 °C पर भी काम करते हैं। इनके बीच का कुछ आज़माइए।', 'तीन क्षतिग्रस्त खंड, जिनके बीच एक-एक स्वस्थ खंड हो, 40 और 42 °C के बीच विफल होते हैं। यहाँ बन सकने वाले 64 तंतुओं में से केवल दो ऐसा करते हैं, और दोनों का ढाँचा एक जैसा है।'],
      'thin-ends': ['पतले सिरे', 'सिरे के दो खंडों पर सबसे कम इंसुलेशन है। 38.6 °C पर संकेत खो जाता है। कम से कम खंड ठीक कीजिए, ताकि संकेत पहुँच जाए।', 'सबसे पतले खंड अकेले हैं। बीच के चार खंड साथ-साथ हैं। यह भी देखिए कि वे खंड 1 के कितने पास शुरू होते हैं।', 'यहाँ सबसे पतले दो खंड ठीक करने से काम नहीं बनता। हर सही जवाब दो काम करता है: बीच के लंबे क्षतिग्रस्त हिस्से को तोड़ता है, और खंड 1 या 3 को ठीक करता है, ताकि बहुत पतले खंड के तुरंत बाद एक और क्षतिग्रस्त खंड न आए। फिर भी यह हमेशा काफ़ी नहीं होता: 1 और 4, या 3 और 4 ठीक करने पर भी संकेत खो जाता है।'],
    },
    open: (n, name, done) => `पहेली ${n}: ${name}, ${done ? 'हल हो गई' : 'अभी हल नहीं हुई'}`,
    count: (a, b) => a === b ? `सभी ${b} हल हो गईं।` : `${b} में से ${a} हल हुईं।`,
    done: 'हल हो गई', todo: 'अभी हल नहीं हुई', reps: (n) => `${n} मरम्मत`,
    best: (n, min) => `आपका सबसे अच्छा नतीजा: ${n} मरम्मत। ${n <= min ? 'इससे कम में नहीं हो सकता।' : 'यह इससे कम में हो सकता है।'}`,
    at: (T) => `${T} °C पर तंतु`, fib: (i, d) => `तंतु ${'AB'[i]}: ${d}`, desc: (n, together) => `${['', 'एक', 'दो', 'तीन', 'चार'][n]} क्षतिग्रस्त खंड, ${together ? 'साथ-साथ' : 'दूर-दूर'}`,
    ins: (o) => { const v = Object.values(o); return !v.length ? 'कोई खंड क्षतिग्रस्त नहीं है।' : new Set(v).size === 1 ? `क्षतिग्रस्त खंडों पर बचा इंसुलेशन: ${v[0]}%।` : `बचा इंसुलेशन: ${Object.entries(o).map(([s, x]) => `खंड ${s}, ${x}%`).join('; ')}।`; },
    fix: (s, v) => `${s}, ${v}% इंसुलेशन बचा है: यह खंड ठीक करें`, hurt: (s) => `${s}: यह खंड क्षतिग्रस्त करें`, segs: 'खंड जिन्हें आप बदल सकते हैं',
    how: { repair: 'किसी खंड को ठीक करने के लिए दबाइए। वापस पहले जैसा करने के लिए फिर दबाइए।', design: 'किसी खंड को क्षतिग्रस्त करने के लिए दबाइए। वापस पहले जैसा करने के लिए फिर दबाइए।' },
    used: (n) => `मरम्मत: ${n}`, made: (n) => `क्षतिग्रस्त खंड: ${n}`,
    pieces: (n) => `बचे हुए टुकड़े: ${n}`, seg: (s) => `खंड ${s}`, more: (s) => `खंड ${s} में एक टुकड़ा जोड़ें`, less: (s) => `खंड ${s} से एक टुकड़ा हटाएँ`,
    gates: ['सोडियम चैनल खोलने वाला द्वार', 'सोडियम चैनल बंद करने वाला द्वार', 'धीमा पोटैशियम द्वार'], gateQ: '37 °C वाली गति पर लाएँ', pickQ: 'कौन-सा तंतु ज़्यादा तापमान तक चलेगा?', fibre: (i) => `तंतु ${'AB'[i]}`,
    send: 'संकेत भेजें', both: 'दोनों तंतु चलाएँ', test: 'दोनों तापमान पर जाँचें', busy: 'भेज रहे हैं…', choose: 'पहले एक चुनिए।', again: 'फिर से शुरू करें', hint: 'सुराग देखें', unhint: 'सुराग छिपाएँ',
    next: 'अगली पहेली', cv: (i, T) => `${T} डिग्री पर तंतु ${i ? '2' : '1'} में संकेत`,
    through: (T) => `${T} °C पर संकेत पहुँच गया।`, died: (T, s) => `${T} °C पर संकेत खो गया। ${s < 1 ? 'वह पहले क्षतिग्रस्त खंड से पहले ही कमज़ोर पड़ गया।' : s > 8 ? 'वह आख़िरी क्षतिग्रस्त खंड के बाद कमज़ोर पड़ गया।' : `वह खंड ${s} को पार नहीं कर सका।`}`,
    min: 'इससे कम मरम्मत में यह नहीं हो सकता।', fewer: (n) => `आपने ${n} मरम्मत कीं। यह इससे कम में हो सकता है।`,
    row: (n) => n < 2 ? 'कोई दो क्षतिग्रस्त खंड सटे हुए नहीं हैं, पर खंड 1 बहुत पतला है। उसके इतने पास खंड 3 भी क्षतिग्रस्त है, इसलिए संकेत दोनों को साथ-साथ पार नहीं कर पाता।' : `अब भी ${n} क्षतिग्रस्त खंड साथ-साथ हैं। उनके बीच के अंतरालों को कमज़ोर धक्का मिलता है और उन्हें एक और रिसते खंड को आवेश देना पड़ता है।`,
    close: 'अब कोई लंबा क्षतिग्रस्त हिस्सा नहीं बचा, पर इस तापमान पर यह भी ज़्यादा है। कितने खंड ठीक किए, केवल यही नहीं, कौन-से खंड ठीक किए, यह भी मायने रखता है।', over: ['सभी नौ पहेलियाँ हल हो गईं', 'क्षति कितनी है, इसके साथ यह भी उतना ही मायने रखता है कि वह कहाँ है। और गर्मी में एक ही द्वार फ़ैसला करता है।'], skip: 'यह पहेली छोड़ें',
    clear: (n) => n === 0 ? 'सभी खंड स्वस्थ हैं।' : n === 1 ? 'अब कोई दो क्षतिग्रस्त खंड सटे हुए नहीं हैं, इसलिए हर अंतराल को केवल एक रिसते खंड से निपटना है।' : `अब सबसे लंबा क्षतिग्रस्त हिस्सा ${n} खंडों का है, जिसे संकेत इस तापमान पर पार कर लेता है।`,
    gate: { m: 'खोलने वाले द्वार को धीमा करने से मदद नहीं मिलती। बंद करने वाला द्वार अब भी तेज़ है, इसलिए लहर अब भी जल्दी ख़त्म होती है।', h: 'सोडियम चैनल थोड़ी ज़्यादा देर खुले रहते हैं, इसलिए लहर इतनी देर चलती है कि अगला हिस्सा आवेशित हो जाए।', k: 'पोटैशियम द्वार धीमा है, और अकेले संकेत पर उसका लगभग कोई असर नहीं पड़ता।' },
    right: (i, T) => [`हाँ, तंतु ${'AB'[i]}।`, `${T} °C पर वह अब भी काम करता है, जबकि तंतु ${'AB'[1 - i]} का संकेत खो चुका है।`], wrong: (i, T) => ['नहीं, दूसरा वाला।', `${T} °C पर तंतु ${'AB'[i]} का संकेत खो चुका है, जबकि तंतु ${'AB'[1 - i]} अब भी काम करता है।`],
    share: (a, b, spent) => `दोनों पड़ोसी खंडों पर अब ${a}% और ${b}% इंसुलेशन है। ${spent ? 'आपने अकेले खंड को भी इंसुलेशन दिया, जबकि उसका काम उसके बिना चल जाता है।' : ''}`, unused: 'आपके पास अभी और टुकड़े बचे हैं।',
    weak: (T) => [`${T} °C पर ही संकेत खो जाता है।`, 'क्षति बहुत ज़्यादा है, या बहुत सारी साथ-साथ है।'], strong: (T) => [`${T} °C पर भी संकेत पहुँच जाता है।`, 'तंतु अभी बहुत अच्छा काम कर रहा है। थोड़ी और क्षति जोड़िए।'], justR: (T, H) => `यह ${T} °C पर काम करता है और ${H} °C पर विफल हो जाता है।`,
    cleared: 'आपकी प्रगति मिटा दी गई।',
  };
  // keep a number and its unit on one line
  const glue = (x) => typeof x === 'string' ? x.replace(/ °C/g, '\u00a0°C') : typeof x === 'function' ? (...a) => glue(x(...a)) : Array.isArray(x) ? x.map(glue) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, glue(v)])) : x;
  const TEXT = { en: glue(EN), hi: glue(HI) };
  let L = TEXT.en;

  // progress: only puzzles that exist, whatever the store holds
  const known = (o, good) => Object.fromEntries(PUZZLES.filter((p) => o && typeof o === 'object' && good(o[p.id], p)).map((p) => [p.id, o[p.id]]));
  let won = {}, best = {};
  const recall = (a, b) => {
    won = known(store.get('challenges', a), (v) => v === true);
    best = known(store.get('challenges-best', b), (v, p) => p.min && Number.isInteger(v) && v >= p.min && v <= Object.keys(p.base).length);
  };
  const save = () => { store.set('challenges', won); store.set('challenges-best', best); };
  recall({}, {});

  const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const figs = $$('.fibres figure'), views = figs.map((f) => ({ f, cv: f.querySelector('canvas'), cap: f.querySelector('figcaption span'), st: f.querySelector('.state'), row: f.querySelector('.cells') }));
  views.forEach((v) => { v.fibre = App.fibre(v.cv); });
  let cur = null, pick = null, out = null, turn = 0, busy = false, hinting = false, need = false;

  const fresh = (p) => ({ repair: [], design: [], share: {} })[p.kind] ?? null;
  const spent = () => Object.values(pick).reduce((a, b) => a + b, 0);
  const shown = (i) => cur.kind === 'predict' ? cur.fibres[i] : left(cur, pick);
  // a fibre at rest: the change is visible, no signal has been sent
  const rest = () => ({ V: new Float32Array(62).fill(-80), I: new Float32Array(62), frames: 2, step: .02, nodes: 31, lesion: 14, fired: new Float32Array(31).fill(-1) });

  function place() {
    views.forEach((v) => {
      const w = v.cv.clientWidth; if (!w) return;
      const first = w < 600 ? 1 : -2, cols = w < 600 ? 9 : 14, h = v.cv.clientHeight, body = Math.min(h * .17, 26) * 2.54;
      v.row.parentElement.style.setProperty('--body', body + 'px');
      v.row.classList.toggle('wide', w >= 600);
      [...v.row.children].forEach((e) => { e.style.left = (e.dataset.s - first) / cols * 100 + '%'; e.style.width = 100 / cols + '%'; e.style.top = h - body + 'px'; });
    });
  }
  new ResizeObserver(place).observe(views[0].cv); new ResizeObserver(place).observe(views[1].cv);

  function cells() {
    views.forEach((v, i) => {
      const o = shown(i), live = i === 0 && (cur.kind === 'repair' || cur.kind === 'design'), list = cur.kind === 'design' ? cur.free : Object.keys(cur.kind === 'predict' ? cur.fibres[i] : cur.base).map(Number);
      if (v.key !== cur.id) {
        v.key = cur.id;
        v.row.replaceChildren(...list.map((s) => {
          const e = make(live ? 'button' : 'span', {}, make('b'), make('span')); if (live) { e.type = 'button'; e.onclick = () => toggle(s); }
          e.dataset.s = s; return e;
        }));
      }
      if (live) { v.row.setAttribute('role', 'group'); v.row.setAttribute('aria-label', L.segs); v.row.removeAttribute('aria-hidden'); }
      else { v.row.removeAttribute('role'); v.row.removeAttribute('aria-label'); v.row.setAttribute('aria-hidden', 'true'); }
      [...v.row.children].forEach((e) => {
        const s = +e.dataset.s; e.children[0].textContent = s + ' '; e.children[1].textContent = s in o ? o[s] + '%' : cur.kind === 'repair' ? '✓' : '';
        if (live) { e.setAttribute('aria-pressed', String(pick.includes(s))); e.setAttribute('aria-label', cur.kind === 'repair' ? L.fix(s, cur.base[s]) : L.hurt(s)); }
      });
    });
    place();
  }

  function draw() {
    views.forEach((v, i) => {
      if (v.f.hidden) return;
      const hurt = Object.keys(shown(i)).map((s) => +s + OFF), T = i && cur.kind === 'design' ? cur.hot : cur.T;
      v.fibre.set(out ? out[i] : rest(), hurt);
      if (out) App.state(v.st, out[i]); else { v.st.textContent = ''; v.st.className = 'state'; }
      const o = cur.kind === 'predict' && Object.values(cur.fibres[i]);
      v.cap.textContent = o ? L.fib(i, L.desc(o.length, stretch(cur.fibres[i]) > 1)) : L.at(T);
      v.cv.setAttribute('aria-label', L.cv(i, T));
    });
  }

  function controls() {
    const box = $('#play-with'), k = cur.kind;
    if (box.dataset.for !== cur.id) {
      box.dataset.for = cur.id; box.replaceChildren();
      if (k === 'gate' || k === 'predict') {
        const set = make('fieldset', { className: k === 'gate' ? 'choice' : 'pick two' }, make('legend'));
        (k === 'gate' ? ['m', 'h', 'k'] : [0, 1]).forEach((v) => {
          const input = make('input', { type: 'radio', name: 'choice', value: v }); input.onchange = () => { pick = v; changed(); };
          set.append(make('label', {}, input, make('span')));
        });
        box.append(set);
      }
      if (k === 'share') box.append(make('p', { className: 'count', id: 'count' }), ...Object.keys(cur.base).map((s) => {
        const less = make('button', { type: 'button', textContent: '−' }), more = make('button', { type: 'button', textContent: '+' }), row = make('div', { className: 'give' }, make('span'), less, make('output'), more);
        less.onclick = () => give(s, -1); more.onclick = () => give(s, 1); row.dataset.s = s; return row;
      }));
      if (k === 'repair' || k === 'design') box.append(make('p', { className: 'count', id: 'count' }), make('p', { className: 'note how' }));
    }
    if (k === 'gate' || k === 'predict') {
      box.querySelector('legend').textContent = k === 'gate' ? L.gateQ : L.pickQ;
      box.querySelectorAll('input').forEach((e, i) => { e.nextSibling.textContent = k === 'gate' ? L.gates[i] : L.fibre(i); e.checked = pick !== null && String(pick) === e.value; });
    }
    if (k === 'share') {
      const n = cur.pieces - spent(), o = left(cur, pick); $('#count').textContent = L.pieces(n);
      box.querySelectorAll('.give').forEach((r) => {
        const s = r.dataset.s, [name, less, val, more] = r.children; name.textContent = L.seg(s); val.textContent = o[s].toFixed(1) + '%';
        less.setAttribute('aria-label', L.less(s)); more.setAttribute('aria-label', L.more(s));
        less.setAttribute('aria-disabled', String(!pick[s])); more.setAttribute('aria-disabled', String(!n));
      });
    }
    if (k === 'repair') $('#count').textContent = L.used(pick.length);
    if (k === 'design') $('#count').textContent = L.made(pick.length);
    if (k === 'repair' || k === 'design') box.querySelector('.how').textContent = L.how[k] + (k === 'repair' && new Set(Object.values(cur.base)).size === 1 ? ' ' + L.ins(cur.base) : '');
  }

  function verdict() {
    const p = cur, good = solved(p, pick, out.map((r) => r.ok)), o = p.kind === 'predict' ? null : left(p, pick), n = o && stretch(o);
    const first = () => out[0].ok ? L.through(p.T) : L.died(p.T, stop(out[0]));
    if (p.kind === 'predict') return (good ? L.right : L.wrong)(pick, p.T);
    if (p.kind === 'gate') return [first(), L.gate[pick]];
    if (p.kind === 'design') return good ? [L.justR(p.T, p.hot), L.clear(n)] : out[1].ok ? L.strong(p.hot) : L.weak(p.T);
    if (p.kind === 'share') { const [a, b] = Object.keys(o).filter((s) => +s !== p.lone); return [first(), `${L.share(o[a], o[b], !good && pick[p.lone])} ${!good && spent() < p.pieces ? L.unused : ''}`.trim()]; }
    return good ? [first(), `${pick.length > p.min ? L.fewer(pick.length) : L.min} ${L.clear(n)}`] : [first(), p.trap && n === 2 ? L.close : L.row(n)];
  }

  function track() {
    const n = Object.keys(won).length, i = PUZZLES.indexOf(cur);
    $('#track').replaceChildren(...PUZZLES.map((p, j) => {
      const a = make('a', { href: '#' + p.id }, make('b', { textContent: j + 1 }), make('i', { textContent: won[p.id] ? '✓' : '' }));
      a.setAttribute('aria-label', L.open(j + 1, L.p[p.id][0], won[p.id])); if (won[p.id]) a.className = 'done'; if (p === cur) a.setAttribute('aria-current', 'true');
      return make('li', {}, a);
    }));
    $('#tally').textContent = L.count(n, PUZZLES.length);
    $('#list').replaceChildren(...PUZZLES.map((p) => {
      const a = make('a', { href: '#' + p.id }, make('strong', { textContent: L.p[p.id][0] }), make('span', { textContent: (won[p.id] ? '✓ ' + L.done : L.todo) + (won[p.id] && best[p.id] ? `, ${L.reps(best[p.id])}` : '') }));
      if (p === cur) a.setAttribute('aria-current', 'true'); return make('li', {}, a);
    }));
    $('#wipe').hidden = !n || !$('#sure').hidden;
    const to = [...PUZZLES.slice(i + 1), ...PUZZLES.slice(0, i)].find((p) => !won[p.id]), next = $('#next');
    next.hidden = !to; if (to) next.href = '#' + to.id; next.textContent = won[cur.id] ? L.next : L.skip;
    const all = n === PUZZLES.length; $('#over').hidden = !all; if (all) { $('#overH').textContent = L.over[0]; $('#overP').textContent = L.over[1]; } next.classList.toggle('solid', !!won[cur.id]);
  }

  function texts() {
    const [name, goal, hint, shows] = L.p[cur.id], good = out && solved(cur, pick, out.map((r) => r.ok));
    $('#name').textContent = name; $('#goal').textContent = goal;
    $('#hint').textContent = hint; $('#hint').hidden = !hinting; $('#ask').textContent = hinting ? L.unhint : L.hint; $('#ask').setAttribute('aria-expanded', String(hinting));
    $('#send').textContent = busy ? L.busy : { predict: L.both, design: L.test }[cur.kind] || L.send; $('#send').setAttribute('aria-disabled', String(busy));
    $('#again').textContent = L.again;
    $('#shows').textContent = good ? shows : ''; $('#shows').hidden = !good;
    const b = cur.min && best[cur.id]; $('#best').hidden = !b; $('#best').textContent = b ? L.best(b, cur.min) : '';
    const [head, why] = out ? verdict() : [need ? L.choose : '', ''];
    App.settle('#result', '#resultLive', head); $('#won').hidden = !good; $('#puzzle').classList.toggle('won', !!good); $('#why').textContent = why; $('#why').hidden = !why;
    if (out && App.touched) { clearTimeout(App.later['#resultLive']); App.later['#resultLive'] = setTimeout(() => App.write('#resultLive', [head, why, good ? shows : ''].join(' ').trim()), 600); }
  }
  function render() { cells(); draw(); controls(); texts(); track(); }

  // any change puts the fibre back at rest, and a result still on its way is dropped
  function changed() { turn++; busy = false; out = null; need = false; hush(); render(); }
  function hush() { clearTimeout(App.later['#resultLive']); App.write('#resultLive', ''); }
  function toggle(s) { pick = pick.includes(s) ? pick.filter((x) => x !== s) : [...pick, s]; changed(); }
  function give(s, d) { const n = (pick[s] || 0) + d; if (n < 0 || d > 0 && spent() >= cur.pieces) return; pick = { ...pick, [s]: n }; changed(); }

  $('#send').onclick = async () => {
    if (busy) return;
    if (pick === null) { need = true; texts(); return; }
    const mine = ++turn; busy = true; texts();
    const r = await Promise.all(tries(cur, pick).map((o) => App.run(o))); if (mine !== turn) return;
    busy = false; out = r;
    if (solved(cur, pick, r.map((x) => x.ok))) {
      won[cur.id] = true; if (cur.min) best[cur.id] = Math.min(best[cur.id] || 99, pick.length); save();
    }
    draw(); texts(); track(); reveal();
  };
  // bring the result into view, but never push the fibre off the top
  function reveal() {
    const bar = matchMedia('(max-width: 64em)').matches ? $('.menu').offsetHeight : 0;
    const by = Math.min($('#after').getBoundingClientRect().bottom + 16 - (innerHeight - bar), $('.fibres').getBoundingClientRect().top - 8);
    if (by > 0) scrollBy({ top: by, behavior: App.still.matches ? 'instant' : 'smooth' });
  }
  $('#again').onclick = () => { pick = fresh(cur); changed(); };
  $('#ask').onclick = () => { hinting = !hinting; texts(); };

  const sure = (on) => { $('#sure').hidden = !on; $('#wipe').hidden = on || !Object.keys(won).length; };
  $('#wipe').onclick = () => { sure(true); $('#keep').focus(); };
  $('#keep').onclick = () => { sure(false); $('#wipe').focus(); };
  $('#yes').onclick = () => {
    won = {}; best = {}; save(); sure(false); pick = fresh(cur); changed();
    $('#said').textContent = L.cleared; $('#all').focus();
  };

  function open(p) {
    turn++; cur = p; pick = fresh(p); out = null; busy = hinting = need = false; hush();
    figs[1].hidden = p.kind !== 'predict' && p.kind !== 'design';
    $('#puzzle').style.setProperty('--field', App.field(p.T));
  }
  const asked = () => PUZZLES.find((p) => '#' + p.id === location.hash);
  const waiting = () => PUZZLES.find((p) => !won[p.id]) || PUZZLES[0];
  addEventListener('hashchange', () => {
    if (location.hash === '#hi' || location.hash === '#main') return;
    const p = asked() || waiting(); if (p !== cur) open(p); render();
    $('#name').focus({ preventScroll: true }); $('#puzzle').scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  addEventListener('storage', (e) => { if (e.key === null || e.key === 'hd-challenges' || e.key === 'hd-challenges-best') { recall({}, {}); App.hush(render); } });

  open(asked() || waiting());
  App.onLang((hi) => { L = hi ? TEXT.hi : TEXT.en; recall(won, best); render(); });
  App.start({
    title: 'चुनौतियाँ: आधी डिग्री', won: '✓ हल हो गई', toLab: 'तंत्रिका लैब में अपना तंतु बनाइए', toEv: 'प्रमाण देखिए', h1: 'चुनौतियाँ',
    lead: 'नौ पहेलियाँ, जिनमें आप एक तंत्रिका तंतु को बदलते हैं और उसमें संकेत भेजते हैं। हर नतीजा एक लाइव सिमुलेशन से आता है। यह एक मॉडल है। असली तंत्रिकाओं की मरम्मत इस तरह नहीं होती।',
    track: 'पहेली चुनिए', noscript: 'इन पहेलियों को चलाने के लिए JavaScript चाहिए।', all: 'सभी पहेलियाँ', keptHere: 'आपकी प्रगति केवल इसी डिवाइस पर सहेजी जाती है।',
    wipe: 'मेरी प्रगति मिटाएँ', sureQ: 'हल की गई सभी पहेलियाँ और आपके सबसे अच्छे नतीजे मिटा दें? इसे वापस नहीं लाया जा सकता।', yes: 'हाँ, मिटा दें', keep: 'रहने दें',
    modelNote: 'ये पहेलियाँ शरीर की मोटर तंत्रिका के एक तंतु के मॉडल पर चलती हैं, MS वाले दिमाग़ पर नहीं। यहाँ "मरम्मत" का मतलब मॉडल में एक संख्या बदलना है। यह कोई इलाज नहीं है और इससे यह पता नहीं चलता कि किसी व्यक्ति के साथ क्या होगा। कुछ तापमान शरीर के सुरक्षित तापमान से ज़्यादा हैं, ताकि दिखे कि मॉडल कहाँ विफल होता है।',
  });
  if (!asked()) try { history.replaceState(null, '', location.pathname + location.search + '#' + cur.id); } catch {}
})();
