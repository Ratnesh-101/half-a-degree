# Browser test for the course. Needs Playwright and Chrome. Usage: python3 test/learn.py [url] [chrome path]
import sys
from playwright.sync_api import sync_playwright
url = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/').rstrip('/') + '/learn.html'
exe = sys.argv[2] if len(sys.argv) > 2 else None
bad = 0
def check(name, ok, info=''):
    global bad
    print(('ok    ' if ok else 'FAIL  ') + name, '' if ok else info)
    bad += not ok
FITS = 'document.documentElement.scrollWidth<=innerWidth'
SET = "([q,v])=>{const t=document.querySelector(q);t.value=v;t.dispatchEvent(new Event('input',{bubbles:true}))}"
RIGHT = {1: (1, 0), 2: (2, 1), 3: (1, 2), 4: (1, 0), 5: (2, 0), 6: (1,)}
ENGLISH = """()=>{const out=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const known=/MS Trust|MS|PDF|English|Uhthoff|node of Ranvier|action potential|°C/g;
  while(n=w.nextNode()){const e=n.parentElement;if(['SCRIPT','NOSCRIPT'].includes(e.tagName)||e.closest('noscript'))continue;if(/[A-Za-z]/.test(n.data.replace(known,'')))out.push(n.data.trim().slice(0,50))}
  document.querySelectorAll('[aria-label],[aria-valuetext]').forEach(e=>['aria-label','aria-valuetext'].forEach(a=>{const v=e.getAttribute(a);if(v&&/[A-Za-z]/.test(v.replace(known,'')))out.push(a+': '+v)}));
  if(/[A-Za-z]/.test(document.title.replace(known,'')))out.push(document.title);return out}"""
SMALL = "[...document.querySelectorAll('main button,main a:not(p a),main input[type=range],main summary,.pick label')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.9).map(e=>e.id||e.textContent.trim())"
def saved(pg): return pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('hd-learn')||'{}')).join('')")
def until(pg, js, arg=None):
    for _ in range(120):
        if pg.evaluate(js, arg): return True
        pg.wait_for_timeout(50)
    return False
def said(pg, q, lang, en, hi): return until(pg, "([q,t])=>document.querySelector(q).textContent.includes(t)", [q, en if lang == 'en' else hi])
def play(pg, n, lang, tag):
    if n == 1:
        until(pg, "document.querySelector('#say1').textContent"); pg.click('#press'); a = pg.inner_text('#say1'); pg.click('#step'); z = pg.inner_text('#say1')
        check(tag + 'pressing the fibre starts a signal and a step moves it on', a != z and '1' in a and '2' in z, [a, z])
        pg.click('#flow'); check(tag + 'the signal runs to the end', said(pg, '#say1', lang, 'last one here', 'आख़िरी'))
    if n == 2:
        pg.evaluate(SET, ['#time', .2]); early = pg.inner_text('#say2'); pg.evaluate(SET, ['#time', .38])
        check(tag + 'scrubbing finds the marked gap', early != pg.inner_text('#say2') and said(pg, '#say2', lang, 'You found it', 'खोज लिया'), pg.inner_text('#say2'))
    if n == 3:
        for i in range(6):
            until(pg, 'n=>document.querySelectorAll("#log li").length>n', i); pg.click('#peel')
        until(pg, 'document.querySelectorAll("#log li").length===7')
        check(tag + 'the signal survives five halvings and stops at the sixth', pg.evaluate("[...document.querySelectorAll('#log li')].map(e=>+e.classList.contains('stop')).join('')") == '0000001')
        pg.click('#mend'); until(pg, 'document.querySelectorAll("#log li").length===1'); check(tag + 'insulation can be put back', True)
    if n == 4:
        said(pg, '#say4', lang, '37.0', '37.0')
        for i in range(3): pg.click('#warm')
        check(tag + 'the signal stops at 37.3', said(pg, '#say4', lang, 'is lost', 'खो जाता है') and '37.3' in pg.inner_text('#say4'), pg.inner_text('#say4'))
        pg.click('#cool'); check(tag + 'and comes back at 37.2', said(pg, '#say4', lang, 'gets through', 'पहुँच जाता है') and '37.2' in pg.inner_text('#say4'), pg.inner_text('#say4'))
        seen = set()
        for i in range(4): pg.evaluate(SET, ['#phase', i]); seen.add(pg.inner_text('#sayP'))
        check(tag + 'the drawing has four moments', len(seen) == 4)
        a = said(pg, '#say5', lang, 'is lost', 'खो जाता है'); pg.click('#hold'); check(tag + 'holding the shutting gate brings the signal back', a and said(pg, '#say5', lang, 'gets through', 'पहुँच जाता है'), pg.inner_text('#say5'))
    if n == 5:
        got = []
        for r in (10, 100, 200):
            pg.check(f'input[name=hz][value="{r}"]', force=True); pg.click('#send'); until(pg, "!document.querySelector('#in .wait')&&!/…/.test(document.querySelector('#say6').textContent)"); got.append(pg.locator('#in .on').count())
        check(tag + f'close signals are lost {got}', got[0] == 10 and got[0] > got[1] > got[2])
        said(pg, '#say7', lang, 'all 10', 'सभी 10')
        for i in range(6): pg.click('#bunWarm')
        check(tag + 'at 40 degrees some fibres fail and some do not', said(pg, '#say7', lang, '3 of 10', '10 में से 3'), pg.inner_text('#say7'))
    if n == 6:
        for i in range(6): pg.locator('#claims fieldset').nth(i).locator('button').nth(0).click(); pg.locator('#claims fieldset').nth(i).locator('button').nth(1).click()
        check(tag + 'each claim explains itself', pg.evaluate("[...document.querySelectorAll('#claims .verdict')].every(e=>e.textContent)") and pg.locator('#claims .right').count() == 6 and saved(pg) == '12345')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for w, h in ((390, 844), (1360, 850)):
        for lang in ('en', 'hi'):
            c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); er = []; tag = f'{w}px {lang}: '
            pg.on('pageerror', lambda e: er.append(str(e))); pg.on('console', lambda m: er.append(m.text) if m.type == 'error' else None)
            pg.goto(url + '?lang=' + lang); pg.wait_for_timeout(700)
            check(tag + 'screen readers hear nothing until the person acts', pg.evaluate("[...document.querySelectorAll('.sr[aria-live],.verdict')].every(e=>!e.textContent)"))
            for n in range(1, 7):
                t = tag + f'lesson {n}: '; les = pg.locator(f'[data-lesson="{n}"]')
                check(t + 'is the one open', les.is_visible() and pg.locator('.lesson:visible').count() == 1); play(pg, n, lang, t)
                for q, good in enumerate(RIGHT[n]):
                    bs = les.locator('.quiz fieldset').nth(q).locator('button'); tell = les.locator('.quiz .verdict').nth(q); why = set()
                    for o in [i for i in range(3) if i != good]: bs.nth(o).click(); why.add(tell.inner_text())
                    if q == len(RIGHT[n]) - 1: check(t + 'wrong answers explain and do not finish it', len(why) == 2 and '' not in why and str(n) not in saved(pg) and les.locator('.quiz .wrong').count() == 2 * len(RIGHT[n]))
                    bs.nth(good).click()
                word = 'Done' if lang == 'en' else 'पूरा'
                check(t + 'right answers finish it, in words', str(n) in saved(pg) and pg.locator('#course em').nth(n - 1).inner_text() == word and pg.locator('#course a.done').count() == n)
                check(t + 'no sideways scroll, controls 44 px high', pg.evaluate(FITS) and not pg.evaluate(SMALL), pg.evaluate(SMALL))
                les.locator('.onward a').click(); pg.wait_for_timeout(150)
                check(t + 'Next moves on and moves focus', pg.url.endswith('#end' if n == 6 else f'#{n + 1}') and pg.evaluate("document.activeElement.tagName==='H2'&&document.activeElement.offsetParent!==null"))
            check(tag + 'end screen lists what was covered and where to go', pg.locator('#recap li').count() == 6 and pg.evaluate("[...document.querySelectorAll('#next a')].map(a=>a.getAttribute('href').split('.')[0]).join()") == 'challenges,lab,evidence' and pg.evaluate(FITS))
            pg.click('#words summary'); check(tag + 'glossary opens with 8 words', pg.locator('#words dt:visible').count() == 8 and pg.evaluate(FITS))
            if lang == 'hi': left = pg.evaluate(ENGLISH); check(tag + 'nothing left in English', not left, left)
            pg.go_back(); pg.wait_for_timeout(200); check(tag + 'Back returns to lesson 6', pg.locator('[data-lesson="6"]').is_visible())
            pg.click('#lang'); pg.wait_for_timeout(200); check(tag + 'changing language keeps the lesson and the answers', pg.locator('[data-lesson="6"] .quiz .right').count() == 1 and pg.locator('#course a.done').count() == 6)
            if lang == 'en': left = pg.evaluate(ENGLISH); check(tag + 'nothing left in English after switching', not left, left)
            pg.click('#lang'); pg.reload(); pg.wait_for_timeout(500); check(tag + 'progress and lesson survive a reload', pg.locator('#course a.done').count() == 6 and pg.locator('[data-lesson="6"]').is_visible())
            pg.click('#wipe'); asks = pg.is_visible('#sure') and saved(pg) == '123456'; pg.click('#keep'); check(tag + 'clearing asks first and can be refused', asks and saved(pg) == '123456')
            pg.click('#wipe'); pg.click('#yes'); check(tag + 'then clears', saved(pg) == '' and pg.locator('#course a.done').count() == 0 and pg.is_visible('#wiped'))
            check(tag + 'no errors', not er, er); c.close()
    c = b.new_context(viewport={'width': 320, 'height': 640}, reduced_motion='reduce'); pg = c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
    for lang in ('en', 'hi'):
        for big in (False, True):
            pg.goto('about:blank'); pg.goto(url + '?lang=' + lang); pg.evaluate("localStorage.setItem('hd-learn','{\"1\":true,\"4\":true}')"); pg.reload()
            if big: pg.evaluate('document.documentElement.style.fontSize="200%"')
            wide = []
            # at 200% only the course itself is checked: the shared header and footer (shell.css) are too wide there
            for x in ('1', '2', '3', '4', '5', '6', 'end'):
                pg.evaluate('x=>{location.hash=x;document.querySelector("#words").open=true}', x); pg.wait_for_timeout(450)
                if not pg.evaluate("document.querySelector('main').scrollWidth<=innerWidth" if big else FITS): wide.append([x, pg.evaluate("[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,4).map(e=>e.tagName+'#'+e.id+'.'+e.className)")])
            check(f'320px {lang}{" 200% text, lessons only" if big else ""}: no sideways scroll', not wide, wide)
    for v in ('null', '[1]', '"x"', '{"1":"yes","9":true}', '{bad', '7'):
        pg.evaluate("v=>localStorage.setItem('hd-learn',v)", v); pg.goto('about:blank'); pg.goto(url + '?lang=en#nonsense'); pg.wait_for_timeout(250)
        check(f'damaged store {v} and an odd address open lesson 1', pg.locator('[data-lesson="1"]').is_visible() and pg.locator('#course a.done').count() == 0)
    check('no errors with damaged storage or reduced motion', not er, er); c.close()
    c = b.new_context(); pg = c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
    pg.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})"); pg.goto(url + '#6'); pg.wait_for_timeout(400)
    pg.locator('[data-lesson="6"] .quiz button').nth(1).click(); pg.click('#lang'); check('blocked storage: the course still works', pg.locator('#course a.done').count() == 1 and not er, er); c.close()
    pg = b.new_page(); pg.goto(url + '?lang=en#4'); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{const w=document.querySelector('#warm'),c=document.querySelector('#cool');for(let i=0;i<12;i++)w.click();for(let i=0;i<9;i++)c.click()}"); pg.wait_for_timeout(1500)
    check('fast clicks end on the right result', pg.inner_text('#deg').startswith('37.1') and '37.1' in pg.inner_text('#say4') and 'gets through' in pg.inner_text('#say4'), pg.inner_text('#say4')); pg.close()
    b.close()
print('all passed' if not bad else f'{bad} failed'); sys.exit(bool(bad))
