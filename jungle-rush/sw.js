// Guarda o jogo no aparelho para abrir rápido e funcionar sem internet.
// Sempre tenta buscar a versão nova primeiro; sem internet, usa a guardada.
// O ranking (/api/ ou ranking.php) nunca é guardado: ele precisa da internet.
// No fliperama, outros jogos moram no mesmo endereço: só mexe nas caixas deste jogo.
const CAIXA='jungle-rush-v1',BASE=['./','icone-192.png','icone-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CAIXA).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('jungle-rush-')&&k!==CAIXA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')||u.pathname.endsWith('.php'))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CAIXA).then(x=>x.put(e.request,c))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
