/* l'app si apre anche con poca linea: prima si prova la rete, se non risponde in 4 secondi si usa la copia. I dati non passano da qui. */
const N = 'coach-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || (u.origin !== location.origin && u.host !== 'telegram.org')) return;
  const k = u.origin + u.pathname;
  e.respondWith((async () => { const c = await caches.open(N); try { const r = await Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(no, 4000))]); if (r && (r.ok || r.type === 'opaque')) c.put(k, r.clone()); return r; } catch (x) { return (await c.match(k)) || fetch(e.request); } })());
});
