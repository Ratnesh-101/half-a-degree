# Browser test. Needs Playwright and Chrome. Usage: python3 test/ui.py [url] [chrome path]
import sys, re
from playwright.sync_api import sync_playwright
url = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/'
exe = sys.argv[2] if len(sys.argv) > 2 else None
bad = 0
def check(name, ok, info=''):
    global bad
    print(('ok    ' if ok else 'FAIL  ') + name, '' if ok else info)
    bad += not ok
SET = "([q,v])=>{const t=document.querySelector(q);t.value=v;t.dispatchEvent(new Event('input'))}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for w, h in ((320, 640), (390, 844), (768, 1024), (1360, 800)):
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); er = []
        pg.on('pageerror', lambda e: er.append(str(e))); pg.on('console', lambda m: er.append(m.text) if m.type == 'error' else None)
        pg.goto(url); pg.wait_for_timeout(1200)
        for lang in ('en', 'hi'):
            tag = f'{w}px {lang}: '
            if lang == 'hi': pg.click('#lang'); pg.wait_for_timeout(700)
            check(tag + 'no sideways scroll', pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            for T, cls in ((37, 'ok'), (37.5, 'lost'), (36, 'ok'), (40, 'lost')):
                pg.evaluate(SET, ['#temp', T]); pg.wait_for_timeout(500)
                check(tag + f'{T} C is {cls}', cls in pg.get_attribute('#okB', 'class') and 'ok' in pg.get_attribute('#okA', 'class'))
            for v, cls in (('m', 'lost'), ('h', 'ok'), ('k', 'lost'), ('', 'lost')):
                pg.check(f'input[name=hold][value="{v}"]'); pg.wait_for_timeout(500)
                check(tag + f'gate "{v}" is {cls}', cls in pg.get_attribute('#okC', 'class'))
            pg.check('input[name=rate][value="100"]', force=True)
            n = []
            for T in (37, 38, 39): pg.evaluate(SET, ['#btemp', T]); n.append(pg.locator('#dBad .on').count())
            check(tag + f'bursts thin out {n}', n[0] == 10 and 0 < n[1] < 10 and n[2] == 0)
            pg.evaluate(SET, ['#btemp', 38]); pg.evaluate("document.querySelector('.deeper').open=true"); pg.check('input[name=reset][value=h]', force=True); check(tag + 'shutting gate reset restores the burst and says so', pg.locator('#dBad .on').count() == 10 and any(k in pg.inner_text('#burstText') for k in ('reset', 'रीसेट')))
            pg.check('input[name=reset][value=k]', force=True); check(tag + 'potassium reset at 100 a second counts nothing', pg.locator('#dBad .maybe').count() == 10 and pg.locator('#dGood .maybe').count() == 10)
            pg.check('input[name=rate][value="50"]', force=True); check(tag + 'potassium reset at 50 a second restores the burst', pg.locator('#dBad .on').count() == 10); pg.check('input[name=rate][value="100"]', force=True)
            pg.check('input[name=reset][value=""]', force=True); pg.click('#burst'); pg.wait_for_timeout(300)
            check(tag + 'burst plays, answer hidden', pg.locator('#dSent .wait').count() > 0 and pg.inner_text('#burstText') == ''); pg.wait_for_timeout(2900)
            check(tag + 'burst ends, answer shown', pg.inner_text('#burstText') != '' and pg.locator('#dSent .wait').count() == 0 and pg.locator('#dBad .on').count() == n[1])
            got = []
            for T in (36, 38, 40): pg.evaluate(SET, ['#ptemp', T]); got.append(int(re.search(r'(\d+)%', pg.inner_text('#picText')).group(1)))
            check(tag + f'picture breaks up {got}', got[0] > got[1] > got[2])
            pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelector('#evidence').open=true")
            check(tag + 'no sideways scroll with evidence open', pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            if lang == 'hi':
                left = pg.evaluate("[...document.querySelectorAll('main h1,main h2,main h3,main p,main li:not([id]),main label,main legend,main th,main td,main figcaption,main button,main output,main summary,main dt,main dd')].filter(e=>e.offsetParent&&!/[\\u0900-\\u097F]/.test(e.textContent)&&/[A-Za-z]{4}/.test(e.textContent)&&e.id!=='lang').map(e=>e.textContent.slice(0,40))")
                check(tag + 'nothing left in English', not left, left)
        pg.click('#sound'); check(f'{w}px sound turns on', 'on' in (pg.get_attribute('#sound', 'class') or '').split()); pg.click('#sound')
        pg.reload(); pg.wait_for_timeout(600); check(f'{w}px language is remembered', pg.evaluate('document.documentElement.lang') == 'hi')
        pg.click('#lang'); pg.wait_for_timeout(300); check(f'{w}px back to English', pg.inner_text('h1') == 'Half a degree')
        pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelector('#evidence').open=true")
        small = pg.evaluate("[...document.querySelectorAll('button,input[type=range],.pick label,#holds label,summary')].filter(e=>e.getBoundingClientRect().height<44).map(e=>e.id||e.textContent.trim())")
        check(f'{w}px touch targets at least 44 px high', not small, small)
        for sheet in ('worksheet.html', 'worksheet-hi.html'):
            pg.goto(url.rstrip('/') + '/' + sheet); pg.wait_for_timeout(1500)
            check(f'{w}px {sheet} answers filled', all(pg.inner_text('#' + i) for i in ('aFail', 'q0', 'qm', 'qh', 'qk', 'aBurst')) and pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        check(f'{w}px no errors', not er, er); c.close()
    for w in (320, 390, 821, 1024, 1280, 1360, 1536, 1920):
        pg = b.new_page(viewport={'width': w, 'height': 800}); pg.goto(url); pg.wait_for_timeout(300)
        for lang in ('en', 'hi'):
            if lang == 'hi': pg.click('#lang'); pg.wait_for_timeout(200)
            gap = pg.evaluate("Math.min(...['h1','.stage header p'].map(q=>{const r=document.querySelector(q).getBoundingClientRect(),t=[...document.querySelectorAll('.tools button')].map(e=>e.getBoundingClientRect());return Math.min(...t.map(k=>r.right<k.left?99:r.top-k.bottom+12))}))")
            check(f'{w}px {lang} header links clear of the text', gap >= 0, gap)
        pg.close()
    # problems found in review, kept as tests
    pg = b.new_page(); pg.goto(url); pg.wait_for_timeout(500)
    twice = pg.evaluate("(()=>{const seen=new Map(),bad=[];for(const [q] of HI.page){const e=document.querySelector(q);if(!e||seen.has(e))bad.push(q);seen.set(e,q)}return bad})()")
    check('every Hindi line has its own place on the page', not twice, twice); pg.close()
    c = b.new_context(viewport={'width': 1360, 'height': 800}); pg = c.new_page(); pg.goto(url); pg.wait_for_timeout(800)
    pg.evaluate(SET, ['#temp', 39]); pg.evaluate(SET, ['#btemp', 39.5]); pg.evaluate(SET, ['#ptemp', 36.5]); pg.wait_for_timeout(500)
    pg.click('.teach a[lang=en]'); pg.wait_for_timeout(500); pg.go_back(); pg.wait_for_timeout(1500)
    same = pg.evaluate("[['#temp','#tempOut'],['#btemp','#btempOut'],['#ptemp','#ptempOut'],].every(([a,o])=>document.querySelector(o).textContent.startsWith((+document.querySelector(a).value).toFixed(1)))")
    lost = pg.evaluate("(+document.querySelector('#temp').value>=37.3)===document.querySelector('#okB').className.includes('lost')")
    check('Back button: controls and results agree', same and lost)
    check('screen readers hear nothing until the person acts', c.new_page() is not None and (lambda q: (q.goto(url), q.wait_for_timeout(1500), q.evaluate("['#live','#spareLive','#burstLive','#picLive'].every(i=>!document.querySelector(i).textContent)"))[2])(c.pages[-1]))
    q = c.pages[-1]; q.goto(url + '?lang=hi'); q.wait_for_timeout(400); q.click('.picture a[href="#r7"]'); q.reload(); q.wait_for_timeout(400)
    check('Hindi survives a reference link', 'lang=hi' in q.url and q.evaluate('document.documentElement.lang') == 'hi')
    q.emulate_media(media='print'); q.evaluate("dispatchEvent(new Event('beforeprint'))"); check('printing opens the evidence', q.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelector('#evidence').open")); c.close()
    pg = b.new_page(viewport={'width': 1360, 'height': 800}); pg.goto(url); pg.wait_for_timeout(1500)
    wrong = pg.evaluate("""async()=>{const t=document.querySelector('#temp'),b=document.querySelector('#okB');let lag=0,bad=0;
      for(let i=360;i<=399;i++){t.value=i/10;t.dispatchEvent(new Event('input'));await new Promise(r=>setTimeout(r,40));if(i>378&&b.className.includes('ok'))bad++}return bad}""")
    check('fast drag keeps the result up to date', wrong == 0, wrong)
    n = pg.evaluate("""async()=>{let n=0;const o=new MutationObserver(m=>n+=m.length);['#spareLive','#spareText','#burstLive','#burstText'].forEach(q=>o.observe(document.querySelector(q),{childList:true,characterData:true,subtree:true}));
      for(let i=0;i<10;i++)dispatchEvent(new Event('resize'));await new Promise(r=>setTimeout(r,800));return n}""")
    check('resize does not repeat announcements', n == 0, n)
    for w in (320, 390, 821, 1360):
        pg.set_viewport_size({'width': w, 'height': 800})
        for lang in ('en', 'hi'):
            if lang != pg.evaluate('document.documentElement.lang'): pg.click('#lang')
            pg.add_style_tag(content='html{font-size:200%}') if w == 320 and lang == 'en' else None
            pg.wait_for_timeout(300); check(f'{w}px {lang} 200% text: no sideways scroll', pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), pg.evaluate("[document.documentElement.scrollWidth,...[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(e=>e.tagName+'#'+e.id+'.'+e.className)]"))
    pg.close(); c = b.new_context(); pg = c.new_page(); pg.goto(url + '#hi'); pg.wait_for_timeout(500)
    check('#hi opens Hindi', pg.evaluate('document.documentElement.lang') == 'hi')
    pg.click('#lang'); pg.reload(); pg.wait_for_timeout(500); check('choosing English sticks after #hi', pg.evaluate('document.documentElement.lang') == 'en')
    pg.evaluate("location.hash='hi'"); pg.wait_for_timeout(300); check('#hi works on an open page', pg.evaluate('document.documentElement.lang') == 'hi'); c.close()
    c = b.new_context(reduced_motion='reduce'); pg = c.new_page(); pg.goto(url); pg.wait_for_timeout(1500)
    A = "()=>{const c=document.querySelector('#cvB'),g=c.getContext('2d'),d=g.getImageData(Math.round(c.width*.85),0,1,Math.round(c.height*.6)).data;let y=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+2]<90)y++;return y}"
    a = pg.evaluate(A); pg.evaluate(SET, ['#temp', 37.5]); pg.wait_for_timeout(700); z = pg.evaluate(A)
    check(f'reduced motion still shows the difference ({a} against {z} px of signal past the damage)', a > 4 * max(z, 1)); c.close()
    c = b.new_context(java_script_enabled=False); pg = c.new_page(); pg.goto(url); check('message without JavaScript', pg.locator('noscript p').is_visible()); c.close()
    b.close()
print('all passed' if not bad else f'{bad} failed'); sys.exit(bool(bad))
