// Deixa o fliperama instalável e guarda no aparelho a vitrine e os jogos que a pessoa já abriu.
// Sempre tenta buscar a versão nova primeiro; sem internet, usa a guardada.
// Conta, ranking e salas (.php) e o painel nunca são guardados. O Jungle Rush tem o dele.
const CAIXA = 'fliperama-v1', BASE = ['./', 'conta.js', 'manifest.webmanifest', 'fontes/bungee.woff2', 'fontes/barlow-500.woff2', 'fontes/barlow-700.woff2', 'capas/carpete.svg', 'capas/icone-192.png',
  ...['jungle-rush', 'steel-rumble', 'vespeiro', 'river-fury', 'asas-de-combate', 'bolotinha'].map(j => 'capas/' + j + '.jpg')];
const FORA = ['/jungle-rush/', '/painel/'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => Promise.all(BASE.map(u => c.add(u).catch(() => { })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('fliperama-') && k !== CAIXA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.php') || FORA.some(f => u.pathname.startsWith(f))) return;
  const chave = u.origin + u.pathname; // sem o ?sala=..., para não guardar a mesma página várias vezes
  e.respondWith(fetch(r).then(x => { if (x.status === 200 && !x.redirected) { const c = x.clone(); e.waitUntil(caches.open(CAIXA).then(k => k.put(chave, c)).catch(() => { })); } return x; })
    .catch(async erro => { const g = await caches.match(chave) || r.mode === 'navigate' && await caches.match('./'); if (g) return g; throw erro; }));
});
