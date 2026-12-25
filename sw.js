// Network first, so a new version always wins. The saved copy is used without a connection, or when the network stalls.
const STORE = 'half-a-degree-2', STALL = 4000, AGE = 600000;
const FILES = ['./', 'index.html', 'experiments.html', 'lab.html', 'challenges.html', 'learn.html', 'evidence.html', 'classroom.html', 'worksheet.html', 'worksheet-hi.html',
  'style.css', 'shell.css', 'lab.css', 'challenges.css', 'learn.css', 'evidence.css', 'worksheet.css', 'fonts/atkinson.woff2', 'fonts/devanagari.woff2',
  'js/engine.js', 'js/worker.js', 'js/core.js', 'js/hi.js', 'js/home.js', 'js/experiments.js', 'js/lab.js', 'js/challenges.js', 'js/learn.js', 'js/evidence.js', 'js/classroom.js', 'js/worksheet.js', 'js/picture.js',
  'data/curves.js', 'data/burst.js', 'data/gate-variants.csv', 'data/gate-only.csv', 'data/burst.csv', 'data/burst-healthy.csv', 'data/burst-reset.csv', 'data/burst-reset-healthy.csv', 'data/spacing.csv', 'manifest.webmanifest', 'icon.svg', 'report.pdf'];
// pages are kept once each, whatever follows the ? in the address
const key = (r) => r.mode === 'navigate' ? new URL(r.url).origin + new URL(r.url).pathname : r;
let checked = 0;
// refresh every file together, so pages and scripts of different versions never mix offline
async function refresh() {
  checked = Date.now();
  const c = await caches.open(STORE);
  await Promise.all(FILES.map((f) => fetch(f, { cache: 'no-cache' }).then((r) => r.ok && c.put(f, r)).catch(() => {})));
}
addEventListener('install', (e) => { skipWaiting(); e.waitUntil(refresh()); });
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== STORE).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith(registration.scope)) return;
  const saved = () => caches.match(key(q), { ignoreSearch: true });
  const net = fetch(q).then((r) => {
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(STORE).then((c) => c.put(key(q), copy)).catch(() => {})); }
    if (q.mode === 'navigate' && Date.now() - checked > AGE) e.waitUntil(refresh());
    return r;
  });
  const stalled = new Promise((done) => setTimeout(done, STALL)).then(saved).then((r) => r || net);
  e.respondWith(Promise.race([net, stalled]).catch(() => saved().then((r) => r || Response.error())));
});
