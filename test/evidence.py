# Browser test for evidence.html and classroom.html. Usage: python3 test/evidence.py [url] [chrome path]
import sys, os, re, csv
from playwright.sync_api import sync_playwright
url = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/').rstrip('/') + '/'
exe = sys.argv[2] if len(sys.argv) > 2 else None
data = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
rows = lambda f: list(csv.DictReader(open(os.path.join(data, f))))
GATE, BAD, GOOD, BADR, GOODR, SPACE = (rows(f) for f in ('gate-variants.csv', 'burst.csv', 'burst-healthy.csv', 'burst-reset.csv', 'burst-reset-healthy.csv', 'spacing.csv'))
bad = 0
def check(name, ok, info=''):
    global bad
    print(('ok    ' if ok else 'FAIL  ') + name, '' if ok else info); bad += not ok
FIT = 'document.documentElement.scrollWidth<=innerWidth'
OPEN = "['sure','explore','method'].filter(i=>!document.getElementById(i).hidden).join()"
LEFT = "[...document.querySelectorAll('h1,h2,h3,h4,main p,main li,main label,main legend,main th,main td,main dt,main dd,main button,main summary,main caption,main option,main output,main b,main a,.menu a,.foot a')].filter(e=>!e.closest('.refs')&&e.offsetParent&&!/[\\u0900-\\u097F]/.test(e.textContent)&&/[A-Za-z]{4}/.test(e.textContent)).map(e=>e.textContent.trim().slice(0,50))"
ARIA = "[...document.querySelectorAll('main [aria-label],.menu')].map(e=>e.getAttribute('aria-label')).filter(t=>!/[\\u0900-\\u097F]/.test(t))"
SMALL = "[...document.querySelectorAll('main button,main select,main input[type=range],.pick label,main summary,.tabs a,.get a,.jump a')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).map(e=>e.id||e.textContent.trim())"
def pick(pg, name, v): pg.check(f'input[name={name}][value="{v}"]', force=True)
def at(rs, hz, T, gate=''): return next((r for r in rs if r['per_second'] == hz and float(r['temp_c']) == T and r.get('gate', '') == gate), None)
def arrive(healthy, gate, hz, T):
    r = at((GOODR if healthy else BADR) if gate else GOOD if healthy else BAD, hz, T, gate)
    if gate and (int(at(GOODR, hz, T, gate)['arrived']) != 10 or int(r['arrived']) != bin(int(r['mask'])).count('1')): return None
    return int(r['arrived'])
def shown(pg):
    out = []
    for t in pg.locator('#bStrips .got').all_inner_texts():
        n = [int(x) for x in re.findall(r'\d+', t)]
        out.append(None if not n else n[0] if 'of' in t else n[1])
    return out
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for w, h in ((320, 640), (390, 844), (1360, 800)):
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); er = []
        pg.on('pageerror', lambda e: er.append(str(e))); pg.on('console', lambda m: er.append(m.text) if m.type == 'error' else None)
        for lang in ('en', 'hi'):
            tag = f'{w}px {lang}: '
            pg.goto(url + 'evidence.html?lang=' + lang); pg.wait_for_timeout(300)
            check(tag + 'opens on the first tab', pg.evaluate(OPEN) == 'sure' and pg.locator('.tabs [aria-current]').count() == 1)
            check(tag + 'live figure filled in', '0.9%' in pg.inner_text('.gist'))
            for i, room in enumerate(('sure', 'explore', 'method')):
                pg.locator('.tabs a').nth(i).click(); pg.wait_for_timeout(250)
                if room == 'explore': pg.wait_for_selector('#sTracks .strip-row')
                pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
                if room == 'explore': pg.locator('#gGrid button').nth(3).click()
                check(tag + f'{room} opens alone and fits', pg.evaluate(OPEN) == room and pg.evaluate(FIT) and pg.evaluate("document.activeElement.closest('section[id]').id") == room)
                small = pg.evaluate(SMALL); check(tag + f'{room} touch targets at least 44 px high', not small, small)
                if lang == 'hi': left = pg.evaluate(LEFT) + pg.evaluate(ARIA); check(tag + f'{room} nothing left in English', not left, left)
            pg.go_back(); pg.wait_for_timeout(250); check(tag + 'Back returns to the last tab', pg.evaluate(OPEN) == 'explore')
            text = pg.inner_text('#gText'); pg.click('#lang'); pg.wait_for_timeout(200)
            check(tag + 'language switch keeps the tab and rewrites the charts', pg.evaluate(OPEN) == 'explore' and pg.inner_text('#gText') != text and pg.locator('#gGrid button').count() == 240); pg.click('#lang')
            pg.goto(url + 'classroom.html?lang=' + lang); pg.wait_for_timeout(300)
            left = pg.evaluate(LEFT) + pg.evaluate(ARIA) if lang == 'hi' else []
            check(tag + 'classroom fits, seven steps, all translated', pg.evaluate(FIT) and pg.locator('.plan [data-m]').count() == 7 and not left, left)
            small = pg.evaluate(SMALL.replace('main button,', 'main button,.sheets a,')); check(tag + 'classroom touch targets', not small, small)
        check(f'{w}px no errors', not er, er); c.close()

    # references
    c = b.new_context(viewport={'width': 1000, 'height': 700}); pg = c.new_page()
    SEEN = "id=>{const r=document.getElementById(id).getBoundingClientRect();return r.height>0&&r.top>=0&&r.bottom<=innerHeight}"
    for i in range(1, 8):
        pg.goto('about:blank'); pg.goto(url + f'evidence.html#r{i}'); pg.wait_for_timeout(500)
        check(f'link from another page reaches reference {i}', pg.evaluate(OPEN) == 'method' and pg.evaluate(SEEN, f'r{i}'))
    pg.goto(url + 'experiments.html#picture'); pg.click('#picture a[href*="r7"]'); pg.wait_for_timeout(900)
    check('the [7] link on Experiments reaches reference 7', pg.evaluate(OPEN) == 'method' and pg.evaluate(SEEN, 'r7'))
    pg.goto(url + 'evidence.html?lang=en'); pg.wait_for_timeout(300); pg.click('#limits + ul a'); pg.wait_for_timeout(700)
    check('a [4] link in the page opens the tab and moves focus', pg.evaluate(OPEN) == 'method' and pg.evaluate(SEEN, 'r4') and pg.evaluate('document.activeElement.id') == 'r4')
    pg.go_back(); pg.wait_for_timeout(700); check('Back returns to the link that was pressed', pg.evaluate(OPEN) == 'sure' and pg.evaluate('document.activeElement.hash') == '#r4')
    for part in ('burstdata', 'spacing'):
        pg.goto('about:blank'); pg.goto(url + 'evidence.html?lang=en#' + part); pg.wait_for_selector('#sTracks .strip-row'); pg.wait_for_timeout(400)
        check(f'link to {part} ends at that chart once the data is in', pg.evaluate("id=>Math.abs(document.getElementById(id).getBoundingClientRect().top)", part) < 60, pg.evaluate("id=>document.getElementById(id).getBoundingClientRect().top", part))
    pg.goto(url + 'evidence.html#%E0%A4%A'); pg.wait_for_timeout(300); check('a broken address still opens the page', pg.evaluate(OPEN) == 'sure')

    # gate explorer against the data file
    pg.goto(url + 'evidence.html?lang=en#explore'); pg.wait_for_selector('#gCounts td'); pg.evaluate("document.querySelectorAll('#gates details').forEach(d=>d.open=true)"); pg.wait_for_selector('#gGrid button')
    ONLY = rows('gate-only.csv'); rev = [[sum(r['conducts_37_to_44'][i] == '1' for r in ONLY if r['warmed'] == g) for i in range(8)] for g in ('none', 'open', 'shut', 'potassium')]
    check('reverse test table matches its file', pg.evaluate("[...document.querySelectorAll('#gReverse tbody tr')].map(r=>[...r.querySelectorAll('td')].map(d=>+d.textContent))") == rev, rev)
    for gate, size, segs, sett in (('shut', '', '', ''), ('none', '', '', ''), ('open', '10', '', ''), ('potassium', '5.7', '2', ''), ('shut', '10', '3', '4'), ('none', '', '1', '2'), ('shut', '', '', '3')):
        for n, v in (('gate', gate), ('gsize', size), ('gsegs', segs)): pick(pg, n, v)
        pg.select_option('#gSet', sett)
        now = [r for r in GATE if r['test'] == 'gate' and (not size or r['diameter_um'] == size) and (not segs or r['damaged_segments'] == segs) and (not sett or r['assumptions'] == sett)]
        mine = [r for r in now if r['setting'] == gate]
        table = [[sum(r['result'][i] == '1' for r in now if r['setting'] == g) for i in range(8)] for g in ('none', 'open', 'shut', 'potassium')]
        page = pg.evaluate("[...document.querySelectorAll('#gCounts tbody tr')].map(r=>[...r.querySelectorAll('td')].map(d=>+d.textContent))")
        cells = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#gGrid button')].map(b=>[b.dataset.key,b.textContent==='✓']))")
        want = {f"{r['diameter_um']}|{r['assumptions']}|{r['damaged_segments']}|{37 + i}": r['result'][i] == '1' for r in mine for i in range(8)}
        full = sum(r['result'][1:] == '1111111' for r in mine)
        check(f'gates {gate}/{size or "both"}/{segs or "any"}/{sett or "all"}: {full} of {len(mine)}, table and {len(want)} squares match', f'in {full} of {len(mine)} version' in pg.inner_text('#gText') and page == table and cells == want, [pg.inner_text('#gText'), page, table])
    pick(pg, 'gate', 'none'); pg.select_option('#gSet', '')
    b1 = pg.locator('#gGrid button[data-key="5.7|3|2|41"]'); pick(pg, 'gsegs', ''); b1.click(); t = pg.inner_text('#gGrid .about')
    check('a square says what it is', all(s in t for s in ('is lost', '41 °C', '5.7 µm', '2 damaged segments', '20% less sodium')) and b1.get_attribute('aria-expanded') == 'true' and pg.inner_text('#gCell') == t, t)
    pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowDown'); check('arrow keys move between squares', pg.evaluate('document.activeElement.dataset.key') == '5.7|3|3|42')
    pick(pg, 'gate', 'shut'); check('an open square follows the chosen gate', 'gets through' in pg.inner_text('#gGrid .about')); b1.click(); check('pressing again closes it', pg.locator('#gGrid .about').count() == 0)

    # bursts against the data files
    RATES = ('10', '50', '100', '150', '200'); SET = "v=>{const t=document.querySelector('#bTemp');t.value=v;t.dispatchEvent(new Event('input',{bubbles:true}))}"
    pg.evaluate("document.querySelector('#burstdata details').open=true")
    for healthy in (False, True):
        for gate in ('', 'h', 'k'):
            pick(pg, 'bfibre', 'good' if healthy else 'bad'); pick(pg, 'breset', gate); step = 5 if healthy and not gate else 1; ok = True; none = 0
            for T in [36 + i / 10 for i in range(0, 41, step)]:
                T = round(T, 1); want = [arrive(healthy, gate, hz, T) for hz in RATES]; none += want.count(None)
                pg.evaluate(SET, T); got = shown(pg)
                if got != want: ok = False; print('   ', T, got, want)
            cells = pg.evaluate("[...document.querySelectorAll('#bTable tbody tr')].map(r=>[...r.querySelectorAll('td')].map(d=>/^\\d+$/.test(d.textContent)?+d.textContent:d.textContent==='cannot be counted'?null:'?'))")
            want = [[arrive(healthy, gate, hz, round(36 + i / 10, 1)) for hz in RATES] for i in range(0, 41, step)]
            check(f"bursts {'healthy' if healthy else 'damaged'}, reset {gate or 'nothing'}: every value matches, {none} cannot be counted", ok and cells == want and pg.locator('#bStrips i[data-v=x]').count() == none and (none > 0) == (gate == 'k'))
    pg.evaluate(SET, 38); check('100 a second with the potassium gate reset shows words, not a number', pg.locator('#bStrips .got').nth(2).inner_text() == 'cannot be counted' and 'cannot be counted' in pg.inner_text('#bText'))

    # spacing against the data file
    for gap, col in (('1', 'one_between_c'), ('2', 'two_between_c')):
        for size in ('', '10', '5.7'):
            pick(pg, 'sgap', gap); pick(pg, 'ssize', size); rs = [r for r in SPACE if not size or r['diameter_um'] == size]
            gain = [float(r[col]) - float(r['side_by_side_c']) for r in rs if r[col] != '99.00']; still = len(rs) - len(gain)
            text = pg.inner_text('#sText'); got = pg.locator('#sTracks .got').all_inner_texts()
            want = ['still conducts at 46 °C' if r[col] == '99.00' else f"+{float(r[col]) - float(r['side_by_side_c']):.1f} °C" for r in rs]
            check(f'spacing {gap} between, {size or "both"}: {min(gain):.1f} to {max(gain):.1f}, {still} still conducting', f'{min(gain):.1f} to {max(gain):.1f}' in text and (f'{still} still conduct' in text) == (still > 0) and got == want and '99' not in pg.locator('#sTable').text_content(), [text, got, want])
    c.close()

    # data that does not arrive
    pg = b.new_page(service_workers='block'); er = []; pg.on('pageerror', lambda e: er.append(str(e))); pg.route('**/*.csv', lambda r: r.abort())
    pg.goto(url + 'evidence.html?lang=en#explore'); pg.wait_for_timeout(700)
    check('failed download: message and button in all three', pg.locator('.status button').count() == 3 and 'could not be loaded' in pg.inner_text('#gates .status') and not pg.locator('#gText').is_visible())
    pg.click('#gates .status button'); pg.wait_for_timeout(400); check('failing again keeps the focus on the button', pg.evaluate("document.activeElement.textContent") == 'Try again')
    pg.unroute('**/*.csv'); pg.route('**/spacing.csv', lambda r: r.fulfill(status=200, body='<html>not data</html>'))
    pg.click('#gates .status button'); pg.wait_for_selector('#gCounts td'); check('Try again loads the chart', '30 of 30' in pg.inner_text('#gText'))
    pg.click('#spacing .status button'); pg.wait_for_timeout(400); check('a file that is not data is refused', pg.locator('#spacing .status button').count() == 1 and not er, er)

    # classroom numbers against the answers the worksheet works out
    ws = b.new_page(); ws.goto(url + 'worksheet.html'); ws.wait_for_function("document.querySelector('#aBurst').textContent"); cl = b.new_page(); cl.goto(url + 'classroom.html?lang=en')
    fail, counts = ws.inner_text('#aFail'), re.findall(r'(\d+) at', ws.inner_text('#aBurst'))
    check(f'classroom answers match the worksheet: {fail}, {counts}', fail in cl.inner_text('[data-t=s3d]').replace('\u00a0', ' ') and re.findall(r'\d+', cl.inner_text('.n')) == counts)
    check('classroom says it is untested', 'not tried this plan with students' in cl.inner_text('main'))
    cl.emulate_media(media='print'); check('print hides the menu and buttons', not cl.locator('.menu').is_visible() and not cl.locator('#print').is_visible() and cl.locator('.plan').first.is_visible())
    b.close()
print('all good' if not bad else f'{bad} failed'); sys.exit(bool(bad))
