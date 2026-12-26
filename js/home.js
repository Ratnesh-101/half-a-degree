(() => {
  const { $, simulate, state, field, write, onLang, PRESET } = App;
  const A = App.fibre($('#cvA')), B = App.fibre($('#cvB')); B.sings = true;
  // 1. warm it
  const temp = $('#temp'), stage = $('#stage');
  let sayTimer = 0, seen = 0;
  // what to do next: warm it, then cool it, then ask why
  const GUIDE = { en: ['Press + five times and watch the lower fibre.', 'The damaged fibre went silent. Now cool it.', 'The signal came back. So what failed?'], hi: ['+ को पाँच बार दबाइए और नीचे वाले तंतु को देखिए।', 'क्षतिग्रस्त तंतु में संकेत रुक गया। अब उसे ठंडा कीजिए।', 'संकेत लौट आया। तो गड़बड़ी कहाँ हुई?'] };
  function guide(ok) { if (!ok) seen = seen || 1; else if (seen) seen = 2; $('#thenSay').textContent = GUIDE[App.hi ? 'hi' : 'en'][seen && !ok ? 1 : seen]; $('#thenGo').hidden = seen < 2; }
  function setTemp() {
    const silent = !App.touched, L = App.L;
    const T = +temp.value; $('#tempOut').textContent = T.toFixed(1) + ' °C';
    temp.setAttribute('aria-valuetext', T.toFixed(1) + L.deg);
    stage.style.setProperty('--field', field(T));
    simulate('B', { T, ...PRESET }, (r) => {
      B.set(r, PRESET.n); state($('#okB'), r); guide(r.ok);
      clearTimeout(sayTimer); sayTimer = !silent && App.touched && setTimeout(() => { write('#live', App.L.live(r.T.toFixed(1), r.ok)); }, 500);
    });
    simulate('A', { T }, (r) => { A.set(r, 0); state($('#okA'), r); });
  }
  const nudge = (d) => { temp.value = (+temp.value + d).toFixed(1); setTemp(); };
  temp.oninput = setTemp; $('#cooler').onclick = () => nudge(-.1); $('#warmer').onclick = () => nudge(.1);
  onLang(() => { clearTimeout(sayTimer); setTemp(); });

  // progress kept on this device
  onLang((hi) => {
    const count = (key, top) => { const v = App.store.get(key, {}); return v && typeof v === 'object' && !Array.isArray(v) ? Math.min(top, Object.values(v).filter((x) => x === true).length) : 0; };
    const say = (id, n, top, start) => { $(id).textContent = n ? (hi ? `${top} में से ${n} पूरे` : `${n} of ${top} done`) : start; };
    say('#goLearn', count('learn', 6), 6, hi ? 'यहाँ से शुरू कीजिए' : 'Start here'); say('#goChal', count('challenges', 9), 9, '');
  });
  App.start({
    title: 'आधी डिग्री', doorsH: 'अब ख़ुद आज़माइए',
    d1: 'पता लगाइए कि कौन-सा द्वार विफल होता है, लगातार कई संकेत भेजिए, और 784 तंतुओं से एक तस्वीर भेजिए।',
    d2: 'जिस खंड को चाहें क्षतिग्रस्त कीजिए और नापिए कि आपका तंतु कितनी गर्मी सह सकता है।',
    d3: 'विफल होते तंतु को कम से कम मरम्मत में बचाइए।',
    thenGo: 'कारण जानिए', msEye: '1890 में आँखों के डॉक्टर विल्हेल्म ऊथॉफ़ ने देखा कि MS वाले कुछ लोगों को व्यायाम के बाद कुछ समय के लिए धुँधला दिखता है। उदाहरण के तौर पर, आप <a href="experiments.html#picture">तंतु गर्म होने पर एक तस्वीर को बिखरते</a> देख सकते हैं।',
    d6: 'पढ़ाइए: 30 मिनट की पाठ योजना और प्रिंट करने लायक वर्कशीट।',
    d5: 'देखिए कि हमें कितना भरोसा है, क्या छूट गया है, और आँकड़े ख़ुद जाँचिए।',
    careH: 'अगर गर्मी का आप पर असर होता है',
    careP: 'यह साइट एक संभावित कारण समझाती है और यह नहीं बता सकती कि आपके लक्षणों का कारण क्या है। MS Trust की <a href="https://mstrust.org.uk/node/870">गर्मी के प्रति संवेदनशीलता पर मार्गदर्शिका</a> (अंग्रेज़ी में) पढ़िए। अगर लक्षण नए हों या बहुत बढ़ गए हों, सामान्य से ज़्यादा देर रहें, ठंडा होने पर भी कम न हों, या साथ में बुख़ार या संक्रमण के लक्षण हों, तो अपने डॉक्टर या MS टीम से संपर्क कीजिए।',
    d4: 'छोटे पाठ: तंत्रिका संकेत क्या है से लेकर यह मॉडल क्या नहीं बता सकता, तक।',
  });
})();
