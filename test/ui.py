# Browser test for Home, Experiments, the menu and the worksheets. Needs Playwright and Chrome.
# Usage: python3 test/ui.py [url] [chrome path]
import sys, re
from playwright.sync_api import sync_playwright
url = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/').rstrip('/') + '/'
exe = sys.argv[2] if len(sys.argv) > 2 else None
PAGES = ['index', 'experiments', 'lab', 'challenges', 'learn', 'evidence', 'classroom']
bad = 0
def check(name, ok, info=''):
    global bad
    print(('ok    ' if ok else 'FAIL  ') + name, '' if ok else info)
    bad += not ok
SET = "([q,v])=>{const t=document.querySelector(q);t.value=v;t.dispatchEvent(new Event('input'))}"
FITS = 'document.documentElement.scrollWidth<=innerWidth'
WIDE = "[document.documentElement.scrollWidth,...[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(e=>e.tagName+'#'+e.id+'.'+e.className)]"
ENGLISH = "[...document.querySelectorAll('h1,h2,h3,p,li:not([id]),label,legend,th,td,figcaption,button,output,summary,dt,dd,.menu a,.tabs a')].filter(e=>e.offsetParent&&!e.closest('[lang=en]')&&!/[\\u0900-\\u097F]/.test(e.textContent)&&/[A-Za-z]{4}/.test(e.textContent)&&e.id!=='lang').map(e=>e.textContent.trim().slice(0,40))"
SMALL = "[...document.querySelectorAll('button,input[type=range],.pick label,#holds label,summary,.menu a,.tabs a,.doors a,.foot li a')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.9).map(e=>e.id||e.textContent.trim())"
def watch(pg):
    er = []
    pg.on('pageerror', lambda e: er.append(str(e))); pg.on('console', lambda m: er.append(m.text) if m.type == 'error' else None)
    return er
def lang(pg, to):
    if pg.evaluate('document.documentElement.lang') != to: pg.click('#lang'); pg.wait_for_timeout(300)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for w, h in ((320, 640), (390, 844), (768, 1024), (1360, 800)):
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); er = watch(pg)
        for to in ('en', 'hi'):
            tag = f'{w}px {to}: '
            pg.goto(url + 'index.html'); pg.wait_for_timeout(900); lang(pg, to)
            check(tag + 'home, no sideways scroll', pg.evaluate(FITS), pg.evaluate(WIDE))
            for T, cls in ((37, 'ok'), (37.5, 'lost'), (36, 'ok'), (40, 'lost')):
                pg.evaluate(SET, ['#temp', T]); pg.wait_for_timeout(500)
                check(tag + f'{T} C is {cls}', cls in pg.get_attribute('#okB', 'class') and 'ok' in pg.get_attribute('#okA', 'class'))
            pg.goto(url + 'experiments.html'); pg.wait_for_timeout(900)
            check(tag + 'language carries to the next page', pg.evaluate('document.documentElement.lang') == to)
            check(tag + 'one experiment at a time', pg.locator('main > section:not(.room):visible').count() == 1)
            for v, cls in (('m', 'lost'), ('h', 'ok'), ('k', 'lost'), ('', 'lost')):
                pg.check(f'input[name=hold][value="{v}"]'); pg.wait_for_timeout(500)
                check(tag + f'gate "{v}" is {cls}', cls in pg.get_attribute('#okC', 'class'))
            check(tag + 'gates, no sideways scroll', pg.evaluate(FITS), pg.evaluate(WIDE))
            pg.click('.tabs a[href="#bursts"]'); pg.wait_for_timeout(200)
            check(tag + 'tab opens at the top', pg.is_visible('#bursts') and not pg.is_visible('#cause') and pg.evaluate('scrollY') == 0)
            pg.check('input[name=rate][value="100"]', force=True)
            n = []
            for T in (37, 38, 39): pg.evaluate(SET, ['#btemp', T]); n.append(pg.locator('#dBad .on').count())
            check(tag + f'bursts thin out {n}', n[0] == 10 and 0 < n[1] < 10 and n[2] == 0)
            pg.evaluate(SET, ['#btemp', 38]); pg.evaluate("document.querySelector('.deeper').open=true"); pg.check('input[name=reset][value=h]', force=True)
            check(tag + 'shutting gate reset restores the burst and says so', pg.locator('#dBad .on').count() == 10 and any(k in pg.inner_text('#burstText') for k in ('reset', 'रीसेट')))
            pg.check('input[name=reset][value=k]', force=True); check(tag + 'potassium reset at 100 a second counts nothing', pg.locator('#dBad .maybe').count() == 10 and pg.locator('#dGood .maybe').count() == 10)
            pg.check('input[name=rate][value="50"]', force=True); check(tag + 'potassium reset at 50 a second restores the burst', pg.locator('#dBad .on').count() == 10); pg.check('input[name=rate][value="100"]', force=True)
            pg.check('input[name=reset][value=""]', force=True); pg.click('#burst'); pg.wait_for_timeout(300)
            check(tag + 'burst plays, answer hidden', pg.locator('#dSent .wait').count() > 0 and pg.inner_text('#burstText') == ''); pg.wait_for_timeout(2900)
            check(tag + 'burst ends, answer shown', pg.inner_text('#burstText') != '' and pg.locator('#dSent .wait').count() == 0 and pg.locator('#dBad .on').count() == n[1])
            check(tag + 'bursts, no sideways scroll', pg.evaluate(FITS), pg.evaluate(WIDE))
            pg.click('.tabs a[href="#picture"]'); got = []
            for T in (36, 38, 40): pg.evaluate(SET, ['#ptemp', T]); got.append(int(re.search(r'(\d+)%', pg.inner_text('#picText')).group(1)))
            check(tag + f'picture breaks up {got}', got[0] > got[1] > got[2] and pg.evaluate(FITS))
            pg.click('.tabs a[href="#insulation"]'); pg.evaluate(SET, ['#ins', 19.5]); a = pg.inner_text('#spareText'); pg.evaluate(SET, ['#ins', 24])
            check(tag + 'more insulation, more degrees to spare', a != pg.inner_text('#spareText') and pg.evaluate(FITS))
            pg.go_back(); pg.wait_for_timeout(200); check(tag + 'Back returns to the last experiment', pg.is_visible('#picture'))
            for name in PAGES:
                pg.goto(url + name + '.html'); pg.wait_for_timeout(700)
                check(tag + f'{name}: fits, one menu item marked, language kept', pg.evaluate(FITS) and pg.locator('.menu a[aria-current=page]').count() == 1 and pg.evaluate('document.documentElement.lang') == to, pg.evaluate(WIDE))
                small = pg.evaluate(SMALL); check(tag + f'{name}: controls at least 44 px high', not small, small)
                ids = pg.evaluate("(()=>{const s=[...document.querySelectorAll('[id]')].map(e=>e.id);return s.filter((x,i)=>s.indexOf(x)!==i)})()"); check(tag + f'{name}: no repeated ids', not ids, ids)
                if to == 'hi': left = pg.evaluate(ENGLISH); check(tag + f'{name}: nothing left in English', not left, left)
        pg.goto(url + 'index.html'); pg.wait_for_timeout(500); check(f'{w}px sound is on to start', pg.inner_text('#sound') in ('Turn sound off', 'ध्वनि बंद करें'))
        pg.click('#lang'); pg.wait_for_timeout(300); check(f'{w}px back to English', pg.inner_text('h1') == 'Half a degree')
        for sheet in ('worksheet.html', 'worksheet-hi.html'):
            pg.goto(url + sheet); pg.wait_for_timeout(1500)
            check(f'{w}px {sheet} answers filled', all(pg.inner_text('#' + i) for i in ('aFail', 'q0', 'qm', 'qh', 'qk', 'aBurst')) and pg.evaluate(FITS))
        check(f'{w}px no errors', not er, er); c.close()

    c = b.new_context(viewport={'width': 1360, 'height': 800}); pg = c.new_page(); er = watch(pg)
    seen = set(); frame = set()
    for name in PAGES:
        pg.goto(url + name + '.html'); pg.wait_for_timeout(400)
        frame.add(pg.evaluate("document.querySelector('.menu').textContent.replace(/\\s+/g,' ')+document.querySelector('.foot').innerHTML.replace(/\\s+/g,' ')"))
        seen |= set(pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin))"))
    check('same menu and footer on every page', len(frame) == 1, len(frame))
    dead = [u for u in sorted({u.split('#')[0] for u in seen}) if pg.request.get(u).status != 200]; check('no dead links inside the site', not dead, dead)
    lost = []
    for u in sorted(u for u in seen if '#' in u):
        page, tag = u.split('#'); pg.goto(page); pg.wait_for_timeout(200)
        if '/challenges.html' in page or '/learn.html' in page: continue
        if not pg.evaluate('(i)=>!!document.getElementById(i)', tag): lost.append(u)
    check('every in-page link has a target', not lost, lost)
    pg.goto(url); pg.wait_for_timeout(500); pg.keyboard.press('Tab'); pg.keyboard.press('Enter'); check('skip link moves to the content', pg.evaluate("document.activeElement.id") == 'main')
    for at, box in (('experiments.html#bursts', '#bursts'), ('evidence.html#method', '#method'), ('challenges.html#just-right', '#puzzle'), ('learn.html#3', '[data-lesson="3"]')):
        pg.goto('about:blank'); pg.goto(url + at); pg.wait_for_timeout(500); pg.focus('.skip'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
        check(f'skip link stays on {at}', pg.evaluate("document.activeElement.id") == 'main' and pg.is_visible(box) and pg.url.endswith(at.split('#')[1]))
    pg.goto(url); pg.wait_for_timeout(500); a = pg.inner_text('#thenSay')
    for i in range(5): pg.click('#warmer')
    pg.wait_for_timeout(700); m = pg.inner_text('#thenSay')
    for i in range(5): pg.click('#cooler')
    pg.wait_for_timeout(700); check('home says what to do next, then leads to the reason', len({a, m, pg.inner_text('#thenSay')}) == 3 and pg.is_visible('#thenGo'))
    pg.evaluate("localStorage.setItem('hd-learn','\"hello\"');localStorage.setItem('hd-challenges','{\"a\":false}')"); pg.reload(); pg.wait_for_timeout(500); check('damaged progress is ignored', pg.inner_text('#goLearn') == 'Start here' and pg.inner_text('#goChal') == '')
    pg.evaluate('localStorage.clear()'); pg.goto(url + 'experiments.html#nonsense'); pg.wait_for_timeout(300); check('an unknown experiment opens the first', pg.is_visible('#cause'))
    pg.goto(url + 'experiments.html#picture'); pg.wait_for_timeout(500); check('a direct link opens the right experiment at the top', pg.is_visible('#picture') and pg.evaluate('scrollY') == 0)
    check('no errors on any page', not er, er); c.close()

    # problems found in review, kept as tests
    c = b.new_context(viewport={'width': 1360, 'height': 800}); pg = c.new_page(); pg.goto(url); pg.wait_for_timeout(800)
    pg.evaluate(SET, ['#temp', 39]); pg.wait_for_timeout(400); pg.click('.menu a[href^="experiments"]'); pg.wait_for_timeout(500); pg.go_back(); pg.wait_for_timeout(1500)
    check('Back button: control and result agree', pg.inner_text('#tempOut').startswith(f"{float(pg.input_value('#temp')):.1f}") and (float(pg.input_value('#temp')) >= 37.3) == ('lost' in pg.get_attribute('#okB', 'class')))
    q = c.new_page(); q.goto(url); q.wait_for_timeout(1500); a = q.evaluate("[...document.querySelectorAll('.sr')].every(e=>!e.textContent)")
    q.goto(url + 'experiments.html'); q.wait_for_timeout(1500); check('screen readers hear nothing until the person acts', a and q.evaluate("[...document.querySelectorAll('.sr')].every(e=>!e.textContent)")); c.close()
    pg = b.new_page(viewport={'width': 1360, 'height': 800}); pg.goto(url); pg.wait_for_timeout(1500)
    wrong = pg.evaluate("""async()=>{const t=document.querySelector('#temp'),b=document.querySelector('#okB');let bad=0;
      for(let i=360;i<=399;i++){t.value=i/10;t.dispatchEvent(new Event('input'));await new Promise(r=>setTimeout(r,40));if(i>378&&b.className.includes('ok'))bad++}return bad}""")
    check('fast drag keeps the result up to date', wrong == 0, wrong); pg.close()
    pg = b.new_page(viewport={'width': 320, 'height': 800})
    for name in PAGES:
        for to in ('en', 'hi'):
            pg.goto(url + name + '.html'); pg.wait_for_timeout(300); lang(pg, to); pg.evaluate("document.documentElement.style.fontSize='200%'"); pg.wait_for_timeout(300)
            check(f'{name} {to} 200% text: no sideways scroll', pg.evaluate(FITS), pg.evaluate(WIDE))
    pg.close(); c = b.new_context(); pg = c.new_page(); pg.goto(url + '#hi'); pg.wait_for_timeout(500)
    check('#hi opens Hindi', pg.evaluate('document.documentElement.lang') == 'hi')
    pg.click('#lang'); pg.reload(); pg.wait_for_timeout(500); check('choosing English sticks after #hi', pg.evaluate('document.documentElement.lang') == 'en')
    pg.evaluate("location.hash='hi'"); pg.wait_for_timeout(300); check('#hi works on an open page', pg.evaluate('document.documentElement.lang') == 'hi'); c.close()
    c = b.new_context(reduced_motion='reduce'); pg = c.new_page(); pg.goto(url); pg.wait_for_timeout(1500)
    A = "()=>{const c=document.querySelector('#cvB'),g=c.getContext('2d'),d=g.getImageData(Math.round(c.width*.85),0,1,Math.round(c.height*.6)).data;let y=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+2]<90)y++;return y}"
    a = pg.evaluate(A); pg.evaluate(SET, ['#temp', 37.5]); pg.wait_for_timeout(700); z = pg.evaluate(A)
    check(f'reduced motion still shows the difference ({a} against {z} px of signal past the damage)', a > 4 * max(z, 1)); c.close()
    # sound: a stand-in AudioContext counts what is made and played, the same way in every browser
    SPY = """(()=>{window.__made=0;window.__notes=0;window.__state='none';const P=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
      window.AudioContext=window.webkitAudioContext=class{constructor(){window.__made++;window.__state=this.state='suspended';this.currentTime=0;this.destination={}}
      resume(){window.__state=this.state='running';return Promise.resolve()} suspend(){window.__state=this.state='suspended';return Promise.resolve()}
      createOscillator(){window.__notes++;return{frequency:P(),connect:(n)=>n,start(){},stop(){}}} createGain(){return{gain:P(),connect:(n)=>n}}}})()"""
    ON, OFF = 'Turn sound off', 'Turn sound on'
    say = lambda q: (q.inner_text('#sound'), q.evaluate("document.querySelector('#sound').classList.contains('on')"))
    made = lambda q: q.evaluate('[window.__made, window.__notes]')
    def fresh(**k):
        x = b.new_context(**k); x.add_init_script(SPY); q = x.new_page(); return x, q, watch(q)
    c, pg, er = fresh()
    for name in ('index', 'experiments'):
        pg.goto(url + name + '.html'); pg.wait_for_timeout(1500)
        check(f'sound: {name} starts on', say(pg) == (ON, True), say(pg)); check(f'sound: {name} makes no AudioContext before a gesture', made(pg) == [0, 0], made(pg))
    lang(pg, 'hi'); check('sound: Hindi label says it is on', pg.inner_text('#sound') == 'ध्वनि बंद करें')
    c.close(); c, pg, er = fresh()
    pg.goto(url); pg.wait_for_timeout(1200); pg.click('#sound'); pg.wait_for_timeout(500)
    check('sound: first press on the button turns it off and plays nothing', say(pg) == (OFF, False) and made(pg) == [0, 0], (say(pg), made(pg)))
    pg.reload(); pg.wait_for_timeout(900); pg.click('h1'); check('sound: off survives a reload', say(pg) == (OFF, False) and made(pg) == [0, 0])
    pg.goto(url + 'experiments.html'); pg.wait_for_timeout(900); pg.click('h1'); check('sound: off survives a page change', say(pg) == (OFF, False) and made(pg) == [0, 0])
    lang(pg, 'hi'); check('sound: off survives the other language', pg.inner_text('#sound') == 'ध्वनि चालू करें' and made(pg) == [0, 0])
    lang(pg, 'en'); pg.click('#sound'); check('sound: it can be turned on again', say(pg) == (ON, True) and pg.evaluate('window.__state') == 'running')
    check('sound: no errors', not er, er); c.close()
    c, pg, er = fresh()
    pg.goto(url); pg.wait_for_timeout(1200); pg.keyboard.press('Tab'); pg.wait_for_timeout(200)
    check('sound: a key press starts the audio', pg.evaluate('[window.__made, window.__state]') == [1, 'running'], pg.evaluate('[window.__made, window.__state]'))
    pg.wait_for_timeout(5000); check('sound: notes play once allowed', made(pg)[1] > 0, made(pg))
    pg.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
    n = made(pg)[1]; pg.wait_for_timeout(5000); check('sound: stops when the tab is hidden', pg.evaluate('window.__state') == 'suspended' and made(pg)[1] == n)
    pg.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
    pg.click('[data-play]'); n = made(pg)[1]; pg.wait_for_timeout(5000); check('sound: stops on Pause', made(pg)[1] == n, (n, made(pg)[1])); c.close()
    c, pg, er = fresh()
    pg.goto(url + 'lab.html'); pg.wait_for_timeout(900); pg.click('h1'); pg.keyboard.press('Tab'); pg.wait_for_timeout(500)
    check('sound: pages without the button stay silent', made(pg) == [0, 0], made(pg)); c.close()
    c, pg, er = fresh(reduced_motion='reduce')
    pg.goto(url); pg.wait_for_timeout(900); pg.click('h1'); check('sound: reduced motion starts off', say(pg) == (OFF, False) and made(pg) == [0, 0], say(pg))
    pg.click('#sound'); pg.reload(); pg.wait_for_timeout(900); check('sound: a saved on wins over reduced motion', say(pg) == (ON, True), say(pg)); c.close()
    c, pg, er = fresh()
    c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})"); pg.goto(url); pg.wait_for_timeout(900)
    a = say(pg); pg.click('#sound'); check('sound: blocked storage starts on, toggles and logs nothing', a == (ON, True) and say(pg) == (OFF, False) and not er, (a, say(pg), er)); c.close()
    c = b.new_context(); pg = c.new_page(); warn = []; pg.on('console', lambda m: warn.append(m.text) if m.type in ('error', 'warning') else None)
    pg.goto(url); pg.wait_for_timeout(2500); before = list(warn); pg.click('h1'); pg.wait_for_timeout(1500)
    check('sound: real audio gives no errors or warnings', not before and not warn, warn); c.close()
    # the header stays on one row: brand, buttons and, when it is at the top, the menu share a centre line
    ROW = """(()=>{const els=[document.querySelector('.brand'),...document.querySelectorAll('.bar .tools button')],m=document.querySelector('.menu');
      if(getComputedStyle(m).position!=='fixed')els.push(...m.querySelectorAll('a'));
      const y=els.map((e)=>{const r=e.getBoundingClientRect();return r.top+r.height/2});return Math.round(Math.max(...y)-Math.min(...y))})()"""
    c = b.new_context(); pg = c.new_page()
    for name in ('index', 'experiments'):
        pg.goto(url + name + '.html'); pg.wait_for_timeout(700)
        for to in ('en', 'hi'):
            lang(pg, to); bad_at = []
            for w in (*range(900, 1401, 20), 1025, 1130, 1183, 1184, 1185):
                pg.set_viewport_size({'width': w, 'height': 800}); pg.wait_for_timeout(60)
                if pg.evaluate(ROW) > 4: bad_at.append(w)
            check(f'header on one row, 900 to 1400 px, {name} {to}', not bad_at, sorted(bad_at))
    c.close()
    c = b.new_context(java_script_enabled=False); pg = c.new_page(); pg.goto(url); check('message without JavaScript', pg.locator('noscript p').is_visible()); c.close()
    c = b.new_context(); c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})"); pg = c.new_page(); er = watch(pg)
    for name in PAGES: pg.goto(url + name + '.html?lang=hi'); pg.wait_for_timeout(500)
    check('works when storage is blocked', not er and 'lang=hi' in pg.get_attribute('.menu a', 'href'), er); c.close()
    b.close()
print('all passed' if not bad else f'{bad} failed'); sys.exit(bool(bad))
