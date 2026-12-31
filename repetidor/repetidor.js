// ============================================================
//  REPETIDOR — só entra quando a rede não deixa um celular falar direto com o outro.
//  Junta dois que chegam com o mesmo número de sala e repassa o que um manda para o outro.
//  Não grava nada, não lê nada do servidor e não conhece nenhum outro sistema.
// ============================================================
const http = require('http'), { WebSocketServer } = require('ws');
const PORTA = +process.env.PORT || 8787;
const SITES = (process.env.SITES || 'https://jogos.lojasjatoba.com.br,https://www.lojasjatoba.com.br,https://lojasjatoba.com.br').split(',').map(s => s.trim());
const MAX_CONEXOES = 100, MAX_POR_IP = 12, MAX_POR_SEGUNDO = 250, ESPERA = 20000;

const salas = new Map(), ips = new Map();
const ipDe = r => String(r.headers['x-forwarded-for'] || '').split(',').pop().trim() || r.socket.remoteAddress;
const numero = r => { const m = /^\/\?s=([a-f0-9]{24})$/.exec(r.url); return m && m[1]; };

const web = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); r.end('Repetidor do fliperama no ar\n'); });
const wss = new WebSocketServer({
  server: web, maxPayload: 1024, perMessageDeflate: false,
  verifyClient: ({ origin, req }) => SITES.includes(origin) && !!numero(req) && wss.clients.size < MAX_CONEXOES && (ips.get(ipDe(req)) || 0) < MAX_POR_IP,
});
wss.on('connection', (s, req) => {
  const id = numero(req), ip = ipDe(req); s.viva = true; s.conta = 0; ips.set(ip, (ips.get(ip) || 0) + 1);
  s.on('error', () => { }); s.on('pong', () => { s.viva = true; });
  s.on('close', () => { const n = ips.get(ip) - 1; n > 0 ? ips.set(ip, n) : ips.delete(ip); clearTimeout(s.prazo); if (salas.get(id) === s) salas.delete(id); if (s.par) { const p = s.par; s.par = p.par = null; p.close(); } });
  s.on('message', (d, binario) => {
    s.viva = true; if (binario || ++s.conta > MAX_POR_SEGUNDO) return s.terminate();
    if (s.par && s.par.readyState === 1 && s.par.bufferedAmount < 65536) s.par.send(d.toString());
  });
  const espera = salas.get(id);
  if (espera && espera.readyState === 1) { salas.delete(id); clearTimeout(espera.prazo); s.par = espera; espera.par = s; s.send('par'); espera.send('par'); }
  else { salas.set(id, s); s.prazo = setTimeout(() => s.close(), ESPERA); }
});
setInterval(() => { for (const s of wss.clients) s.conta = 0; }, 1000);
setInterval(() => { for (const s of wss.clients) { if (!s.viva) { s.terminate(); continue; } s.viva = false; s.ping(); } }, 15000);
web.listen(PORTA, () => console.log('Repetidor do fliperama na porta ' + PORTA));
process.on('SIGTERM', () => process.exit(0));
