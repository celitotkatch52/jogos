// ============================================================
//  METAL — transforma formas simples em peças de metal com volume.
//  Cada peça é "assada" uma vez (luz calculada ponto a ponto) e
//  depois só é carimbada na tela, por isso o jogo continua leve.
// ============================================================
const ESCALA_PECA = 2.2;

// ---------- formas ----------
const ret = (x, y, w, h, r = 3) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const circ = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
// polígono com cantos arredondados: poli(4, x,y, x,y, ...)
function poli(r, ...v) {
  const p = new Path2D(), n = v.length / 2, X = i => v[(i % n) * 2], Y = i => v[(i % n) * 2 + 1];
  p.moveTo((X(0) + X(n - 1)) / 2, (Y(0) + Y(n - 1)) / 2);
  for (let i = 0; i < n; i++) p.arcTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2, r), p.lineTo((X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
  p.closePath(); return p;
}
function telinha(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

// ---------- textura de desgaste: manchas + riscos ----------
const TEX = 256, texMancha = new Float32Array(TEX * TEX), texRisco = new Float32Array(TEX * TEX);
{
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [n, peso] of [[8, .5], [16, .27], [32, .15], [64, .08]]) {
    const g = Array.from({ length: n * n }, rnd), k = n / TEX;
    for (let y = 0; y < TEX; y++) for (let x = 0; x < TEX; x++) {
      const fx = x * k, fy = y * k, x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
      const q = (i, j) => g[((y0 + j) % n) * n + (x0 + i) % n];
      texMancha[y * TEX + x] += peso * ((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b);
    }
  }
  for (let i = 0; i < 90; i++) {
    let x = rnd() * TEX, y = rnd() * TEX; const a = rnd() * 6.28, L = 6 + rnd() * 34, f = .25 + rnd() * .75;
    for (let j = 0; j < L; j++) { texRisco[(((y | 0) + TEX) % TEX) * TEX + (((x | 0) + TEX) % TEX)] = f * (1 - j / L); x += Math.cos(a); y += Math.sin(a); }
  }
}

// distância (em pontos) de cada ponto até a borda da forma
function distancias(dentro, w, h) {
  const INF = 1e9, d = new Float32Array(w * h), n = Math.max(w, h) + 2, f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
  const linha = (tam, le, poe) => {
    let k = 0; const N = tam + 2; f[0] = 0; f[N - 1] = 0; for (let i = 0; i < tam; i++) f[i + 1] = le(i);
    v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < N; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0; for (let q = 1; q <= tam; q++) { while (z[k + 1] < q) k++; poe(q - 1, (q - v[k]) * (q - v[k]) + f[v[k]]); }
  };
  for (let x = 0; x < w; x++) linha(h, y => dentro[(y * w + x) * 4 + 3] > 127 ? 1e6 : 0, (y, val) => { d[y * w + x] = val; });
  for (let y = 0; y < h; y++) { const ln = d.slice(y * w, y * w + w); linha(w, x => ln[x], (x, val) => { d[y * w + x] = val; }); }
  for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]);
  return d;
}

const rascunho = telinha(8, 8), rx = rascunho.getContext('2d', { willReadFrequently: true });
/* Assa uma peça. Área em unidades do jogo: x, y, w, h.
   formas: [{ p: Path2D, cor, raio: arredondamento, metal: 0 tinta..1 aço, gasto: 0..1, traco: largura da linha, plano: sem volume }] */
function assa(x, y, w, h, formas, esc = ESCALA_PECA) {
  const LW = Math.ceil(w * esc), LH = Math.ceil(h * esc), img = telinha(LW, LH), c = img.getContext('2d');
  c.lineJoin = c.lineCap = 'round';
  formas.forEach((f, idx) => {
    if (rascunho.width < LW || rascunho.height < LH) { rascunho.width = Math.max(LW, rascunho.width); rascunho.height = Math.max(LH, rascunho.height); }
    rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, LW, LH); rx.setTransform(esc, 0, 0, esc, -x * esc, -y * esc);
    rx.lineJoin = rx.lineCap = 'round'; rx.fillStyle = rx.strokeStyle = '#fff';
    if (f.traco) { rx.lineWidth = f.traco; rx.stroke(f.p); } else rx.fill(f.p);
    if (f.dentro) { rx.globalCompositeOperation = 'destination-in'; rx.fill(f.dentro); rx.globalCompositeOperation = 'source-over'; }
    // só trabalha no retângulo que a forma ocupa
    const tudo = rx.getImageData(0, 0, LW, LH).data; let ax = LW, ay = LH, bx = -1, by = -1;
    for (let yy = 0, i = 3; yy < LH; yy++) for (let xx = 0; xx < LW; xx++, i += 4) if (tudo[i]) { if (xx < ax) ax = xx; if (xx > bx) bx = xx; if (yy < ay) ay = yy; by = yy; }
    if (bx < 0) return;
    const W = bx - ax + 1, H = by - ay + 1, im = rx.getImageData(ax, ay, W, H), px = im.data, num = parseInt(f.cor.slice(1), 16), R0 = num >> 16, G0 = (num >> 8) & 255, B0 = num & 255;
    const metal = f.metal ?? .25, gasto = f.gasto ?? .55, R = (f.raio ?? 5) * esc, sem = (idx * 53 + (x * 7 | 0)) & 255; // & 255: nunca fica negativo
    const dist = distancias(px, W, H); let alt = new Float32Array(W * H);
    for (let i = 0; i < alt.length; i++) { const d = Math.max(0, dist[i] - .5); alt[i] = f.plano ? 0 : d >= R ? R : Math.sqrt(R * R - (R - d) * (R - d)); }
    if (!f.plano) for (let v = 0; v < 2; v++) { const b = new Float32Array(alt); for (let yy = 1; yy < H - 1; yy++) for (let i = yy * W + 1, e = i + W - 2; i < e; i++) b[i] = (alt[i] * 4 + (alt[i - 1] + alt[i + 1] + alt[i - W] + alt[i + W]) * 2 + alt[i - W - 1] + alt[i - W + 1] + alt[i + W - 1] + alt[i + W + 1]) / 16; alt = b; }
    const topo = 0, fundo = H;
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
      const i = yy * W + xx, o = i * 4; if (!px[o + 3]) continue;
      const gx = xx && xx < W - 1 ? (alt[i + 1] - alt[i - 1]) * .5 : 0, gy = yy && yy < H - 1 ? (alt[i + W] - alt[i - W]) * .5 : 0;
      const nz = 1 / Math.sqrt(1 + gx * gx + gy * gy), nx = -gx * nz, ny = -gy * nz;
      const t = ((yy + ay + sem) % TEX) * TEX + (xx + ax + sem * 3) % TEX, mancha = texMancha[t], risco = texRisco[t];
      const dif = Math.max(0, nx * -.38 + ny * -.68 + nz * .63), meia = Math.max(0, nx * -.21 + ny * -.376 + nz * .903), contra = Math.max(0, nx * .86 + ny * .2 + nz * .1);
      const ry = 2 * nz * ny, amb = ry < 0 ? .5 + .62 * Math.min(1, -ry * 1.25) : Math.max(.12, .5 - ry * 2.6) + Math.max(0, ry - .5) * .5;
      const queda = 1.16 - .4 * (yy - topo) / Math.max(1, fundo - topo);
      let r = R0, g = G0, b = B0, m = metal;
      // tinta descascada nas quinas e riscos mostrando o aço
      const casca = gasto * Math.max(0, 1 - dist[i] / (3.2 * esc)) * Math.max(0, mancha - .47) * 9 + risco * gasto * .75;
      if (casca > .12) { const k = Math.min(1, casca); r += (168 - r) * k; g += (170 - g) * k; b += (174 - b) * k; m += (1 - m) * k; }
      const suja = 1 - gasto * .42 * Math.max(0, .55 - mancha) * 2.2, luz = ((.36 + .9 * dif) * (1 - m * .55) + amb * m * .78) * queda * suja;
      const esp = Math.pow(meia, 46) * (.32 + m * .5) + Math.pow(contra, 3) * .3, quina = dist[i] < 1.6 && !f.plano ? .62 : 1;
      px[o] = (r * luz + 255 * esp * .95) * quina; px[o + 1] = (g * luz + 246 * esp) * quina; px[o + 2] = (b * luz + 236 * esp * 1.05) * quina;
    }
    rx.setTransform(1, 0, 0, 1, 0, 0); rx.putImageData(im, ax, ay);
    // contorno escuro e sombra de contato sobre as peças de baixo
    c.save(); c.setTransform(esc, 0, 0, esc, -x * esc, -y * esc); if (f.dentro) c.clip(f.dentro); c.strokeStyle = '#0b0c10';
    if (!f.plano) { c.lineWidth = (f.traco || 0) + 2.4; c.stroke(f.p); if (!f.traco) { c.fillStyle = '#0b0c10'; c.fill(f.p); } } c.restore();
    c.save(); if (!f.plano) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 4 * esc; c.shadowOffsetY = 1.6 * esc; } c.drawImage(rascunho, ax, ay, W, H, ax, ay, W, H); c.restore();
  });
  return { n: img, x, y, w: LW / esc, h: LH / esc };
}
// versões da mesma peça: e = escura (membro de trás), b = branca (levou golpe)
function versao(s, v) {
  if (s[v]) return s[v];
  const i = telinha(s.n.width, s.n.height), c = i.getContext('2d'); c.drawImage(s.n, 0, 0); c.globalCompositeOperation = 'source-atop';
  c.fillStyle = v === 'b' ? 'rgba(255,248,235,.86)' : 'rgba(14,12,26,.52)'; c.fillRect(0, 0, i.width, i.height); return (s[v] = i);
}
const carimba = (c, s, v = 'n') => c.drawImage(versao(s, v), s.x, s.y, s.w, s.h);

// ---------- brilho (soma luz na tela) ----------
const cacheLuz = {};
function halo(cor) {
  if (cacheLuz[cor]) return cacheLuz[cor];
  const i = telinha(128, 128), c = i.getContext('2d'), n = parseInt(cor.slice(1), 16), k = `${n >> 16},${(n >> 8) & 255},${n & 255}`, g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${k},1)`); g.addColorStop(.18, `rgba(${k},.55)`); g.addColorStop(.5, `rgba(${k},.14)`); g.addColorStop(1, `rgba(${k},0)`);
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); return (cacheLuz[cor] = i);
}
function brilha(c, x, y, r, cor, forca = 1, achata = 1) {
  const a = c.globalAlpha, o = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a * forca);
  c.drawImage(halo(cor), x - r, y - r * achata, r * 2, r * 2 * achata); c.globalAlpha = a; c.globalCompositeOperation = o;
}
