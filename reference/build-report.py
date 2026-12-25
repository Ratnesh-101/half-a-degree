# python3 reference/build-report.py [chrome path]  (reads data/, writes report.pdf; needs Playwright and Chrome)
import csv, math, os, sys
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/..')
rows = lambda f: list(csv.DictReader(open(f'{root}/data/{f}')))
INK, BLUE, GOLD, RED = '#11243d', '#1c5ba6', '#ffbf1f', '#8f1d15'
path = lambda p: ''.join(('L' if i else 'M') + f'{x:.1f} {y:.1f}' for i, (x, y) in enumerate(p))
def svg(w, h, body): return f'<svg viewBox="0 0 {w} {h}" role="img">{body}</svg>'
def t(x, y, s, a='start', c=''): return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{a}" {c}>{s}</text>'

# failure temperature curves
C = {}
for r in rows('curves.csv'): C.setdefault((r['diameter_um'], int(r['damaged_segments'])), {}).setdefault(r['variant'], []).append((float(r['insulation_pct']), float(r['failure_temp_c'])))
def clip(v): return 46 if v > 46 else 30 if v < 30 else v
def crit(L):
    for (p0, a), (p1, b) in zip(L, L[1:]):
        if a < 37 <= b: a, b = max(a, 25), min(b, 46); return p0 + (p1 - p0) * (37 - a) / (b - a)
base = {n: crit(C['10', n]['base']) for n in (1, 2, 3)}
low = {n: min(crit(v) for v in C['10', n].values()) for n in base}; high = {n: max(crit(v) for v in C['10', n].values()) for n in base}
X = lambda p: 50 + math.log(p / .3) / math.log(10 / .3) * 560
Y = lambda v: 220 - (clip(v) - 30) / 16 * 200
f1 = ''.join(f'<line x1="50" x2="610" y1="{Y(v)}" y2="{Y(v)}" stroke="{INK}" stroke-width="{1.2 if v == 37 else .5}" opacity="{1 if v == 37 else .3}"/>' + t(44, Y(v) + 4, v, 'end') for v in (30, 34, 37, 40, 43, 46))
two = list(C['10', 2].values())
f1 += f'<path d="{path([(X(L[0]), Y(max(v[i][1] for v in two))) for i, L in enumerate(two[0])])}{path([(X(L[0]), Y(min(v[i][1] for v in two))) for i, L in reversed(list(enumerate(two[0])))]).replace("M", "L", 1)}Z" fill="{GOLD}" opacity=".45"/>'
for n, d in ((1, '6 4'), (2, ''), (3, '2 3')):
    L = C['10', n]['base']; f1 += f'<path d="{path([(X(p), Y(v)) for p, v in L])}" fill="none" stroke="{INK if n == 2 else BLUE}" stroke-width="2.4" stroke-dasharray="{d}"/>'
f1 += ''.join(t(X(p), 238, f'{p}%', 'middle') for p in (.3, .5, 1, 2, 5, 10)) + t(330, 256, 'insulation left on damaged segments', 'middle')
f1 += '<rect x="424" y="138" width="152" height="56" fill="#fff"/>'
for i, (n, d) in enumerate(((1, '6 4'), (2, ''), (3, '2 3'))): f1 += f'<line x1="430" x2="462" y1="{150 + i * 17}" y2="{150 + i * 17}" stroke="{INK if n == 2 else BLUE}" stroke-width="2.4" stroke-dasharray="{d}"/>' + t(470, 154 + i * 17, f'{n} damaged segment{"s" if n > 1 else ""}')
fig1 = svg(620, 262, f1)

# gate experiment
G = [r for r in rows('gate-variants.csv') if r['test'] == 'gate']; names = (('none', 'Nothing held'), ('open', 'Sodium opening held'), ('potassium', 'Slow potassium held'), ('shut', 'Sodium shutting held'))
runs = len(G) // 4; f2 = ''
for i, (k, label) in enumerate(names):
    f2 += t(178, 37 + i * 30, label, 'end')
    for j in range(8):
        share = sum(r['result'][j] == '1' for r in G if r['setting'] == k); y = 18 + i * 30
        f2 += f'<rect x="{190 + j * 52}" y="{y}" width="48" height="26" fill="{GOLD if share == runs else "#fff"}" stroke="{INK}"/>' + t(214 + j * 52, y + 17, f'{share}/{runs}', 'middle')
f2 += ''.join(t(214 + j * 52, 12, f'{37 + j} °C', 'middle') for j in range(8))
fig2 = svg(610, 142, f2); assert runs == 30

# bursts
B = {}
for r in rows('burst.csv'): B.setdefault(r['per_second'], []).append((float(r['temp_c']), int(r['arrived'])))
x3 = lambda T: 50 + (T - 36) / 4 * 470; y3 = lambda n: 170 - n * 15
f3 = ''.join(f'<line x1="50" x2="520" y1="{y3(n)}" y2="{y3(n)}" stroke="{INK}" stroke-width=".5" opacity=".3"/>' + t(44, y3(n) + 4, n, 'end') for n in (0, 5, 10)) + ''.join(t(x3(T), 187, f'{T} °C', 'middle') for T in range(36, 41))
sty = {'10': (BLUE, '1 3'), '50': (BLUE, '7 4'), '100': (INK, ''), '150': (RED, '7 4'), '200': (RED, '')}
for i, (hz, L) in enumerate(B.items()):
    c, d = sty[hz]; p = []
    for (a, n), (b, m) in zip(L, L[1:]): p += [(x3(a), y3(n)), (x3(b), y3(n))]
    f3 += f'<path d="{path(p + [(x3(L[-1][0]), y3(L[-1][1]))])}" fill="none" stroke="{c}" stroke-width="2.2" stroke-dasharray="{d}"/><line x1="532" x2="560" y1="{34 + i * 18}" y2="{34 + i * 18}" stroke="{c}" stroke-width="2.2" stroke-dasharray="{d}"/>' + t(566, 38 + i * 18, f'{hz}/s')
fig3 = svg(620, 192, f3); at = lambda hz, T: dict(B[hz])[T]

# spacing
S = rows('spacing.csv'); gain = [float(r['one_between_c']) - float(r['side_by_side_c']) for r in S]
kinds = ('Main model', 'Wider gap under myelin', 'Passive parts warm too', '20% less sodium', '20% more sodium'); xs = lambda v: 235 + (v - 37) / 8 * 340; f4 = ''
for i, r in enumerate(S):
    y = 26 + i * 17; a, b = float(r['side_by_side_c']), float(r['one_between_c'])
    f4 += t(225, y + 4, f"{kinds[int(r['assumptions'])]}, {r['diameter_um']} µm", 'end') + f'<line x1="{xs(a)}" x2="{xs(b)}" y1="{y}" y2="{y}" stroke="{INK}"/><circle cx="{xs(a)}" cy="{y}" r="5" fill="#fff" stroke="{INK}" stroke-width="2"/><circle cx="{xs(b)}" cy="{y}" r="5" fill="{GOLD}" stroke="{INK}" stroke-width="2"/>'
f4 += ''.join(t(xs(v), 208, f'{v} °C', 'middle') for v in (37, 39, 41, 43, 45)) + t(xs(37.5), 12, 'side by side', 'middle') + t(xs(43.3), 12, 'one healthy segment between', 'middle')
fig4 = svg(620, 214, f4)

V = [r for r in rows('gate-variants.csv') if r['test'] == 'voltage']; shift = []
for d in ('10', '5.7'): v = [float(r['result']) for r in V if r['diameter_um'] == d]; shift += [v[0] - x for x in v[1:]]
rec = rows('burst-recovery.csv'); full = sum(r['arrived_shut_gate_reset'] == '10/10' for r in rec)
clean = [r for r in rows('burst-variants.csv') if r['assumptions'] != '4']; assert len(clean) == 48
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Half a degree: why warming silences a damaged nerve fibre</title><style>
@font-face {{ font-family: A; src: url(file://{root}/fonts/atkinson.woff2); font-weight: 200 800; }}
@page {{ size: A4; margin: 17mm 19mm 16mm; }}
body {{ font: 11pt/1.42 A, sans-serif; color: {INK}; margin: 0; }} h1 {{ font-size: 25pt; line-height: 1.05; letter-spacing: -.03em; margin: 0 0 6pt; }} h2 {{ font-size: 14pt; margin: 15pt 0 3pt; break-after: avoid; }}
p {{ margin: 0 0 6pt; }} .by {{ margin-bottom: 10pt; }} .abs {{ background: #e3edf3; padding: 9pt 11pt; margin-bottom: 4pt; }} .abs p:last-child {{ margin: 0; }}
figure {{ margin: 8pt 0 10pt; break-inside: avoid; }} figcaption {{ font-size: 10pt; line-height: 1.35; margin-top: 3pt; }} svg {{ width: 86%; display: block; margin: auto; }} svg text {{ font: 11px A; fill: {INK}; }}
table {{ border-collapse: collapse; width: 100%; margin: 6pt 0 8pt; font-size: 10pt; line-height: 1.32; }} td, th {{ text-align: left; vertical-align: top; border-top: .6pt solid #8fa3b3; padding: 4pt 8pt 4pt 0; }} tr {{ break-inside: avoid; }}
ol, ul {{ margin: 0 0 6pt; padding-left: 15pt; }} li {{ margin-bottom: 2.5pt; }} .refs {{ font-size: 10pt; line-height: 1.32; }} a {{ color: {BLUE}; }}
</style></head><body>
<h1>Half a degree: why warming silences a damaged nerve fibre</h1>
<p class="by">Ratnesh Singh, NeuroQuest 2026. Computer simulation only: no people or animals were tested.</p>
<div class="abs"><p><b>Summary.</b> Many people with multiple sclerosis (MS) find that heat makes their symptoms worse for a while. Laboratory work from 1973 showed that warming a damaged nerve fibre by 0.5 °C can stop its signal. I used a published nerve model to ask which part of the fibre fails.</p>
<p>In 30 versions of the model, a borderline fibre passed a signal at 37 °C and lost it from 38 to 44 °C. Slowing one part back to its 37 °C speed, the gate that shuts sodium channels, restored the signal every time, and warming that gate alone lost it every time. Slowing the other gates never helped. Bursts of signals failed at lower temperatures than single ones, and a healthy segment between two damaged ones raised the failure temperature by {min(gain):.1f} to {max(gain):.1f} °C. These are results about a model fibre, not about patients.</p></div>
<h2>1. Background</h2>
<p>In MS the immune system strips the insulation, called myelin, from nerve fibres. In 1890 Uhthoff described people with MS whose sight blurred for a while after exercise [7]. About 6 in 10 people with MS report heat sensitivity [8]. It can feel like a relapse, but it eases on cooling.</p>
<p>Rasminsky warmed damaged rat fibres and found that 0.5 °C could reversibly block them [1]. Early computer models reproduced heat block [2], and showed that the failure temperature depends steeply on the damage [3]. A 2016 review names faster sodium shutting and potassium opening as a likely cause [7]. I wanted to test each gate on its own and let anyone repeat the test in a browser.</p>
<p><b>Questions.</b> Which gate causes the failure? Do bursts fail before single signals? Does it matter where the damage is?</p>
<h2>2. Method</h2>
<p><b>Model.</b> I used the double-cable model of a mammalian motor nerve fibre by McIntyre, Richardson and Grill [5], with 31 nodes (gaps in the insulation), at two fibre sizes, 10 and 5.7 µm. Gate speeds change with temperature: by a factor per 10 °C of 2.2 for sodium opening, 2.9 for sodium shutting and 3.0 for slow potassium.</p>
<p><b>Damage.</b> I reduced the insulation on one to three neighbouring segments. This raises the leak and the charge the segment soaks up, and thins its outer diameter. A signal counts as arriving if a node about ten segments beyond the damage rises above −20 mV.</p>
<p><b>Gate experiment.</b> For each version I chose a fibre that only just conducts at 37 °C. I then warmed it to 44 °C in 1 °C steps while holding one kind of gate at its 37 °C speed.</p>
<p><b>Versions.</b> Two fibre sizes, one to three damaged segments, and five sets of assumptions give 30 versions. The sets are the main model, a gap under the damaged myelin five times wider, passive parts that also warm (a factor of 1.3 per 10 °C), and 20% less or more sodium current.</p>
<p><b>Checks.</b> The browser version matches a separate C version of the same model in 214 cases. That checks the code, not the biology. The time step was 0.002 ms, or 0.0005 to 0.001 ms for bursts in damaged fibres.</p>
<h2>3. Results</h2>
<p><b>Failure temperature depends steeply on insulation.</b> At 37 °C the 10 µm fibre fails when its damaged segments keep less than about {base[1]:.1f}% (one segment), {base[2]:.1f}% (two) or {base[3]:.1f}% (three) of normal insulation. Across the five sets of assumptions these limits range from {low[1]:.1f} to {high[1]:.1f}%, {low[2]:.1f} to {high[2]:.1f}% and {low[3]:.1f} to {high[3]:.1f}%. Healthy fibres still conducted at 46 °C.</p>
<figure>{fig1}<figcaption><b>Figure 1.</b> Temperature at which a single signal fails, 10 µm fibre. The band shows the range across five sets of assumptions for two damaged segments. Values are cut off at 30 and 46 °C.</figcaption></figure>
<p><b>One gate is enough.</b> Holding the sodium shutting gate at its 37 °C speed restored the signal in all 30 versions at every temperature. Holding sodium opening or slow potassium never did (Figure 2). In the 10 µm fibre with two damaged segments, this also held for eight other combinations of the two sodium temperature factors. In the reverse test, warming only the shutting gate lost the signal from 38 to 44 °C in all 30 versions, and warming only sodium opening never did. Warming only slow potassium lost it in 7, from 39 °C; in 6 of those, warming the passive parts alone was enough.  When warm, the channels shut sooner, each surge of sodium current carries less charge, and the healthy nodes beyond the damage never reach threshold.</p>
<figure>{fig2}<figcaption><b>Figure 2.</b> Gate experiment: number of versions, out of 30, in which the signal arrived. Yellow means all 30.</figcaption></figure>
<p><b>Bursts fail first.</b> I sent ten signals through a fibre with 2.1% insulation on two segments. Single signals still passed at 38.5 °C. At 100 signals a second, {at('100', 37.0)} of 10 arrived at 37 °C, {at('100', 38.0)} at 38 °C and {at('100', 38.5)} at 38.5 °C (Figure 3). A healthy fibre passed all ten at every rate tested.</p>
<p>In 24 versions I took fibres whose single signals fail at 39 °C and sent bursts at 100 and 200 a second. Fewer signals arrived at 38.5 °C than at 37 °C every time. Part of that drop is built in, because 38.5 °C is close to the chosen limit. I left out six versions with extra sodium, where one stimulus could set off several signals.</p>
<figure>{fig3}<figcaption><b>Figure 3.</b> Signals arriving out of ten, by temperature and rate (signals a second).</figcaption></figure>
<p>Returning the sodium shutting gate to rest before each signal let more through in all {len(rec)} of these runs, and all ten in {full}. Doing the same to the slow potassium gate restored the burst in Figure 3 at 50 a second. At 100 or more, even a healthy fibre then fired by itself, so arrivals could not be counted. At 50 a second this happened only below 36.3 °C.</p>
<p><b>Spacing matters.</b> I compared two damaged segments side by side with the same two separated by one healthy segment. The spaced fibre lasted {min(gain):.1f} to {max(gain):.1f} °C longer in ten versions (Figure 4). Side by side, the node between them is fed through one leaky segment and must feed another, so it barely responds.</p>
<figure>{fig4}<figcaption><b>Figure 4.</b> Failure temperature with the same damage side by side (white) or with one healthy segment between (yellow). In each version, insulation was set so the side-by-side fibre fails at 37.5 °C.</figcaption></figure>
<h2>4. Comparison with published work</h2>
<table><tr><th style="width:52%">Published finding</th><th>This model</th></tr>
<tr><td>Warming by 0.5 °C can reversibly block a damaged fibre [1]</td><td>Seen, but only for a narrow range of damage. Any model with a smoothly shifting limit would show this, so it is weak evidence.</td></tr>
<tr><td>One damaged segment conducts until myelin falls below 2.7% of normal [2]</td><td>Same pattern, lower figure: {base[1]:.1f}% in the 10 µm fibre and about 0.4% in the 5.7 µm fibre.</td></tr>
<tr><td>Two damaged segments do more harm than the two added together, side by side or with a normal one between [2]</td><td>Yes for delay at 3% insulation: 2.3 times one segment's delay side by side, 2.2 times when spaced.</td></tr>
<tr><td>Healthy conduction speeds up about 5% per °C from 29 to 38 °C (older human studies, cited in [6])</td><td>Right direction, smaller: about 4%.</td></tr></table>
<h2>5. Limits</h2>
<ul><li>The model describes motor nerves in the body. MS damages the brain, spinal cord and optic nerves, whose fibres differ.</li>
<li>Only a narrow range of damage fails between 36 and 40 °C. The model does not explain how common or how strong heat sensitivity is.</li>
<li>It leaves out inflammation, channel changes after damage, and fast potassium channels that damage can expose.</li>
<li>All 30 versions share one basic model, so their agreement is not independent proof.</li>
<li>Insulation is treated as a smooth quantity. The lowest values are less than one layer of myelin, so they are a scale of damage, not anatomy. Nerve fibres that MS destroys are not modelled.</li>
<li>Other causes are likely. Warming may shift a fibre's resting voltage [4]. Adding a downward shift of 1 to 3 mV per °C made two test fibres fail {min(shift):.1f} to {max(shift):.1f} °C sooner, so it would add to this effect.</li>
<li>The healthy speed (about 54 m/s at 37 °C, 10 µm) is not checked against the 2002 paper.</li></ul>
<h2>6. What it is for</h2>
<p>The website lets people newly told they have MS, their families and students see the effect and test its cause. It has not yet been tried with users, so its teaching value is untested. It is not medical advice.</p>
<p>The spacing result is a prediction that could be tested in the laboratory: with equal damage, fibres with scattered damage should tolerate more warming than fibres with one continuous stretch.</p>
<h2>7. Reproducing this work, and AI disclosure</h2>
<p>All code, data and tests are in the project repository. <i>npm test</i> checks the main numbers used here against the data and the live model.</p>
<p>AI tools, including Claude, Adaption, Antigravity and ASI:One, helped with the idea, code, tests, analysis, text and Hindi translation. AI agents, not people, reviewed the project during development. They found several errors, since corrected.</p>
<h2>References</h2>
<ol class="refs">
<li>Rasminsky M. The effects of temperature on conduction in demyelinated single nerve fibers. Arch Neurol. 1973;28:287–292.</li>
<li>Koles ZJ, Rasminsky M. A computer simulation of conduction in demyelinated nerve fibres. J Physiol. 1972;227:351–364.</li>
<li>Schauf CL, Davis FA. Impulse conduction in multiple sclerosis: a theoretical basis for modification by temperature and pharmacological agents. J Neurol Neurosurg Psychiatry. 1974;37:152–161.</li>
<li>Austerschmidt LJ, Khan A, Plant DO, et al. The effects of temperature on the biophysical properties of optic nerve F-fibres. Sci Rep. 2020;10:12755.</li>
<li>McIntyre CC, Richardson AG, Grill WM. Modeling the excitability of mammalian nerve fibers: influence of afterpotentials on the recovery cycle. J Neurophysiol. 2002;87:995–1006.</li>
<li>Krustev S, Daskalova M, Stephanova D. Temperature effects on simulated human internodal action potentials and their defining current kinetics. Scripta Scientifica Medica. 2013;45(4):36–40.</li>
<li>Opara JA, Brola W, Wylegala AA, Wylegala E. Uhthoff's phenomenon 125 years later: what do we know today? J Med Life. 2016;9(1):101–105.</li>
<li>MS Trust. Heat sensitivity. mstrust.org.uk/node/870</li></ol>
</body></html>'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=sys.argv[1] if len(sys.argv) > 1 else None, args=['--no-sandbox', '--allow-file-access-from-files'])
    tmp = f'{root}/docs/.report.html'; open(tmp, 'w').write(html)
    pg = b.new_page(); pg.goto('file://' + tmp); pg.evaluate('document.fonts.ready'); pg.pdf(path=f'{root}/report.pdf', prefer_css_page_size=True, print_background=True, tagged=True, display_header_footer=True, header_template='<span></span>', footer_template='<div style="font-size:8px;width:100%;text-align:center"><span class="pageNumber"></span></div>'); b.close(); os.remove(tmp)
print('limits', base, 'spacing', min(gain), max(gain), 'shift', shift, 'bursts', at('100', 37.0), at('100', 38.0), at('100', 38.5), len(rec), full)
