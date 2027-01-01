// ============================================================
//  DESENHO — poses, peças dos robôs e efeitos dos golpes.
// ============================================================
const TAU = Math.PI * 2;
const misto = (a, b, t) => a + (b - a) * t;
const limite = (v, a, b) => Math.max(a, Math.min(b, v));
const sorte = (a, b) => a + Math.random() * (b - a);

// clareia (f>0) ou escurece (f<0) uma cor #rrggbb
const cacheTom = {};
function tom(hex, f) {
  const k = hex + f;
  if (cacheTom[k]) return cacheTom[k];
  const n = parseInt(hex.slice(1), 16), alvo = f > 0 ? 255 : 0, p = Math.abs(f);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(misto(v, alvo, p)));
  return (cacheTom[k] = '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''));
}

// ---------- POSES ----------
// Ângulos em radianos: 0 = para baixo, positivo = para a frente.
// bf/bt = braço da frente/de trás [ombro, cotovelo]; pf/pt = pernas [quadril, joelho]
const POSES = {
  parado:   { tronco: .08, cab: 0,   bf: [.55, 1.5],  bt: [.95, 1.2],  pf: [.42, -.5],  pt: [-.3, -.35] },
  pulo:     { tronco: .15, cab: 0,   bf: [1.2, 1],    bt: [-.4, .9],   pf: [1.0, -1.5], pt: [.2, -1.2] },
  defesa:   { tronco: .02, cab: .2,  bf: [1.15, 1.6], bt: [1.35, 1.5], pf: [.65, -.95], pt: [-.35, -.6] },
  soco1a:   { tronco: -.12, cab: 0,  bf: [-.7, 2.0],  bt: [.9, 1.4],   pf: [.4, -.5],   pt: [-.4, -.3] },
  soco1b:   { tronco: .32, cab: .1,  bf: [1.62, .0],  bt: [.2, 1.9],   pf: [.65, -.6],  pt: [-.6, -.1] },
  soco2a:   { tronco: 0,   cab: 0,   bf: [.3, 1.9],   bt: [-.8, 2.0],  pf: [.5, -.5],   pt: [-.4, -.3] },
  soco2b:   { tronco: .38, cab: .1,  bf: [-.1, 2.0],  bt: [1.6, .05],  pf: [.7, -.7],   pt: [-.6, -.1] },
  soco3a:   { tronco: .45, cab: 0,   bf: [-.3, .9],   bt: [.6, 1.7],   pf: [.9, -1.3],  pt: [-.1, -1.0] },
  soco3b:   { tronco: -.2, cab: -.3, bf: [2.7, .1],   bt: [-.5, .8],   pf: [.2, -.1],   pt: [-.3, -.1] },
  chutea:   { tronco: -.1, cab: 0,   bf: [.6, 1.4],   bt: [.2, 1.6],   pf: [1.2, -1.9], pt: [-.1, -.2] },
  chuteb:   { tronco: -.45, cab: .2, bf: [-.4, .8],   bt: [.8, 1.2],   pf: [1.62, 0],   pt: [-.12, -.05] },
  voadora:  { tronco: -.2, cab: .1,  bf: [-.6, .8],   bt: [.7, 1.4],   pf: [1.15, 0],   pt: [1.0, -1.9] },
  tonto:    { tronco: -.4, cab: -.45,bf: [-.2, .7],   bt: [.5, .4],    pf: [.45, -.3],  pt: [-.1, -.5] },
  caido:    { tronco: 0,   cab: -.2, bf: [-.5, .2],   bt: [.4, .3],    pf: [.25, -.4],  pt: [-.05, -.1] },
  vitoria:  { tronco: -.05, cab: -.1,bf: [2.8, .15],  bt: [-.55, 1.9], pf: [.2, -.05],  pt: [-.2, -.05] },
  investida:{ tronco: .75, cab: -.4, bf: [.9, 1.7],   bt: [-.9, .6],   pf: [.95, -.9],  pt: [-.8, -.4] },
  lanca:    { tronco: .2,  cab: 0,   bf: [1.6, 0],    bt: [1.5, .1],   pf: [.6, -.6],   pt: [-.5, -.1] },
  carrega:  { tronco: -.15, cab: .1, bf: [-.4, 1.9],  bt: [-.6, 1.8],  pf: [.6, -.8],   pt: [-.4, -.5] },
  galope1:  { tronco: 1.0, cab: -.7, bf: [2.3, .2],   bt: [2.0, .3],   pf: [-1.1, -.2], pt: [-.8, -.3] },
  galope2:  { tronco: .8,  cab: -.5, bf: [-.5, .6],   bt: [-.3, .7],   pf: [1.3, -.9],  pt: [1.0, -1.1] },
  peito1:   { tronco: -.1, cab: -.2, bf: [.5, 2.5],   bt: [1.1, 1.0],  pf: [.55, -.7],  pt: [-.5, -.4] },
  peito2:   { tronco: -.1, cab: -.2, bf: [1.0, 1.1],  bt: [.45, 2.5],  pf: [.55, -.7],  pt: [-.5, -.4] },
  ruge:     { tronco: .42, cab: -.3, bf: [-.7, .9],   bt: [-.4, 1.0],  pf: [.75, -.8],  pt: [-.6, -.2] },
  pega:     { tronco: .36, cab: .1,  bf: [1.5, .3],   bt: [1.35, .45], pf: [.75, -.7],  pt: [-.6, -.1] },
  ergue:    { tronco: -.1, cab: -.3, bf: [2.95, .12], bt: [2.8, .15],  pf: [.4, -.35],  pt: [-.4, -.2] },
  joga:     { tronco: .5,  cab: .1,  bf: [1.45, 0],   bt: [1.3, .1],   pf: [.9, -.8],   pt: [-.7, -.1] },
  preso:    { tronco: .1,  cab: .3,  bf: [1.9, .5],   bt: [-.9, .6],   pf: [.7, -.9],   pt: [-.5, -.6] },
  esmaga:   { tronco: .5,  cab: .1,  bf: [1.0, .2],   bt: [.9, .3],    pf: [1.0, -1.5], pt: [-.1, -1.3] },
};
const copiaPose = p => ({ tronco: p.tronco, cab: p.cab, bf: [...p.bf], bt: [...p.bt], pf: [...p.pf], pt: [...p.pt] });
function aproxima(p, alvo, t) {
  p.tronco = misto(p.tronco, alvo.tronco, t); p.cab = misto(p.cab, alvo.cab, t);
  for (const k of ['bf', 'bt', 'pf', 'pt']) for (const i of [0, 1]) p[k][i] = misto(p[k][i], alvo[k][i], t);
}

// ---------- PEÇAS ----------
// Cada robô tem um conjunto de peças de metal (veja metal.js).
// Coordenadas: membros apontam para baixo a partir da origem.
const TINTA = '#15171c', ACO = '#8b929c', FERRO = '#474c55', BORRACHA = '#26282e';
const parafusos = (...v) => { const r = []; for (let i = 0; i < v.length; i += 2) r.push({ p: circ(v[i], v[i + 1], 2.1), cor: ACO, raio: 2, metal: 1, gasto: .2 }); return r; };
const fenda = (x, y, w, h, r = 1.5) => ({ p: ret(x, y, w, h, r), cor: '#101217', plano: true, gasto: 0, metal: 0 });
const pistao = (x, y0, y1) => [{ p: ret(x - 3.2, y0, 6.4, (y1 - y0) * .55, 2), cor: FERRO, raio: 3.2, metal: .9 }, { p: ret(x - 1.7, y0 + (y1 - y0) * .5, 3.4, (y1 - y0) * .5, 1), cor: '#d5dae0', raio: 1.7, metal: 1, gasto: 0 }];
const listras = (x, y, w, h, cor) => { const f = [{ p: ret(x, y, w, h, 2), cor, raio: 2, metal: .1, gasto: .8 }], dentro = ret(x, y, w, h, 2); for (let i = -1; i < w / 12 + 1; i++) f.push({ p: poli(.1, x + i * 13, y, x + i * 13 + 6.5, y, x + i * 13 + 6.5 - h * .7, y + h, x + i * 13 - h * .7, y + h), dentro, cor: '#17181c', plano: true, gasto: .7 }); return f; };

// manchas pintadas por cima da peça: x, y, tamanho, ...
const pintas = (d, dentro, ...v) => { const r = []; if (d.pintas) for (let i = 0; i < v.length; i += 3) { const [x, y, t] = v.slice(i), p = new Path2D(); p.ellipse(x, y, t, t * .72, i * .7, 0, TAU); r.push({ p, dentro, cor: d.pintas, plano: true, gasto: .3 }); } return r; };

const LAMINA = {};
function lamina(r) {
  if (LAMINA[r]) return LAMINA[r];
  const p = new Path2D(), n = 16; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + .72) / n * TAU; p.lineTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18); p.lineTo(Math.cos(b) * r * .9, Math.sin(b) * r * .9); } p.closePath();
  const m = r * 1.25, furos = []; for (let i = 0; i < 5; i++) furos.push({ p: circ(Math.cos(i / 5 * TAU) * r * .58, Math.sin(i / 5 * TAU) * r * .58, r * .1), cor: '#30343b', plano: true, gasto: 0 });
  return (LAMINA[r] = assa(-m, -m, m * 2, m * 2, [{ p, cor: '#c3c9d1', raio: r * .16, metal: 1, gasto: .5 }, { p: circ(0, 0, r * .8), cor: '#aab1ba', raio: r * .08, metal: 1, gasto: .8 }, ...furos, { p: circ(0, 0, r * .3), cor: '#c8412a', raio: r * .18 }, { p: circ(0, 0, r * .12), cor: ACO, raio: r * .1, metal: 1 }]));
}
function serraCircular(c, r, giro) { c.save(); c.rotate(giro); carimba(c, lamina(r)); c.restore(); }
let BOLA;
function parafuso(c, x, y, r) { BOLA ||= assa(-10, -10, 20, 20, [{ p: poli(1, 8, 0, 4, 7, -4, 7, -8, 0, -4, -7, 4, -7), cor: '#d8b04a', raio: 3, metal: .9 }, { p: circ(0, 0, 3), cor: '#30343b', plano: true }]); c.drawImage(BOLA.n, x - r * 1.25, y - r * 1.25, r * 2.5, r * 2.5); }

const CONJUNTOS = {};
function conjunto(d) {
  if (CONJUNTOS[d.id]) return CONJUNTOS[d.id];
  const { cor, cor2 } = d, pesado = d.corpo === 'caixa', S = {}, esc2 = tom(cor, -.28);
  // --- pernas ---
  S.coxa = assa(-17, -8, 34, 60, [{ p: ret(-6, -4, 12, 50, 5), cor: FERRO, raio: 6, metal: .9 }, ...pistao(-8.5, 6, 42), { p: poli(4, -9, 1, 10, -2, 12, 27, 5, 34, -8, 32), cor: cor2, raio: 6 }, fenda(-3, 11, 9, 2.4), fenda(-3, 16, 9, 2.4)]);
  const placaCanela = poli(5, -11, 5, 11, 1, pesado ? 17 : 14, 14, pesado ? 15 : 10, 38, -11, 40, -14, 20), placaAnte = poli(4, -9, 4, 8, 4, 14, 14, 12, 32, -11, 33, -13, 14);
  S.canela = assa(-22, -14, 44, 68, [{ p: ret(-6, -2, 12, 46, 5), cor: FERRO, raio: 6, metal: .9 }, ...pistao(-10, 4, 40),
    { p: placaCanela, cor, raio: 8 }, ...(d.pintas ? pintas(d, placaCanela, -6, 15, 3, 5, 18, 3.2, -3, 25, 3.4, 6, 29, 2.6, -7, 34, 2.6) : [{ p: poli(2, 1, 9, 10, 7, 11, 28, 4, 33), cor: esc2, raio: 2.5 }]), ...parafusos(-7, 13, -6, 33),
    { p: circ(0, 0, 10.5), cor: cor2, raio: 6 }, { p: circ(0, 0, 5), cor: ACO, raio: 4, metal: 1 }]);
  S.pe = assa(-24, -16, 58, 32, [{ p: ret(-8, -11, 15, 14, 5), cor: FERRO, raio: 6, metal: .9 }, { p: poli(2, -19, 12, 29, 12, 28, 7, -19, 7), cor: BORRACHA, raio: 2, metal: .1 },
    { p: poli(4, -18, 8, -16, -8, 8, -10, 17, -3, 29, 1, 30, 9), cor: cor2, raio: 6 }, { p: poli(2, 13, 8, 15, -1, 28, 2, 29, 8), cor, raio: 4 }, fenda(-12, -2, 13, 2.4)]);
  // --- braços ---
  S.braco = assa(-15, -7, 30, 52, [{ p: ret(-5, -3, 10, 42, 4), cor: FERRO, raio: 5, metal: .9 }, ...pistao(7, 5, 34), { p: poli(4, -8, 6, 6, 5, 7, 25, -7, 27), cor: cor2, raio: 6 }]);
  S.ante = assa(-19, -12, 38, 56, [{ p: ret(-5, 0, 10, 38, 4), cor: FERRO, raio: 5, metal: .9 }, { p: placaAnte, cor, raio: 8 }, ...pintas(d, placaAnte, -8, 15, 2.8, 9, 14, 2.8, 8, 23, 3, -6, 24, 3), { p: ret(-12, 27, 24, 7, 2.5), cor: cor2, raio: 3 }, fenda(-5, 11, 3, 12), fenda(1, 11, 3, 12), { p: circ(0, 0, 8.5), cor: cor2, raio: 5 }, { p: circ(0, 0, 4), cor: ACO, raio: 3, metal: 1 }]);
  S.ombro = assa(-25, -25, 50, 48, d.corpo === 'cunha'
    ? [{ p: poli(5, -14, 12, -18, -6, -4, -18, 14, -13, 15, 9), cor, raio: 9 }, { p: poli(2, -12, -4, -3, -13, 8, -10, 6, -5, -4, -5, -8, 2), cor: cor2, raio: 3 }]
    : d.corpo === 'caixa' ? [{ p: ret(-19, -20, 38, 34, 8), cor, raio: 9 }, { p: ret(-19, 4, 38, 9, 3), cor: cor2, raio: 4 }, ...parafusos(-12, -13, 12, -13)]
    : d.corpo === 'peitoral' ? [{ p: circ(0, 0, 22), cor, raio: 19 }, { p: poli(5, -19, -6, -8, -20, 10, -20, 20, -5, 9, -9, -7, -9), cor: cor2, raio: 6, metal: .8 }, ...parafusos(-10, 8, 0, 11, 10, 8)]
    : d.pintas ? [{ p: circ(0, 0, 18), cor, raio: 17 }, ...pintas(d, circ(0, 0, 18), -8, -7, 3.4, 4, -10, 3.2, 10, 0, 3, -2, 1, 3.6, -11, 4, 2.8, 5, 9, 3.2, -4, 11, 2.6)]
    : [{ p: circ(0, 0, 18), cor, raio: 17 }, { p: circ(0, 0, 9.5), cor: cor2, raio: 4 }, { p: circ(0, 0, 4), cor: ACO, raio: 3, metal: 1 }]);
  // --- mãos ---
  if (d.mao === 'garra') S.mao = assa(-22, -10, 44, 48, [...[-1, 1].map(s => { const p = new Path2D(); p.moveTo(s * 4, 4); p.quadraticCurveTo(s * 21, 13, s * 5, 33); p.quadraticCurveTo(s * 10, 18, s * 1, 12); p.closePath(); return { p, cor: '#dfe4e8', raio: 4, metal: .9 }; }), { p: circ(0, 4, 8.5), cor, raio: 7 }, { p: circ(0, 4, 3), cor: ACO, raio: 2, metal: 1 }]);
  else if (d.mao === 'ima') { const u = new Path2D(); u.moveTo(-11.5, 24); u.lineTo(-11.5, 11); u.arc(0, 11, 11.5, Math.PI, TAU); u.lineTo(11.5, 24); S.mao = assa(-22, -10, 44, 46, [{ p: u, traco: 10, cor, raio: 5, metal: .35 }, { p: ret(-17, 19, 11, 10, 1.5), cor: '#e8ebef', raio: 3, metal: 1 }, { p: ret(6, 19, 11, 10, 1.5), cor: '#e8ebef', raio: 3, metal: 1 }]); }
  else if (d.mao === 'pata') S.mao = assa(-22, -9, 44, 48, [...[-1, 0, 1].map(i => ({ p: poli(1, i * 8 - 3.5, 16, i * 8 + 4, 16, i * 8 + 5, 26, i * 8 + 2, 36, i * 8 - 1, 26), cor: '#e6ebf0', raio: 3, metal: 1, gasto: .1 })), { p: ret(-9, -6, 18, 12, 4), cor: FERRO, raio: 5, metal: .9 }, { p: ret(-14, -1, 28, 19, 8), cor, raio: 8 }, ...[-1, 0, 1].map(i => ({ p: ret(i * 8.6 - 4, 11, 8, 10, 3.5), cor: cor2, raio: 4, gasto: .5 }))]);
  else if (d.mao === 'serra') S.mao = assa(-14, -8, 28, 24, [{ p: ret(-8, -5, 16, 17, 4), cor: FERRO, raio: 6, metal: .9 }]);
  else S.mao = assa(-22, -9, 44, 42, [{ p: ret(-12, -6, 24, 12, 4), cor: FERRO, raio: 5, metal: .9 }, { p: ret(-17, 0, 34, 28, 7), cor: cor2, raio: 8 }, ...[-1, 0, 1].map(i => ({ p: ret(i * 10.5 - 5, 14, 10, 14, 3), cor: tom(cor2, .14), raio: 4, metal: .5, gasto: .9 })), { p: ret(-14, 4, 28, 7, 2), cor: d.chefe ? '#d9b04a' : cor, raio: 3 }]);
  // --- tronco ---
  if (d.corpo === 'cunha') S.tronco = assa(-42, -92, 84, 104, [
    { p: poli(4, -13, 8, 13, 8, 18, -20, -18, -20), cor: FERRO, raio: 6, metal: .9 }, fenda(-10, -8, 20, 2.5), fenda(-9, -3, 18, 2.5), fenda(-8, 2, 16, 2.5),
    { p: poli(6, -17, -12, 17, -12, 36, -62, 24, -82, -26, -82, -35, -62), cor, raio: 11 }, { p: poli(3, -28, -62, -21, -75, -5, -75, -13, -36, -19, -36), cor: cor2, raio: 4 }, { p: poli(3, 28, -62, 20, -75, 5, -75, 13, -36, 19, -36), cor: cor2, raio: 4 },
    { p: ret(-10.5, -64, 21, 41, 5), cor: FERRO, raio: 4, metal: .9 }, fenda(-7, -60, 14, 33, 2)]);
  else if (d.corpo === 'barril') { const b = new Path2D(); b.moveTo(-19, 4); b.bezierCurveTo(-44, -20, -42, -64, -24, -82); b.lineTo(24, -82); b.bezierCurveTo(42, -64, 44, -20, 19, 4); b.closePath();
    const ripas = []; for (let i = 0; i < 5; i++) ripas.push({ p: ret(-50 + i * 20.4, -58, 19.4, 33, 1.5), dentro: b, cor: tom(cor2, (i % 2 ? -.12 : .04)), raio: 3, metal: 0, gasto: .15 });
    S.tronco = assa(-46, -92, 92, 106, [{ p: ret(-18, -2, 36, 12, 4), cor: FERRO, raio: 5, metal: .9 }, { p: b, cor, raio: 20 }, ...ripas, { p: ret(-50, -61, 100, 5, 1), dentro: b, cor: ACO, raio: 2.5, metal: 1 }, { p: ret(-50, -28, 100, 5, 1), dentro: b, cor: ACO, raio: 2.5, metal: 1 }, ...parafusos(-28, -58.5, 0, -58.5, 28, -58.5, -28, -25.5, 0, -25.5, 28, -25.5), { p: ret(-12, -77, 24, 9, 2), cor: '#e9dcc0', raio: 2, metal: 0 }, fenda(-8, -74.5, 16, 1.6), fenda(-8, -71.5, 10, 1.6)]); }
  else if (d.corpo === 'nucleo') S.tronco = assa(-46, -92, 92, 106, [{ p: poli(4, -13, 9, 13, 9, 17, -14, -17, -14), cor: FERRO, raio: 6, metal: .9 }, { p: poli(7, -17, 1, 17, 1, 40, -38, 30, -82, -30, -82, -40, -38), cor, raio: 13 }, { p: poli(3, -34, -40, -26, -74, -13, -74, -24, -40), cor: cor2, raio: 4 }, { p: poli(3, 34, -40, 26, -74, 13, -74, 24, -40), cor: cor2, raio: 4 }, { p: circ(0, -44, 23), cor: cor2, raio: 7, metal: .8 }, { p: circ(0, -44, 16), cor: '#101217', raio: 3 }, ...parafusos(-15.5, -58.5, 15.5, -58.5, -15.5, -29.5, 15.5, -29.5)]);
  else if (d.corpo === 'felino') { const t = poli(8, -14, -10, 14, -10, 20, -34, 35, -58, 27, -83, -27, -83, -36, -60, -21, -34); S.tronco = assa(-46, -94, 92, 108, [
    { p: poli(4, -14, 9, 14, 9, 15, -16, -15, -16), cor: FERRO, raio: 6, metal: .9 }, { p: ret(-19, -6, 38, 13, 5), cor: cor2, raio: 6 }, { p: t, cor, raio: 13 },
    ...pintas(d, t, -27, -60, 4, -19, -74, 3.8, -19, -50, 3.4, -28, -71, 3, -15, -36, 3, 29, -62, 3.6, 24, -76, 3.2, 22, -46, 3.2, -14, -21, 2.8, 15, -24, 2.8),
    { p: poli(6, -9, -78, 20, -78, 23, -58, 11, -34, 8, -14, -3, -14, -7, -36, -14, -58), cor: cor2, raio: 7, metal: .3 }, ...[0, 1, 2].map(i => fenda(-3 + i * .4, -38 + i * 8, 11 - i, 2.2)), { p: circ(5, -60, 9.5), cor: FERRO, raio: 5, metal: .9 }, { p: circ(5, -60, 6.5), cor: '#101217', plano: true }]); }
  else if (d.corpo === 'peitoral') S.tronco = assa(-54, -100, 108, 116, [
    { p: ret(-21, -12, 42, 22, 6), cor: FERRO, raio: 7, metal: .9 }, { p: poli(12, -20, -4, 21, -4, 30, -36, 47, -62, 36, -90, -36, -92, -48, -64, -30, -34), cor, raio: 17 },
    { p: poli(6, -40, -84, -24, -88, -22, -54, -33, -44, -43, -62), cor: cor2, raio: 6, metal: .85 },
    { p: poli(8, -19, -82, 6, -82, 7, -54, -6, -47, -20, -54), cor: tom(cor, .16), raio: 8 }, { p: poli(8, 9, -82, 33, -80, 37, -60, 24, -47, 10, -54), cor: tom(cor, .16), raio: 8 },
    ...[0, 1, 2].flatMap(i => [{ p: ret(-10, -43 + i * 12, 13, 10, 3), cor: cor2, raio: 4, metal: .7 }, { p: ret(5, -43 + i * 12, 13, 10, 3), cor: cor2, raio: 4, metal: .7 }]), ...parafusos(-14, -77, 28, -76, -33, -80, -33, -52)]);
  else S.tronco = assa(-48, -116, 96, 130, [...[-37, -24].map(x => ({ p: ret(x, -108, 9, 44, 3), cor: '#6b7079', raio: 4.5, metal: 1 })), { p: ret(-19, -26, 38, 35, 5), cor: FERRO, raio: 7, metal: .9 }, { p: ret(-25, -13, 50, 20, 6), cor: cor2, raio: 7 }, { p: ret(-40, -84, 80, 65, 11), cor, raio: 12 }, { p: ret(-33, -78, 66, 31, 6), cor: tom(cor, .06), raio: 5 }, ...listras(-34, -41, 68, 12, d.chefe ? '#c8442c' : '#f2c32f'), ...[0, 1, 2, 3].map(i => fenda(-17 + i * 9.5, -73, 5, 20, 2)), ...parafusos(-28, -73, 28, -73, -28, -52, 28, -52), ...(d.chefe ? [{ p: poli(1.5, 0, -14, 9, -7, 5, 3, -5, 3, -9, -7), cor: '#d9b04a', raio: 5, metal: .9 }] : [])]);
  // --- cabeça ---
  const pescoco = { p: ret(-9, -9, 18, 15, 4), cor: FERRO, raio: 6, metal: .9 }, vidro = p => ({ p, cor: '#141c24', raio: 5, metal: .9, gasto: .1 });
  if (d.cabeca === 'cabine') S.cabeca = assa(-34, -66, 70, 74, [pescoco, { p: poli(5, -26, -5, 28, -5, 28, -27, 17, -48, -26, -48), cor, raio: 9 }, vidro(poli(3, -5, -13, 24, -13, 24, -26, 14, -41, -5, -41)), { p: ret(-22, -40, 13, 26, 3), cor: esc2, raio: 3 }, fenda(-19, -35, 7, 2.4), fenda(-19, -30, 7, 2.4), fenda(-19, -25, 7, 2.4), { p: ret(-28, -52, 47, 7, 3), cor: cor2, raio: 3.5 }]);
  else if (d.cabeca === 'antena') S.cabeca = assa(-34, -72, 70, 80, [{ p: (() => { const p = new Path2D(); p.moveTo(-6, -38); p.lineTo(-14, -64); return p; })(), traco: 3.4, cor: ACO, raio: 1.7, metal: 1 }, pescoco, { p: poli(5, -22, -5, 17, -5, 30, -22, 19, -44, -19, -44, -28, -24), cor: cor2, raio: 10 }, { p: poli(3, -22, -30, -17, -41, 4, -41, -6, -30), cor, raio: 4 }, vidro(poli(3, -7, -33, 25, -31, 26, -17, -3, -17)), { p: circ(-15, -21, 7), cor, raio: 4 }]);
  else if (d.cabeca === 'viseira') { const cp = new Path2D(); cp.arc(0, -36, 25, Math.PI, TAU); cp.closePath(); S.cabeca = assa(-36, -70, 78, 78, [pescoco, { p: ret(-23, -45, 46, 40, 9), cor: cor2, raio: 9, metal: .5 }, { p: cp, cor, raio: 14 }, { p: poli(2.5, -28, -40, 36, -36, 36, -29, -28, -32), cor, raio: 4 }, { p: ret(-4, -62, 8, 26, 4), cor: tom(cor, .15), raio: 4 }, fenda(-2, -28, 24, 10, 3), fenda(3, -14, 17, 2), fenda(3, -10.5, 17, 2), { p: circ(-15, -21, 6.5), cor: FERRO, raio: 4, metal: .9 }]); }
  else if (d.cabeca === 'cupula') { const cp = new Path2D(); cp.moveTo(-25, -10); cp.lineTo(-25, -24); cp.arc(0, -24, 25, Math.PI, TAU); cp.lineTo(25, -10); cp.closePath(); S.cabeca = assa(-34, -58, 70, 66, [pescoco, { p: cp, cor: cor2, raio: 20, metal: .75 }, { p: ret(-28, -18, 56, 12, 4), cor, raio: 5 }, ...parafusos(-20, -12, -10, -12, 0, -12, 10, -12, 20, -12), { p: circ(10, -29, 13), cor, raio: 4 }, { p: circ(10, -29, 9.5), cor: '#101217', raio: 3 }]); }
  else if (d.cabeca === 'guepardo') { const cr = poli(9, -23, -6, 12, -4, 25, -18, 21, -40, 4, -50, -16, -47, -27, -28);
    S.cabeca = assa(-36, -66, 76, 74, [{ p: circ(-15, -46, 8.5), cor: tom(cor, -.25), raio: 6 }, pescoco, { p: cr, cor, raio: 14 }, ...pintas(d, cr, -19, -34, 3, -10, -42, 2.8, 1, -46, 2.4, -17, -22, 3, -8, -31, 2.6, -15, -11, 2.8, -6, -18, 2.4),
      { p: circ(3, -49, 9), cor, raio: 6 }, { p: circ(4, -48, 4.8), cor: cor2, raio: 3, metal: .2 },
      { p: poli(5, 4, -22, 22, -25, 34, -19, 34, -9, 24, -3, 5, -4), cor: cor2, raio: 7, metal: .3 }, { p: poli(2, 25, -25, 36, -22, 35, -15, 29, -16), cor: '#15171c', raio: 3 }, fenda(13, -11, 20, 1.8),
      { p: (() => { const p = new Path2D(); p.moveTo(9, -26); p.quadraticCurveTo(9, -16, 14, -9); return p; })(), traco: 3, cor: '#0d1226', plano: true }, fenda(1, -37, 21, 11, 4)]); }
  else if (d.cabeca === 'leao') { const juba = (n, r0, r1, c2, f) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + f, x = -7, y = -27, q = (an, r) => [x + Math.cos(an) * r, y + Math.sin(an) * r]; return { p: poli(2.5, ...q(a - .3, r0), ...q(a - .24, r1 * .78), ...q(a, r1), ...q(a + .24, r1 * .78), ...q(a + .3, r0)), cor: c2, raio: 5, metal: .6, gasto: .5 }; });
    S.cabeca = assa(-60, -82, 108, 110, [pescoco, ...juba(13, 14, 49, tom(cor2, -.25), .2), ...juba(12, 12, 39, cor2, 0), { p: circ(-12, -50, 8), cor, raio: 6 }, { p: poli(9, -20, -8, 12, -4, 25, -18, 22, -41, 5, -50, -15, -46, -24, -28), cor, raio: 14 }, { p: circ(6, -49, 7.5), cor, raio: 5 }, { p: circ(7, -48, 3.8), cor: cor2, raio: 2 },
      { p: poli(4, 8, -42, 20, -40, 30, -23, 20, -21), cor: tom(cor, .14), raio: 5 }, { p: poli(5, 5, -21, 22, -24, 36, -18, 36, -8, 25, 0, 6, -2), cor: '#f0dfb8', raio: 7, metal: .3 }, { p: poli(2, 25, -26, 38, -22, 36, -15, 29, -16), cor: '#15171c', raio: 3 }, fenda(13, -9, 22, 2), { p: poli(.6, 25, -8, 30, -8, 28, 1), cor: '#f4f6f8', raio: 1.5, metal: .9 }, { p: poli(4, 10, -1, 25, -1, 21, 9, 13, 8), cor: cor2, raio: 4 }, fenda(1, -37, 20, 11, 4)]); }
  else if (d.cabeca === 'gorila') S.cabeca = assa(-38, -76, 80, 84, [{ p: ret(-16, -14, 34, 20, 6), cor: FERRO, raio: 8, metal: .9 }, { p: poli(11, -27, -4, 14, -2, 25, -22, 20, -47, 0, -67, -19, -58, -30, -30), cor, raio: 17 }, { p: poli(3, -6, -66, 3, -67, 14, -50, 7, -47), cor: cor2, raio: 4, metal: .8 }, { p: circ(-16, -27, 7), cor: cor2, raio: 5, metal: .7 }, { p: circ(-16, -27, 3), cor: '#15171c', plano: true },
    { p: poli(5, -3, -40, 24, -42, 27, -24, 2, -22), cor: '#15171c', raio: 4 }, { p: poli(4, -7, -46, 24, -48, 32, -41, 29, -35, -6, -36), cor: tom(cor, .1), raio: 6 },
    { p: poli(8, 0, -23, 26, -25, 37, -13, 31, 1, 8, 3, -2, -7), cor: cor2, raio: 10, metal: .6 }, { p: circ(24, -19, 2.4), cor: '#15171c', plano: true }, { p: circ(32, -17, 2.4), cor: '#15171c', plano: true }, fenda(8, -7, 27, 2.2), { p: ret(11, -6, 4, 5, 1), cor: '#f4f6f8', raio: 1.5, metal: .9 }, { p: ret(27, -6, 4, 5, 1), cor: '#f4f6f8', raio: 1.5, metal: .9 }]);
  else S.cabeca = assa(-50, -80, 100, 88, [...[-1, 1].map(s => { const p = new Path2D(); p.moveTo(s * 17, -32); p.quadraticCurveTo(s * 45, -38, s * 37, -72); p.quadraticCurveTo(s * 28, -50, s * 8, -48); p.closePath(); return { p, cor: '#cfc6b0', raio: 7, metal: .5, gasto: .7 }; }), pescoco, { p: poli(5, -20, -3, 21, -3, 31, -28, 22, -51, -22, -51, -29, -28), cor, raio: 10 }, { p: poli(3, -14, -49, 17, -49, 12, -37, -8, -37), cor: cor2, raio: 4 }, fenda(-2, -30, 27, 11, 3), ...[0, 1, 2, 3, 4].map(i => fenda(-6 + i * 5.6, -15, 3, 9, 1))]);
  // --- rabo: gomos encaixados um no outro ---
  if (d.rabo) { const gomo = (c1, r) => assa(-9, -6, 18, 26, [{ p: ret(-r, -3, r * 2, 18, r), cor: c1, raio: r, metal: .5 }]);
    S.rabo = Array.from({ length: 7 }, (_, i) => d.rabo === 'leao' ? (i < 6 ? gomo(cor, 4) : assa(-13, -6, 26, 38, [{ p: poli(3, -4, -3, 4, -3, 10, 12, 0, 29, -10, 12), cor: cor2, raio: 6, metal: .5 }])) : gomo(i === 6 ? cor2 : i > 2 && i % 2 ? d.pintas || cor2 : cor, 5.5 - i * .25)); }
  return (CONJUNTOS[d.id] = S);
}
// posição do olho em cada cabeça: x, y, largura, altura
const OLHOS = { cabine: [5, -30, 15, 7], antena: [4, -29, 17, 7], viseira: [2, -26, 18, 6], cupula: [5, -34, 10, 10], chifres: [5, -28, 17, 6], guepardo: [6, -35, 14, 7], gorila: [8, -33, 15, 6], leao: [6, -35, 13, 7] };

function mao(c, d, tempo, v) {
  carimba(c, conjunto(d).mao, v);
  if (d.mao === 'serra') { c.save(); c.translate(0, 13); c.rotate(tempo * .3); carimba(c, lamina(18), v); c.restore(); }
}
function cabeca(c, d, r, v) {
  carimba(c, conjunto(d).cabeca, v);
  if (r.estado === 'ko' || v === 'b') return;
  const [x, y, w, h] = OLHOS[d.cabeca] || OLHOS.antena, pisca = r.tempo % 210 < 6 ? .15 : 1, bravo = r.estado === 'especial' ? 1.7 : 1;
  c.fillStyle = d.olho; caixa(c, x, y + h * (1 - pisca) / 2, w, h * pisca, Math.min(h * pisca / 2, 3.5)); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; caixa(c, x + w * .3, y + h * .3, w * .45, h * .35 * pisca, 1); c.fill();
  brilha(c, x + w / 2, y + h / 2, 30 * bravo, d.olho, .75 * pisca);
  if (d.cabeca === 'cabine') { const on = Math.sin(r.tempo * .15) > 0; caixa(c, -18, -61, 13, 10, 4); c.fillStyle = on ? '#ffa03a' : '#7a4416'; c.fill(); if (on) brilha(c, -11, -57, 26, '#ff8a2a', .8); }
  if (d.cabeca === 'antena') { c.beginPath(); c.arc(-14, -66, 5, 0, TAU); c.fillStyle = d.olho; c.fill(); brilha(c, -14, -66, 18 + Math.sin(r.tempo * .3) * 5, d.olho, .9); }
}
function tronco(c, d, r, v) {
  carimba(c, conjunto(d).tronco, v); if (v === 'b') return;
  const vivo = r.estado !== 'ko';
  if (d.corpo === 'cunha') for (let i = 0; i < 4; i++) { const on = vivo && r.energia > i * 25 + 5; c.fillStyle = on ? d.olho : '#2b3038'; c.fillRect(-5.5, -35 - i * 7.8, 11, 5.6); if (on) brilha(c, 0, -32 - i * 7.8, 13, d.olho, .4); }
  if (d.corpo === 'felino' && vivo) { c.beginPath(); c.arc(5, -60, 5, 0, TAU); c.fillStyle = d.olho; c.fill(); brilha(c, 5, -60, 22 + Math.sin(r.tempo * .12) * 4, d.olho, .7); }
  if (d.corpo === 'nucleo' && vivo) { const p = 11 + Math.sin(r.tempo * .1) * 1.5; c.beginPath(); c.arc(0, -44, p, 0, TAU); c.fillStyle = d.olho; c.fill(); c.beginPath(); c.arc(-1, -45, p * .5, 0, TAU); c.fillStyle = '#fff'; c.fill(); brilha(c, 0, -44, 38 + p, d.olho, .7); }
}
function caixa(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

const COXA = 42, CANELA = 42, BRACO = 36;
function alturaQuadril(p) {
  const f = k => COXA * Math.cos(k[0]) + CANELA * Math.cos(k[0] + k[1]);
  return Math.max(f(p.pf), f(p.pt)) + 12;
}
// onde está a ponta de um braço ou perna (para o rastro dos golpes)
function ponta(r, membro) {
  const p = r.pose, e = r.def.escala, k = p[membro], perna = membro[0] === 'p', eb = r.def.bracos || 1, L1 = perna ? COXA : BRACO * eb, L2 = perna ? CANELA + 8 : (BRACO + 16) * eb, a = k[0], b = k[0] + k[1];
  let x = (membro === 'bf' ? -16 : membro === 'bt' ? 20 : membro === 'pf' ? -7 : 7) + Math.sin(a) * L1 + Math.sin(b) * L2, y = (perna ? 0 : -66) + Math.cos(a) * L1 + Math.cos(b) * L2;
  if (!perna) { const s = Math.sin(p.tronco), q = Math.cos(p.tronco); [x, y] = [x * q - y * s, x * s + y * q]; }
  return [r.x + x * r.lado * e, r.y + (y - alturaQuadril(p)) * e];
}
// r precisa de: def, pose, lado (1 ou -1), giro, tempo, energia, estado, branco, semCabeca, semBraco
function desenhaRobo(c, r) {
  const d = r.def, p = r.pose, S = conjunto(d), v = r.branco > 1 ? 'b' : 'n', ve = v === 'b' ? 'b' : 'e';
  c.save();
  c.scale(r.lado * d.escala, d.escala);
  const deitado = Math.min(1, Math.abs(r.giro) / (Math.PI / 2));
  c.translate(0, -misto(alturaQuadril(p), 34, deitado));
  c.rotate(r.giro);

  const perna = (k, esc) => {
    const q = esc ? ve : v;
    c.save(); c.translate(esc ? 8 : -8, 0); c.rotate(-k[0]); carimba(c, S.coxa, q);
    c.translate(0, COXA); c.rotate(-k[1]);
    c.save(); c.translate(0, CANELA); c.rotate((k[0] + k[1]) * (r.noAr ? .3 : 1)); carimba(c, S.pe, q); c.restore();
    carimba(c, S.canela, q); c.restore();
  };
  const braco = (k, esc) => {
    const q = esc ? ve : v;
    c.save(); c.translate(esc ? 20 : -17, -66); c.rotate(-k[0]); if (d.bracos) c.scale(d.bracos, d.bracos); carimba(c, S.braco, q);
    c.translate(0, BRACO); c.rotate(-k[1]);
    c.save(); c.translate(0, BRACO); mao(c, d, r.estado === 'ko' ? 0 : r.tempo, q); c.restore(); carimba(c, S.ante, q); c.restore();
    c.save(); c.translate(esc ? 20 : -17, -67); c.rotate(-k[0] * .25); if (esc) c.scale(.85, .85); carimba(c, S.ombro, q); c.restore();
  };
  if (S.rabo) { c.save(); c.translate(-12, -6); c.rotate(p.tronco * .6 + 1.25); S.rabo.forEach((g, i) => { carimba(c, g, v); c.translate(0, 13); c.rotate((i < 3 ? .1 : .34) + Math.sin(r.tempo * .07 - i * .6) * .09); }); c.restore(); }
  c.save(); c.rotate(p.tronco); if (!r.semBraco) braco(p.bt, true); c.restore();
  perna(p.pt, true); perna(p.pf, false);
  c.save(); c.rotate(p.tronco);
  if (!r.semCabeca) { c.save(); c.translate(2, -80); c.rotate(p.cab); cabeca(c, d, r, v); c.restore(); }
  tronco(c, d, r, v); braco(p.bf, false);
  c.restore();
  c.restore();
}

// ---------- EFEITOS ----------
let particulas = [];
const novaP = (tipo, x, y, vx, vy, vida, extra) => particulas.push({ tipo, x, y, vx, vy, vida, max: vida, ...extra });
function faiscas(x, y, n, cor, forca = 1) {
  for (let i = 0; i < n; i++) { const a = sorte(0, TAU), v = sorte(2, 13) * forca; novaP('faisca', x, y, Math.cos(a) * v, Math.sin(a) * v - 3, sorte(16, 40) | 0, { cor }); }
}
function impacto(x, y, tam, cor) {
  novaP('impacto', x, y, 0, 0, 10, { tam, cor, giro: sorte(0, TAU) });
  novaP('anel', x, y, 0, 0, 16, { tam: tam * 1.7, cor });
}
function fumaca(x, y, cor = '#5b6068') { novaP('fumaca', x, y, sorte(-.6, .6), sorte(-2.2, -1), 56, { tam: sorte(8, 16), cor }); }
function poeira(x, n = 6) { for (let i = 0; i < n; i++) novaP('fumaca', x + sorte(-22, 22), -5, sorte(-3.5, 3.5), sorte(-1, 0), 30, { tam: sorte(7, 15), cor: '#c9b79c' }); }
function porcas(x, y, n) { for (let i = 0; i < n; i++) novaP('porca', x, y, sorte(-8, 8), sorte(-13, -4), 90, { tam: sorte(4, 8), giro: 0, vg: sorte(-.4, .4), qual: i % 3 }); }

function atualizaParticulas() {
  for (const p of particulas) {
    p.vida--; p.x += p.vx; p.y += p.vy;
    if (p.tipo === 'faisca') { p.vy += .5; p.vx *= .96; if (p.y > -2 && p.vy > 0) { p.y = -2; p.vy *= -.45; } }
    if (p.tipo === 'fumaca') { p.tam += .6; p.vx *= .95; }
    if (p.tipo === 'porca') { p.vy += .7; p.giro += p.vg; if (p.y > -4) { p.y = -4; p.vy *= -.5; p.vx *= .7; p.vg *= .6; } }
  }
  particulas = particulas.filter(p => p.vida > 0).slice(-240);
}
let SUCATA; const cacheFumo = {};
function fumo(cor) {
  if (cacheFumo[cor]) return cacheFumo[cor];
  const i = telinha(96, 96), c = i.getContext('2d'); // vários tufos macios formam uma nuvem irregular
  for (let k = 0; k < 9; k++) { const a = k * 2.4, d = k ? 14 : 0, x = 48 + Math.cos(a) * d, y = 48 + Math.sin(a) * d, g = c.createRadialGradient(x, y - 4, 0, x, y, 30); g.addColorStop(0, tom(cor, k % 3 ? .1 : -.15) + '66'); g.addColorStop(1, cor + '00'); c.fillStyle = g; c.fillRect(0, 0, 96, 96); }
  return (cacheFumo[cor] = i);
}
function desenhaParticulas(c) {
  SUCATA ||= [
    assa(-10, -10, 20, 20, [{ p: poli(.5, 8, 0, 4, 7, -4, 7, -8, 0, -4, -7, 4, -7), cor: '#b4bac2', raio: 3, metal: 1 }, { p: circ(0, 0, 3.4), cor: '#15171c', plano: true }]),
    assa(-10, -10, 20, 20, [{ p: ret(-2.5, -4, 5, 12, 1), cor: '#9aa1aa', raio: 2.5, metal: 1 }, { p: ret(-6, -8, 12, 5, 1.5), cor: '#b4bac2', raio: 2.5, metal: 1 }]),
    assa(-10, -10, 20, 20, [{ p: poli(1, -8, -3, 5, -7, 8, 4, -4, 7), cor: '#8a6a4a', raio: 2, metal: .6, gasto: 1 }]),
  ];
  for (const p of particulas) {
    const t = p.vida / p.max;
    if (p.tipo === 'fumaca') { c.globalAlpha = t * .6; c.drawImage(fumo(p.cor), p.x - p.tam * 1.6, p.y - p.tam * 1.6, p.tam * 3.2, p.tam * 3.2); }
    else if (p.tipo === 'porca') { c.globalAlpha = Math.min(1, t * 3); c.save(); c.translate(p.x, p.y); c.rotate(p.giro); c.scale(p.tam / 7, p.tam / 7); carimba(c, SUCATA[p.qual || 0]); c.restore(); }
  }
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const p of particulas) {
    const t = p.vida / p.max;
    if (p.tipo === 'faisca') {
      c.globalAlpha = Math.min(1, t * 1.5); c.strokeStyle = p.cor; c.lineWidth = 3.6 * t + .6;
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 1.4 * t; c.stroke(); c.globalAlpha *= .5; c.drawImage(halo(p.cor), p.x - 11, p.y - 11, 22, 22);
    } else if (p.tipo === 'anel') {
      const s = p.tam * (1 - t * t); c.globalAlpha = t * .8; c.strokeStyle = p.cor; c.lineWidth = 9 * t; c.beginPath(); c.ellipse(p.x, p.y, s, s * .82, 0, 0, TAU); c.stroke();
    } else if (p.tipo === 'impacto') {
      const s = p.tam * (1.5 - t * .6); c.globalAlpha = Math.min(1, t * 1.4); c.drawImage(halo(p.cor), p.x - s * 2.2, p.y - s * 2.2, s * 4.4, s * 4.4);
      c.save(); c.translate(p.x, p.y); c.rotate(p.giro); c.fillStyle = '#fff6dc';
      c.beginPath(); for (let i = 0; i < 18; i++) { const rr = (i & 1 ? .2 : 1) * s * (i % 4 ? .75 : 1.25); c.lineTo(Math.cos(i * TAU / 18) * rr, Math.sin(i * TAU / 18) * rr); } c.closePath(); c.fill(); c.restore();
    }
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
// rastro de luz que segue o punho ou o pé durante o golpe
function desenhaRastro(c, pts, cor) {
  if (!pts || pts.length < 2) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round';
  for (const [cr, larg, a] of [[cor, 30, .28], [cor, 16, .4], ['#ffffff', 5, .6]]) for (let i = 1; i < pts.length; i++) { const f = i / pts.length; c.globalAlpha = a * f; c.strokeStyle = cr; c.lineWidth = larg * f; c.beginPath(); c.moveTo(...pts[i - 1]); c.lineTo(...pts[i]); c.stroke(); }
  c.restore();
}
