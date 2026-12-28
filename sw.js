/* l'app si apre anche con poca linea: prima si prova la rete, se non risponde in 4 secondi si usa la copia. I dati non passano da qui. */
const N = 'coach-v7';
const entro = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(no, ms))]);
const copia = k => entro(caches.open(N).then(c => c.match(k)), 1500).catch(() => null);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const k = u.origin + u.pathname;
  e.respondWith((async () => {
    try { const r = await entro(fetch(e.request), 4000); if (r.ok) { const d = r.clone(); caches.open(N).then(c => c.put(k, d)).catch(() => {}); return r; } return (await copia(k)) || r; }
    catch (x) { return (await copia(k)) || fetch(e.request); }
  })());
});
