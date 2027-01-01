// ============================================================
//  REDE — liga dois celulares, direto um no outro.
//
//  Os dois rodam a MESMA luta e só trocam os botões apertados. Cada botão
//  vale alguns quadros depois ("atraso"), para dar tempo de chegar no outro.
//  Por isso, em luta.js, nada que mude vida, posição ou golpe pode usar
//  Math.random: sorteio só em faísca, fumaça e no cérebro do computador.
// ============================================================
const Rede = (() => {
  // sala.php só apresenta os dois celulares. Depois disso, a luta vai direto de um para o outro.
  const PORTEIRO = 'sala.php', AJUDA = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
  // Quando a rede não deixa ligar direto, a luta passa por este repetidor (pasta repetidor/). Vazio = só ligação direta.
  const REPETIDOR = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'ws://localhost:8787/' : 'wss://jatoba-rh-repetidor.yov9xd.easypanel.host/';
  const PRAZO = REPETIDOR ? 4500 : 10000, MAX_TENTATIVAS = REPETIDOR ? 4 : 3;
  const BOTOES = ['esq', 'dir', 'pulo', 'defesa', 'soco', 'chute', 'especial', 'agarra'];
  const paraNumero = c => BOTOES.reduce((n, b, i) => n | (c[b] ? 1 << i : 0), 0);
  const paraComando = n => Object.fromEntries(BOTOES.map((b, i) => [b, n >> i & 1]));

  const DO_AMIGO = ['versao', 'pronto', 'comeca', 'pausa'];
  let sala = null, pc = null, canal = null, vez = 0, ligado = false, ouvinte = () => { }, ultima = 0, tentativas = 0, inicioVez = 0, relogio = 0, falhas = 0, idas = [], amigoPausou = false, turno = 0, laco = 0, jaLigou = false, peloRele = false;
  let n = 0, meus = [], dele = [], minhaFolga = 0, folgaDele = 0, pulou = 0, provas = new Map(), provasDele = new Map();

  const cru = t => { if (canal && canal.readyState === 'open') try { canal.send(t); } catch { } };
  const envia = m => cru(JSON.stringify(m));
  async function pede(m) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try { const r = await fetch(PORTEIRO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m), cache: 'no-store', signal: c.signal }); return await r.json(); } finally { clearTimeout(t); }
  }
  const recado = r => pede({ acao: 'fala', codigo: sala.codigo, chave: sala.chave, recado: r });

  // ---- apresentação pelo porteiro ----
  async function chega(pedido) { // cria a sala ou entra nela
    const eu = ++turno; larga(); sala = null; tentativas = falhas = vez = 0; jaLigou = false; let r;
    try { r = await pede(pedido); } catch { if (eu === turno) ouvinte({ t: 'semrede' }); return; }
    if (eu !== turno) return; if (r.erro) return ouvinte({ t: 'erro', motivo: r.erro });
    sala = { codigo: r.codigo, chave: r.chave, lado: r.lado, rele: r.rele }; peloRele = false; inicioVez = performance.now(); ouvinte({ t: 'sala', codigo: r.codigo, lado: r.lado }); olha(eu);
  }
  async function olha(eu, l = ++laco) { // de segundo em segundo, vê se tem recado; quando a ligação sai, para de olhar
    clearTimeout(relogio); if (eu !== turno || l !== laco || !sala || ligado) return;
    try {
      const r = await pede({ acao: 'olha', codigo: sala.codigo, chave: sala.chave }); if (eu !== turno || !sala) return; falhas = 0;
      if (r.erro) { const tinha = tentativas; fecha(); return ouvinte(jaLigou ? { t: 'fechou' } : tinha ? { t: 'bloqueado' } : { t: 'erro', motivo: r.erro }); }
      for (const m of r.recados) await atende(m, eu); if (eu !== turno || !sala) return;
      if (!ligado && sala.lado === 0 && r.outro >= 0 && r.outro < 8 && (!pc || performance.now() - inicioVez > PRAZO)) await chama(eu);
    } catch { if (++falhas > 25 && eu === turno) { fecha(); return ouvinte({ t: 'semrede' }); } }
    if (eu === turno && l === laco && sala && !ligado) relogio = setTimeout(olha, 1000, eu, l);
  }
  function nova() {
    larga(); const p = pc = new RTCPeerConnection({ iceServers: AJUDA }); inicioVez = performance.now();
    p.onconnectionstatechange = () => { if (p === pc && p.connectionState === 'failed') perdeu(); }; return p;
  }
  // espera o celular descobrir seus endereços, para mandar tudo num recado só
  const pronta = p => new Promise(ok => { if (p.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 1500); p.addEventListener('icegatheringstatechange', () => { if (p.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
  async function chama(eu) { // quem criou a sala chama
    if (++tentativas > MAX_TENTATIVAS) { pede({ acao: 'sair', codigo: sala.codigo, chave: sala.chave }).catch(() => { }); fecha(); return ouvinte({ t: 'bloqueado' }); }
    if (tentativas === 1) ouvinte({ t: 'ligando' });
    if (REPETIDOR && tentativas % 2 === (peloRele ? 1 : 0)) { await recado({ t: 'rele' }); if (eu === turno) rele(); return; } // reveza: direto, repetidor, direto…
    const p = nova(), v = ++vez; usa(p.createDataChannel('luta'), p); await p.setLocalDescription(await p.createOffer()); await pronta(p);
    if (eu === turno && p === pc) await recado({ t: 'chama', v, sdp: p.localDescription.sdp });
  }
  async function atende(m, eu) {
    if (m.t === 'rele' && sala.lado === 1) { if (REPETIDOR) { tentativas++; rele(); } }
    else if (m.t === 'chama' && sala.lado === 1) {
      if (++tentativas > MAX_TENTATIVAS + 2) { fecha(); return ouvinte({ t: 'bloqueado' }); }
      const p = nova(); p.ondatachannel = e => usa(e.channel, p); await p.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await p.setLocalDescription(await p.createAnswer()); await pronta(p);
      if (eu === turno && p === pc) await recado({ t: 'responde', v: m.v, sdp: p.localDescription.sdp });
    } else if (m.t === 'responde' && sala.lado === 0 && m.v === vez && pc && pc.signalingState === 'have-local-offer') { await pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); inicioVez = performance.now(); }
  }
  // ---- pelo repetidor: faz de conta que é um canal direto, para o resto do código não precisar saber ----
  function rele() {
    larga(); inicioVez = performance.now(); let w; try { w = new WebSocket(REPETIDOR + '?s=' + sala.rele); } catch { return; }
    const c = { readyState: 'connecting', send: t => w.send(t) }, p = pc = { close: () => w.close(), rele: true };
    w.onmessage = e => { if (c.readyState === 'open') { if (c.onmessage) c.onmessage(e); } else if (e.data === 'par') { c.readyState = 'open'; peloRele = true; if (c.onopen) c.onopen(); } };
    w.onclose = () => { c.readyState = 'closed'; if (c.onclose) c.onclose(); }; usa(c, p);
  }
  // ---- ligação direta ----
  function usa(c, p) {
    canal = c; c.onmessage = e => { if (c === canal) recebe(e.data); }; c.onclose = () => { if (c === canal) perdeu(); };
    const abriu = () => { if (c !== canal || p !== pc || ligado) return; ligado = jaLigou = true; clearTimeout(relogio); tentativas = 0; idas = []; amigoPausou = false; ultima = performance.now(); ouvinte({ t: 'par', lado: sala.lado }); };
    if (c.readyState === 'open') abriu(); else c.onopen = abriu;
  }
  function larga() { ligado = false; const p = pc, c = canal; pc = canal = null; if (c) c.onclose = c.onmessage = c.onopen = null; if (p) { p.onconnectionstatechange = p.ondatachannel = null; try { p.close(); } catch { } } }
  function fecha() { turno++; clearTimeout(relogio); sala = null; larga(); }
  function perdeu() { const estava = ligado; larga(); if (!sala) return; inicioVez = 0; if (estava) { tentativas = 0; ouvinte({ t: 'caiu' }); } olha(turno); }
  function recebe(txt) {
    ultima = performance.now();
    if (txt[0] === 'i') { const [b, f] = txt.slice(1).split(','); dele.push(b & 255); folgaDele = +f || 0; return; }
    if (txt[0] === 'c') { const [q, p] = txt.slice(1).split(','); provasDele.set(+q, p); return confere(+q); }
    let m; try { m = JSON.parse(txt); } catch { return; }
    if (m.t === 'ping') return envia({ t: 'pong', h: m.h });
    if (m.t === 'pong') { idas.push(performance.now() - m.h); if (idas.length > 12) idas.shift(); return; }
    if (m.t === 'tchau') { fecha(); return ouvinte({ t: 'fechou' }); }
    if (m.t === 'pausa') amigoPausou = !!m.v;
    if (DO_AMIGO.includes(m.t)) ouvinte(m); // o amigo só pode mandar estes
  }
  function confere(q) {
    if (!provas.has(q) || !provasDele.has(q)) return;
    const igual = provas.get(q) === provasDele.get(q); provas.delete(q); provasDele.delete(q);
    if (!igual) ouvinte({ t: 'diferente' });
  }
  setInterval(() => {
    if (!ligado || document.hidden) return;
    if (performance.now() - ultima > (amigoPausou ? 60000 : 7000)) return perdeu(); // internet travada
    envia({ t: 'ping', h: performance.now() });
  }, 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return; ultima = performance.now();
    if (sala && !ligado) { falhas = 0; olha(turno); } // voltou do WhatsApp, por exemplo
  });

  return {
    disponivel: location.protocol !== 'file:' && 'RTCPeerConnection' in window, envia,
    escuta(fn) { ouvinte = fn; },
    criar() { chega({ acao: 'criar' }); },
    entrar(codigo) { chega({ acao: 'entrar', codigo }); },
    sair() {
      envia({ t: 'tchau' }); if (sala) fetch(PORTEIRO, { method: 'POST', body: JSON.stringify({ acao: 'sair', codigo: sala.codigo, chave: sala.chave }), keepalive: true }).catch(() => { });
      const p = pc; pc = null; if (canal) canal.onclose = canal.onmessage = null; canal = null; setTimeout(() => { try { p && p.close(); } catch { } }, 400); fecha(); // dá tempo do tchau chegar
    },
    get codigo() { return sala && sala.codigo; },
    // muda sozinha quando alguém mexe nos robôs ou nas regras: os dois precisam ter o mesmo jogo
    versao() { let h = 7; for (const c of JSON.stringify([ROBOS, GOLPES, REGRAS, TIPOS_DE_OBJETO, OBJETOS_DA_ARENA]) + Lutador + Luta + PAREDE + DISTANCIA_MAX) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; },
    // atraso em quadros, pela demora medida entre os dois celulares
    atraso() { if (!idas.length) return 6; const v = [...idas].sort((a, b) => a - b), ms = v[Math.floor(v.length * .75)]; return Math.max(3, Math.min(12, Math.ceil(ms / 2 / (1000 / 60)) + 2)); },
    comeca(atraso) { n = 0; meus = Array(atraso).fill(0); dele = Array(atraso).fill(0); minhaFolga = folgaDele = pulou = 0; provas.clear(); provasDele.clear(); },
    // dá para andar um quadro? Quem está adiantado pula um de vez em quando, para os dois ficarem juntos
    pode() {
      if (dele.length <= n) return false;
      if (folgaDele - minhaFolga >= 2 && n - pulou > 15) { pulou = n; return false; }
      return true;
    },
    quadro(cmd) {
      const b = paraNumero(cmd); meus.push(b); minhaFolga = misto(minhaFolga, dele.length - n - 1, .15); cru('i' + b + ',' + minhaFolga.toFixed(1));
      const r = [paraComando(meus[n]), paraComando(dele[n])]; n++; return r;
    },
    // de segundo em segundo, confere se as duas lutas estão iguais
    prova(luta) {
      if (n % 60) return;
      const p = [luta.a, luta.b].map(r => [r.x, r.y, r.vida, r.energia, r.guarda].map(v => Math.round(v * 1000)).join(':') + r.estado).join('|');
      provas.set(n, p); cru('c' + n + ',' + p); confere(n);
    },
    _teste: { cai() { if (pc) { pc.close(); perdeu(); } }, get n() { return n; }, get idas() { return idas; }, get rele() { return !!(pc && pc.rele); } },
  };
})();
