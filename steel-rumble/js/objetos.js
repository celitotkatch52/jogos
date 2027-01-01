// ============================================================
//  OBJETOS — coisas da arena que quebram no meio da luta.
//
//  vida     quantas pancadas aguenta
//  largura  e altura: tamanho para esbarrar
//  Para mudar o que tem em cada arena, mexa em OBJETOS_DA_ARENA:
//  cada linha é uma arena, e cada item é [tipo, posição, cor].
//  Posição: 0 é o meio da arena, -600 e 600 são as paredes.
// ============================================================
const TIPOS_DE_OBJETO = {
  caixa:  { vida: 1, largura: 72,  altura: 72,  som: 'madeira' },
  tambor: { vida: 2, largura: 54,  altura: 80,  som: 'lata' },
  carro:  { vida: 6, largura: 250, altura: 110, som: 'lata' },
};
const OBJETOS_DA_ARENA = [
  [['tambor', -275, '#2f7f9e'], ['caixa', -350], ['tambor', -430, '#b8452b'], ['carro', 385, '#3f9488']],
  [['caixa', -270], ['caixa', -352], ['tambor', 280, '#4f7d3a'], ['caixa', 356], ['caixa', 436]],
  [['tambor', 275, '#c9a227'], ['tambor', 338, '#b8452b'], ['caixa', 420], ['carro', -385, '#8d99a6']],
  [['caixa', -272], ['tambor', -345, '#c9a227'], ['caixa', -425], ['carro', 385, '#c24a35']],
];

// ---------- peças ----------
const MADEIRA = '#b98548', PECAS_OBJ = {};
function pecasObjeto(tipo, cor) {
  const k = tipo + (cor || ''); if (PECAS_OBJ[k]) return PECAS_OBJ[k];
  const S = {}, vidro = p => ({ p, cor: '#9fc4cf', raio: 3, metal: .8, gasto: 0 });
  if (tipo === 'caixa') {
    const tabua = (x, y, w, h, t) => ({ p: ret(x, y, w, h, 2), cor: tom(MADEIRA, t), raio: 3, metal: 0, gasto: .25 });
    S.inteiro = assa(-40, -78, 80, 82, [{ p: ret(-35, -71, 70, 70, 3), cor: '#4a3018', raio: 3, metal: 0 }, ...[0, 1, 2, 3].map(i => tabua(-33, -69 + i * 17, 66, 15, i % 2 ? -.1 : .05)), { p: poli(1, -33, -12, -20, -3, 33, -58, 20, -68), cor: tom(MADEIRA, -.18), raio: 3, metal: 0 }, tabua(-36, -72, 13, 72, .12), tabua(23, -72, 13, 72, .12), tabua(-36, -73, 72, 12, .16), tabua(-36, -12, 72, 12, .1), ...parafusos(-29, -67, 29, -67, -29, -6, 29, -6)]);
    S.cacos = [assa(-38, -8, 76, 16, [tabua(-35, -6, 70, 12, .1)]), assa(-26, -8, 52, 16, [{ p: poli(1, -22, -6, 18, -6, 24, 0, 14, 6, -22, 6), cor: MADEIRA, raio: 3, metal: 0 }]), assa(-16, -8, 32, 16, [{ p: poli(1, -12, -5, 14, -3, 6, 6, -14, 4), cor: tom(MADEIRA, -.15), raio: 2, metal: 0 }])];
  } else if (tipo === 'tambor') {
    const t = ret(-26, -79, 52, 78, 7), faixas = [{ p: ret(-28, -80, 56, 7, 3), cor: tom(cor, -.1), raio: 3, metal: .7 }, { p: ret(-28, -55, 56, 6, 3), cor: tom(cor, .1), raio: 3, metal: .6 }, { p: ret(-28, -30, 56, 6, 3), cor: tom(cor, .1), raio: 3, metal: .6 }, { p: ret(-28, -7, 56, 7, 3), cor: tom(cor, -.1), raio: 3, metal: .7 }];
    S.inteiro = assa(-32, -86, 64, 90, [{ p: t, cor, raio: 24, metal: .5, gasto: .8 }, ...faixas]);
    S.amassado = assa(-36, -80, 72, 84, [{ p: poli(6, -24, -74, 20, -68, 27, -46, 15, -34, 27, -14, 25, -1, -25, -1, -28, -24, -19, -42, -29, -56), cor, raio: 14, metal: .5, gasto: 1 }, { p: poli(2, -27, -76, 22, -70, 22, -63, -27, -69), cor: tom(cor, -.1), raio: 3, metal: .7 }, { p: ret(-27, -7, 54, 7, 3), cor: tom(cor, -.1), raio: 3, metal: .7 }, { p: poli(2, -12, -52, 6, -46, -2, -30, -14, -36), cor: '#1b1d22', plano: true }]);
    S.cacos = [assa(-30, -10, 60, 22, [{ p: poli(5, -26, 4, -14, -7, 14, -7, 26, 5, 12, 2, -12, 2), cor, raio: 5, metal: .5, gasto: 1 }]), assa(-28, -14, 56, 28, [{ p: (() => { const p = new Path2D(); p.ellipse(0, 0, 24, 10, 0, 0, TAU); return p; })(), cor: tom(cor, -.1), raio: 5, metal: .7 }]), assa(-18, -14, 36, 28, [{ p: poli(3, -14, -9, 12, -11, 15, 8, -8, 10), cor, raio: 5, metal: .5, gasto: 1 }])];
  } else {
    const roda = assa(-24, -24, 48, 48, [{ p: circ(0, 0, 21), cor: BORRACHA, raio: 7, metal: .1 }, { p: circ(0, 0, 12), cor: ACO, raio: 5, metal: 1, gasto: .8 }, { p: circ(0, 0, 4), cor: FERRO, raio: 3, metal: 1 }]);
    const quadro = (() => { const p = new Path2D(); p.moveTo(-62, -56); p.lineTo(-42, -91); p.lineTo(13, -91); p.lineTo(40, -56); p.moveTo(-9, -91); p.lineTo(-9, -56); return p; })();
    Object.assign(S, {
      roda,
      chassi: assa(-112, -76, 224, 72, [{ p: poli(4, -40, -30, -46, -66, -33, -68, -26, -40, -8, -40, -8, -30), cor: '#5a4034', raio: 6, metal: 0 }, { p: poli(4, 4, -30, -2, -62, 10, -64, 15, -40, 30, -40, 30, -30), cor: '#5a4034', raio: 6, metal: 0 }, { p: ret(48, -50, 38, 24, 4), cor: FERRO, raio: 5, metal: .9 }, { p: ret(54, -56, 9, 9, 2), cor: ACO, raio: 3, metal: 1 }, { p: ret(69, -56, 9, 9, 2), cor: ACO, raio: 3, metal: 1 }, { p: ret(-102, -33, 204, 13, 4), cor: '#54392c', raio: 5, metal: .5, gasto: 1 }]),
      teto: assa(-70, -98, 118, 48, [{ p: quadro, traco: 7, cor, raio: 3.5, metal: .4, gasto: 1 }]),
      vidro: assa(-66, -94, 110, 42, [vidro(poli(2, -54, -57, -38, -87, -13, -87, -13, -57)), vidro(poli(2, -5, -57, -5, -87, 11, -87, 32, -57))]),
      traseira: assa(-114, -64, 76, 50, [{ p: poli(7, -106, -50, -62, -58, -46, -57, -44, -20, -100, -20, -109, -30), cor, raio: 9, metal: .4, gasto: 1 }, { p: ret(-108, -46, 7, 11, 2), cor: '#c8302a', raio: 2, metal: .2 }, { p: poli(3, -98, -28, -84, -34, -76, -24, -90, -21), cor: '#8a4a26', plano: true, gasto: 1 }]),
      capo: assa(30, -66, 84, 52, [{ p: poli(7, 36, -57, 88, -51, 106, -42, 108, -22, 36, -20), cor, raio: 9, metal: .4, gasto: 1 }, { p: poli(3, 48, -52, 72, -49, 64, -43, 50, -44), cor: '#8a4a26', plano: true, gasto: 1 }, { p: circ(99, -36, 6.5), cor: '#f4e6b0', raio: 4, metal: .5, gasto: 0 }]),
      porta: assa(-54, -64, 98, 50, [{ p: poli(5, -48, -58, 37, -58, 38, -20, -45, -20), cor: tom(cor, -.07), raio: 8, metal: .4, gasto: 1 }, { p: ret(-38, -48, 13, 4, 2), cor: ACO, raio: 2, metal: 1 }, fenda(-9, -56, 2, 34, 1)]),
      para: assa(88, -36, 32, 24, [{ p: ret(92, -31, 22, 12, 4), cor: '#b9c0c8', raio: 5, metal: 1, gasto: .7 }]),
    });
  }
  return (PECAS_OBJ[k] = S);
}
const PERDE_DO_CARRO = ['para', 'vidro', 'porta', 'roda', 'capo']; // ordem em que as peças voam

function criaObjetos(arena) {
  return (OBJETOS_DA_ARENA[arena] || []).map(([tipo, x, cor]) => ({ ...TIPOS_DE_OBJETO[tipo], tipo, x, cor, max: TIPOS_DE_OBJETO[tipo].vida, espera: 0, treme: 0, lado: x > 0 ? -1 : 1 }));
}
// pedaços que voam: só enfeite, por isso aqui pode ter sorteio
function soltaCaco(luta, img, x, y, dir, e = 1) { luta.cacos.push({ img, x, y, vx: dir * sorte(1, 8) + sorte(-3, 3), vy: sorte(-15, -6), giro: sorte(-1, 1), vg: sorte(-.28, .28), e, vida: 240 }); if (luta.cacos.length > 40) luta.cacos.shift(); }
function estragosDoObjeto(luta, o, antes, dir) {
  const S = pecasObjeto(o.tipo, o.cor), y = -o.altura * .55; o.treme = 12;
  if (o.tipo === 'carro') {
    for (let i = o.max - antes; i < o.max - Math.max(0, o.vida) && i < PERDE_DO_CARRO.length; i++) {
      const n = PERDE_DO_CARRO[i];
      if (n === 'vidro') for (let k = 0; k < 14; k++) novaP('faisca', o.x + sorte(-50, 40), -95, sorte(-6, 6), sorte(-8, -1), 34, { cor: '#bfeaf5' });
      else soltaCaco(luta, S[n], o.x, n === 'roda' ? -25 : 0, dir, 1.2);
    }
    if (o.vida <= 0) { soltaCaco(luta, S.teto, o.x, 0, dir, 1.2); soltaCaco(luta, S.traseira, o.x, 0, -dir, 1.2); for (let i = 0; i < 8; i++) fumaca(o.x + sorte(-80, 80), sorte(-60, -10)); porcas(o.x, -50, 14); }
  } else if (o.vida <= 0) for (let i = 0; i < 6; i++) soltaCaco(luta, S.cacos[i % 3], o.x + sorte(-20, 20), sorte(-o.altura, -10), dir);
  faiscas(o.x, y, o.tipo === 'caixa' ? 5 : 14, o.tipo === 'caixa' ? '#e8b878' : '#ffd070', .8); poeira(o.x, o.vida <= 0 ? 10 : 3);
}
function andaCacos(luta) {
  for (const p of luta.cacos) { p.vida--; p.vy += .7; p.x += p.vx; p.y += p.vy; p.giro += p.vg; if (p.y > -6) { p.y = -6; p.vy *= -.35; p.vx *= .7; p.vg *= .5; } }
  luta.cacos = luta.cacos.filter(p => p.vida > 0);
}
function desenhaObjetos(c, luta) {
  for (const o of luta.objetos) {
    const S = pecasObjeto(o.tipo, o.cor), w = o.largura * .75, t = o.treme > 0 ? Math.sin(o.treme * 2.2) * o.treme * .5 : 0;
    if (o.vida <= 0 && o.tipo !== 'carro') continue;
    c.drawImage(halo('#000000'), o.x - w, -20, w * 2, 34);
    c.save(); c.translate(o.x + t, -5);
    if (o.tipo !== 'carro') { carimba(c, S.amassado && o.vida < o.max ? S.amassado : S.inteiro); c.restore(); continue; }
    c.scale(o.lado * 1.2, 1.2); const foi = o.max - o.vida, tem = n => o.vida > 0 && PERDE_DO_CARRO.indexOf(n) >= foi;
    if (!tem('roda')) { c.translate(0, 6); c.rotate(.07); }
    carimba(c, S.chassi);
    if (o.vida > 0) { if (tem('vidro')) carimba(c, S.vidro); carimba(c, S.teto); carimba(c, S.traseira); }
    for (const n of ['capo', 'porta', 'para']) if (tem(n)) carimba(c, S[n]);
    c.save(); c.translate(-66, -20); carimba(c, S.roda); c.restore(); if (tem('roda')) { c.save(); c.translate(68, -20); carimba(c, S.roda); c.restore(); }
    c.restore();
    if (o.vida <= 2 && luta.tempo % (o.vida > 0 ? 16 : 24) === 0) fumaca(o.x + o.lado * 80, -60);
  }
}
function desenhaCacos(c, luta) { for (const p of luta.cacos) { c.save(); c.globalAlpha = Math.min(1, p.vida / 40); c.translate(p.x, p.y); c.rotate(p.giro); c.scale(p.e, p.e); const i = p.img; carimba(c, i, 'n'); c.restore(); } }
