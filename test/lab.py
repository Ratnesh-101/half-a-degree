# Browser test for lab.html. Usage: python3 test/lab.py [url] [chrome path]
import sys
from playwright.sync_api import sync_playwright
url = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/').rstrip('/') + '/lab.html'
exe = sys.argv[2] if len(sys.argv) > 2 else None
bad = 0
def check(name, ok, info=''):
    global bad
    print(('ok    ' if ok else 'FAIL  ') + name, '' if ok else info); bad += not ok
SET = "([q,v])=>{const t=document.querySelector(q);t.value=v;t.dispatchEvent(new Event('input'))}"
IDLE = "document.querySelector('#find').getAttribute('aria-disabled')==='false'"
def idle(pg, ms=20000):
    for _ in range(ms // 100):
        pg.wait_for_timeout(100)
        if pg.evaluate(IDLE): return
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for w in (320, 390, 768, 1360, 1920):
        c = b.new_context(viewport={'width': w, 'height': 850}); pg = c.new_page(); er = []
        pg.on('pageerror', lambda e: er.append(str(e))); pg.on('console', lambda m: er.append(m.text) if m.type == 'error' else None)
        pg.goto(url); pg.wait_for_timeout(1500)
        for lang in ('en', 'hi'):
            t = f'{w}px {lang}: '
            if lang == 'hi': pg.click('#lang'); pg.wait_for_timeout(200)
            for q, v in (('b1a', '37.9'), ('b1b', '43.5'), ('b2a', '42.1')):
                pg.click(f'[data-q={q}]'); pg.click('#find'); idle(pg); check(t + f'{q} limit {v}', v in pg.inner_text('#result'), pg.inner_text('#result'))
            pg.click('#clear'); pg.click('#find'); idle(pg); check(t + 'healthy fibre outlasts the lab', '46' in pg.inner_text('#result'))
            pg.click('[data-q=b3a]'); pg.wait_for_timeout(500); check(t + 'question 3 starts lost', pg.locator('#strip i.on, #strip i.weak').count() < 9)
            pg.evaluate(SET, ['#left', 3]); pg.wait_for_timeout(500); check(t + '3.0% passes at 40 C', pg.locator('#strip i.on, #strip i.weak').count() == 9)
            check(t + 'answer 3 comes from the model', pg.evaluate("document.querySelector('#need').textContent") == '3.0%')
            pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
            check(t + 'no sideways scroll', pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            if lang == 'hi':
                left = pg.evaluate("[...document.querySelectorAll('main h1,main h2,main h3,main p,main label,main th,main button,main summary')].filter(e=>e.offsetParent&&!/[\\u0900-\\u097F]/.test(e.textContent)&&/[A-Za-z]{4}/.test(e.textContent)&&e.id!=='lang').map(e=>e.textContent.slice(0,40))")
                check(t + 'nothing left in English', not left, left)
        check(f'{w}px notebook keeps 4 different fibres, no repeats', pg.locator('#rows tr').count() == 4, pg.locator('#rows tr').count())
        pg.reload(); pg.wait_for_timeout(1200)
        check(f'{w}px reload keeps notebook, fibre and language', pg.locator('#rows tr').count() == 4 and pg.locator('#strip [aria-pressed=true]').count() == 3 and pg.evaluate('document.documentElement.lang') == 'hi')
        with pg.expect_download() as d: pg.click('#save')
        text = open(d.value.path()).read(); check(f'{w}px CSV is right', text.count('\n') == 5 and '4 5,2.0,37.9' in text, text)
        pg.click('#wipe'); check(f'{w}px notebook clears', pg.locator('#rows tr').count() == 0 and pg.is_visible('#empty'))
        check(f'{w}px no errors', not er, er); c.close()
    pg = b.new_page(); pg.goto(url); pg.wait_for_timeout(1000)
    pg.click('#find'); pg.wait_for_timeout(60); pg.click('#strip button >> nth=0'); pg.wait_for_timeout(1500)
    check('changing the fibre stops a search', pg.evaluate(IDLE) and pg.locator('#rows tr').count() == 0)
    for i in range(60): pg.evaluate(SET, ['#heat', 36 + i % 10])
    pg.evaluate(SET, ['#heat', 36]); pg.wait_for_timeout(700); check('fast dragging ends on the right answer', '36.0' in pg.inner_text('#result'), pg.inner_text('#result'))
    pg.click('[data-q=b3a]'); pg.click('#clear'); pg.click('#find'); idle(pg); check('repair then find at once paints every dot', pg.locator('#strip i.on').count() == 9)
    pg.evaluate(SET, ['#left', 3]); pg.wait_for_timeout(300); pg.click('#find'); idle(pg); check('a healthy fibre is saved once', pg.locator('#rows tr').count() == 1)
    pg.click('[data-q=b1a]'); pg.focus('#find'); pg.keyboard.press('Enter'); idle(pg); check('focus stays on Find', pg.evaluate("document.activeElement.id") == 'find')
    a = pg.inner_text('#result'); check('after Find, the lab shows the failing temperature', '37.9' in a and pg.input_value('#heat') == '37.9' and pg.locator('#strip i.on').count() < 9)
    pg.evaluate(SET, ['#heat', 37.9]); pg.wait_for_timeout(500); lost = 'lost' in pg.inner_text('#result'); pg.evaluate(SET, ['#heat', 37.8]); pg.wait_for_timeout(500)
    check('limit agrees with the slider on both sides', lost and 'gets through' in pg.inner_text('#result'), pg.inner_text('#result'))
    c = b.new_context(); q = c.new_page(); q.goto(url); q.wait_for_timeout(600); q.click('#lang'); q.wait_for_timeout(200); q.goto(url + '?fibre=00011000&lang=en'); q.wait_for_timeout(600); q.click('.brand'); q.wait_for_timeout(600)
    check('English link leads to the English page', q.evaluate('document.documentElement.lang') == 'en'); c.close()
    pg.goto(url + '?fibre=<b>&left=abc&temp=999'); pg.wait_for_timeout(1000); check('a broken link still opens', 'C' in pg.inner_text('#result') and pg.locator('#strip button').count() == 8)
    pg.close(); c = b.new_context(service_workers='block'); c.route('**/worker.js', lambda r: r.abort()); pg = c.new_page(); pg.goto(url); pg.wait_for_timeout(2500); pg.click('#find'); idle(pg)
    check('works without a worker', '37.9' in pg.inner_text('#result'), pg.inner_text('#result')); c.close()
    pg = b.new_page(viewport={'width': 320, 'height': 800}); pg.goto(url); pg.evaluate("document.documentElement.style.fontSize='200%'"); pg.wait_for_timeout(800)
    check('200% text: no sideways scroll', pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), pg.evaluate("[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,5).map(e=>e.outerHTML.slice(0,70))"))
    b.close()
print('all passed' if not bad else f'{bad} failed'); sys.exit(bool(bad))
