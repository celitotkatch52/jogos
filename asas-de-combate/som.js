// SOM E MÚSICA do Asas de Combate, tudo gerado na hora.
let ac, mesa, trilha, motor, chiado, agua; export const estado = { mudo: false };
export function liga() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } mesa = ac.createGain(); const c = ac.createDynamicsCompressor(); mesa.connect(c); c.connect(ac.destination); trilha = ac.createGain(); trilha.gain.value = .42; trilha.connect(mesa);
    chiado = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = chiado.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), o = ac.createOscillator(), vo = ac.createGain(); s.buffer = chiado; s.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .6; v.gain.value = 0; o.type = 'sawtooth'; o.frequency.value = 62; vo.gain.value = .12; s.connect(f); o.connect(vo).connect(f); f.connect(v).connect(mesa); s.start(); o.start(); motor = { f, v, o }; }
  ac.resume(); mesa.gain.value = estado.mudo ? 0 : .8;
}
// alguns celulares não liberam o áudio no primeiro toque: tenta de novo a cada toque, até sair som
let marca = -1, quando = 0;
function acorda() {
  if (!ac) return liga(); if (ac.state !== 'running') { ac.resume(); marca = -1; return; }
  const h = performance.now(); if (h - quando < 400) return; if (ac.currentTime === marca) { ac.close().catch(() => { }); ac = motor = agua = null; marca = -1; liga(); return; } marca = ac.currentTime; quando = h; // diz que toca, mas o relógio parou: começa outro
}
for (const e of ['touchstart', 'touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, acorda, { passive: true, capture: true });
export const dorme = () => ac?.suspend();
export function ronco(vol, forca) { if (motor) { const t = ac.currentTime; motor.v.gain.setTargetAtTime(vol, t, .08); motor.f.frequency.setTargetAtTime(330 + forca * 420, t, .12); motor.o.frequency.setTargetAtTime(56 + forca * 30, t, .12); } }
export function chuva(v) { if (!ac) return; if (!agua) { if (!v) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); agua = ac.createGain(); s.buffer = chiado; s.loop = true; f.type = 'highpass'; f.frequency.value = 1800; agua.gain.value = 0; s.connect(f).connect(agua).connect(mesa); s.start(); } agua.gain.setTargetAtTime(v, ac.currentTime, .6); }
const agora = () => ac ? ac.currentTime : 0;
function nota(tipo, a, b, dur, vol, t = agora(), para = mesa) { if (!ac) return; const o = ac.createOscillator(), v = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(a, t); if (a !== b) o.frequency.exponentialRampToValueAtTime(b, t + dur); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(v).connect(para); o.start(t); o.stop(t + dur + .02); }
function ruido(freq, dur, vol, tipo = 'lowpass', t = agora(), para = mesa, fim = 70) { if (!ac) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = chiado; f.type = tipo; f.frequency.setValueAtTime(freq, t); if (tipo === 'lowpass') f.frequency.exponentialRampToValueAtTime(fim, t + dur); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(v).connect(para); s.start(t, Math.random()); s.stop(t + dur + .02); }
export const S = {
  boing: () => nota('sine', 170, 430, .2, .35),
  tiro: () => { ruido(3200, .07, .28, 'lowpass', agora(), mesa, 500); nota('square', 210, 70, .06, .1); }, missil: () => { ruido(900, .8, .5, 'lowpass', agora(), mesa, 2600); nota('sawtooth', 160, 520, .5, .1); }, acerta: () => nota('triangle', 900, 500, .05, .16),
  estoura: (g = 1) => { ruido(2200, .5 * g, .65); nota('sine', 150, 32, .45 * g, .6); }, dano: () => { ruido(1500, .3, .5); nota('sawtooth', 240, 70, .28, .2); }, anel: n => { const f = 660 * 2 ** (Math.min(n, 12) / 12); nota('triangle', f, f, .16, .26); nota('triangle', f * 1.5, f * 1.5, .22, .2, agora() + .06); },
  trovao: () => { ruido(700, 2.6, .75, 'lowpass', agora(), mesa, 40); ruido(260, 3.4, .6, 'lowpass', agora() + .25, mesa, 30); }, mira: () => nota('square', 1320, 1320, .05, .07), alarme: () => { nota('square', 880, 880, .1, .08); nota('square', 660, 660, .12, .08, agora() + .13); }, vida: () => [523, 659, 784, 1047].forEach((f, i) => nota('triangle', f, f, .2, .3, agora() + i * .09)), passa: () => ruido(1400, .35, .22, 'bandpass'),
};
// melodia própria: baixo galopado, bateria e um solo que entra quando a coisa esquenta
const RAIZ = [40, 40, 36, 38, 40, 43, 36, 35], SOLO = ['e...g.a.b...a.g.', 'e...d.e.........', 'c...e.g.a...g.e.', 'f...e.d.f...a...', 'B...b.g.e...g.b.', 'd...b.a.b...d.B.', 'c.C.b.g.e.g.a.b.', 'b...a.f.d...f...'], M = { c: 72, d: 74, e: 76, f: 78, g: 79, a: 81, b: 83, C: 84, B: 71 }, hz = m => 440 * 2 ** ((m - 69) / 12); let passo = 0, prox = 0;
export function musica(on, calor) {
  if (!ac || !on) { prox = 0; return; } if (!prox) prox = ac.currentTime + .08; const dur = 60 / (142 + calor * 4) / 4;
  while (prox < ac.currentTime + .24) {
    const t = prox, k = passo % 16, c = (passo / 16 | 0) % 8, volta = (passo / 128 | 0) % 2, r = RAIZ[c];
    if (k % 4 !== 1) { const f = hz(r + (k % 8 === 6 ? 12 : 0)); nota('sawtooth', f, f, .11, .24, t, trilha); nota('triangle', f, f, .13, .4, t, trilha); }
    if (k % 8 === 0 || k === 10) nota('sine', 150, 42, .16, .95, t, trilha); if (k % 8 === 4) { ruido(5000, .15, .5, 'lowpass', t, trilha, 900); nota('triangle', 220, 130, .08, .3, t, trilha); } ruido(8000, k % 4 === 2 ? .07 : .025, k % 4 === 2 ? .2 : .11, 'highpass', t, trilha);
    if (k % 4 === 2) for (const i of [0, 7, 12]) { const f = hz(r + 12 + i); nota('square', f, f, .09, .055, t, trilha); }
    if (volta || calor > 1) { const n = M[SOLO[c][k]]; if (n) { nota('square', hz(n), hz(n), .2, .12, t, trilha); nota('sawtooth', hz(n) * 1.004, hz(n) * 1.004, .2, .07, t, trilha); } } if (calor > 2) { const f = hz(r + 36 + [0, 3, 7, 12][k % 4]); nota('square', f, f, .05, .035, t, trilha); }
    prox += dur; passo++;
  }
}
