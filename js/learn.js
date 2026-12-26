(() => {
  const { $, $$, settle, write, store, field, onLang, PRESET } = App;
  const IDS = ['1', '2', '3', '4', '5', '6'];
  const EN = {
    names: ['What a nerve signal is', 'What insulation does', 'When insulation is lost', 'Why warmth can stop a signal', 'Many signals, many fibres', 'What this model can and cannot tell you'],
    done: 'Done',
    where: (n, ok, c) => `Lesson ${n} of 6, ${ok ? 'finished' : 'not finished yet'}. ${c ? `You have finished ${c} of 6.` : ''}`,
    whereEnd: (c) => `End of the course. You have finished ${c} of 6 lessons.`,
    finished: (n) => `Lesson ${n} is finished.`, todo: (n) => n === 1 ? 'Answer the question to finish this lesson.' : 'Answer both questions to finish this lesson.',
    next: (n) => `Next: lesson ${n}`, skip: (n) => `Skip to lesson ${n}`, last: 'Next: the end of the course', skipEnd: 'Skip to the end',
    allDone: 'You have finished all six lessons.', endH: ['What the course covered', 'You can now explain why half a degree matters'], some: (c) => c ? `You have finished ${c} of 6 lessons. You can open the others from here.` : 'You have not finished any lessons yet. You can open them from here.',
    fresh: 'Open this lesson', back: 'Read it again',
    right: 'Right', wrong: 'Not this one', page: 'Learn: Half a degree', endName: 'End of the course',
    begin: 'Start a signal', nextGap: 'Next gap', restart: 'Start again',
    idle: 'No signal yet. The fibre is at rest.', at: (g, ms) => `Gap ${g} fires, ${ms} milliseconds after the start.`, arrived: (g) => `Gap ${g} fires, the last one here. The yellow wave behind it is still at full height.`, running: 'The signal is on its way.',
    ms: (t) => `${t} ms`, msLong: (t) => `${t} milliseconds`,
    surge: (g, goal) => `The surge is strongest at gap ${g}. ${g === goal ? 'You found it.' : g < goal ? 'Go a little later.' : 'You went too far. Go back a little.'}`, surgeOut: (goal) => `The surge has not reached this stretch yet. Look for gap ${goal}.`,
    peelStart: 'Nothing is stripped away yet. The signal gets through.',
    peel: (p, ok, late) => ok ? `With ${p}% left, the signal still gets through, ${late} milliseconds late.` : `With ${p}% left, the signal is lost.`,
    log: (ok, late) => !ok ? 'signal lost' : late ? `gets through, ${late} ms late` : 'gets through, on time',
    deg: (T, ok, flip) => `At ${T} °C the signal ${ok ? 'gets through' : 'is lost'}.${flip ? ok ? ' One small step warmer and it is lost.' : ' One small step cooler and it gets through.' : ''}`,
    phases: [['Resting', 'The opening gate is shut. The shutting gate is open. Sodium waits outside.'], ['Signal arrives', 'The opening gate opens. Sodium rushes in. This is the surge.'], ['A moment later', 'The shutting gate shuts. The surge is over, though the opening gate is still open. In the warm, this comes sooner.'], ['Back to rest', 'The opening gate shuts and the shutting gate opens again. The channel is ready for the next signal.']],
    pore: (i) => `Drawing of a sodium channel in the wall of the fibre, moment ${i} of 4`, outside: 'Outside the fibre', inside: 'Inside the fibre', gateA: 'opening gate', gateB: 'shutting gate',
    held: (on, ok) => on ? `With the shutting gate at its 37 °C speed, the signal ${ok ? 'gets through, even at 38 °C' : 'is lost'}.` : `With nothing held, the signal ${ok ? 'gets through' : 'is lost'} at 38 °C.`,
    ready: 'Ready to send.', sending: 'Sending…', burst: (hz, n) => `At ${hz} signals a second, ${n === 10 ? 'all 10' : `${n} of 10`} arrive.`,
    bundle: (T, n) => `At ${T} °C, ${n === 10 ? 'all 10' : n === 0 ? 'none of the 10' : `${n} of 10`} fibres get their signal through.`,

  };
  EN.quiz = [
    [['Why did the signal not fade on its way?', [
      ['The first push was strong enough to last the whole way', 'One push would fade as it travels. Something has to keep renewing the signal.'],
      ['Each gap made it again', 'Sodium rushes in at each gap and lifts the voltage back to full height.', 1],
      ['Sodium flowed along the fibre like water in a pipe', 'Sodium does not travel the length of the fibre. It comes in through the wall at each gap. The electrical change is what travels.']]],
    ['What rushes in when a gap fires?', [
      ['Sodium', 'Sodium carries electric charge. When channels open, it rushes in and the voltage jumps.', 1],
      ['Insulation', 'Insulation is the wrapping around the fibre. It stays where it is while signals pass.'],
      ['Heat', 'Heat matters in lesson 4, but the signal itself is electrical. It comes from charged particles moving in.']]]],
    [['Where is the signal made again?', [
      ['Evenly, all along the fibre', 'Look for the rings again. They only appear in certain places.'],
      ['Under the insulation', 'The insulation covers the fibre there, and no sodium rings appear under it.'],
      ['At the gaps', 'Sodium rushes in only at the gaps. That is why people say the signal hops.', 1]]],
    ['What does the insulation do?', [
      ['It makes the electric charge that the signal is built from', 'The charge comes from sodium entering at the gaps. The insulation makes no charge.'],
      ['It keeps charge from leaking out on the way', 'Less charge is lost between gaps, so the next gap charges up quickly.', 1],
      ['It stops the signal, so that the nerve can rest', 'It does the opposite. Insulation helps the signal reach the next gap.']]]],
    [['What happened first as you stripped insulation away?', [
      ['The signal stopped at once', 'Look at the list of results. The signal got through several times before it stopped.'],
      ['The signal ran late', 'It still arrived, a little later each time. Only the last step stopped it.', 1],
      ['The signal went faster', 'Check the times in the list. Each step made the signal later, not earlier.']]],
    ['Why did the signal stop in the end?', [
      ['The healthy segments lost their insulation too', 'Only two segments changed. The rest of the fibre stayed healthy.'],
      ['It turned round and went back to the start', 'It did not turn back. The grey trail shows that it died away at the damage.'],
      ['Too little charge got past the damage', 'Too much was lost in the damaged stretch, so the gaps beyond it never fired.', 1]]]],
    [['What stops the signal when this fibre warms up?', [
      ['The insulation leaks more', 'In this model the insulation is the same at both temperatures. Only the gates change speed.'],
      ['The shutting gate shuts sooner', 'The surge ends early. Hold that one gate at its cooler speed and the signal gets through at 38 °C.', 1],
      ['The opening gate gets stuck', 'Warming makes the opening gate faster, not stuck. The gate you held was the other one.']]],
    ['The warm fibre has lost its signal. What happens in the model when it cools to 37 °C?', [
      ['The signal gets through again', 'The gate slows down again and the surge lasts longer. The heat caused no new damage here.', 1],
      ['The signal stays lost until new insulation grows', 'The insulation did not change, so it does not have to grow back. Try cooling the fibre again.'],
      ['The signal gets through, but only if the gate is held', 'At 37 °C the gate already runs at that speed. There is nothing to hold.']]]],
    [['Which signals did the damaged fibre lose?', [
      ['The widely spaced ones, because it had time to forget them', 'Send ten at 10 a second again. With time to settle between signals, all of them arrive.'],
      ['All of them, at any speed', 'Try 10 signals a second again and count the ones that arrive.'],
      ['Some of the ones sent close together', 'The fibre had not settled when the next signal came, so some were lost.', 1]]],
    ['Why did the ten fibres not all fail together?', [
      ['Each had a different amount of insulation', 'Small differences in insulation gave each fibre its own limit.', 1],
      ['Each was at a different temperature', 'All ten were always at the same temperature.'],
      ['The ones at the top were warmed first', 'They were all warmed together. Their place in the drawing does not matter.']]]],
    [['A friend with MS asks how warm they can safely get. What can this model tell them?', [
      ['Their limit is 37.3 °C, like the fibre in lesson 4', 'That was one simulated fibre, picked because it sits at the edge. It is not a limit for a person.'],
      ['Nothing about their own limit', 'It is one simulated fibre, not a person. Their doctor or MS team is the right place to ask.', 1],
      ['Warming by half a degree is always too much for them', 'Most fibres in the model would not flip over half a degree. And no fibre here stands for your friend.']]]],
  ];
  const yes = (t) => ['It can', t], no = (t) => ['It cannot', t];
  const claim = (q, can, why, other) => [q, can ? [[...yes(why), 1], no(other)] : [yes(other), [...no(why), 1]]];
  EN.claims = [
    claim('Whether a small rise in temperature can stop a signal in a fibre at the edge.', 1, 'You saw it happen. Michael Rasminsky also found it in damaged rat nerve fibres in 1973.', 'It can. You saw it in lesson 4, and experiments on rat nerve fibres found it too.'),
    claim('How warm you can get before you have symptoms.', 0, 'It is one fibre, not a person. It knows nothing about your body.', 'Not this. One simulated fibre cannot stand for a whole person.'),
    claim('Exactly how much insulation a real fibre needs.', 0, 'The exact figures are the least certain part. This model fails at about a third of the insulation that an earlier study reported, or less in a thinner fibre.', 'Not exactly. For one damaged segment, this model gives about a third of the published figure, or less in a thinner fibre.'),
    claim('Which gate is behind the lost signal in this model.', 1, 'The shutting gate was the cause in all 30 versions of the model that were tested.', 'It can. Holding each gate in turn shows which one matters, and 30 versions of the model agreed.'),
    claim('Whether this gate is the only reason heat affects people with MS.', 0, 'Scientists have proposed other causes, and this model leaves out many things.', 'Not this. It shows one possible cause and cannot rule out the others.'),
    claim('Whether adding insulation would work as a treatment.', 0, 'This is not a treatment. Real repair does not add insulation in this smooth way.', 'Not this. You can add insulation in a model with a slider. A body does not work like that.'),
  ];

  const HI = {
    names: ['तंत्रिका का संकेत क्या है', 'इंसुलेशन क्या करता है', 'जब इंसुलेशन नष्ट होता है', 'गर्मी संकेत को क्यों रोक सकती है', 'कई संकेत, कई तंतु', 'यह मॉडल क्या बता सकता है और क्या नहीं'],
    done: 'पूरा',
    where: (n, ok, c) => `6 में से पाठ ${n}, ${ok ? 'पूरा हो गया' : 'अभी पूरा नहीं हुआ'}। ${c ? `आपने 6 में से ${c} पाठ पूरे किए हैं।` : ''}`,
    whereEnd: (c) => `कोर्स का अंत। आपने 6 में से ${c} पाठ पूरे किए हैं।`,
    finished: (n) => `पाठ ${n} पूरा हो गया।`, todo: (n) => n === 1 ? 'पाठ पूरा करने के लिए सवाल का जवाब दीजिए।' : 'पाठ पूरा करने के लिए दोनों सवालों के जवाब दीजिए।',
    next: (n) => `आगे: पाठ ${n}`, skip: (n) => `सीधे पाठ ${n} पर जाएँ`, last: 'आगे: कोर्स का अंत', skipEnd: 'सीधे अंत पर जाएँ',
    allDone: 'आपने सभी छह पाठ पूरे कर लिए हैं।', endH: ['कोर्स में क्या-क्या था', 'अब आप समझा सकते हैं कि आधी डिग्री क्यों मायने रखती है'], some: (c) => c ? `आपने 6 में से ${c} पाठ पूरे किए हैं। बाक़ी पाठ यहाँ से खोल सकते हैं।` : 'आपने अभी कोई पाठ पूरा नहीं किया है। पाठ यहाँ से खोल सकते हैं।',
    fresh: 'यह पाठ खोलें', back: 'फिर से पढ़ें',
    right: 'सही', wrong: 'यह नहीं', page: 'सीखें: आधी डिग्री', endName: 'कोर्स का अंत',
    begin: 'संकेत शुरू करें', nextGap: 'अगला अंतराल', restart: 'फिर से शुरू करें',
    idle: 'अभी कोई संकेत नहीं है। तंतु आराम की स्थिति में है।', at: (g, ms) => `शुरू होने के ${ms} मिलीसेकंड बाद अंतराल ${g} सक्रिय होता है।`, arrived: (g) => `अंतराल ${g} सक्रिय होता है, जो यहाँ आख़िरी है। उसके पीछे की पीली लहर अब भी पूरी ऊँचाई पर है।`, running: 'संकेत आगे बढ़ रहा है।',
    ms: (t) => `${t} मिलीसेकंड`, msLong: (t) => `${t} मिलीसेकंड`,
    surge: (g, goal) => `लहर अंतराल ${g} पर सबसे तेज़ है। ${g === goal ? 'आपने सही समय खोज लिया।' : g < goal ? 'थोड़ा और आगे जाइए।' : 'आप आगे निकल गए। थोड़ा पीछे आइए।'}`, surgeOut: (goal) => `लहर अभी इस हिस्से तक नहीं पहुँची है। अंतराल ${goal} पर नज़र रखिए।`,
    peelStart: 'अभी कुछ नहीं हटाया गया है। संकेत पहुँच जाता है।',
    peel: (p, ok, late) => ok ? `${p}% बचने पर भी संकेत पहुँच जाता है, ${late} मिलीसेकंड देर से।` : `${p}% बचने पर संकेत खो जाता है।`,
    log: (ok, late) => !ok ? 'संकेत खो गया' : late ? `पहुँच गया, ${late} मिलीसेकंड देर से` : 'समय पर पहुँच गया',
    deg: (T, ok, flip) => `${T} °C पर संकेत ${ok ? 'पहुँच जाता है' : 'खो जाता है'}।${flip ? ok ? ' बस एक छोटा कदम और गर्म करने पर खो जाता है।' : ' बस एक छोटा कदम ठंडा करने पर पहुँच जाता है।' : ''}`,
    phases: [['आराम की स्थिति', 'खोलने वाला द्वार बंद है। बंद करने वाला द्वार खुला है। सोडियम बाहर रुका है।'], ['संकेत आया', 'खोलने वाला द्वार खुलता है। सोडियम तेज़ी से अंदर आता है। यही लहर है।'], ['एक पल बाद', 'बंद करने वाला द्वार बंद हो जाता है। खोलने वाला द्वार अब भी खुला है, फिर भी लहर ख़त्म हो जाती है। गर्मी में यह जल्दी होता है।'], ['फिर आराम', 'खोलने वाला द्वार बंद होता है और बंद करने वाला द्वार फिर खुल जाता है। चैनल अगले संकेत के लिए तैयार है।']],
    pore: (i) => `तंतु की दीवार में सोडियम चैनल का चित्र, 4 में से पल ${i}`, outside: 'तंतु के बाहर', inside: 'तंतु के अंदर', gateA: 'खोलने वाला द्वार', gateB: 'बंद करने वाला द्वार',
    held: (on, ok) => on ? `बंद करने वाले द्वार की गति 37 °C जितनी रखने पर संकेत ${ok ? '38 °C पर भी पहुँच जाता है' : 'खो जाता है'}।` : `किसी द्वार की गति कम न रखने पर संकेत 38 °C पर ${ok ? 'पहुँच जाता है' : 'खो जाता है'}।`,
    ready: 'भेजने के लिए तैयार।', sending: 'भेज रहे हैं…', burst: (hz, n) => `${hz} संकेत प्रति सेकंड पर ${n === 10 ? 'सभी 10 संकेत' : `10 में से ${n} संकेत`} पहुँचते हैं।`,
    bundle: (T, n) => `${T} °C पर ${n === 10 ? 'सभी 10 तंतुओं के संकेत पहुँचते हैं' : n === 0 ? '10 में से किसी तंतु का संकेत नहीं पहुँचता' : `10 में से ${n} तंतुओं के संकेत पहुँचते हैं`}।`,
  };
  HI.quiz = [
    [['संकेत रास्ते में कमज़ोर क्यों नहीं पड़ा?', [
      ['पहला धक्का इतना तेज़ था कि पूरे रास्ते चल गया', 'एक धक्का चलते-चलते कमज़ोर पड़ जाता। संकेत को बार-बार नया करना पड़ता है।'],
      ['हर अंतराल ने उसे फिर से बनाया', 'हर अंतराल पर सोडियम अंदर आता है और वोल्टेज को फिर पूरी ऊँचाई तक ले जाता है।'],
      ['सोडियम तंतु में ऐसे बहा जैसे पाइप में पानी', 'सोडियम तंतु की पूरी लंबाई में नहीं चलता। वह हर अंतराल पर दीवार से अंदर आता है। आगे बढ़ता है विद्युत बदलाव।']]],
    ['जब कोई अंतराल सक्रिय होता है, तब क्या तेज़ी से अंदर आता है?', [
      ['सोडियम', 'सोडियम पर विद्युत आवेश होता है। चैनल खुलते ही वह अंदर आता है और वोल्टेज उछल जाता है।'],
      ['इंसुलेशन', 'इंसुलेशन तंतु पर लिपटी परत है। संकेत गुज़रते समय वह अपनी जगह ही रहती है।'],
      ['गर्मी', 'गर्मी की बात पाठ 4 में है, पर संकेत ख़ुद विद्युत का है। वह आवेशित कणों के अंदर आने से बनता है।']]]],
    [['संकेत फिर से कहाँ बनता है?', [
      ['पूरे तंतु पर, हर जगह बराबर', 'घेरों को फिर देखिए। वे कुछ ही जगहों पर दिखते हैं।'],
      ['इंसुलेशन के नीचे', 'वहाँ तंतु ढका हुआ है, और उसके नीचे सोडियम का कोई घेरा नहीं दिखता।'],
      ['अंतरालों पर', 'सोडियम केवल अंतरालों पर अंदर आता है। इसीलिए कहते हैं कि संकेत उछलता हुआ चलता है।']]],
    ['इंसुलेशन क्या करता है?', [
      ['वह आवेश बनाता है जिससे संकेत बनता है', 'आवेश अंतरालों पर अंदर आने वाले सोडियम से मिलता है। इंसुलेशन आवेश नहीं बनाता।'],
      ['रास्ते में आवेश को रिसने से रोकता है', 'अंतरालों के बीच कम आवेश खोता है, इसलिए अगला अंतराल जल्दी आवेशित हो जाता है।'],
      ['संकेत को रोकता है ताकि तंत्रिका आराम कर सके', 'यह इसका उल्टा करता है। इंसुलेशन संकेत को अगले अंतराल तक पहुँचने में मदद करता है।']]]],
    [['इंसुलेशन हटाने पर सबसे पहले क्या हुआ?', [
      ['संकेत तुरंत रुक गया', 'नतीजों की सूची देखिए। रुकने से पहले संकेत कई बार पहुँचा।'],
      ['संकेत को देर होने लगी', 'वह पहुँचता रहा, पर हर बार थोड़ी और देर से। केवल आख़िरी कदम ने उसे रोका।'],
      ['संकेत और तेज़ हो गया', 'सूची में समय देखिए। हर कदम पर संकेत देर से पहुँचा, जल्दी नहीं।']]],
    ['आख़िर में संकेत क्यों रुक गया?', [
      ['स्वस्थ खंडों का इंसुलेशन भी नष्ट हो गया', 'केवल दो खंड बदले। बाक़ी तंतु स्वस्थ रहा।'],
      ['वह मुड़कर शुरुआत की ओर लौट गया', 'वह लौटा नहीं। धूसर निशान दिखाता है कि वह क्षतिग्रस्त हिस्से पर ही ख़त्म हो गया।'],
      ['क्षतिग्रस्त हिस्से के पार बहुत कम आवेश पहुँचा', 'क्षतिग्रस्त हिस्से में बहुत आवेश खो गया, इसलिए उसके आगे के अंतराल सक्रिय नहीं हुए।']]]],
    [['तंतु गर्म होने पर संकेत किस वजह से रुकता है?', [
      ['इंसुलेशन से ज़्यादा आवेश रिसने लगता है', 'इस मॉडल में दोनों तापमानों पर इंसुलेशन एक जैसा है। केवल द्वारों की गति बदलती है।'],
      ['बंद करने वाला द्वार जल्दी बंद होता है', 'लहर जल्दी ख़त्म हो जाती है। केवल इस द्वार की गति 37 °C जितनी रखिए, तो संकेत 38 °C पर भी पहुँच जाता है।'],
      ['खोलने वाला द्वार अटक जाता है', 'गर्मी खोलने वाले द्वार को तेज़ करती है, अटकाती नहीं। आपने जिस द्वार की गति कम रखी थी, वह दूसरा था।']]],
    ['गर्म तंतु में संकेत खो गया है। मॉडल में 37 °C तक ठंडा करने पर क्या होता है?', [
      ['संकेत फिर पहुँच जाता है', 'द्वार फिर धीमा हो जाता है और लहर ज़्यादा देर चलती है। यहाँ गर्मी से कोई नई क्षति नहीं हुई।'],
      ['नया इंसुलेशन बनने तक संकेत खोया रहता है', 'इंसुलेशन बदला ही नहीं, इसलिए उसे फिर बनने की ज़रूरत नहीं। तंतु को फिर ठंडा करके देखिए।'],
      ['संकेत पहुँचता है, पर तभी जब द्वार की गति कम रखी जाए', '37 °C पर द्वार पहले से उसी गति पर है। कुछ और करने की ज़रूरत नहीं।']]]],
    [['क्षतिग्रस्त तंतु में कौन-से संकेत खो गए?', [
      ['धीमी दर वाले, क्योंकि तंतु उन्हें भूल गया', '10 प्रति सेकंड पर फिर भेजिए। बीच में सँभलने का समय मिले, तो सभी पहुँच जाते हैं।'],
      ['सभी, चाहे दर कुछ भी हो', '10 संकेत प्रति सेकंड फिर आज़माइए और पहुँचे हुए संकेत गिनिए।'],
      ['तेज़ दर वाले कुछ संकेत', 'अगला संकेत आने तक तंतु सँभला नहीं था, इसलिए कुछ संकेत खो गए।']]],
    ['दसों तंतु एक साथ विफल क्यों नहीं हुए?', [
      ['हर तंतु पर इंसुलेशन अलग मात्रा में था', 'इंसुलेशन के छोटे फ़र्क़ से हर तंतु की अपनी सीमा बनी।'],
      ['हर तंतु का तापमान अलग था', 'दसों का तापमान हमेशा एक ही था।'],
      ['ऊपर वाले तंतु पहले गर्म किए गए', 'सभी एक साथ गर्म किए गए। चित्र में उनकी जगह से फ़र्क़ नहीं पड़ता।']]]],
    [['MS वाला एक दोस्त पूछता है कि उसके लिए कितनी गर्मी सुरक्षित है। यह मॉडल उसे क्या बता सकता है?', [
      ['उसकी सीमा 37.3 °C है, पाठ 4 के तंतु की तरह', 'वह सिमुलेशन का एक तंतु था, जिसे इसलिए चुना गया क्योंकि वह ठीक सीमा पर है। वह किसी व्यक्ति की सीमा नहीं है।'],
      ['उसकी अपनी सीमा के बारे में कुछ नहीं', 'यह सिमुलेशन का एक तंतु है, कोई व्यक्ति नहीं। यह सवाल उसके डॉक्टर या MS टीम से पूछना चाहिए।'],
      ['आधी डिग्री की गर्मी उसके लिए हमेशा बहुत ज़्यादा है', 'मॉडल के ज़्यादातर तंतु आधी डिग्री में नहीं बदलते। और यहाँ का कोई तंतु आपके दोस्त की जगह नहीं ले सकता।']]]],
  ];
  // the right option is marked once, in the English list
  HI.quiz.forEach((set, l) => set.forEach((q, i) => q[1].forEach((o, k) => { o[2] = EN.quiz[l][i][1][k][2]; })));
  const claimHi = (q, can, why, other) => [q, can ? [['दे सकता है', why, 1], ['नहीं दे सकता', other]] : [['दे सकता है', other], ['नहीं दे सकता', why, 1]]];
  HI.claims = [
    claimHi('क्या तापमान की थोड़ी-सी बढ़त सीमा पर खड़े तंतु का संकेत रोक सकती है?', 1, 'आपने यह होते देखा। 1973 में माइकल रैस्मिंस्की ने चूहे के क्षतिग्रस्त तंत्रिका तंतुओं में भी यही पाया।', 'यह बता सकता है। आपने पाठ 4 में यह देखा, और चूहे के तंत्रिका तंतुओं पर हुए प्रयोगों में भी यही मिला।'),
    claimHi('आपको कितनी गर्मी में लक्षण होने लगेंगे?', 0, 'यह एक तंतु है, कोई व्यक्ति नहीं। इसे आपके शरीर के बारे में कुछ नहीं पता।', 'यह नहीं। सिमुलेशन का एक तंतु पूरे व्यक्ति की जगह नहीं ले सकता।'),
    claimHi('असली तंतु को ठीक-ठीक कितना इंसुलेशन चाहिए?', 0, 'सटीक आँकड़े इसका सबसे कम पक्का हिस्सा हैं। यह मॉडल एक पुराने अध्ययन में बताए गए इंसुलेशन के लगभग एक तिहाई पर विफल होता है।', 'ठीक-ठीक नहीं। एक क्षतिग्रस्त खंड के लिए यह मॉडल प्रकाशित आँकड़े का लगभग एक तिहाई देता है।'),
    claimHi('इस मॉडल में संकेत खोने के पीछे कौन-सा द्वार है?', 1, 'मॉडल के जिन 30 रूपों की जाँच हुई, उन सभी में कारण बंद करने वाला द्वार था।', 'यह बता सकता है। एक-एक द्वार की गति 37 °C जितनी रखने से पता चलता है कि कौन-सा मायने रखता है, और मॉडल के 30 रूपों में एक ही जवाब मिला।'),
    claimHi('क्या MS वाले लोगों पर गर्मी के असर का एकमात्र कारण यही द्वार है?', 0, 'वैज्ञानिकों ने और कारण भी सुझाए हैं, और यह मॉडल बहुत कुछ छोड़ देता है।', 'यह नहीं। मॉडल एक संभव कारण दिखाता है और दूसरे कारणों को ख़ारिज नहीं कर सकता।'),
    claimHi('क्या इंसुलेशन बढ़ाना इलाज का काम करेगा?', 0, 'यह इलाज नहीं है। असली मरम्मत में इंसुलेशन इस तरह बराबर नहीं बढ़ता।', 'यह नहीं। मॉडल में इंसुलेशन एक स्लाइडर से बढ़ जाता है। शरीर ऐसे काम नहीं करता।'),
  ];
  let L = EN;

  // progress
  const clean = (v) => Object.fromEntries(IDS.filter((i) => v && typeof v === 'object' && v[i] === true).map((i) => [i, true]));
  let done = clean(store.get('learn', {})), here = '1';
  const count = () => Object.keys(done).length;

  // one fibre drawing with its own clock
  const FAST = 2200;
  function view(q) {
    const cv = $(q), f = App.fibre(cv), raw = f.draw; let t = 0, raf = 0;
    f.draw = () => raw.call(f, t);
    const v = {
      f, get t() { return t; }, narrow: () => (cv.clientWidth || innerWidth) < 600,
      get first() { return v.narrow() ? 11 : 8; }, get last() { return v.narrow() ? 20 : 22; },
      at(x) { cancelAnimationFrame(raf); raf = 0; t = x; f.draw(); },
      go(to, end = () => {}, from = t) {
        if (App.still.matches) { v.at(to); return end(); }
        v.at(from); let was = 0, n = Math.max(from, 0);
        const tick = (now) => { if (was) n += Math.min(60, now - was) / FAST; was = now; t = Math.min(n, to); f.draw(); if (t < to) raf = requestAnimationFrame(tick); else { raf = 0; end(); } };
        raf = requestAnimationFrame(tick);
      },
      // play a whole signal, then leave its trail on show
      play(r, segs) { f.set(r, segs); v.go(App.still.matches ? Math.min(1.6, r.ok ? r.fired[18] : 1.1) : r.ok ? Math.max(1.1, r.fired[22] + .25) : 1.5, undefined, 0); },
    };
    return v;
  }
  App.setPlay(false);
  const ring = (box, v, now) => { const { first, last } = v; box.innerHTML = Array.from({ length: last - first - 1 }, (_, i) => `<span${i + 1 === now ? ' class="now"' : ''}>${i + 1}</span>`).join(''); [...box.children].forEach((e, i) => { e.style.left = (i + 1) / (last - first) * 100 + '%'; }); };

  // 1. follow a signal
  const v1 = view('#cv1'); let one = null, k1 = 0, going = false;
  const crest = (k) => { let b = 0, top = -1e9; for (let i = 0; i < one.frames; i++) { const x = one.I[i * one.nodes + k]; if (x > top) { top = x; b = i; } } return b * one.step; };
  const end1 = () => v1.last - v1.first - 1;
  function show1() {
    k1 = Math.min(k1, end1()); ring($('#nos1'), v1, going ? 0 : k1);
    $('#step').textContent = !k1 ? L.begin : k1 < end1() ? L.nextGap : L.restart;
    settle('#say1', '#live1', going ? L.running : !k1 ? L.idle : k1 === end1() ? L.arrived(k1) : L.at(k1, crest(v1.first + k1).toFixed(2)));
  }
  function move1(k) { if (!one) return; const back = k <= k1; k1 = k; going = false; v1.go(crest(v1.first + k), undefined, back ? 0 : v1.t); show1(); }
  $('#step').onclick = () => move1(k1 && k1 < end1() ? k1 + 1 : 1);
  $('#press').onclick = () => move1(1);
  $('#flow').onclick = () => { if (!one) return; const from = k1 && k1 < end1() && !going ? v1.t : 0; k1 = end1(); going = true; show1(); v1.go(crest(v1.first + k1), () => { going = false; show1(); }, from); };
  App.run({ T: 37, record: .005, tstop: 1 }).then((r) => { one = r; v1.f.set(r, 0); v2.f.set(r, 0); show1(); show2(); });

  // 2. scrub time
  const v2 = view('#cv2'), time = $('#time'), GOAL = 16;
  function show2() {
    const t = +time.value, goal = GOAL - v2.first; ring($('#nos2'), v2, goal);
    $('#timeOut').textContent = L.ms(t.toFixed(2)); time.setAttribute('aria-valuetext', L.msLong(t.toFixed(3)));
    if (!one) return; v2.at(t);
    const fr = Math.round(t / one.step) * one.nodes; let g = 0; for (let k = 1; k < one.nodes; k++) if (one.I[fr + k] > one.I[fr + g]) g = k;
    settle('#say2', '#live2', g - v2.first < 1 ? L.surgeOut(goal) : L.surge(g - v2.first, goal));
  }
  time.oninput = show2;

  // 3. strip insulation
  const v3 = view('#cv3'); let rows = [], busy3 = 0, turn3 = 0, onTime = 0;
  const pct = (i) => { const p = 100 / 2 ** i; return p % 1 ? p.toFixed(1) : String(p); };
  function show3() {
    const n = rows.length - 1, r = rows[n];
    $('#peel').setAttribute('aria-disabled', String(!!r && !r.ok)); $('#mend').setAttribute('aria-disabled', String(n < 1));
    $('#log').innerHTML = rows.map((x, i) => `<li${x.ok ? '' : ' class="stop"'}><b>${pct(i)}%</b><i></i><em>${L.log(x.ok, i && x.late)}</em></li>`).join('');
    [...$('#log').children].forEach((e, i) => { e.children[1].style.width = 100 / 2 ** i + '%'; });
    if (r) settle('#say3', '#live3', n ? L.peel(pct(n), r.ok, r.late) : L.peelStart);
  }
  function peel(i) {
    const mine = ++turn3; busy3 = 1;
    App.run({ T: 37, f: 1 / 2 ** i, n: i ? 2 : 0 }).then((r) => {
      if (mine !== turn3) return; busy3 = 0; if (!i) { onTime = r.fired[27]; rows = []; }
      rows[i] = { ok: r.ok, late: r.ok ? (r.fired[27] - onTime).toFixed(2) : '', r }; v3.play(r, i ? 2 : 0); show3();
    });
  }
  $('#peel').onclick = () => { const n = rows.length; if (!busy3 && n && rows[n - 1].ok) peel(n); };
  $('#mend').onclick = () => { if (rows.length > 1) peel(0); };
  $('#again3').onclick = () => { const n = rows.length; if (n && !busy3) v3.play(rows[n - 1].r, n > 1 ? 2 : 0); };

  // 4. warm it
  const v4 = view('#cv4'), v5 = view('#cv5'), LOW = 365, HIGH = 380, seen = {}; let T4 = 370, held = false, last5 = null;
  const deg = (x) => (x / 10).toFixed(1);
  function show4() {
    $('#deg').textContent = deg(T4) + ' °C'; $('#warmth').style.setProperty('--field', field(T4 / 10));
    $('#cool').setAttribute('aria-disabled', String(T4 <= LOW)); $('#warm').setAttribute('aria-disabled', String(T4 >= HIGH));
    const ok = seen[T4], by = seen[T4 + (ok ? 1 : -1)]; if (ok !== undefined) settle('#say4', '#live4', L.deg(deg(T4), ok, by !== undefined && by !== ok));
  }
  function heat() { const T = T4; show4(); App.simulate('warm', { T: T / 10, ...PRESET }, (r) => { seen[T] = r.ok; if (T !== T4) return; v4.play(r, PRESET.n); show4(); }); }
  $('#warm').onclick = () => { if (T4 < HIGH) { T4++; heat(); } }; $('#cool').onclick = () => { if (T4 > LOW) { T4--; heat(); } };
  function show5() { $('#hold').setAttribute('aria-pressed', String(held)); if (last5) settle('#say5', '#live5', L.held(last5.on, last5.ok)); }
  function grip() { const on = held; show5(); App.simulate('hold', { T: 38, ...PRESET, hold: on ? 'h' : null }, (r) => { if (on !== held) return; last5 = { on, ok: r.ok }; v5.play(r, PRESET.n); show5(); }); }
  $('#hold').onclick = () => { held = !held; grip(); };

  const phase = $('#phase');
  function showPore() {
    const p = +phase.value, open = p === 1 || p === 2, shut = p === 2, ion = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#ffbf1f" stroke="#11243d" stroke-width="2"/>`;
    const out = [[40, 62], [92, 44], [128, 78], [236, 48], [286, 72], [326, 46]], mid = p === 1 ? [[180, 62], [180, 104], [180, 146], [180, 190], [150, 222], [214, 226]] : p === 2 ? [[70, 236], [122, 258], [300, 246]] : p === 3 ? [[52, 244], [306, 262]] : [];
    const wall = (x, w) => `<rect x="${x}" y="100" width="${w}" height="70" fill="#b2c7d4" stroke="#11243d" stroke-width="2"/>`;
    const side = (x) => `<rect x="${x}" y="88" width="26" height="94" fill="#a9c8ea" stroke="#11243d" stroke-width="2"/>`;
    $('#pore').innerHTML = `<rect width="360" height="300" fill="#fff"/><rect y="135" width="360" height="165" fill="#dfeaf0"/>${wall(-4, 142)}${wall(222, 142)}
      ${side(134)}${side(200)}<text x="10" y="22">${L.outside}</text><text x="10" y="290">${L.inside}</text>
      ${open ? '<path d="M164 116v32M196 116v32" stroke="#11243d" stroke-width="7"/>' : '<path d="M160 131h40" stroke="#11243d" stroke-width="9"/>'}
      ${shut ? '<path d="M213 182q22 26 -16 18" fill="none" stroke="#7d3c8c" stroke-width="4"/><circle cx="180" cy="190" r="19" fill="#7d3c8c" stroke="#11243d" stroke-width="2"/>' : '<path d="M213 182q10 30 32 26" fill="none" stroke="#7d3c8c" stroke-width="4"/><circle cx="256" cy="212" r="19" fill="#7d3c8c" stroke="#11243d" stroke-width="2"/>'}
      ${[...out, ...mid].map((q) => ion(...q)).join('')}
      <rect x="232" y="108" width="122" height="24" fill="#b2c7d4"/><text x="352" y="126" text-anchor="end">${L.gateA}</text><path d="M232 126L${open ? 204 : 200} 131" stroke="#11243d" stroke-width="1.5"/>
      <text x="352" y="${shut ? 216 : 250}" text-anchor="end">${L.gateB}</text>`;
    $('#pore').setAttribute('aria-label', L.pore(p + 1));
    $('#phaseOut').textContent = L.phases[p][0]; phase.setAttribute('aria-valuetext', L.phases[p][0]);
    settle('#sayP', '#liveP', L.phases[p][1]);
  }
  phase.oninput = showPore;

  // 5. bursts and a bundle
  const bits = [...Array(10).keys()], BUNDLE = [.0215, .026, .02, .0225, .021, .03, .0195, .023, .0205, .022];
  let timers = [], sent = null, T7 = 370, turn7 = 0, passed = null;
  ['#out', '#in'].forEach((q) => { $(q).innerHTML = '<i></i>'.repeat(10); });
  const hz = () => $('#hz input:checked').value, mask = (r) => window.BURST[r][20], tally = (r) => bits.filter((i) => mask(r) >> i & 1).length;
  const dot = (i, r) => { $('#out').children[i].className = 'on'; $('#in').children[i].className = mask(r) >> i & 1 ? 'on' : 'miss'; };
  function blank() { timers.forEach(clearTimeout); timers = []; sent = null; [...$$('#out i'), ...$$('#in i')].forEach((e) => { e.className = 'wait'; }); }
  function show6() { if (timers.length) return write('#say6', L.sending); settle('#say6', '#live6', sent ? L.burst(sent, tally(sent)) : L.ready); }
  $('#hz').onchange = () => { blank(); show6(); };
  $('#send').onclick = () => {
    const r = hz(), gap = { 10: 420, 50: 300, 100: 210, 200: 130 }[r]; blank();
    const finish = () => { timers = []; sent = r; show6(); };
    if (App.still.matches) { bits.forEach((i) => dot(i, r)); return finish(); }
    bits.forEach((i) => timers.push(setTimeout(() => dot(i, r), 60 + i * gap))); timers.push(setTimeout(finish, 260 + 9 * gap)); show6();
  };
  function show7() {
    $('#bunDeg').textContent = deg(T7) + ' °C'; $('#bunCool').setAttribute('aria-disabled', String(T7 <= 370)); $('#bunWarm').setAttribute('aria-disabled', String(T7 >= 400));
    if (!passed) return;
    $('#bundle').innerHTML = passed.map((ok, i) => {
      const y = 17 + i * 33, seg = (x) => `<path d="M${x + 3} ${y - 8}h50M${x + 3} ${y + 8}h50" stroke="#1c5ba6" stroke-width="5"/>`, hurt = (x) => `<path d="M${x + 3} ${y - 8}h50M${x + 3} ${y + 8}h50" stroke="#7d3c8c" stroke-width="2.5" stroke-dasharray="7 7"/>`;
      return `<path d="M0 ${y}H${ok ? 600 : 285}" stroke="#ffbf1f" stroke-width="9"/>${ok ? '' : `<path d="M285 ${y}H600" stroke="#b2c7d4" stroke-width="9"/>`}${[0, 1, 2, 3, 6, 7, 8, 9].map((j) => seg(j * 57 + 14)).join('')}${[4, 5].map((j) => hurt(j * 57 + 14)).join('')}
        ${ok ? `<circle cx="618" cy="${y}" r="12" fill="#ffbf1f" stroke="#11243d" stroke-width="2.5"/>` : `<path d="M609 ${y - 9}l18 18m0 -18l-18 18" stroke="#8f1d15" stroke-width="4"/>`}`;
    }).join('');
    settle('#say7', '#live7', L.bundle(deg(passed.T), passed.filter(Boolean).length));
  }
  function bundle() {
    const mine = ++turn7, T = T7, got = []; let n = 0; show7();
    BUNDLE.forEach((f, i) => App.simulate('bundle' + i, { T: T / 10, f, n: 2, record: 0 }, (r) => { if (mine !== turn7) return; got[i] = r.ok; if (++n === BUNDLE.length) { passed = got; passed.T = T; show7(); } }));
  }
  $('#bunWarm').onclick = () => { if (T7 < 400) { T7 += 5; bundle(); } }; $('#bunCool').onclick = () => { if (T7 > 370) { T7 -= 5; bundle(); } };

  // questions: any number of tries, and every choice explains itself
  const picks = {}, solved = {};
  function ask(box, set, key, change) {
    box.textContent = '';
    set.forEach(([q, options], n) => {
      const id = key + n, fs = document.createElement('fieldset');
      fs.innerHTML = `<legend>${q}</legend><div class="pickone">${options.map((o) => `<button type="button"><span>${o[0]}</span><em></em></button>`).join('')}</div><p class="verdict" aria-live="polite"></p>`;
      const all = [...fs.querySelectorAll('button')], say = fs.querySelector('.verdict');
      const paint = () => all.forEach((b, i) => { const on = picks[id] && picks[id].has(i), good = options[i][2]; b.className = on ? good ? 'right' : 'wrong' : ''; b.lastChild.textContent = on ? good ? L.right : L.wrong : ''; });
      const last = () => { const s = picks[id]; say.textContent = s ? options[s.last][1] : ''; };
      all.forEach((b, i) => { b.onclick = () => { const s = picks[id] ||= new Set(); s.add(i); s.last = i; paint(); last(); if (options[i][2]) { solved[id] = true; change(); } }; });
      paint(); last(); box.append(fs);
    });
  }
  const boxes = $$('.lesson .quiz').map((box, i) => {
    const id = IDS[i], line = document.createElement('div'); line.className = 'onward';
    line.innerHTML = '<p aria-live="polite"></p><a class="plain"></a>'; box.closest('.lesson').append(line);
    return { id, box, say: line.firstChild, link: line.lastChild };
  });
  function finish(id) {
    if (done[id] || !EN.quiz[id - 1].every((_, n) => solved[`q${id}-${n}`])) return;
    done = { ...clean(store.get('learn', {})), ...done, [id]: true }; store.set('learn', done); progress();
  }
  function progress() {
    $$('#course a').forEach((a, i) => {
      const id = IDS[i]; a.classList.toggle('done', !!done[id]); a.querySelector('em').textContent = done[id] ? L.done : '';
      if (id === here) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    write('#where', here === 'end' ? L.whereEnd(count()) : L.where(here, done[here], count()).trim());
    boxes.forEach(({ id, say, link }) => {
      const n = +id + 1, ok = done[id], t = ok ? L.finished(id) : L.todo(EN.quiz[id - 1].length); if (say.textContent !== t) say.textContent = t;
      link.className = ok ? 'plain solid' : 'plain'; link.setAttribute('href', n > 6 ? '#end' : '#' + n); link.textContent = n > 6 ? ok ? L.last : L.skipEnd : ok ? L.next(n) : L.skip(n);
    });
    $('#endH').textContent = L.endH[+(count() === 6)]; $('#endSay').textContent = count() === 6 ? L.allDone : L.some(count());
    [...$('#recap').children].forEach((li, i) => {
      let a = li.querySelector('a'); if (!a) { a = document.createElement('a'); a.href = '#' + IDS[i]; li.append(a); }
      a.textContent = done[IDS[i]] ? L.back : L.fresh; a.setAttribute('aria-label', `${a.textContent}: ${L.names[i]}`);
    });
    if ($('#sure').hidden) $('#wipe').hidden = !count(); if (count()) $('#wiped').hidden = true;
  }

  // clearing asks first
  function sure(on) { $('#sure').hidden = !on; $('#wipe').hidden = on || !count(); }
  $('#wipe').onclick = () => { sure(true); $('#sureQ').focus(); };
  $('#keep').onclick = () => { sure(false); ($('#wipe').hidden ? $('#words summary') : $('#wipe')).focus(); };
  $('#yes').onclick = () => {
    done = {}; store.set('learn', done); [picks, solved].forEach((o) => Object.keys(o).forEach((k) => delete o[k]));
    sure(false); quizzes(); progress(); $('#wiped').hidden = false; $('#wiped').focus();
  };
  addEventListener('storage', (e) => { if (e.key === 'hd-learn' || e.key === null) { done = clean(store.get('learn', {})); progress(); } });

  // one lesson at a time; the address says which
  const valid = (h) => IDS.includes(h) || h === 'end', asked = () => location.hash.slice(1), parts = $$('[data-lesson]');
  const begun = {};
  const begin = { 3: () => peel(0), 4: () => { heat(); grip(); }, 5: bundle };
  function open(id, focus) {
    here = id; parts.forEach((s) => { s.hidden = s.dataset.lesson !== id; });
    $('#wiped').hidden = true; if (!$('#sure').hidden) sure(false);
    if (begin[id] && !begun[id]) { begun[id] = 1; begin[id](); }
    title(); progress();
    if (id === '1') show1(); if (id === '2') show2();
    if (!focus) return;
    const h = parts.find((s) => !s.hidden).querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
    const top = matchMedia('(max-width: 64em)').matches ? $('#course').getBoundingClientRect().top + scrollY - 8 : 0; scrollTo({ top, behavior: 'instant' });
  }
  const title = () => { document.title = `${here === 'end' ? L.endName : L.names[here - 1]}. ${L.page}`; };
  addEventListener('hashchange', () => { if (valid(asked())) open(asked(), true); });
  // do first, then read: the explanation waits until the lesson's own controls have been used
  parts.forEach((s) => {
    const after = s.querySelector('.after'), id = s.dataset.lesson; if (!after || id === '6' || done[id]) return;
    const wait = $('#firstBox').content.firstElementChild.cloneNode(true); after.before(wait); after.hidden = true;
    const show = (e) => { if (e.type === 'click' && !e.target.closest('button')) return; wait.remove(); after.hidden = false; ['click', 'input'].forEach((t) => s.removeEventListener(t, show)); };
    ['click', 'input'].forEach((t) => s.addEventListener(t, show));
  });
  try { history.scrollRestoration = 'manual'; } catch {}
  let wide = v1.narrow();
  addEventListener('resize', () => { if (v1.narrow() !== wide) { wide = v1.narrow(); App.hush(() => { if (one && here === '1') { if (k1) { k1 = Math.min(k1, end1()); v1.at(crest(v1.first + k1)); } show1(); } show2(); }); } });

  function quizzes() {
    boxes.forEach(({ id, box }) => ask(box, L.quiz[id - 1], `q${id}-`, () => finish(id)));
    ask($('#claims'), L.claims, 'c', () => {});
  }
  onLang((hi) => {
    const was = L; L = hi ? HI : EN; if (was !== L || !$('#claims').children.length) quizzes();
    const kept = store.get('learn', null); if (kept) done = clean(kept);
    title(); progress(); show1(); show2(); show3(); show4(); show5(); showPore(); show6(); show7();
  });

  open(valid(asked()) ? asked() : IDS.find((i) => !done[i]) || 'end', false);
  App.start({
    title: 'सीखें: आधी डिग्री', h1: 'सीखें', lead: 'छह छोटे पाठ: तंत्रिका कैसे काम करती है, और क्षतिग्रस्त तंत्रिका पर गर्मी क्या असर कर सकती है। पहले से कुछ जानना ज़रूरी नहीं है।', course: 'पाठ',
    s1: 'संकेत', s2: 'इंसुलेशन', s3: 'क्षति', s4: 'गर्मी', s5: 'कई एक साथ', s6: 'सीमाएँ',
    h_1: HI.names[0], h_2: HI.names[1], h_3: HI.names[2], h_4: HI.names[3], h_5: HI.names[4], h_6: HI.names[5], saw: 'आपने क्या देखा',
    do1: 'यह एक तंत्रिका तंतु का छोटा-सा हिस्सा है। संकेत शुरू करने के लिए तंतु को दबाइए। फिर एक-एक अंतराल पर उसके साथ आगे बढ़िए।', press: 'तंतु में संकेत शुरू करें', flow: 'चलने दें',
    key1: 'नीला हिस्सा इंसुलेशन है। संख्याएँ नीले खंडों के बीच के अंतराल दिखाती हैं। पीला हिस्सा संकेत है, जो दाईं ओर बढ़ता है। इसे धीमा किया गया है ताकि आप देख सकें।',
    a1: 'तंत्रिका तंतु एक लंबा, पतला धागा है जो संदेश पहुँचाता है। इसका संकेत एक तेज़ विद्युत बदलाव है जो इस धागे पर आगे बढ़ता है।',
    b1: 'हर अंतराल पर बहुत छोटे छिद्र होते हैं, जिन्हें चैनल कहते हैं। संकेत आने पर वे खुलते हैं और सोडियम तेज़ी से अंदर आता है। सोडियम पर विद्युत आवेश होता है, इसलिए वोल्टेज उछल जाता है। वही पीली चोटी है।',
    c1: 'हर अंतराल इस चोटी को फिर से बनाता है। इसीलिए वह रास्ते में कमज़ोर नहीं पड़ती।', d1: 'एक मिलीसेकंड एक सेकंड का हज़ारवाँ हिस्सा है। संकेत यह हिस्सा एक मिलीसेकंड से भी काफ़ी कम समय में पार कर लेता है।',
    do2: 'समय में आगे-पीछे जाने के लिए स्लाइडर खिसकाइए। घेरा दिखाता है कि सोडियम कहाँ अंदर आ रहा है। बड़ा घेरा मतलब तेज़ लहर। वहाँ रुकिए जहाँ काले निशान वाले अंतराल पर लहर सबसे तेज़ हो।', cv2: 'चुने हुए समय पर स्वस्थ तंतु का संकेत, जहाँ सोडियम अंदर आता है वहाँ घेरे', time: 'शुरू होने के बाद का समय',
    a2: 'घेरे केवल अंतरालों पर दिखते हैं। नीले इंसुलेशन के नीचे एक भी नहीं।', b2: 'इंसुलेशन तंतु पर लिपटी वसा की परत है। तंत्रिका में इसे माइलिन कहते हैं। यह आवेश को रिसने से रोकता है, इसलिए एक अंतराल की लहर अगले अंतराल को जल्दी आवेशित कर देती है।',
    c2: 'इस तरह संकेत केवल अंतरालों पर फिर से बनता है। कहते हैं कि वह उछलता हुआ चलता है। ये उछाल एक-दूसरे से मिले हुए हैं: जब एक अंतराल पर लहर सबसे तेज़ होती है, तब पड़ोसी अंतराल भी सक्रिय होते हैं।',
    do3: 'इस तंतु के दो खंडों का इंसुलेशन हटने वाला है। संकेत रुकने से पहले आप कितनी बार आधा इंसुलेशन हटा सकते हैं? पहले अनुमान लगाइए, फिर दबाइए।', cv3: 'दो खंडों का इंसुलेशन खोते तंतु में संकेत', key3: 'टूटी बैंगनी रेखाएँ दो क्षतिग्रस्त खंड दिखाती हैं। धूसर निशान दिखाता है कि संकेत कहाँ तक पहुँचा।',
    peel: 'आधा हटाएँ', again: 'फिर से भेजें', mend: 'पूरा लौटाएँ', logH: 'बचा इंसुलेशन और नतीजा',
    a3: 'क्षतिग्रस्त खंड से आवेश रिसता है, और उसे भरने में ज़्यादा आवेश लगता है। इसलिए अगला अंतराल धीरे भरता है और संकेत को देर हो जाती है।', b3: 'काफ़ी समय तक केवल देर होती है। फिर थोड़ा और इंसुलेशन हटते ही हद पार हो जाती है। क्षतिग्रस्त हिस्से के पार बहुत कम आवेश पहुँचता है, इसलिए उसके आगे के अंतराल सक्रिय नहीं होते और संकेत वहीं ख़त्म हो जाता है।',
    c3: 'मल्टीपल स्क्लेरोसिस (MS) में शरीर का प्रतिरक्षा तंत्र मस्तिष्क, रीढ़ (मेरुरज्जु) और आँख की तंत्रिकाओं के तंतुओं से यह इंसुलेशन हटा देता है।', d3: 'ये आँकड़े इस मॉडल के हैं। असली तंतु किसी और बिंदु पर विफल हो सकता है।',
    do4: 'इस तंतु के दो क्षतिग्रस्त खंडों पर लगभग 2% इंसुलेशन बचा है। 37&nbsp;°C पर यह अब भी काम करता है। इसे एक-एक छोटे कदम से गर्म कीजिए, जब तक संकेत रुक न जाए। फिर ठंडा कीजिए।', cv4: 'चुने हुए तापमान पर क्षतिग्रस्त तंतु का संकेत', cool: '0.1 °C ठंडा करें', warm: '0.1 °C गर्म करें',
    key4: 'हमने यह तंतु इसलिए चुना क्योंकि यह ठीक सीमा पर है। ज़्यादातर तंतु, स्वस्थ हों या क्षतिग्रस्त, इतने छोटे बदलाव से नहीं बदलते।',
    inH: 'अंतराल के अंदर देखिए', in1: 'सोडियम चैनल में दो द्वार होते हैं। एक उसे खोलता है, दूसरा बंद करता है। स्लाइडर खिसकाकर देखिए कि वे बारी-बारी से कैसे काम करते हैं।', phase: 'पल', inKey: 'यह एक चित्र है, सिमुलेशन नहीं। असली चैनल एक ही बड़ा अणु होता है जो अपना आकार बदलता है, और उसके द्वार ठीक इन्हीं जगहों पर नहीं होते।',
    holdH: 'इस विचार को जाँचिए', hold1: 'गर्मी सभी द्वारों को तेज़ कर देती है। क्या गड़बड़ी बंद करने वाले द्वार से होती है? यहाँ वही तंतु 38&nbsp;°C पर है। केवल इस द्वार की गति 37&nbsp;°C जितनी रखिए। ऐसा केवल मॉडल में किया जा सकता है।', cv5: '38 डिग्री पर क्षतिग्रस्त तंतु का संकेत', holdB: 'बंद करने वाले द्वार की गति 37 °C जितनी रखें',
    a4: 'गर्मी में बंद करने वाला द्वार जल्दी बंद होता है। लहर जल्दी ख़त्म होती है और कम आवेश लाती है। स्वस्थ तंतु का काम कम में भी चल जाता है। क्षतिग्रस्त हिस्से को लगभग पूरी लहर चाहिए, इसलिए उसके आगे के अंतराल सक्रिय नहीं होते।', b4: 'तंतु को ठंडा कीजिए, तो द्वार फिर धीमा हो जाता है और संकेत लौट आता है। कुछ नया खराब नहीं हुआ था।',
    c4: 'MS वाले कई लोगों के लक्षण गर्मी में कुछ समय के लिए बढ़ जाते हैं। इसे ऊथॉफ़ (Uhthoff) परिघटना कहते हैं। आपने जो देखा, वह इसका एक कारण हो सकता है।',
    do5: 'असली तंत्रिकाएँ जल्दी-जल्दी कई संकेत भेजती हैं। यह तंतु क्षतिग्रस्त है और 38&nbsp;°C पर है, फिर भी अकेला संकेत पहुँच जाता है। चुनिए कि दस संकेत कितनी तेज़ी से भेजने हैं।', hz: 'प्रति सेकंड संकेत', send: 'दस संकेत भेजें', sent: 'भेजे गए', got: 'पहुँचे', key5: 'संकेतों के ये नतीजे इसी तंत्रिका मॉडल से पहले ही निकाल लिए गए थे। इन्हें धीमा करके दिखाया गया है।',
    bunH: 'अब दस तंतुओं को एक साथ गर्म कीजिए', bun1: 'इनमें से हर तंतु में दो क्षतिग्रस्त खंड हैं, और हर एक पर बचा इंसुलेशन थोड़ा अलग है। पीला रंग दिखाता है कि संकेत कहाँ तक पहुँचा।', bunCool: 'आधी डिग्री ठंडा करें', bunWarm: 'आधी डिग्री गर्म करें', bunKey: 'हर तंतु का इंसुलेशन हमने चुना है। ये मान मरीज़ों से नहीं लिए गए हैं।',
    a5: 'हर संकेत के बाद तंतु पल भर के लिए थोड़ा बदला रहता है। कुछ सोडियम चैनल अब भी बंद रहते हैं, और धीमे पोटैशियम द्वार थोड़े खुले रहते हैं। अगला संकेत बहुत जल्दी आए, तो वह खो सकता है।', b5: 'इसलिए क्षतिग्रस्त तंतु धीमी दर वाले संकेत पहुँचा सकता है और तेज़ दर वाले खो सकता है।', c5: 'एक तंत्रिका में बहुत-से तंतु होते हैं। हर एक की अपनी सीमा होती है, इसलिए गर्मी से कुछ तंतु चुप हो जाते हैं और बाक़ी काम करते रहते हैं।',
    do6: 'मॉडल कुछ बातें जान-बूझकर छोड़ देता है। यहाँ छह बातें हैं जो आप जानना चाह सकते हैं। हर एक के लिए तय कीजिए कि यह मॉडल उसका जवाब दे सकता है या नहीं।',
    outH: 'यह क्या छोड़ देता है', a6: 'यह शरीर की मोटर तंत्रिकाओं के लिए बनाया गया था। MS मस्तिष्क, मेरुरज्जु और आँख की तंत्रिकाओं को नुकसान पहुँचाता है, और उनके तंतु अलग होते हैं।', b6: 'क्षति के केवल एक छोटे दायरे वाले तंतु ही 36 से 40&nbsp;°C के बीच संकेत खोते हैं। इसलिए केवल इससे यह पता नहीं चलता कि कितने लोगों को गर्मी का असर होता है या कितना तेज़ होता है।',
    c6: 'इसमें सूजन शामिल नहीं है। क्षति के बाद चैनलों में होने वाले बदलाव भी इसमें नहीं हैं। MS में तंत्रिका तंतु ख़ुद भी नष्ट हो सकते हैं। ठंडा करने से वे वापस नहीं आएँगे।', d6: 'वैज्ञानिकों ने और कारण भी सुझाए हैं। एक यह है कि गर्मी तंतु के आराम के समय के वोल्टेज को बदल देती है।',
    e6: 'अगर गर्मी का आप पर असर होता है, तो MS Trust की <a href="https://mstrust.org.uk/node/870">गर्मी के असर पर मार्गदर्शिका</a> (अंग्रेज़ी में) पढ़िए। अगर लक्षण नए हों या बहुत बढ़ गए हों, सामान्य से ज़्यादा देर रहें, ठंडा होने पर कम न हों, या साथ में बुखार या संक्रमण के संकेत हों, तो अपने डॉक्टर या MS टीम से संपर्क कीजिए।',
    recapH: 'कोर्स में क्या-क्या था', first: 'पहले ऊपर वाला प्रयोग कीजिए। फिर यहाँ उसका मतलब और सवाल दिखेंगे।', showNow: 'अभी दिखाएँ', r1: 'संकेत एक विद्युत बदलाव है। हर अंतराल उसे फिर से बनाता है।', r2: 'इंसुलेशन आवेश को अंदर रोके रखता है, इसलिए संकेत एक अंतराल से दूसरे तक उछल सकता है।', r3: 'इंसुलेशन नष्ट होने पर पहले संकेत को देर होती है, फिर वह रुक जाता है।', r4: 'गर्मी में सोडियम चैनल जल्दी बंद होते हैं। तब सीमा पर खड़ा तंतु विफल हो जाता है, और ठंडा होने पर फिर काम करता है।', r5: 'तेज़ दर वाले संकेत धीमी दर वालों से पहले विफल होते हैं, और हर तंतु की अपनी सीमा होती है।', r6: 'यह एक तंतु का मॉडल है। यह किसी एक व्यक्ति के बारे में नहीं बता सकता।',
    nextH: 'जो सीखा, उसे आज़माइए', n1: 'विफल होते तंतु को कम से कम मरम्मत में बचाइए।', n2: 'जिस खंड को चाहें क्षतिग्रस्त कीजिए और नापिए कि आपका तंतु कितनी गर्मी सह सकता है।', n3: 'देखिए कि क्या जाँचा गया, पहले क्या प्रकाशित हुआ था, और हम कितने पक्के हैं।',
    words: 'इस कोर्स के शब्द', w1: 'अंतराल', m1: 'दो इंसुलेशन वाले खंडों के बीच का छोटा खुला हिस्सा। संकेत यहीं फिर से बनता है। इसका वैज्ञानिक नाम रैनवियर नोड (node of Ranvier) है।', w2: 'खंड', m2: 'दो अंतरालों के बीच तंतु का वह हिस्सा जिस पर इंसुलेशन लिपटा होता है।', w3: 'इंसुलेशन या माइलिन', m3: 'तंत्रिका तंतु पर लिपटी वसा की परत। यह आवेश को रिसने से रोकती है।', w4: 'चैनल', m4: 'तंतु की दीवार में बहुत छोटा छिद्र। यह एक तरह के आवेशित कण को गुज़रने देता है, जैसे सोडियम।',
    w5: 'द्वार', m5: 'चैनल का वह भाग जो उसे खोलता या बंद करता है। सोडियम चैनल में एक द्वार खोलने वाला और एक बंद करने वाला होता है।', w6: 'संकेत', m6: 'तेज़ विद्युत बदलाव जो तंतु पर आगे बढ़ता है। इसका वैज्ञानिक नाम ऐक्शन पोटेंशियल (action potential) है।', w7: 'MS', m7: 'मल्टीपल स्क्लेरोसिस। इसमें प्रतिरक्षा तंत्र मस्तिष्क, मेरुरज्जु और आँख की तंत्रिकाओं के तंतुओं के इंसुलेशन को नुकसान पहुँचाता है।', w8: 'ऊथॉफ़ (Uhthoff) परिघटना', m8: 'जब गर्मी से MS के लक्षण कुछ समय के लिए बढ़ जाते हैं। शरीर ठंडा होने पर वे कम हो जाते हैं। इसका नाम आँखों के डॉक्टर विल्हेल्म ऊथॉफ़ पर है, जिन्होंने 1890 में व्यायाम के बाद नज़र धुँधली होने का वर्णन किया था।',
    wipe: 'मेरी प्रगति मिटाएँ', sureQ: 'क्या आप अपनी प्रगति मिटाना चाहते हैं? सभी पाठ अधूरे दिखेंगे। इसे वापस नहीं लाया जा सकता।', keep: 'रहने दें', yes: 'मिटाएँ', wiped: 'आपकी प्रगति मिट गई है।', kept: 'आपकी प्रगति केवल इसी डिवाइस पर रहती है।',
  });
})();
