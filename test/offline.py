# The site must open without a connection after one visit. Usage: python3 test/offline.py [url] [chrome path]
import sys
from playwright.sync_api import sync_playwright
url = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/').rstrip('/') + '/'
bad = 0
def check(name, ok, info=''):
    global bad
    print(('ok    ' if ok else 'FAIL  ') + name, '' if ok else info); bad += not ok
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=sys.argv[2] if len(sys.argv) > 2 else None, args=['--no-sandbox']); c = b.new_context(); pg = c.new_page()
    pg.goto(url); pg.evaluate('navigator.serviceWorker.ready.then(() => 1)'); pg.wait_for_timeout(2500); c.set_offline(True)
    er = []; pg.on('pageerror', lambda e: er.append(str(e)))
    for name in ('index', 'experiments', 'lab', 'challenges', 'learn', 'evidence', 'classroom', 'worksheet', 'worksheet-hi'):
        pg.goto(url + name + '.html?lang=en'); pg.wait_for_timeout(700); check(f'{name} opens offline', pg.locator('h1').first.is_visible() and pg.evaluate("document.fonts.check('16px \"Atkinson Next\"')"))
    pg.goto(url + 'index.html'); pg.wait_for_timeout(1500); check('the simulation runs offline', 'ok' in (pg.get_attribute('#okA', 'class') or ''))
    pg.goto(url + 'evidence.html#gates'); pg.wait_for_timeout(1200); check('the data explorer works offline', '30' in pg.inner_text('main') and pg.locator('table:visible').count() > 0)
    kept = pg.evaluate("caches.open('half-a-degree-2').then(c=>c.keys()).then(k=>k.map(r=>r.url))"); check('each page is kept once, whatever its address ends with', not [k for k in kept if '?' in k] and len(kept) == len(set(kept)), kept)
    check('no errors', not er, er); c.set_offline(False); b.close()
print('all passed' if not bad else f'{bad} failed'); sys.exit(bool(bad))
