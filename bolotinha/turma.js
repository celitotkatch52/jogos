// ============================================================
//  TURMA E LOJINHA — os amigos, as roupas e as frutas guardadas.
//  Frutas se ganham jogando: aqui não entra dinheiro de verdade.
//  Para pôr uma roupa nova: uma linha em LOJA e, se for chapéu, o desenho em CHAPEUS.
//  chefe: 0 a 3 quer dizer "só ganha vencendo esse chefão".
// ============================================================
const LOJA = {
  amigo: [
    { id: 'bolotinha', nome: 'Bolotinha', fala: 'Pula duas vezes' },
    { id: 'tatu', nome: 'Tatu Azulão', fala: 'Rola mais rápido e enche o turbo num instante' },
    { id: 'arara', nome: 'Arara Pipoca', fala: 'Segure no ar para planar', chefe: 0 },
    { id: 'onca', nome: 'Oncinha Pintada', fala: 'Pula três vezes', chefe: 1 },
  ],
  chapeu: [
    { id: '', nome: 'Sem chapéu' }, { id: 'laco', nome: 'Laço', preco: 120 }, { id: 'palha', nome: 'Chapéu de palha', preco: 150 }, { id: 'bone', nome: 'Boné', preco: 200 },
    { id: 'capacete', nome: 'Capacete com luz', preco: 300 }, { id: 'cartola', nome: 'Cartola', preco: 400 }, { id: 'pescador', nome: 'Chapéu do rio', chefe: 2 }, { id: 'coroa', nome: 'Coroa', chefe: 3 },
  ],
  lenco: [
    { id: 'vermelho', nome: 'Vermelho', c: ['#c9211a', '#e23327', '#b81a14'] }, { id: 'azul', nome: 'Azul', preco: 80, c: ['#1b4fc0', '#2f6ff0', '#143b91'] }, { id: 'verde', nome: 'Verde', preco: 80, c: ['#1f8a45', '#35b562', '#17693a'] },
    { id: 'roxo', nome: 'Roxo', preco: 100, c: ['#6a2fb0', '#8d4bd8', '#4f2187'] }, { id: 'arcoiris', nome: 'Arco-íris', preco: 450 },
  ],
  rastro: [
    { id: '', nome: 'Sem rastro' }, { id: 'raio', nome: 'Faísca azul', preco: 180 }, { id: 'flor', nome: 'Flores', preco: 220 }, { id: 'estrela', nome: 'Estrelas', preco: 280 }, { id: 'arcoiris', nome: 'Arco-íris', preco: 600 },
  ],
};
const NOMES_ABAS = { amigo: 'Turma', chapeu: 'Chapéus', lenco: 'Lenços', rastro: 'Rastros' };
let loja = { tem: [], usa: {} };
function leLoja() { let v; try { v = JSON.parse(pega('bolotinha-loja')); } catch { } loja = { tem: Array.isArray(v?.tem) ? v.tem.filter(x => typeof x === 'string') : [], usa: v?.usa && typeof v.usa === 'object' ? v.usa : {} }; }
const guardaLoja = () => poe('bolotinha-loja', JSON.stringify(loja)), cofre = () => Math.max(0, Math.floor(+pega('bolotinha-cofre')) || 0);
const temItem = (aba, i) => i.chefe !== undefined ? loja.tem.includes('chefe-' + i.chefe) : !i.preco || loja.tem.includes(aba + '-' + i.id);
const usando = aba => { const i = LOJA[aba].find(i => i.id === loja.usa[aba]); return i && temItem(aba, i) ? i : LOJA[aba][0]; };
// as frutas da corrida vão para o cofre uma vez só, mesmo se a pessoa tentar o chefão de novo
function pagaFrutas(extra = 0) { const n = Math.max(0, J.frutas - (J.pagas || 0)) + extra; J.pagas = J.frutas; if (n) poe('bolotinha-cofre', String(cofre() + n)); return n; }

/* ---------- a turma ---------- */
const elip = (x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const olhos = (pisca, a, b) => { if (pisca) { linha([[a[0] - 2, a[1]], [a[0] + 2, a[1]]], 2, '#2a1a12'); if (b) linha([[b[0] - 1.6, b[1]], [b[0] + 1.6, b[1]]], 2, '#2a1a12'); } else { bolas([[...a, 3], ...(b ? [[...b, 2.4]] : [])], '#2a1a12'); bolas([[a[0] + 1, a[1] - 1, 1.1], ...(b ? [[b[0] + .8, b[1] - .8, .8]] : [])], '#fff'); } };
const sorriso = (x, y, k = 1) => { g.fillStyle = '#7a1f1f'; g.beginPath(); g.moveTo(x - 7 * k, y); g.quadraticCurveTo(x + k, y + 2.5 * k, x + 7 * k, y - 1.5 * k); g.quadraticCurveTo(x + 5 * k, y + 9.5 * k, x - k, y + 9 * k); g.quadraticCurveTo(x - 6 * k, y + 7 * k, x - 7 * k, y); g.fill(); elip(x - .5 * k, y + 6.3 * k, 3.6 * k, 2.2 * k, '#ff8a94'); };
const pintado = l => { for (const [x, y, r] of l) { bolas([[x, y, r]], '#6b3a1c'); bolas([[x + .4, y + .3, r * .5]], '#d98428'); } };
const AMIGOS = {
  // como na capa: quatro patinhas marrons, rabão enrolado e nariz cor-de-rosa
  bolotinha: {
    patas: ['#d69a22', '#6b3f22', '#f2b92a', '#8a5a34'],
    bola(l) { espinhos(17, 14, 29, 0, TAU, '#ffcf33', '#7a4a22', tempo * 20); espinhos(13, 11, 23, .2, TAU + .2, '#f5b524', '#8a5526', 0); bolas([[0, 0, 15]], '#ffd23f'); g.lineWidth = 5; g.strokeStyle = l[1]; g.beginPath(); g.arc(0, 0, 11, .5, 3.4); g.stroke(); bolas([[7, 7, 4.6]], '#f58fa0'); },
    corpo() {
      const r = Math.sin(tempo * 9) * 1.5; for (const [w, c] of [[9.5, '#8a5a26'], [7.5, '#ffcf3a']]) { g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = c; g.beginPath(); g.moveTo(-22, -17); g.bezierCurveTo(-42, -12, -48, -34, -38, -44 + r); g.bezierCurveTo(-29, -51 + r, -20, -42 + r, -28, -36 + r); g.stroke(); } for (const [a, b] of [[-36, -20], [-42, -30], [-39, -40], [-30, -44]]) linha([[a, b + r * .5], [a - 3, b - 3 + r * .5]], 2.4, '#7a4a22');
      g.save(); g.translate(-6, -20); g.scale(1.32, 1); espinhos(13, 11, 26, Math.PI * .93, Math.PI * 1.84, '#ffcf33', '#7a4a22', tempo * 12); g.restore();
      elip(-4, -19, 25, 14.5, '#ffcb2e', -.05); elip(0, -12, 18, 7, '#ffe07a'); for (const [a, b] of [[-20, -24], [-13, -28], [-15, -19], [-6, -25], [-7, -32], [-24, -17]]) linha([[a, b], [a - 5, b - 2.5]], 2.3, '#8a5526');
    },
    cabeca(o) { espinhos(9, 11, 22, Math.PI, Math.PI * 1.72, '#ffcf33', '#7a4a22', tempo * 12); bolas([[0, 0, 15.5]], '#ffd640'); elip(5, 4, 11, 9, '#ffe78f'); sorriso(8, 4.5); elip(9, -1, 6.2, 4.6, '#f2909e', -.08); bolas([[7, -.4, 1.1], [11.4, -.8, 1.1]], '#b8505f'); g.fillStyle = '#ffd3da'; g.fillRect(6.4, -4.2, 4.4, 1.3); olhos(o.pisca, [0, -4], [14.4, -6]); bolas([[-4, 3, 2.6]], '#ffb35a'); },
  },
  // tatu-bola azul: casco de cintas, orelhas compridas e focinho pontudo
  tatu: {
    patas: ['#5f9bdc', '#2d5f9f', '#8cc4f5', '#4b83c4'],
    bola(l) { bolas([[0, 0, 26]], '#17489c'); bolas([[0, 0, 24]], '#2f7ce6'); for (const k of [-15, -7.5, 0, 7.5, 15]) { g.lineWidth = 2.6; g.strokeStyle = '#17489c'; g.beginPath(); g.ellipse(k * .55, 0, 4 + Math.abs(k) * .3, Math.sqrt(Math.max(0, 560 - k * k * 1.3)), 0, k < 0 ? Math.PI * .5 : -Math.PI * .5, k < 0 ? Math.PI * 1.5 : Math.PI * .5); g.stroke(); } g.lineWidth = 4; g.strokeStyle = '#8fc6ff'; g.beginPath(); g.arc(0, 0, 19, 3.6, 4.9); g.stroke(); linha([[18, 12], [25, 8]], 5, l[1]); },
    corpo() {
      linha([[-26, -13], [-40, -12], [-52, -5 + Math.sin(tempo * 9) * 2]], 7, '#4b83c4'); linha([[-26, -14], [-39, -13]], 9, '#5f9bdc'); elip(0, -12, 23, 9, '#f3e2c0');
      g.fillStyle = '#17489c'; g.beginPath(); g.moveTo(-33, -8); g.bezierCurveTo(-38, -50, 20, -52, 22, -12); g.quadraticCurveTo(-4, -4, -33, -8); g.fill(); g.fillStyle = '#2f7ce6'; g.beginPath(); g.moveTo(-31, -10); g.bezierCurveTo(-35, -47, 18, -49, 20, -14); g.quadraticCurveTo(-4, -7, -31, -10); g.fill();
      for (const [a, k] of [[-20, -3], [-12, -1], [-4, 1], [4, 3]]) { g.lineWidth = 2.6; g.strokeStyle = '#17489c'; g.beginPath(); g.moveTo(a, -9); g.quadraticCurveTo(a + k - 3, -26, a + k + 1, -38 + Math.abs(a + 7) * .25); g.stroke(); } g.lineWidth = 4; g.strokeStyle = '#8fc6ff'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-24, -26); g.quadraticCurveTo(-18, -36, -7, -37); g.stroke(); bolas([[-25, -15, 2], [12, -24, 2], [14, -17, 1.7]], '#8fc6ff');
    },
    cabeca(o) { for (const [x, r] of [[-9, -.45], [0, -.1]]) { elip(x, -17, 5, 11, '#4b83c4', r); elip(x + .5, -16, 2.6, 7.5, '#f2a9b6', r); } elip(1, 0, 15, 13, '#8cc4f5'); elip(14, 4.5, 11, 7, '#a9d6fb', .12); g.fillStyle = '#2f7ce6'; g.beginPath(); g.moveTo(-14, -3); g.quadraticCurveTo(-11, -16, 3, -14); g.quadraticCurveTo(13, -11, 14, -3); g.quadraticCurveTo(0, -9, -14, -3); g.fill(); linha([[-8, -10], [9, -10]], 1.8, '#17489c'); bolas([[24, 3, 3.3]], '#1d2f57'); bolas([[23, 2, 1]], '#fff'); g.lineWidth = 2; g.strokeStyle = '#2d4f86'; g.beginPath(); g.moveTo(7, 9); g.quadraticCurveTo(14, 13, 20, 8); g.stroke(); olhos(o.pisca, [3, -1.5], [13, -2.5]); bolas([[-3, 4.5, 2.8]], '#ffb0b8'); },
  },
  arara: {
    patas: null,
    bola(l) { for (let i = 0; i < 9; i++) { g.save(); g.rotate(i / 9 * TAU); elip(19, 0, 11, 6.5, ['#e0281f', '#ffc62b', '#2468d8'][i % 3], .5); g.restore(); } bolas([[0, 0, 19]], '#e0281f'); g.lineWidth = 5; g.strokeStyle = l[1]; g.beginPath(); g.arc(0, 0, 12, .5, 3); g.stroke(); bolas([[8, -5, 5]], '#fff4e6'); bolas([[9, -5, 2.2]], '#2a1a12'); },
    corpo(o) {
      const m = Math.sin(tempo * 9) * 2; for (const [dy, c, w] of [[7, '#2468d8', 7], [0, '#e0281f', 8], [-6, '#ffc62b', 5]]) linha([[-12, -16 + dy * .3], [-34, -10 + dy + m * .5], [-58, -8 + dy * 1.5 + m]], w, c); elip(-2, -21, 18, 18.5, '#c81f18', -.25); elip(-1, -21.5, 16.5, 17, '#ea3328', -.25); elip(7, -14, 9, 11, '#ff7a4a', -.3);
    },
    frente(o) { const a = o.plana ? -.15 + Math.sin(tempo * 16) * .1 : o.chao ? .55 + Math.sin(o.gira * 1.9) * .08 : -.5 + Math.sin(tempo * 26) * .7; g.save(); g.translate(0, -27); g.rotate(-a - (o.chao ? 0 : .25)); for (const [x, y, w, h, c] of [[-27, 7, 21, 7, '#2468d8'], [-20, 4, 18, 8, '#ffc62b'], [-12, 1, 15, 9, '#c81f18']]) elip(x, y, w, h, c, -.12); elip(-9, -1, 10, 5, '#f4564a', -.12); g.restore(); },
    cabeca(o) { for (const k of [0, 1, 2]) linha([[-6 + k * 3, -11], [-13 + k * 4, -21 + k]], 5, k === 1 ? '#ffc62b' : '#c81f18'); bolas([[0, 0, 15]], '#ea3328'); elip(5, 1, 9.5, 9, '#fff4e6'); for (const k of [-1, 2, 5]) linha([[1, k], [6, k + .5]], 1, '#e88a7a'); g.fillStyle = '#33262a'; g.beginPath(); g.moveTo(9, 5); g.quadraticCurveTo(18, 6, 17, 10); g.quadraticCurveTo(12, 14, 8, 9); g.fill(); g.fillStyle = '#f6e7c8'; g.beginPath(); g.moveTo(9, -7); g.quadraticCurveTo(27, -8, 24, 11); g.quadraticCurveTo(20, 4, 9, 5); g.fill(); g.fillStyle = '#d9c197'; g.beginPath(); g.moveTo(21, 0); g.quadraticCurveTo(25, 3, 24, 11); g.quadraticCurveTo(21, 6, 18, 4); g.fill(); olhos(o.pisca, [3, -4]); },
  },
  onca: {
    patas: ['#d98428', '#a8581c', '#f5a93f', '#fff0d2'],
    bola(l) { bolas([[0, 0, 25]], '#b8651f'); bolas([[0, 0, 23.5]], '#f5a93f'); pintado([[-12, -9, 4.5], [3, -15, 4], [14, -5, 4], [-15, 6, 4], [-4, 2, 4.5], [-5, 16, 4]]); g.lineWidth = 5; g.strokeStyle = l[1]; g.beginPath(); g.arc(0, 0, 18, .2, 1.5); g.stroke(); for (const k of [7, 12]) bolas([[k, 8, 3]], '#fff0d2'); },
    corpo() {
      const m = Math.sin(tempo * 8) * 4; for (const [w, c] of [[9, '#b8651f'], [7, '#f5a93f']]) { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.moveTo(-24, -20); g.bezierCurveTo(-42, -16, -44, -34 + m, -54, -42 + m); g.stroke(); } linha([[-51, -40 + m], [-54, -42 + m]], 8, '#4a2812'); linha([[-41, -30 + m * .6], [-43, -33 + m * .6]], 7.5, '#6b3a1c');
      elip(-4, -20, 27, 15, '#b8651f', -.05); elip(-4, -20.5, 25.5, 13.6, '#f5a93f', -.05); elip(0, -12, 18, 6, '#fff0d2'); pintado([[-22, -23, 3.6], [-13, -28, 3.6], [-3, -30, 3.3], [-16, -18, 3.3], [-6, -21, 3.6], [5, -25, 3]]);
    },
    cabeca(o) { for (const x of [-10, 7]) { bolas([[x, -12, 6.6]], '#b8651f'); bolas([[x, -12, 5.2]], '#f5a93f'); bolas([[x + .5, -11, 2.8]], '#f2a9b6'); } bolas([[0, 0, 16]], '#b8651f'); bolas([[0, 0, 14.8]], '#f7b04a'); pintado([[-9, -6, 2.6], [-11, 1, 2.3], [-3, -11, 2.2], [4, -11, 2]]); elip(8, 5, 9.5, 7, '#fff0d2'); sorriso(8, 5, .8); g.fillStyle = '#d9576a'; g.beginPath(); g.moveTo(5, -1.5); g.lineTo(14, -1.8); g.lineTo(9.6, 3); g.fill(); for (const k of [0, 1]) { linha([[3, 3 + k * 3], [-8, 2 + k * 5]], 1, '#fff8e8'); } olhos(o.pisca, [1, -4], [14, -5]); },
  },
};
const CHAPEUS = { // no lugar da cabeça: 0,0 é o meio dela
  laco() { g.fillStyle = '#e8408a'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-3, -16); g.quadraticCurveTo(-3 + k * 8, -29, -3 + k * 15, -23); g.quadraticCurveTo(-3 + k * 17, -12, -3, -16); g.fill(); } bolas([[-3, -17, 3.8]], '#ff85b8'); },
  palha() { elip(0, -12, 24, 5.5, '#b98a35', -.08); elip(0, -13, 23, 4.8, '#efcc74', -.08); g.fillStyle = '#e3b957'; g.beginPath(); g.moveTo(-12, -14); g.quadraticCurveTo(-11, -30, 0, -29); g.quadraticCurveTo(11, -30, 12, -15); g.fill(); linha([[-11, -17], [11, -18]], 4, '#d8281f'); linha([[-7, -24], [6, -25]], 1.2, '#b98a35'); },
  bone() { g.fillStyle = '#1b4fc0'; g.beginPath(); g.moveTo(-15, -8); g.quadraticCurveTo(-14, -27, 1, -26); g.quadraticCurveTo(14, -25, 14, -11); g.fill(); g.fillStyle = '#ffc62b'; g.beginPath(); g.moveTo(5, -13); g.quadraticCurveTo(20, -19, 30, -10); g.quadraticCurveTo(18, -10, 6, -8); g.fill(); bolas([[0, -26, 2.4]], '#ffc62b'); linha([[-2, -25], [-4, -10]], 1.5, '#143b91'); },
  capacete() { g.globalAlpha *= .35; g.fillStyle = '#fff6b0'; g.beginPath(); g.moveTo(13, -18); g.lineTo(64, -34); g.lineTo(64, 4); g.fill(); g.globalAlpha /= .35; g.fillStyle = '#e89a10'; g.beginPath(); g.moveTo(-17, -8); g.quadraticCurveTo(-15, -30, 1, -29); g.quadraticCurveTo(16, -28, 17, -10); g.fill(); g.fillStyle = '#ffc62b'; g.beginPath(); g.moveTo(-14, -11); g.quadraticCurveTo(-12, -27, 1, -26.5); g.quadraticCurveTo(13, -26, 14, -12); g.fill(); linha([[-18, -9], [20, -11]], 3.5, '#e89a10'); bolas([[12, -18, 5.4]], '#5a6572'); bolas([[13, -18, 3.8]], '#fffbe0'); },
  cartola() { elip(0, -13, 20, 4.5, '#16161e', -.08); g.fillStyle = '#23232e'; g.beginPath(); g.moveTo(-12, -14); g.lineTo(-14, -38); g.quadraticCurveTo(0, -42, 13, -39); g.lineTo(12, -15); g.fill(); linha([[-12, -19], [12, -20]], 5, '#8d4bd8'); elip(-.5, -39, 13.4, 2.6, '#3a3a48'); },
  pescador() { g.fillStyle = '#4b7a4a'; g.beginPath(); g.moveTo(-21, -7); g.quadraticCurveTo(-12, -13, -11, -26); g.quadraticCurveTo(0, -31, 11, -26); g.quadraticCurveTo(13, -14, 23, -9); g.quadraticCurveTo(0, -15, -21, -7); g.fill(); linha([[-12, -17], [13, -18]], 4, '#2f5230'); elip(5, -19, 6, 3, '#ff9a4a', -.3); g.fillStyle = '#ff9a4a'; g.beginPath(); g.moveTo(0, -18); g.lineTo(-5, -21); g.lineTo(-4, -14); g.fill(); },
  coroa() { g.fillStyle = '#d98f10'; g.beginPath(); g.moveTo(-13, -10); g.lineTo(-16, -29); g.lineTo(-7, -20); g.lineTo(0, -33); g.lineTo(7, -21); g.lineTo(16, -30); g.lineTo(13, -11); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-11, -12); g.lineTo(-13, -24); g.lineTo(-6, -17); g.lineTo(0, -28); g.lineTo(6, -18); g.lineTo(13, -25); g.lineTo(11, -13); g.fill(); bolas([[-16, -29, 2.3], [0, -33, 2.6], [16, -30, 2.3]], '#fff3b0'); bolas([[0, -16, 2.6]], '#e23327'); bolas([[-7, -14, 1.8], [7, -15, 1.8]], '#2f7ce6'); },
};
const coresLenco = i => i.c || [0, 40, 80].map(k => `hsl(${(tempo * 160 + k) % 360} 85% ${k === 80 ? 42 : 55}%)`);
// veste = { amigo, chapeu, lenco }: sem isso, usa o que está escolhido na lojinha
function heroi(x, y, o, veste) {
  const id = veste?.amigo ?? usando('amigo').id, A = AMIGOS[id], ch = veste?.chapeu ?? usando('chapeu').id, l = coresLenco(LOJA.lenco.find(i => i.id === (veste?.lenco ?? usando('lenco').id)));
  g.save(); g.translate(x, y + 1); g.scale(o.cx * 1.16, o.cy * 1.16);
  if (o.quente) { g.globalAlpha = .35 + Math.sin(tempo * 30) * .1; bolas([[-8, -20, 36]], '#ff7a2a'); g.globalAlpha = 1; }
  if (o.bola) { g.translate(0, -23); g.rotate(o.gira); A.bola(l); g.restore(); return; }
  g.rotate(lim(o.incl || 0, -.6, .6) * .85); const p = o.gira * .95, ar = !o.chao, pulo = ar ? 0 : Math.sin(p * 2) * 2.2; g.translate(0, -2 - Math.max(0, pulo)); g.rotate(ar ? -.1 : Math.sin(p * 2 + .6) * .045);
  const passo = (bx, f, c, c2, w = 8.5, py = -12) => { const a = p + f, fx = ar ? (bx > 0 ? 12 : -11) : Math.cos(a) * 11, fy = ar ? 1 : Math.min(0, Math.sin(a) * 9); linha([[bx, py], [bx + fx * .6, -6 + fy * .6]], w, c); elip(bx + fx + 2, -2.4 + fy, w * .78, w * .5, c2, ar ? .5 : 0); }, P = A.patas;
  if (P) { passo(-15, 2.1, P[0], P[1]); passo(13, .6, P[0], P[1]); } else passo(-2, 2.1, '#8a6a3a', '#6b5230', 5);
  A.corpo(o); if (P) { passo(-13, 2.1 + Math.PI, P[2], P[3]); passo(10, .6 + Math.PI, P[2], P[3]); } else passo(3, 2.1 + Math.PI, '#b08a4a', '#8a6a3a', 5);
  const arara = id === 'arara'; g.save(); g.translate(arara ? 10 : 17, arara ? -42 : -27); g.rotate(ar ? -.12 : Math.sin(p * 2) * .04); A.cabeca(o); if (ch) CHAPEUS[ch](); g.restore();
  g.save(); if (arara) { g.translate(-6, -13); g.rotate(-.12); } const v = Math.sin(tempo * 17) * 3.4; g.fillStyle = l[0]; g.beginPath(); g.moveTo(5, -19); g.bezierCurveTo(-6, -30 + v, -16, -18 - v, -27, -29 + v * 1.3); g.bezierCurveTo(-22, -19 + v, -10, -12 - v, 4, -12); g.fill(); g.lineWidth = 6.4; g.lineCap = 'round'; g.strokeStyle = l[1]; g.beginPath(); g.moveTo(4, -17); g.quadraticCurveTo(14, -8, 27, -14.5); g.stroke(); bolas([[5, -15.5, 4.2]], l[1]); bolas([[5, -16, 1.7]], l[2]); g.restore();
  A.frente?.(o); g.restore();
}
function estrelinha(x, y, r, c, a = 0) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const q = a - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill(); }
function rastro(pts, id, forte) { // pts: do mais velho para o mais novo
  const n = pts.length; if (!n) return;
  if (id === 'arcoiris') { ['#e23327', '#ff8a2a', '#ffd23f', '#35b562', '#2f6ff0', '#8d4bd8'].forEach((c, k) => { g.globalAlpha = .8; linha(pts.map(([x, y]) => [x - 8, y - 36 + k * 5.4]), 5.8, c); }); g.globalAlpha = 1; return; }
  pts.forEach(([x, y], k) => { const t = (k + 1) / n, b = Math.sin(x * .05) * 8; if (id) { if (k % 2) return; g.globalAlpha = .25 + t * .7; const r = 4 + t * 6; if (id === 'estrela') estrelinha(x, y - 22 + b, r + 2, k % 4 ? '#fff3b0' : '#ffd23f', x * .03); else if (id === 'flor') { bolas([0, 1, 2, 3, 4].map(i => [x + Math.cos(i * 1.257 + x) * r * .62, y - 22 + b + Math.sin(i * 1.257 + x) * r * .62, r * .5]), ['#ff8fb0', '#ffffff', '#c79af0'][(k / 2 | 0) % 3]); bolas([[x, y - 22 + b, r * .38]], '#ffd23f'); } else linha([[x - 9, y - 30 + b], [x - 1, y - 22 + b], [x - 5, y - 20 + b], [x + 5, y - 10 + b]], 1.5 + t * 2.5, k % 4 ? '#bfe9ff' : '#3aa0ff'); }
    else { g.globalAlpha = t * .38; bolas([[x, y - 22, 10 + t * 17]], forte ? ['#e8452c', '#ff8a2a', '#ffd23f'][Math.min(2, t * 3 | 0)] : '#ffe99a'); } }); g.globalAlpha = 1;
}

/* ---------- a lojinha ---------- */
let aba = 'amigo';
function noQuadro(q, w, h, fn) { const d = Math.min(devicePixelRatio || 1, 2), c = q.getContext('2d'); if (q.width !== w * d) { q.width = w * d; q.height = h * d; } const G = g; g = c; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); try { fn(); } finally { g = G; } }
const PARADO = { cx: 1, cy: 1, bola: false, gira: .8, chao: true };
function vitrine() { // o boneco grande, correndo no lugar
  noQuadro($('boneco'), 240, 120, () => { const r = usando('rastro').id; g.fillStyle = '#6cc04a'; g.beginPath(); g.roundRect(14, 101, 212, 12, 6); g.fill(); if (r) rastro(Array.from({ length: 12 }, (_, i) => [34 + i * 8, 100]), r); g.translate(130, 102); g.scale(1.25, 1.25); heroi(0, 0, { ...PARADO, gira: tempo * 11, pisca: tempo % 3.1 < .13 }); });
}
function abreLoja() {
  leLoja(); modo = 'loja'; abreTela('loja'); $('cofre').textContent = num(cofre()) + (cofre() === 1 ? ' fruta' : ' frutas');
  $('abas').replaceChildren(...Object.keys(LOJA).map(k => { const b = document.createElement('button'); b.textContent = NOMES_ABAS[k]; b.setAttribute('aria-pressed', k === aba); b.onclick = () => { aba = k; $('dica').textContent = ''; abreLoja(); }; return b; }));
  const escolhido = usando(aba); if (!$('dica').textContent) $('dica').textContent = aba === 'amigo' ? escolhido.fala : 'Toque para comprar ou vestir.';
  $('prateleira').replaceChildren(...LOJA[aba].map(i => {
    const tem = temItem(aba, i), b = document.createElement('button'), q = document.createElement('canvas'), n = document.createElement('b'), t = document.createElement('span'); q.style.width = '104px'; q.style.height = '76px';
    noQuadro(q, 104, 76, () => { if (aba === 'rastro') { if (i.id) rastro(Array.from({ length: 11 }, (_, k) => [12 + k * 8, 60]), i.id); else linha([[38, 24], [66, 52]], 4, '#17302655'); return; } g.translate(57, 72); g.scale(.8, .8); if (aba === 'chapeu') g.translate(-9, 0), g.scale(1.08, 1.08); if (i.id === 'arara' || i.id === 'cartola') g.scale(.9, .9); heroi(0, 0, PARADO, aba === 'amigo' ? { amigo: i.id, chapeu: '' } : { [aba]: i.id }); });
    n.textContent = i.nome; t.textContent = i === escolhido ? 'usando' : tem ? 'usar' : i.chefe !== undefined ? 'vença: ' + CHEFES[i.chefe].nome : num(i.preco) + ' frutas'; b.className = i === escolhido ? 'uso' : tem ? '' : i.chefe !== undefined || i.preco > cofre() ? 'longe' : 'da'; b.append(q, n, t);
    b.onclick = () => { ligaSom(); let d = '';
      if (!tem) { if (i.chefe !== undefined) { Som.boing(); d = `Para ganhar, vença o chefão da fase ${i.chefe * 3 + 3}.`; } else if (cofre() < i.preco) { Som.boing(); d = `Faltam ${num(i.preco - cofre())} frutas. Corra mais uma fase!`; } else { poe('bolotinha-cofre', String(cofre() - i.preco)); loja.tem.push(aba + '-' + i.id); Som.festa(); d = 'É seu!'; } if (!loja.tem.includes(aba + '-' + i.id)) { $('dica').textContent = d; return; } }
      else { Som.fruta(3); d = aba === 'amigo' ? i.fala : ''; } loja.usa[aba] = i.id; guardaLoja(); $('dica').textContent = d; const s = $('loja').scrollTop; abreLoja(); $('loja').scrollTop = s; if (typeof Conta !== 'undefined') Conta.sincroniza?.().catch(() => { }); };
    return b;
  }));
}
