// ============================================================
//  JOGO — telas, controles, câmera, rounds e torneio.
// ============================================================
{
  const $ = s => document.querySelector(s), raiz = $('#jogo'), tela = $('#tela'), ctx = tela.getContext('2d');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- o que fica guardado no aparelho ----------
  let salvo = { robo: 'trator', nivel: 1, tita: false };
  try { Object.assign(salvo, JSON.parse(localStorage.getItem('steel-rumble') || '{}')); } catch { }
  const guarda = () => { try { localStorage.setItem('steel-rumble', JSON.stringify(salvo)); } catch { } };
  const robo = id => ROBOS.find(r => r.id === id) || ROBOS[0];

  let luta, cerebroA, cerebroB, torneio = null, fase = 'demo', faseT = 0, round = 1, relogio = 0;
  const cam = { x: 0, z: 1 };
  let leve = false;
  const NIVEIS = [[.0, .4], [.3, .75], [.65, 1]]; // dificuldade: primeira luta -> chefão

  const vai = nome => { raiz.dataset.tela = nome; const b = $('#m-' + nome + ' .principal'); if (b && matchMedia('(hover: hover)').matches) b.focus({ preventScroll: true }); soltaTudo(); };

  // ---------- controles ----------
  const seguros = new Map(), teclas = new Set(), apertou = new Set();
  const TECLAS = { ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'pulo', KeyW: 'pulo', Space: 'pulo', ArrowDown: 'defesa', KeyS: 'defesa', KeyJ: 'soco', KeyK: 'chute', KeyL: 'especial' };
  const soltaTudo = () => { seguros.clear(); teclas.clear(); apertou.clear(); pintaBotoes(); };
  const ativo = c => teclas.has(c) || [...seguros.values()].includes(c);
  function pintaBotoes() { for (const b of document.querySelectorAll('#controles button')) b.classList.toggle('on', ativo(b.dataset.c)); }
  function toque(e) {
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('#controles button'), c = b?.dataset.c, antes = seguros.get(e.pointerId);
    if (c === antes) return;
    if (c) { seguros.set(e.pointerId, c); apertou.add(c); } else seguros.set(e.pointerId, '');
    pintaBotoes();
  }
  const painel = $('#controles');
  painel.addEventListener('pointerdown', e => { e.preventDefault(); Som.liga(); toque(e); });
  addEventListener('pointermove', e => { if (seguros.has(e.pointerId)) toque(e); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (seguros.delete(e.pointerId)) pintaBotoes(); });
  painel.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (e.code === 'Escape' && fase !== 'demo') { raiz.dataset.tela === 'luta' ? pausa() : raiz.dataset.tela === 'pausa' && vai('luta'); return; }
    const c = TECLAS[e.code]; if (!c || raiz.dataset.tela !== 'luta') return;
    e.preventDefault(); if (!e.repeat) { teclas.add(c); apertou.add(c); }
  });
  addEventListener('keyup', e => teclas.delete(TECLAS[e.code]));
  addEventListener('blur', soltaTudo);
  function leComando() {
    const c = comandoVazio();
    for (const k of ['esq', 'dir', 'defesa']) c[k] = ativo(k) ? 1 : 0;
    c.pulo = apertou.has('pulo') || ativo('pulo') ? 1 : 0;
    for (const k of ['soco', 'chute', 'especial']) c[k] = apertou.has(k) ? 1 : 0;
    apertou.clear(); return c;
  }

  // ---------- textos na tela ----------
  const msg = $('#mensagem');
  function mensagem(t) { msg.textContent = t; msg.classList.remove('bate'); void msg.offsetWidth; if (t) msg.classList.add('bate'); }
  const some = {};
  function aviso(texto, quem) {
    const l = quem === luta.a || quem.def === luta.a.def && quem.x < luta.b.x ? 'A' : 'B', el = $('#aviso' + l);
    el.textContent = texto; el.classList.add('sim'); clearTimeout(some[l]); some[l] = setTimeout(() => el.classList.remove('sim'), 900);
  }

  // ---------- fluxo ----------
  function demo() {
    const [a, b] = [...ROBOS].filter(r => !r.chefe).sort(() => Math.random() - .5);
    luta = new Luta(a, b, 0); cerebroA = new Cerebro(.5); cerebroB = new Cerebro(.5); fase = 'demo'; faseT = 0; particulas = []; luta.calada = true;
  }
  function novoTorneio() {
    const eu = robo(salvo.robo), outros = ROBOS.filter(r => r !== eu && !r.chefe).sort(() => Math.random() - .5).slice(0, 3);
    torneio = { eu, lista: [...outros, robo('tita')], n: 0 }; confronto();
  }
  function confronto() {
    const { eu, lista, n } = torneio, ele = lista[n];
    $('#cfNumero').textContent = n === lista.length - 1 ? 'Luta final' : `Luta ${n + 1} de ${lista.length}`;
    $('#cfFrase').textContent = ele.nome + ': “' + ele.frase + '”';
    vai('confronto'); Som.musica('menu'); setTimeout(() => { preparaArena(n % ARENAS.length); Som.adianta(n % ARENAS.length); }, 80); // pinta a arena enquanto você lê
    document.querySelectorAll('#cfDupla div').forEach((d, i) => { const r = i ? ele : eu; d.querySelector('b').textContent = r.nome; retrato(d.querySelector('canvas'), r, i ? -1 : 1, 'defesa'); });
  }
  function comecaLuta() {
    const { eu, lista, n } = torneio, [ini, fim] = NIVEIS[salvo.nivel];
    luta = new Luta(eu, lista[n], n % ARENAS.length); luta.aviso = aviso; cerebroA = null; cerebroB = new Cerebro(misto(ini, fim, n / (lista.length - 1)));
    round = 1; particulas = []; vai('luta'); Som.musica(n % ARENAS.length); preparaRound();
    $('#ladoA .nome').textContent = eu.nome; $('#ladoB .nome').textContent = lista[n].nome;
  }
  function preparaRound() { fase = 'prepara'; faseT = 0; relogio = REGRAS.tempoDoRound * 60; mensagem('Round ' + round); Som.tocar('sino'); Som.fala('Round ' + round); }
  function pausa() {
    if (raiz.dataset.tela !== 'luta') return;
    $('#ajuda').innerHTML = [['Soco, soco, soco', 'sequência que joga para o alto'], ['Pulo + soco ou chute', 'voadora'], ['Defesa', 'segure; se abusar, ela quebra'], ['Especial', torneio.eu.nomeEspecial + ' (energia na metade)'], ...(matchMedia('(hover: hover) and (pointer: fine)').matches ? [['Teclado', 'setas, J soco, K chute, L especial']] : [])].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    vai('pausa'); Som.abafa(true); Som.animo(-1);
  }
  function fimDoRound() {
    const { a, b } = luta, venc = a.vida === b.vida ? null : a.vida > b.vida ? a : b;
    if (venc) { venc.vitorias++; if (venc.y >= 0) venc.muda('vitoria'); } else { a.vitorias++; b.vitorias++; }
    fase = 'acabou'; faseT = 0; mensagem(!venc ? 'Empate!' : venc.vida >= 100 ? 'Perfeito!' : venc === a ? 'Você venceu!' : 'Você perdeu');
  }
  function depoisDoRound() {
    const { a, b } = luta, meta = REGRAS.vitoriasParaVencer;
    mensagem('');
    if (a.vitorias < meta && b.vitorias < meta || a.vitorias === b.vitorias) { round++; luta.novoRound(); return preparaRound(); }
    const ganhou = a.vitorias > b.vitorias, ultima = torneio.n === torneio.lista.length - 1;
    Som.musica(-1); Som.animo(-1); if (ganhou) Som.tocar('grito'); Som.tocar(ganhou ? 'vitoria' : 'derrota'); fase = 'fim';
    $('#fimTitulo').textContent = ganhou ? (ultima ? 'Campeão da arena!' : 'Vitória!') : 'Derrota';
    let txt = ganhou ? `${b.def.nome} virou sucata. Próximo: ${ultima ? '' : torneio.lista[torneio.n + 1].nome}.` : `${b.def.nome} levou essa. Tente de novo a mesma luta.`;
    if (ganhou && ultima) { txt = salvo.tita ? `${a.def.nome} venceu o torneio.` : `${a.def.nome} venceu o torneio, e agora você pode jogar com o Titã!`; salvo.tita = true; guarda(); }
    $('#fimTexto').textContent = txt; $('#btFim').textContent = ganhou ? (ultima ? 'Novo torneio' : 'Próxima luta') : 'Revanche';
    $('#btFim').onclick = () => { Som.tocar('toque'); if (ganhou && ultima) return escolha(); if (ganhou) torneio.n++; confronto(); };
    vai('fim');
  }

  // ---------- escolha de robô ----------
  function retrato(cv, def, lado, pose) {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d;
    const c = cv.getContext('2d'), z = Math.min(r.height / 262, r.width / 175) * d; c.translate(cv.width / 2 - lado * 6 * z, cv.height - 12 * z); c.scale(z, z);
    c.globalAlpha = .3; c.beginPath(); c.ellipse(0, 0, 70, 9, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
    desenhaRobo(c, { def, pose: copiaPose(POSES[pose]), lado, giro: 0, tempo: 20, energia: 100, estado: 'livre' });
  }
  function escolha() {
    torneio = null; if (fase !== 'demo') demo(); Som.abafa(false); Som.animo(-1); Som.musica('menu');
    if (salvo.robo === 'tita' && !salvo.tita) salvo.robo = 'trator';
    vai('escolha');
    const barra = (n, v, a, b) => `<dt>${n}</dt><dd><i style="width:${Math.round(limite((v - a) / (b - a), .12, 1) * 100)}%"></i></dd>`;
    $('#cartas').innerHTML = ROBOS.map(r => { const preso = r.chefe && !salvo.tita; return `<button class="carta${preso ? ' presa' : ''}" id="carta-${r.id}" data-r="${r.id}" ${preso ? 'disabled' : ''} aria-pressed="${r.id === salvo.robo}" style="--c:${tom(r.cor, -.55)}"><canvas></canvas><b>${preso ? '???' : r.nome}</b>${preso ? '<dl><small>Vença o torneio para liberar</small></dl>' : `<dl>${barra('Força', r.forca, .7, 1.3)}${barra('Rapidez', r.velocidade, 2.6, 5.6)}${barra('Defesa', r.defesa, .7, 1.3)}<small>${r.nomeEspecial}</small></dl>`}</button>`; }).join('');
    for (const b of document.querySelectorAll('.carta')) { retrato(b.querySelector('canvas'), robo(b.dataset.r), 1, 'parado'); b.onclick = () => { salvo.robo = b.dataset.r; guarda(); Som.liga(); Som.tocar('toque'); marca(); }; }
    marca();
  }
  function marca() {
    for (const b of document.querySelectorAll('.carta')) b.setAttribute('aria-pressed', b.dataset.r === salvo.robo);
    for (const b of document.querySelectorAll('#niveis button')) b.setAttribute('aria-pressed', +b.dataset.n === salvo.nivel);
  }
  for (const b of document.querySelectorAll('#niveis button')) b.onclick = () => { salvo.nivel = +b.dataset.n; guarda(); Som.liga(); Som.tocar('toque'); marca(); };
  const clica = (id, fn) => { $(id).onclick = () => { Som.liga(); Som.tocar('toque'); fn(); }; };
  clica('#btJogar', escolha); clica('#btLutar', novoTorneio); clica('#btComecar', comecaLuta); clica('#btPausa', pausa); clica('#btTrocar', escolha);
  clica('#btVoltar', () => { vai('luta'); Som.abafa(false); }); clica('#btSair', escolha);
  const som = () => { const m = Som.mudar(); for (const b of ['#btSom', '#btSom2']) $(b).textContent = 'Som: ' + (m ? 'desligado' : 'ligado'); };
  clica('#btSom', som); clica('#btSom2', som);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); Som.pausa(document.hidden); });

  // ---------- um quadro do jogo (60 por segundo) ----------
  function quadro() {
    faseT++; const vazio = comandoVazio(), t = raiz.dataset.tela;
    if (fase === 'demo') {
      if (t !== 'inicio') return;
      luta.atualiza(cerebroA.pensa(luta.a, luta.b, luta), cerebroB.pensa(luta.b, luta.a, luta));
      if ((luta.a.vida <= 0 || luta.b.vida <= 0) && ++luta.fimDemo > 200 || !luta.fimDemo && (luta.fimDemo = 1) === 0) demo();
      return;
    }
    if (t !== 'luta' && t !== 'fim') return;
    if (fase === 'prepara') {
      apertou.clear(); luta.atualiza(vazio, vazio);
      if (faseT === 70) { mensagem('Lutem!'); Som.tocar('sino'); Som.fala('Lutem!'); }
      if (faseT > 105) { mensagem(''); fase = 'luta'; }
    } else if (fase === 'luta') {
      luta.atualiza(leComando(), cerebroB.pensa(luta.b, luta.a, luta));
      if (luta.congela <= 0) relogio--;
      if (luta.a.vida <= 0 || luta.b.vida <= 0) { fase = 'nocaute'; faseT = 0; mensagem('Nocaute!'); Som.fala('Nocaute!'); }
      else if (relogio <= 0) { fase = 'nocaute'; faseT = 60; mensagem('Tempo!'); Som.tocar('sino'); }
    } else { luta.atualiza(vazio, vazio); if (fase === 'nocaute' && faseT > 130) fimDoRound(); else if (fase === 'acabou' && faseT > 130) depoisDoRound(); }
  }

  function placar() {
    for (const [id, r] of [['#ladoA', luta.a], ['#ladoB', luta.b]]) {
      const l = $(id); l.querySelector('.cheia').style.transform = `scaleX(${r.vida / 100})`; l.querySelector('.fantasma').style.transform = `scaleX(${r.vidaFantasma / 100})`;
      l.querySelector('.energia i').style.transform = `scaleX(${r.energia / 100})`; l.classList.toggle('perigo', r.vida < 30); l.classList.toggle('pronto', r.energia >= REGRAS.custoEspecial);
      l.querySelectorAll('u').forEach((u, i) => u.classList.toggle('sim', i < r.vitorias));
    }
    painel.classList.toggle('pronto', luta.a.energia >= REGRAS.custoEspecial);
    $('#relogio').textContent = Math.max(0, Math.ceil(relogio / 60));
  }

  function desenha() {
    const d = Math.min(leve ? 1.25 : 2, devicePixelRatio || 1), w = tela.clientWidth, h = tela.clientHeight;
    if (!w || !h) return;
    if (tela.width !== Math.round(w * d) || tela.height !== Math.round(h * d)) { tela.width = Math.round(w * d); tela.height = Math.round(h * d); }
    const { a, b } = luta, dist = Math.abs(a.x - b.x), deitado = w > h;
    const zAlvo = limite(Math.min(w / (dist + 250), h / (fase === 'demo' ? 520 : 400)), .3, 2) * (fase === 'nocaute' && luta.lento > 0 && !calmo ? 1.22 : 1), meio = (a.x + b.x) / 2;
    cam.z = misto(cam.z, zAlvo, .08); cam.x = misto(cam.x, meio, .14);
    // na posição em pé o chão fica mais embaixo; nos menus, abre espaço para o botão
    const chao = h * (fase === 'demo' ? (deitado ? .78 : .7) : deitado ? .8 : .84), tr = calmo ? 0 : luta.tremor;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.save(); ctx.translate(sorte(-tr, tr) * .6, sorte(-tr, tr) * .6);
    desenhaArena(ctx, w, h + 30, chao, cam.x, cam.z, luta.arena, luta.tempo, luta.animo);
    ctx.translate(w / 2 - cam.x * cam.z, chao); ctx.scale(cam.z, cam.z); luta.desenha(ctx, leve); ctx.restore();
    if (!leve) desenhaClima(ctx, w, h, luta.arena, luta.tempo, cam.z);
    if (luta.clarao > .03 && !calmo) { ctx.globalAlpha = Math.min(.75, luta.clarao); ctx.fillStyle = '#fff2d8'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }
    if (raiz.dataset.tela === 'luta') placar();
  }

  // o Netlify coloca um selo no canto de baixo: sobe os botões para ele não cobrir o Soco
  new MutationObserver(() => { if (document.querySelector('iframe')) raiz.classList.add('com-selo'); }).observe(document.documentElement, { childList: true, subtree: true });

  let ultimo = 0, sobra = 0, media = 16, quadros = 0;
  function gira(agora) {
    // se o aparelho não dá conta, liga o modo leve (menos nitidez, sem reflexo)
    const dt = agora - ultimo; if (dt < 200 && raiz.dataset.tela === 'luta') { media = misto(media, dt, .02); if (++quadros > 100 && media > 25) leve = true; if (quadros % 12 === 0) Som.animo(luta.animo); }
    sobra += Math.min(100, agora - ultimo); ultimo = agora;
    while (sobra >= 1000 / 60) { quadro(); sobra -= 1000 / 60; }
    const t = raiz.dataset.tela; if (t !== 'escolha' && t !== 'confronto') desenha();
    requestAnimationFrame(gira);
  }
  demo(); cam.z = .9; requestAnimationFrame(t => { ultimo = t; gira(t); });
  ROBOS.forEach((r, i) => setTimeout(() => conjunto(r), 500 + i * 260)); // monta as peças dos robôs aos poucos
  window.__jogo = { get leve() { return leve; }, get luta() { return luta; }, get fase() { return fase; } }; // para testar no console
}
