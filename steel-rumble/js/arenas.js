// ============================================================
//  ARENAS — cada arena é pintada uma vez em camadas (fundo, meio,
//  chão) e as camadas andam em velocidades diferentes com a câmera.
// ============================================================
// y = 0 é o chão. cam = posição da câmera, z = zoom
const ARENAS = [
  { nome: 'Ferro-velho',  ceu: ['#1d1a3a', '#7d2f57', '#f08a4b'], chao: '#5b4038', escuro: '#1c1222', luz: '#ffb066', torcida: '#5a3a4c' },
  { nome: 'Marcenaria',   ceu: ['#1c1510', '#4a3220', '#8a5a32'], chao: '#7a4f2c', escuro: '#1b120c', luz: '#ffd890', torcida: '#5d4630' },
  { nome: 'Fundição',     ceu: ['#0e080b', '#35120f', '#a8380f'], chao: '#3b3234', escuro: '#120a0c', luz: '#ff8a2c', torcida: '#4e2c26' },
  { nome: 'Grande Arena', ceu: ['#060a20', '#141d52', '#35489c'], chao: '#333d63', escuro: '#080c22', luz: '#a9c4ff', torcida: '#2f3a70' },
];
const acaso = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
const LARG = 2200, ALT = 1000; // tamanho das camadas, em unidades do jogo

function camadaNova(alt = ALT, base = ALT) { const i = telinha(LARG, alt), g = i.getContext('2d'); g.translate(LARG / 2, base); g.lineJoin = g.lineCap = 'round'; return [i, g]; }
function gradV(g, y0, y1, ...cores) { const d = g.createLinearGradient(0, y0, 0, y1); cores.forEach((k, i) => d.addColorStop(i / (cores.length - 1), k)); return d; }
function gradH(g, x0, x1, ...cores) { const d = g.createLinearGradient(x0, 0, x1, 0); cores.forEach((k, i) => d.addColorStop(i / (cores.length - 1), k)); return d; }
function nevoa(g, y0, y1, cor, forca = 'cc') { g.fillStyle = gradV(g, y0, y1, cor + '00', cor + forca); g.fillRect(-LARG / 2, y0, LARG, y1 - y0); }
function textura(g, x, y, w, h, forca) { // salpica manchas e riscos por cima do que já foi pintado
  const t = telinha(TEX, TEX), c = t.getContext('2d'), im = c.createImageData(TEX, TEX);
  for (let i = 0; i < TEX * TEX; i++) { const m = texMancha[i] - .5; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = m > 0 || texRisco[i] > .3 ? 255 : 0; im.data[i * 4 + 3] = Math.min(255, Math.abs(m) * 520 * forca + texRisco[i] * 120 * forca); }
  c.putImageData(im, 0, 0); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(x, y, w, h); g.restore();
}
const viga = (g, x, y, w, h, cor) => { g.fillStyle = gradH(g, x, x + w, tom(cor, -.5), tom(cor, .18), cor, tom(cor, -.55)); g.fillRect(x, y, w, h); };
const vigaH = (g, x, y, w, h, cor) => { g.fillStyle = gradV(g, y, y + h, tom(cor, .25), cor, tom(cor, -.6)); g.fillRect(x, y, w, h); };

// ---------- sucata do ferro-velho ----------
function tralhas() {
  const carro = cor => assa(-62, -40, 124, 56, [{ p: poli(8, -58, 8, 58, 8, 56, -12, 30, -16, 14, -36, -22, -36, -34, -15, -57, -10), cor, raio: 10, gasto: 1 }, { p: poli(3, -28, -16, -18, -31, -4, -31, -4, -16), cor: '#1a2028', raio: 4, metal: .8 }, { p: poli(3, 1, -16, 1, -31, 11, -31, 23, -16), cor: '#1a2028', raio: 4, metal: .8 }, { p: circ(-34, 6, 11), cor: '#26282e', raio: 6 }, { p: circ(34, 6, 11), cor: '#26282e', raio: 6 }], 1.1);
  const pneu = assa(-24, -24, 48, 48, [{ p: circ(0, 0, 21), cor: '#2b2c33', raio: 9, metal: .1 }, { p: circ(0, 0, 9), cor: '#7a5a48', raio: 4, metal: .6, gasto: 1 }], 1.1);
  const chapa = cor => assa(-40, -24, 80, 48, [{ p: poli(3, -36, -14, 20, -20, 36, 8, -24, 19), cor, raio: 4, gasto: 1 }], 1.1);
  const cano = assa(-60, -9, 120, 18, [{ p: ret(-56, -6, 112, 12, 5), cor: '#8b6a55', raio: 6, metal: .7, gasto: 1 }], 1.1);
  const e = new Path2D(); for (let i = 0; i < 24; i++) { const r = i % 4 < 2 ? 30 : 23, a = i / 24 * TAU; e.lineTo(Math.cos(a) * r, Math.sin(a) * r); } e.closePath();
  const roda = assa(-34, -34, 68, 68, [{ p: e, cor: '#8a7466', raio: 5, metal: .8, gasto: 1 }, { p: circ(0, 0, 10), cor: '#2a2228', raio: 3 }], 1.1);
  const caixote = cor => assa(-26, -34, 52, 68, [{ p: ret(-23, -31, 46, 62, 5), cor, raio: 6, gasto: 1 }, { p: ret(-19, -27, 38, 20, 3), cor: tom(cor, .1), raio: 3 }], 1.1);
  return [carro('#a34a3a'), carro('#3f6f7a'), carro('#b8893a'), pneu, chapa('#8a5a45'), chapa('#5e6f7c'), cano, roda, caixote('#9aa09a'), caixote('#7a4a42')];
}
function pilha(g, itens, x, base, larg, alt, sem) {
  g.fillStyle = '#241624'; g.beginPath(); g.moveTo(x - larg * .56, base); g.quadraticCurveTo(x - larg * .2, base - alt * .8, x, base - alt * .9); g.quadraticCurveTo(x + larg * .25, base - alt * .75, x + larg * .56, base); g.fill();
  const n = Math.round(larg * alt / 1500);
  for (let i = 0; i < n; i++) {
    const v = Math.sqrt(i / n), y = base - alt * (1 - v), s = larg / 2 * v, px = x + (acaso(sem + i * 3.1) * 2 - 1) * s, it = itens[acaso(sem + i * 7.7) * itens.length | 0];
    g.save(); g.translate(px, y); g.rotate((acaso(sem + i * 1.9) - .5) * 1.5); carimba(g, it); g.restore();
  }
}

const PINTURA = [
  // ===== FERRO-VELHO =====
  () => {
    const [fundo, f] = camadaNova(), [meio, m] = camadaNova(), itens = tralhas();
    brilha(f, 190, -260, 520, '#ff9a50', .9); brilha(f, 190, -260, 210, '#ffe0a0', .9);
    f.fillStyle = gradV(f, -330, -190, '#fff3c8', '#ffb45c'); f.beginPath(); f.arc(190, -260, 66, 0, TAU); f.fill();
    for (let i = 0; i < 34; i++) { // nuvens em faixas, iluminadas por baixo
      const x = (acaso(i) - .5) * LARG, y = -230 - acaso(i + 40) * 560, w = 130 + acaso(i + 80) * 260; f.save(); f.translate(x, y); f.scale(1, .1);
      const g = f.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, y > -420 ? '#ffb27a88' : '#b8567888'); g.addColorStop(1, '#b8567800'); f.fillStyle = g; f.fillRect(-w, -w, w * 2, w * 2); f.restore();
    }
    for (let k = 0; k < 2; k++) for (let i = -14; i < 15; i++) { // cidade e chaminés ao longe
      const s = acaso(i * 3 + k * 99), x = i * 80 + k * 37, h = (k ? 70 : 120) + s * 130; f.fillStyle = gradV(f, -h, 0, k ? '#4c2648' : '#8a4058', k ? '#7a3a50' : '#d0704e'); f.fillRect(x, -h, 46 + s * 34, h);
      if (s > .72) { f.fillRect(x + 12, -h - 90, 14, 92); f.save(); f.globalAlpha = .5; for (let j = 0; j < 6; j++) f.drawImage(fumo('#5a3050'), x - 14 + j * 16, -h - 130 - j * 17, 50 + j * 12, 50 + j * 9); f.restore(); }
      if (k) for (let j = 0; j < 7; j++) if (acaso(i * 7 + j) > .5) { f.fillStyle = '#ffd890'; f.fillRect(x + 7 + (j % 3) * 14, -h + 12 + (j / 3 | 0) * 20, 5, 7); }
    }
    nevoa(f, -200, 0, '#e08050', 'aa');
    // guindaste
    for (const [x, y, w, h] of [[-420, -560, 22, 560], [-386, -560, 10, 560]]) viga(m, x, y, w, h, '#7a5a30');
    m.strokeStyle = '#4a3424'; m.lineWidth = 5; m.beginPath(); for (let i = 0; i < 14; i++) { m.moveTo(-410, -i * 40); m.lineTo(-380, -i * 40 - 40); } m.stroke();
    vigaH(m, -560, -578, 430, 17, '#8a6634'); m.lineWidth = 3; m.beginPath(); m.moveTo(-400, -640); m.lineTo(-145, -578); m.moveTo(-400, -640); m.lineTo(-550, -578); m.stroke(); viga(m, -408, -645, 14, 80, '#7a5a30');
    for (const [x, l, a, s] of [[-860, 520, 270, 1], [-360, 440, 150, 9], [60, 420, 130, 17], [520, 560, 290, 5], [930, 440, 200, 31]]) pilha(m, itens, x, 10, l, a, s);
    m.save(); m.globalCompositeOperation = 'source-atop'; m.fillStyle = gradV(m, -330, 0, '#ff8a4a22', '#2a1230b0'); m.fillRect(-LARG / 2, -700, LARG, 700); m.fillStyle = gradH(m, -900, 900, '#30164088', '#ff9a5011', '#30164088'); m.fillRect(-LARG / 2, -700, LARG, 700); m.restore();
    return { fundo, meio };
  },
  // ===== MARCENARIA =====
  () => {
    const [fundo, f] = camadaNova(), [meio, m] = camadaNova(), H = LARG / 2;
    for (let i = -18; i < 18; i++) { // parede de tábuas com veios
      const x = i * 62, k = tom('#6b4426', acaso(i) * .22 - .16); f.fillStyle = gradH(f, x, x + 62, tom(k, -.4), tom(k, .06), k, tom(k, -.3)); f.fillRect(x, -ALT, 62, ALT); f.strokeStyle = tom(k, -.35); f.lineWidth = 1.2; f.globalAlpha = .55;
      for (let j = 0; j < 7; j++) { const vx = x + 7 + j * 7.5; f.beginPath(); f.moveTo(vx, -ALT); for (let y = -ALT; y < 0; y += 40) f.lineTo(vx + Math.sin(y * .012 + i * 2 + j * .6) * 3, y); f.stroke(); }
      f.globalAlpha = .8; if (acaso(i + 70) > .4) { const y = -120 - acaso(i + 30) * 600; f.beginPath(); f.ellipse(x + 30, y, 6, 11, 0, 0, TAU); f.fillStyle = tom(k, -.5); f.fill(); f.stroke(); } f.globalAlpha = 1;
    }
    vigaH(f, -H, -470, LARG, 26, '#5a3820'); vigaH(f, -H, -118, LARG, 18, '#5a3820');
    f.fillStyle = gradV(f, -ALT, 0, '#000000aa', '#00000022', '#00000066'); f.fillRect(-H, -ALT, LARG, ALT);
    for (const x of [-840, -330, 180, 690]) { // janelas com sol
      f.fillStyle = '#2c1a0e'; f.fillRect(x - 84, -432, 168, 196); f.fillStyle = gradV(f, -420, -248, '#fffbe0', '#ffdc92', '#f0a850'); f.fillRect(x - 74, -422, 148, 176); vigaH(f, x - 96, -240, 192, 14, '#7a4e2a'); viga(f, x - 5, -422, 10, 176, '#5a3820'); vigaH(f, x - 74, -340, 148, 9, '#5a3820'); brilha(f, x, -335, 230, '#ffcf80', .6);
    }
    const serra = lamina(46), serrinha = lamina(27);
    for (const x of [-585, -75, 435, 945]) { for (const [dx, dy, s, e] of [[0, -370, serra, 1], [-58, -300, serrinha, 1], [58, -300, serrinha, 1]]) { f.save(); f.translate(x + dx, dy); f.shadowColor = '#000a'; f.shadowBlur = 12; f.shadowOffsetX = 7; f.shadowOffsetY = 9; f.rotate(x + dx); carimba(f, s); f.restore(); } }
    // prateleiras com chapas e toras empilhadas
    const cores = ['#d9b07c', '#b98350', '#e6cda0', '#8a5530', '#c79a66'];
    for (const x of [-900, -480, 330, 760]) {
      for (const dx of [0, 250]) viga(m, x + dx, -205, 14, 215, '#4a5160'); vigaH(m, x - 8, -205, 280, 10, '#59606e'); vigaH(m, x - 8, -92, 280, 10, '#59606e');
      for (const [by, max] of [[-205, 7], [-92, 8]]) for (let j = 0; j < max; j++) { const w = 180 + acaso(x + j) * 60, h = 9; m.fillStyle = gradV(m, by - (j + 1) * h, by - j * h, tom(cores[(j + (x & 3)) % 5], .15), tom(cores[(j + (x & 3)) % 5], -.35)); m.fillRect(x + 12 + acaso(x + j * 3) * 16, by - (j + 1) * h, w, h - 1); }
    }
    for (const [x, n] of [[-150, 4], [120, 3], [1000, 4]]) for (let l = 0; l < n; l++) for (let j = 0; j < n - l; j++) { const cx = x + j * 58 + l * 29, cy = -26 - l * 49; m.fillStyle = '#4a2d18'; m.beginPath(); m.arc(cx, cy, 29, 0, TAU); m.fill(); for (let r = 25; r > 2; r -= 4) { m.fillStyle = (r | 0) % 8 > 3 ? '#c99a62' : '#b5834c'; m.beginPath(); m.arc(cx + (25 - r) * .1, cy, r, 0, TAU); m.fill(); } }
    m.save(); m.globalCompositeOperation = 'source-atop'; m.fillStyle = gradV(m, -300, 0, '#1a0f0822', '#1a0f08aa'); m.fillRect(-H, -700, LARG, 700); m.restore();
    return { fundo, meio };
  },
  // ===== FUNDIÇÃO =====
  () => {
    const [fundo, f] = camadaNova(), [meio, m] = camadaNova(), H = LARG / 2;
    f.fillStyle = gradV(f, -ALT, 0, '#0c0709', '#2a1012', '#8a2a0c'); f.fillRect(-H, -ALT, LARG, ALT); textura(f, -H, -ALT, LARG, ALT, .3);
    for (let i = -9; i < 10; i++) { const x = i * 122; f.fillStyle = gradV(f, -ALT, 0, '#170c0e', '#5a1c10'); f.fillRect(x, -ALT, 6, ALT); for (let y = -900; y < 0; y += 34) { f.fillStyle = '#00000088'; f.beginPath(); f.arc(x + 14, y, 3, 0, TAU); f.fill(); } }
    for (const x of [-700, -100, 500]) { // boca dos fornos
      f.fillStyle = '#1a0d0e'; f.beginPath(); f.roundRect(x - 100, -300, 200, 300, [100, 100, 0, 0]); f.fill(); f.fillStyle = gradV(f, -280, 0, '#ff6a10', '#ffd860', '#fff6c8'); f.beginPath(); f.roundRect(x - 74, -272, 148, 272, [74, 74, 0, 0]); f.fill(); brilha(f, x, -140, 330, '#ff6a18', .9);
      f.strokeStyle = '#1a0d0e'; f.lineWidth = 9; f.beginPath(); for (let j = -2; j < 3; j++) { f.moveTo(x + j * 28, -290); f.lineTo(x + j * 28, 0); } f.stroke();
    }
    for (const y of [-620, -560]) vigaH(f, -H, y, LARG, 32, '#4a3432');
    for (let i = -5; i < 6; i++) { const x = i * 210 + 40; viga(m, x, -ALT, 46, ALT, '#4e3a3a'); for (let y = -960; y < 0; y += 64) { vigaH(m, x - 7, y, 60, 13, '#5c4644'); m.fillStyle = '#d8a07a'; for (const d of [2, 44]) { m.beginPath(); m.arc(x + d, y + 6, 2.6, 0, TAU); m.fill(); } } }
    for (const x of [-430, 200, 830]) { // panelas de metal derretido
      m.strokeStyle = '#2a1a1a'; m.lineWidth = 8; m.beginPath(); m.moveTo(x, -900); m.lineTo(x, -470); m.moveTo(x, -480); m.lineTo(x - 66, -400); m.moveTo(x, -480); m.lineTo(x + 66, -400); m.stroke();
      m.fillStyle = gradH(m, x - 74, x + 74, '#1e1414', '#7a5a52', '#463230', '#140c0c'); m.beginPath(); m.moveTo(x - 74, -404); m.lineTo(x + 74, -404); m.quadraticCurveTo(x + 62, -290, x + 34, -286); m.lineTo(x - 34, -286); m.quadraticCurveTo(x - 62, -290, x - 74, -404); m.fill(); vigaH(m, x - 80, -410, 160, 14, '#6a5048'); m.fillStyle = '#ffb030'; m.fillRect(x - 66, -414, 132, 5); brilha(m, x, -418, 150, '#ff8a20', .9);
    }
    textura(m, -H, -ALT, LARG, ALT, .35);
    m.save(); m.globalCompositeOperation = 'source-atop'; m.fillStyle = gradV(m, -800, 0, '#08040688', '#ff5a1030'); m.fillRect(-H, -ALT, LARG, ALT); m.restore();
    return { fundo, meio };
  },
  // ===== GRANDE ARENA =====
  () => {
    const [fundo, f] = camadaNova(), [meio, m] = camadaNova(), H = LARG / 2;
    f.fillStyle = gradV(f, -ALT, 0, '#04061a', '#0e1540', '#26357e'); f.fillRect(-H, -ALT, LARG, ALT);
    for (let a = 0; a < 3; a++) { // arquibancadas lotadas
      const y0 = -150 - a * 145, cor = ['#1c2866', '#152052', '#0e173e'][a]; f.fillStyle = gradV(f, y0 - 130, y0, tom(cor, .1), tom(cor, -.4)); f.fillRect(-H, y0 - 130, LARG, 130);
      for (let l = 0; l < 6; l++) for (let i = 0; i < 150; i++) { const s = acaso(i * 3.3 + l * 17 + a * 131), x = -H + i * 14.8 + (l & 1) * 7, y = y0 - 112 + l * 20; f.fillStyle = tom(['#5468b8', '#7a5a9a', '#3a4a90', '#4a86a8'][s * 4 | 0], -.42 + l * .05); f.beginPath(); f.roundRect(x, y - s * 3, 10, 16, 4); f.fill(); f.fillStyle = s > .8 ? '#ffe9a0' : '#9fc0ff'; f.fillRect(x + 2, y + 3 - s * 3, 2, 2); f.fillRect(x + 6, y + 3 - s * 3, 2, 2); }
      vigaH(f, -H, y0 - 4, LARG, 17, '#2a3570'); f.fillStyle = a % 2 ? '#ff4a6a' : '#46d8ff'; f.fillRect(-H, y0 + 2, LARG, 4); f.save(); f.globalCompositeOperation = 'lighter'; f.globalAlpha = .5; f.fillStyle = gradV(f, y0 - 20, y0 + 30, '#00000000', a % 2 ? '#ff4a6a' : '#2aa0d0', '#00000000'); f.fillRect(-H, y0 - 20, LARG, 50); f.restore();
    }
    // telão
    for (const x of [-560, 0, 560]) { m.fillStyle = '#05070f'; m.beginPath(); m.roundRect(x - 165, -450, 330, 142, 10); m.fill(); m.strokeStyle = '#46507e'; m.lineWidth = 7; m.stroke(); m.fillStyle = gradV(m, -442, -316, '#3a1030', '#a82a3a', '#f0803a'); m.fillRect(x - 154, -440, 308, 122); m.font = '400 44px Bungee, Impact, sans-serif'; m.textAlign = 'center'; m.fillStyle = '#ffe07a'; m.fillText('STEEL', x, -388); m.fillText('RUMBLE', x, -338); m.fillStyle = '#0004'; for (let y = -440; y < -318; y += 4) m.fillRect(x - 154, y, 308, 1.5); brilha(m, x, -380, 260, '#ff5a40', .35); for (const d of [-130, 130]) viga(m, x + d - 5, -640, 10, 190, '#59639a'); }
    vigaH(m, -H, -660, LARG, 12, '#59639a'); vigaH(m, -H, -606, LARG, 12, '#59639a'); m.strokeStyle = '#3c4678'; m.lineWidth = 6; m.beginPath(); for (let x = -H; x < H; x += 54) { m.moveTo(x, -606); m.lineTo(x + 27, -650); m.lineTo(x + 54, -606); } m.stroke();
    return { fundo, meio };
  },
];

// chão em perspectiva
const CHAO_ALT = 420;
function pintaChao(n) {
  const a = ARENAS[n], [img, g] = camadaNova(CHAO_ALT, 30), H = LARG / 2, k = a.chao;
  g.fillStyle = gradV(g, -30, CHAO_ALT - 30, tom(k, .22), k, tom(k, -.45), tom(k, -.78), tom(k, -.9)); g.fillRect(-H, -30, LARG, CHAO_ALT); textura(g, -H, -30, LARG, CHAO_ALT, n === 1 ? .28 : .5);
  const abre = (x, y) => x * (1 + (y + 26) / 330), linhasY = [-26, -8, 18, 56, 112, 195, 320];
  for (const [cor, d] of [[tom(k, -.6), 0], [tom(k, .28), 1.6]]) { g.strokeStyle = cor; g.lineWidth = d ? 1 : 2.4; g.globalAlpha = d ? .5 : .9; g.beginPath(); for (let i = -16; i < 17; i++) { g.moveTo(abre(i * 95, -26) + d, -26); g.lineTo(abre(i * 95, 380) + d, 380); } if (n !== 1) for (const y of linhasY) { g.moveTo(-H, y + d); g.lineTo(H, y + d); } g.stroke(); } g.globalAlpha = 1;
  if (n !== 1) for (let i = -16; i < 17; i++) for (const y of linhasY.slice(1, 5)) for (const s of [-9, 9]) { g.fillStyle = tom(k, -.6); g.beginPath(); g.ellipse(abre(i * 95, y) + s, y + 5, 3, 1.7, 0, 0, TAU); g.fill(); }
  // emblema: uma engrenagem pintada no centro
  g.save(); g.translate(0, 40); g.scale(1, .23); g.globalAlpha = .34; g.fillStyle = a.luz; g.beginPath(); for (let i = 0; i < 48; i++) { const r = i % 4 < 2 ? 262 : 228; g.lineTo(Math.cos(i / 48 * TAU) * r, Math.sin(i / 48 * TAU) * r); } g.closePath(); g.moveTo(190, 0); g.arc(0, 0, 190, 0, TAU, true); g.fill(); g.beginPath(); g.moveTo(-40, -120); g.lineTo(70, -120); g.lineTo(10, -20); g.lineTo(80, -20); g.lineTo(-60, 140); g.lineTo(-14, 20); g.lineTo(-80, 20); g.closePath(); g.fill(); g.restore();
  brilha(g, 0, 20, 700, a.luz, .3, .2);
  // mureta com luzes, entre a torcida e o chão
  vigaH(g, -H, -30, LARG, 5, tom(k, -.7)); return img;
}
function pintaMureta(n) {
  const a = ARENAS[n], [img, g] = camadaNova(80, 72), H = LARG / 2, k = tom(a.torcida, -.25);
  vigaH(g, -H, -50, LARG, 52, k); textura(g, -H, -50, LARG, 52, .5);
  for (let x = -H; x < H; x += 110) { viga(g, x, -56, 11, 58, tom(k, .12)); g.fillStyle = '#000a'; g.fillRect(x + 20, -34, 80, 22); for (let i = 0; i < 6; i++) { g.fillStyle = i & 1 ? '#1a1a1e' : a.luz; g.beginPath(); g.moveTo(x + 22 + i * 13, -32); g.lineTo(x + 34 + i * 13, -32); g.lineTo(x + 28 + i * 13, -14); g.lineTo(x + 16 + i * 13, -14); g.fill(); } }
  vigaH(g, -H, -58, LARG, 10, tom(k, .3)); g.fillStyle = gradV(g, -50, 0, '#0000', '#0009'); g.fillRect(-H, -50, LARG, 52); return img;
}
// seis modelos de torcedor
function pintaTorcida(n) {
  const a = ARENAS[n], k = a.torcida, olho = (x, y, w) => ({ p: ret(x, y, w, 5, 2), cor: a.luz, plano: true, gasto: 0 });
  const corpo = { p: poli(6, -17, 34, 17, 34, 21, 6, 9, 0, -9, 0, -21, 6), cor: tom(k, -.2), raio: 8 }, v = [
    [{ p: ret(-15, -30, 30, 28, 6), cor: k, raio: 8 }], [{ p: circ(0, -16, 16), cor: tom(k, .1), raio: 14 }], [{ p: poli(5, -17, -2, 17, -2, 12, -32, -12, -32), cor: tom(k, -.1), raio: 8 }],
    [{ p: ret(-1.5, -46, 3, 18, 1), cor: ACO, raio: 1.5 }, { p: circ(0, -47, 4), cor: a.luz, plano: true }, { p: ret(-14, -30, 28, 28, 12), cor: tom(k, .05), raio: 10 }], [{ p: poli(4, -14, -2, 14, -2, 19, -16, 10, -31, -10, -31, -19, -16), cor: k, raio: 9 }], [{ p: ret(-17, -26, 34, 24, 4), cor: tom(k, -.15), raio: 7 }, { p: ret(-11, -34, 22, 9, 3), cor: tom(k, .15), raio: 4 }]];
  return v.map(f => assa(-26, -54, 52, 92, [corpo, ...f, olho(-9, -20, 6), olho(3, -20, 6)], 1.3));
}

let cenario = null, cenarioN = -1; // só a arena atual fica na memória
function preparaArena(n) {
  if (cenarioN === n) return; cenarioN = n; cenario = PINTURA[n](); cenario.chao = pintaChao(n); cenario.mureta = pintaMureta(n); cenario.torcida = pintaTorcida(n);
}

function desenhaArena(c, w, h, chaoY, cam, z, n, tempo, animo) {
  preparaArena(n);
  const a = ARENAS[n], topo = -chaoY / z;
  c.fillStyle = gradV(c, 0, chaoY, ...a.ceu); c.fillRect(-40, -40, w + 80, h + 80);
  const camada = (f, fn) => { c.save(); c.translate(w / 2 - cam * f * z, chaoY); c.scale(z, z); fn(); c.restore(); };
  camada(.15, () => c.drawImage(cenario.fundo, -LARG / 2, -ALT));

  camada(.3, () => {
    if (n === 3) for (let i = -3; i < 4; i++) { // holofotes varrendo
      c.save(); c.globalCompositeOperation = 'lighter'; c.translate(i * 230, -610); c.rotate(Math.sin(tempo * .014 + i * 1.3) * .32); const l = c.createLinearGradient(0, 0, 0, 640); l.addColorStop(0, i & 1 ? '#ff7a9a66' : '#8ab4ff77'); l.addColorStop(1, '#00000000'); c.fillStyle = l; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.lineTo(110, 640); c.lineTo(-110, 640); c.fill(); c.restore(); brilha(c, i * 230, -606, 60, i & 1 ? '#ff7a9a' : '#8ab4ff', .9);
    }
    c.drawImage(cenario.meio, -LARG / 2, -ALT);
    if (n === 0) { // eletroímã balançando
      const b = Math.sin(tempo * .012) * .06; c.save(); c.translate(-190, -562); c.rotate(b); c.fillStyle = '#1c1218'; c.fillRect(-2, 0, 4, 150); c.fillStyle = gradH(c, -42, 42, '#3a2a2a', '#a88060', '#2a1c20'); c.beginPath(); c.roundRect(-42, 150, 84, 26, [18, 18, 4, 4]); c.fill(); c.restore();
    }
    if (n === 1) { // fachos de sol
      c.save(); c.globalCompositeOperation = 'lighter'; for (const x of [-840, -330, 180, 690]) { const l = c.createLinearGradient(x, -420, x + 190, 0); l.addColorStop(0, '#ffc87055'); l.addColorStop(1, '#ffc87000'); c.fillStyle = l; c.beginPath(); c.moveTo(x - 74, -420); c.lineTo(x + 74, -420); c.lineTo(x + 330, 0); c.lineTo(x + 110, 0); c.fill(); } c.restore();
    }
    if (n === 2) for (const x of [-430, 200, 830]) { // metal escorrendo
      const l = 9 + Math.sin(tempo * .2 + x) * 1.6; c.fillStyle = '#ff9a28'; c.fillRect(x - l / 2, -286, l, 290); c.fillStyle = '#fff0b0'; c.fillRect(x - l / 5, -286, l * .4, 290); brilha(c, x, -60, 210 + Math.sin(tempo * .13 + x) * 16, '#ff6a18', .8); brilha(c, x, -290, 90, '#ffb040', .8);
    }
  });

  // torcida
  camada(.55, () => {
    for (let f = 0; f < 2; f++) for (let i = -17; i < 18; i++) {
      const s = acaso(i + f * 50 + 3), x = i * 58 + f * 29, pulo = Math.abs(Math.sin(tempo * (.045 + s * .04) + s * 9)) * (3 + animo * 26), e = f ? 1.12 : .86;
      c.save(); c.translate(x, (f ? -36 : -76) - pulo); c.scale(e, e);
      if (animo > .25 && s < .55) { c.strokeStyle = tom(a.torcida, -.35); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-17, 10); c.lineTo(-25, -26 - s * 10); c.moveTo(17, 10); c.lineTo(25, -26 - s * 10); c.stroke(); }
      carimba(c, cenario.torcida[s * 97 % 6 | 0], f ? 'n' : 'e'); c.restore();
    }
    if (animo > .5) for (let i = 0; i < 3; i++) { const q = acaso((tempo / 5 | 0) + i * 31); brilha(c, (q - .5) * 1300, -90 - acaso(q * 99) * 40, 46, '#ffffff', q); } // flashes de foto
  });
  camada(.8, () => c.drawImage(cenario.mureta, -LARG / 2, -72 - 24));

  // chão
  const base = -30, falta = (h - chaoY) / z;
  camada(1, () => {
    c.drawImage(cenario.chao, -LARG / 2, base); if (falta > CHAO_ALT + base) { c.fillStyle = tom(a.chao, -.9); c.fillRect(-LARG / 2, CHAO_ALT + base - 1, LARG, falta); }
    for (const s of [-1, 1]) { viga(c, s * 650 - 16, -210, 32, 222, '#d8a92c'); for (let i = 0; i < 5; i++) { c.fillStyle = '#1a1b20'; c.beginPath(); c.moveTo(s * 650 - 16, -190 + i * 42); c.lineTo(s * 650 + 16, -206 + i * 42); c.lineTo(s * 650 + 16, -186 + i * 42); c.lineTo(s * 650 - 16, -170 + i * 42); c.fill(); } const on = Math.sin(tempo * .1) > 0; c.fillStyle = on ? '#ff6a4a' : '#6a2a20'; c.beginPath(); c.arc(s * 650, -216, 11, 0, TAU); c.fill(); if (on) brilha(c, s * 650, -216, 60, '#ff4a2a', .9); }
  });
}

// partículas no ar + clima de luz, por cima de tudo
let vinheta = null;
function desenhaClima(c, w, h, n, tempo, z) {
  const a = ARENAS[n], sobe = n === 2 ? -1.1 : n === 3 ? .7 : -.18, q = n === 3 ? 26 : 34; c.save(); c.globalCompositeOperation = n === 3 ? 'source-over' : 'lighter';
  for (let i = 0; i < q; i++) {
    const s = acaso(i + 200), x = ((s * 4000 + tempo * (.25 + s * .5) + Math.sin(tempo * .02 + i) * 22) % (w + 40)) - 20, y = (((acaso(i + 300) * 3000 + tempo * sobe * (.6 + s)) % h) + h) % h, r = (1 + s * 2.2) * Math.max(.8, z);
    c.globalAlpha = .25 + .5 * Math.abs(Math.sin(tempo * .03 + i * 2));
    if (n === 3) { c.save(); c.translate(x, y); c.rotate(tempo * .05 + i); c.fillStyle = ['#ff5a6a', '#ffd04a', '#5ad8ff', '#f4f4ff'][i % 4]; c.fillRect(-3, -1.5 * Math.cos(tempo * .1 + i), 6, 3 * Math.cos(tempo * .1 + i)); c.restore(); } else c.drawImage(halo(a.luz), x - r * 3, y - r * 3, r * 6, r * 6);
  }
  c.restore();
  if (!vinheta || vinheta.w !== w || vinheta.h !== h || vinheta.n !== n) { const g = c.createRadialGradient(w / 2, h * .5, Math.min(w, h) * .38, w / 2, h * .5, Math.hypot(w, h) * .6); g.addColorStop(0, a.escuro + '00'); g.addColorStop(1, a.escuro + 'd0'); vinheta = { w, h, n, g }; }
  c.fillStyle = vinheta.g; c.fillRect(0, 0, w, h);
}
