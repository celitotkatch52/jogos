// ============================================================
//  CHEFÕES — um no fim de cada lugar (fases 3, 6, 9 e 12).
//  Ele ataca, a gente pula; ele cansa e vem para cima, a gente vira bolinha e acerta. Três vezes.
//  ataques: b = baixo (pule), a = alto (fique no chão), d = dois baixos seguidos.
//  As distâncias são contadas a partir do herói, porque os dois estão correndo.
// ============================================================
const CHEFES = [
  { nome: 'Sapão', ataques: ['bbb', 'bbb', 'bbbb'], veloz: 300, cor: '#8fdc4a', premio: 'A Arara Pipoca entrou para a turma!' },
  { nome: 'Besourão', ataques: ['bab', 'baab', 'babab'], veloz: 320, cor: '#a8764a', premio: 'A Oncinha Pintada entrou para a turma!' },
  { nome: 'Jacarezão', ataques: ['bdb', 'dbd', 'bddb'], veloz: 340, cor: '#5cc8f0', premio: 'Você ganhou o Chapéu do rio!' },
  { nome: 'Morcegão', ataques: ['bab', 'adba', 'badab'], veloz: 370, cor: '#c08af5', premio: 'Você ganhou a Coroa!' },
];
const VIDAS_DO_CHEFE = 3, temChefe = f => f !== null && f % 3 === 2;
function comecaChefe() {
  const n = J.fase / 3 | 0; J.chefe = { n, ...CHEFES[n], vida: VIDAS_DO_CHEFE, est: 'entra', t: 0, d: W, h: 0, i: 0, tiros: [], dor: 0 }; J.turbo = J.carrega = J.tanque = 0; J.quente = 0; if (J.vidas < 3) { J.vidas = 3; mostra(); }
  recado(J.chefe.nome + '! Pule os ataques', 2.6); Som.rugeChefe();
}
function andaChefe(dt) {
  const b = J.chefe, longe = Math.min(W - Math.min(W * .3, 210) - 95, 430), muda = e => { b.est = e; b.t = 0; }; b.t += dt; b.dor = Math.max(0, b.dor - dt); const voa = b.n === 3 ? 78 : 0;
  for (const p of b.tiros) { p.d -= p.v * dt; if (!p.foi && Math.abs(p.d) < 29 && Math.abs(J.y - 19 - (b.chao - p.h)) < 31) { p.foi = 1; if (J.nasce <= 0) machuca(false); } } b.tiros = b.tiros.filter(p => p.d > -500); if (modo !== 'corre') return; b.chao = chao(J.x + b.d) ?? J.y;
  if (b.est === 'entra') { b.d += (longe - b.d) * dt * 2.2; b.h = voa + Math.abs(Math.sin(b.t * 5)) * (voa ? 8 : 26); if (b.t > 2.2) { muda('ataca'); b.i = 0; } }
  else if (b.est === 'ataca') {
    b.d += (longe - b.d) * dt * 4; const onda = b.ataques[VIDAS_DO_CHEFE - b.vida], ritmo = 1.3, k = b.t % ritmo; // prepara, solta
    b.h = voa + (b.n === 0 ? Math.max(0, Math.sin(k / ritmo * Math.PI * 1.6)) * 74 : Math.sin(tempo * 7) * (voa ? 9 : 3)); b.arma = lim(1 - Math.abs(k - .75) * 3, 0, 1);
    if (b.t > b.i * ritmo + .8 && b.i < onda.length) { const c = onda[b.i++], v = b.veloz + (VIDAS_DO_CHEFE - b.vida) * 22; for (const e of c === 'd' ? [0, 108] : [0]) b.tiros.push({ d: b.d - 50 + e, h: c === 'a' ? 104 : 20, v, alto: c === 'a' }); Som.tiroChefe(c === 'a'); }
    if (b.i >= onda.length && !b.tiros.some(p => p.d > -40)) { muda('cansa'); b.arma = 0; recado('Agora! Vire bolinha!', 2); Som.cansaChefe(); }
  } else if (b.est === 'cansa') {
    b.h += (0 - b.h) * dt * 5; if (b.t > .8) b.d -= (longe / 1.7) * dt;
    if (b.d < 82) { if (J.bola || segura || !J.chao && J.vy > 0) acertaChefe(); else if (b.d < 50) { machuca(false); if (modo !== 'corre') return; muda('ataca'); b.i = 0; b.t = -.9; } }
  } else if (b.est === 'levou') { b.d += (longe + 40 - b.d) * dt * 5; b.h = voa + Math.max(0, Math.sin(b.t * 4)) * 70; if (b.t > 1.1) { muda('ataca'); b.i = 0; b.t = -.5; } }
  else if (b.est === 'morre') { b.d += 190 * dt; b.h = 60 + b.t * 320 - b.t * b.t * 330; if (Math.random() < .5) solta(J.x + b.d, b.chao - b.h - 50, 2, ['#fff8df', '#ffd23f', b.cor], 220); if (b.t > 2.2) b.est = 'foi'; }
}
function acertaChefe() {
  const b = J.chefe; b.vida--; b.dor = .5; b.t = 0; b.tiros = []; J.vy = -430; J.chao = false; J.pulos = 1; J.nasce = Math.max(J.nasce, 1.2); treme = 1; J.extra += 300; navigator.vibrate?.(70); solta(J.x + 50, J.y - 50, 26, ['#ffffff', '#ffd23f', b.cor], 340);
  if (b.vida > 0) { b.est = 'levou'; Som.acertaChefe(); recado(b.vida === 1 ? 'Só falta uma!' : 'Acertou!', 1.1); return; }
  // venceu: chuva de frutas até a chegada
  b.est = 'morre'; Som.acertaChefe(); Som.festa(); recado('Venceu o ' + b.nome + '!', 2.6); const x = J.x + 620, t = J.total; for (let i = 0; i < 30; i++) bota('fruta', J.x + 170 + i * 15, { f: ['caju', 'pitanga', 'acai'][i % 3], h: 26 + (i % 3) * 26 }); J.total = t; J.pronta = 1; J.fim = x + 120; bota('chegada', J.fim);
}

/* ---------- desenhos ---------- */
const olhoBravo = (x, y, r, tonto, lado = 1) => { bolas([[x, y, r]], '#fff'); if (tonto) { g.lineWidth = r * .2; g.strokeStyle = '#2a1a2a'; g.beginPath(); for (let a = 0; a < 11; a += .4) g.lineTo(x + Math.cos(a + tempo * 7) * a * r * .075, y + Math.sin(a + tempo * 7) * a * r * .075); g.stroke(); } else { bolas([[x - r * .32, y + r * .1, r * .5]], '#1c1020'); bolas([[x - r * .5, y - r * .12, r * .16]], '#fff'); linha([[x - r * 1.15 * lado, y - r * 1.2], [x + r * 1.05 * lado, y - r * .45]], r * .42, '#2a1a2a'); } };
const dentes = (x0, x1, y, h, n) => { g.fillStyle = '#fffbe8'; for (let i = 0; i < n; i++) { const a = mist(x0, x1, i / n), b = mist(x0, x1, (i + 1) / n); g.beginPath(); g.moveTo(a, y); g.lineTo((a + b) / 2, y + h); g.lineTo(b, y); g.fill(); } };
const BICHAO = [
  (b, ton, ar) => { // Sapão: verruguento, papo cheio e uma vitória-régia na cabeça
    for (const k of [-1, 1]) { linha(ar ? [[k * 44, -26], [k * 66, 4], [k * 52, 26]] : [[k * 40, -20], [k * 78, -38], [k * 66, -4]], 21, '#2f7a2c'); linha(ar ? [[k * 52, 26], [k * 68, 32]] : [[k * 58, -4], [k * 82, -3]], 13, '#4a9c35'); }
    elip(0, -52, 72, 52, '#2f7a2c'); elip(0, -55, 68, 48, '#56b03c'); elip(-18, -84, 30, 11, '#86d45c', -.3); elip(-4, -34, 48, 27 + b.arma * 7, '#e6f2a8'); elip(-6, -42, 36, 14, '#f6fbd0'); bolas([[44, -66, 6], [54, -50, 5], [38, -82, 4], [-56, -52, 5], [30, -94, 4]], '#3c8c30');
    bolas([[-34, -98, 22], [22, -100, 22]], '#2f7a2c'); bolas([[-34, -99, 19], [22, -101, 19]], '#56b03c'); olhoBravo(-36, -99, 14, ton); olhoBravo(19, -101, 14, ton, -1);
    g.fillStyle = '#6a1f2a'; g.beginPath(); g.moveTo(-48, -64); g.quadraticCurveTo(-8, -56 - b.arma * 4, 34, -66); g.quadraticCurveTo(0, -38 + b.arma * 20, -48, -64); g.fill(); elip(-8, -52 + b.arma * 5, 14, 5, '#ff7f8c'); elip(-6, -121, 30, 7, '#1f6b3a', -.06); elip(-6, -123, 28, 6, '#3fa35a', -.06); for (const k of [-1, 0, 1]) elip(-4 + k * 8, -131, 5, 10, k ? '#ff9ec2' : '#ffd0e0', k * .5);
  },
  (b, ton) => { // Besourão: casco roxo brilhante e chifre de rinoceronte
    for (const k of [-38, -6, 30, 54]) { const s = Math.sin(tempo * 13 + k) * 6; linha([[k, -24], [k + 12 + s, -14], [k + 6 + s, 0]], 9, '#2c1638'); }
    g.fillStyle = '#3c1a56'; g.beginPath(); g.moveTo(-34, -18); g.bezierCurveTo(-40, -128, 84, -134, 88, -22); g.quadraticCurveTo(30, -6, -34, -18); g.fill(); const q = g.createLinearGradient(-20, -110, 60, -10); q.addColorStop(0, '#c071f0'); q.addColorStop(.45, '#7b35b8'); q.addColorStop(1, '#3f6fd0'); g.fillStyle = q; g.beginPath(); g.moveTo(-28, -23); g.bezierCurveTo(-32, -119, 78, -125, 82, -27); g.quadraticCurveTo(30, -13, -28, -23); g.fill();
    linha([[30, -98], [34, -17]], 4, '#3c1a56'); for (const k of [-2, 14, 52, 66]) { g.lineWidth = 2; g.strokeStyle = '#3c1a5688'; g.beginPath(); g.moveTo(k, -24); g.quadraticCurveTo(k - 4, -60, k + (k < 30 ? 8 : -8), -84); g.stroke(); } elip(8, -88, 17, 7, '#ecc8ff', -.5);
    elip(-42, -44, 33, 35, '#2c1638'); elip(-43, -46, 29, 31, '#5a2a80'); g.fillStyle = '#2c1638'; g.beginPath(); g.moveTo(-50, -70); g.quadraticCurveTo(-64, -112, -102, -118 - b.arma * 8); g.quadraticCurveTo(-72, -96, -28, -76); g.fill(); g.lineWidth = 4; g.strokeStyle = '#9a5acb'; g.beginPath(); g.moveTo(-50, -80); g.quadraticCurveTo(-64, -106, -92, -114 - b.arma * 8); g.stroke();
    olhoBravo(-58, -52, 12, ton); olhoBravo(-30, -54, 12, ton, -1); g.fillStyle = '#16081e'; g.beginPath(); g.ellipse(-48, -28, 15, 6 + b.arma * 6, 0, 0, TAU); g.fill(); dentes(-60, -36, -33, 7, 4);
  },
  (b, ton) => { // Jacarezão: bocarra que abre, costas serrilhadas e rabo comprido
    const ab = .1 + b.arma * .34 + Math.sin(tempo * 8) * .03; linha([[56, -34], [98, -28], [136, -46 + Math.sin(tempo * 6) * 10]], 25, '#2b5c3a'); linha([[60, -36], [98, -31], [130, -46 + Math.sin(tempo * 6) * 10]], 17, '#4f8f4c'); for (const k of [-26, 46]) { const s = Math.sin(tempo * 12 + k) * 7; linha([[k, -24], [k + s, -5]], 21, '#2b5c3a'); linha([[k - 7 + s, -3], [k + 8 + s, -3]], 9, '#4f8f4c'); }
    elip(14, -46, 66, 37, '#2b5c3a'); elip(14, -48, 62, 33, '#4f8f4c'); elip(8, -29, 50, 15, '#dfe3a0'); for (let i = 0; i < 6; i++) { const x = -26 + i * 18; g.fillStyle = i % 2 ? '#2b5c3a' : '#3a7544'; g.beginPath(); g.moveTo(x - 10, -76 + Math.abs(i - 2.2) * 2.4); g.lineTo(x, -97 + Math.abs(i - 2.2) * 3); g.lineTo(x + 10, -76 + Math.abs(i - 2.2) * 2.4); g.fill(); } for (const k of [-8, 6, 20, 34]) { g.lineWidth = 2; g.strokeStyle = '#b9bf7a'; g.beginPath(); g.moveTo(k, -38); g.lineTo(k - 2, -18); g.stroke(); }
    g.save(); g.translate(-34, -56); g.save(); g.rotate(-ab * .55); g.fillStyle = '#2b5c3a'; g.beginPath(); g.moveTo(8, 2); g.lineTo(-92, 10); g.quadraticCurveTo(-98, 24, -84, 25); g.lineTo(6, 28); g.fill(); g.fillStyle = '#e07a86'; g.fillRect(-78, 5, 74, 7); g.save(); g.scale(1, -1); dentes(-86, -12, -11, 9, 7); g.restore(); g.restore();
    g.save(); g.rotate(ab); g.fillStyle = '#2b5c3a'; g.beginPath(); g.moveTo(16, 6); g.lineTo(18, -30); g.quadraticCurveTo(-8, -40, -26, -20); g.lineTo(-90, -14); g.quadraticCurveTo(-108, -8, -100, 7); g.fill(); g.fillStyle = '#4f8f4c'; g.beginPath(); g.moveTo(13, 2); g.lineTo(14, -27); g.quadraticCurveTo(-8, -35, -24, -16); g.lineTo(-88, -10); g.quadraticCurveTo(-102, -6, -96, 2); g.fill(); dentes(-96, -10, 4, 11, 8); bolas([[-92, -10, 4]], '#1d3f28'); bolas([[-14, -32, 15], [10, -32, 13]], '#2b5c3a'); olhoBravo(-15, -33, 11, ton); olhoBravo(9, -33, 9.5, ton, -1); g.restore(); g.restore();
  },
  (b, ton) => { // Morcegão: asas enormes, orelhas pontudas e presas
    const a = ton ? 26 : Math.sin(tempo * 9) * 30; for (const k of [-1, 1]) { g.fillStyle = '#2c1f5a'; g.beginPath(); g.moveTo(k * 18, -66); g.quadraticCurveTo(k * 60, -122 - a, k * 124, -86 - a); g.quadraticCurveTo(k * 116, -58 - a * .6, k * 108, -38 - a * .4); g.quadraticCurveTo(k * 92, -60 - a * .4, k * 78, -32 - a * .2); g.quadraticCurveTo(k * 62, -52 - a * .2, k * 48, -24); g.quadraticCurveTo(k * 34, -40, k * 16, -28); g.fill(); g.fillStyle = '#6a4fb0'; g.beginPath(); g.moveTo(k * 20, -64); g.quadraticCurveTo(k * 60, -108 - a, k * 112, -82 - a); g.quadraticCurveTo(k * 84, -72 - a * .5, k * 74, -44 - a * .2); g.quadraticCurveTo(k * 54, -62, k * 20, -40); g.fill(); for (const [x, y] of [[106, -44 - a * .4], [77, -38 - a * .2]]) linha([[k * 26, -62], [k * x, y]], 3, '#2c1f5a'); }
    for (const k of [-1, 1]) { g.fillStyle = '#2c1f5a'; g.beginPath(); g.moveTo(k * 8, -88); g.lineTo(k * 38, -134); g.lineTo(k * 42, -72); g.fill(); g.fillStyle = '#f09ac0'; g.beginPath(); g.moveTo(k * 17, -88); g.lineTo(k * 34, -118); g.lineTo(k * 36, -78); g.fill(); } elip(0, -54, 46, 46, '#2c1f5a'); elip(0, -56, 42, 42, '#7d5fc8'); elip(-2, -36, 27, 20, '#b9a2ee'); elip(-12, -86, 17, 6, '#a98cf0', -.3);
    olhoBravo(-20, -66, 14, ton); olhoBravo(16, -66, 14, ton, -1); elip(-3, -51, 7, 5, '#f09ac0'); g.fillStyle = '#2a0f2a'; g.beginPath(); g.ellipse(-3, -36, 18, 7 + b.arma * 9, 0, 0, TAU); g.fill(); dentes(-17, -7, -41, 12, 1); dentes(1, 11, -41, 12, 1); for (const k of [-1, 1]) linha([[k * 15, -12], [k * 17, 0]], 7, '#2c1f5a');
  },
];
function tiroChefe(n, p, x, y) {
  g.save(); g.translate(x, y); const t = tempo * 9;
  if (n === 0) { bolas([[10, 4, 9], [20, 6, 6]], '#8fdc4a88'); elip(0, 3, 22, 17 + Math.sin(t) * 2, '#3c8c30'); elip(-1, 1, 18, 13 + Math.sin(t) * 2, '#8fdc4a'); bolas([[-7, -4, 4]], '#e6ffc0'); }
  else if (n === 1) { g.rotate(-t); bolas([[0, 0, 21]], '#5f3c20'); g.fillStyle = '#a8764a'; g.beginPath(); for (let i = 0; i < 9; i++) g.lineTo(Math.cos(i / 9 * TAU) * (17 + i % 2 * 3), Math.sin(i / 9 * TAU) * (17 + i % 2 * 3)); g.fill(); bolas([[-6, -6, 4], [7, 4, 3]], '#c99a68'); linha([[-3, 9], [3, 3], [9, -6]], 2.4, '#5f3c20'); }
  else if (n === 2) { g.fillStyle = '#2f9ac4'; g.beginPath(); g.moveTo(34, 22); g.quadraticCurveTo(20, -24, -12, -22); g.quadraticCurveTo(-30, -12, -20, 0); g.quadraticCurveTo(-8, -12, -2, 2); g.quadraticCurveTo(-4, 14, -18, 22); g.fill(); g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = '#e4fbff'; g.beginPath(); g.moveTo(16, -12); g.quadraticCurveTo(-4, -28, -20, -14); g.quadraticCurveTo(-24, -7, -20, -2); g.stroke(); bolas([[-28, -18, 3], [-32, -6, 2.4]], '#e4fbff'); }
  else for (const k of [0, 1, 2]) { g.globalAlpha = 1 - k * .28; g.lineWidth = 6 - k; g.lineCap = 'round'; g.strokeStyle = k ? '#c08af5' : '#f4e6ff'; g.beginPath(); g.arc(14 + k * 11, 0, 23 - k * 2, Math.PI * .68, Math.PI * 1.32); g.stroke(); }
  g.restore();
}
function pintaChefe() {
  const b = J.chefe; if (!b) return; const y = b.chao ?? J.y, x = J.x + b.d;
  for (const p of b.tiros) { if (p.foi && crianca.ligado) continue; const px = J.x + p.d, c = chao(px) ?? y; g.globalAlpha = .25; elip(px, c + 3, 18, 4, '#000'); g.globalAlpha = 1; tiroChefe(b.n, p, px, c - p.h); }
  if (b.est === 'foi') return; const ton = b.est === 'cansa' || b.est === 'levou' || b.est === 'morre'; g.globalAlpha = lim(.3 - b.h * .0015, .06, .3); elip(x, y + 4, 74, 9, '#000'); g.globalAlpha = 1;
  g.save(); g.translate(x, y - b.h); if (b.est === 'morre') { g.translate(0, -50); g.rotate(b.t * 7); g.translate(0, 50); g.globalAlpha = lim(2.2 - b.t, 0, 1); } else if (b.est === 'cansa') g.rotate(Math.sin(tempo * 9) * .07); const s = (W < 560 ? .82 : 1) * (1 + b.dor * .25), m = 1 + Math.sin(tempo * 8) * .02; g.scale(s / m, s * m); if (!(b.dor > 0 && tempo * 22 % 2 < .9)) BICHAO[b.n](b, ton, b.h > 12);
  if (ton && b.est !== 'morre') for (const k of [0, 1, 2]) estrelinha(Math.cos(tempo * 5 + k * 2.1) * 46, -146 + Math.sin(tempo * 5 + k * 2.1) * 9, 9, '#ffd23f', tempo * 3); g.restore();
  if (b.est !== 'morre') for (let k = 0; k < VIDAS_DO_CHEFE; k++) { g.save(); g.translate(x + (k - 1) * 27, y - b.h - 172 * (W < 560 ? .86 : 1)); g.fillStyle = k < b.vida ? '#ff4f5e' : '#00000055'; g.strokeStyle = '#173026'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 11); g.bezierCurveTo(-19, -3, -9, -15, 0, -6); g.bezierCurveTo(9, -15, 19, -3, 0, 11); g.stroke(); g.fill(); g.restore(); }
  if (b.est === 'cansa') { const k = Math.sin(tempo * 14) * 6; g.fillStyle = '#ffd23f'; g.strokeStyle = '#173026'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 92 + k, y - 48); g.lineTo(x - 116 + k, y - 64); g.lineTo(x - 116 + k, y - 32); g.closePath(); g.stroke(); g.fill(); }
}
