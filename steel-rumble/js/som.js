// ============================================================
//  SOM — efeitos, torcida e músicas criados por código.
//  Tudo é gravado uma vez na memória e depois só é tocado.
// ============================================================
const Som = (() => {
  let ac = null, geral, canalFx, canalMusica, canalTorcida, eco, mudo = false, pronto = {}, tocando = null, querMusica = -1, geracao = 0, torcida = null;
  const TX = 44100, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;

  // ---------- instrumentos (g = { a: contexto, s: saída, r: ruído }) ----------
  function env(g, t, vol, dur, ataque = .002) { const v = g.a.createGain(); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + ataque); v.gain.exponentialRampToValueAtTime(.0001, t + ataque + dur); return v; }
  function tomPuro(g, t, tipo, f0, f1, dur, vol, ataque) { const o = g.a.createOscillator(), v = env(g, t, vol, dur, ataque); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(12, f1), t + dur); o.connect(v).connect(g.s); o.start(t); o.stop(t + dur + .05); return o; }
  function sopro(g, t, tipo, f0, f1, q, dur, vol, ataque) { const s = g.a.createBufferSource(), f = g.a.createBiquadFilter(), v = env(g, t, vol, dur, ataque); s.buffer = g.r; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); s.connect(f).connect(v).connect(g.s); s.start(t, Math.random() * .5); s.stop(t + dur + .05); }
  // metal batendo: vários tons desafinados entre si, os agudos somem antes
  const MODOS = [1, 1.59, 2.14, 2.83, 3.61, 4.47, 5.83, 7.21];
  function metal(g, t, f, dur, vol, brilho = 1) { MODOS.forEach((m, i) => { const fr = f * m * (1 + (Math.random() - .5) * .03); if (fr < 15000) tomPuro(g, t, 'sine', fr, fr * .994, dur / (1 + i * .55), vol * Math.pow(.74, i) * (i ? brilho : 1)); }); }
  const baque = (g, t, f, dur, vol) => { tomPuro(g, t, 'sine', f * 3.2, f, dur, vol); tomPuro(g, t, 'triangle', f * 5, f, dur * .35, vol * .5); };
  function sujo(g, k) { const w = g.a.createWaveShaper(), n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / n * 2 - 1; c[i] = Math.tanh(x * k); } w.curve = c; return w; }

  // ---------- efeitos: [duração, função] ----------
  const EFEITOS = {
    vento: [.3, g => { sopro(g, 0, 'bandpass', 500, 2600, 1.6, .16, .5, .05); tomPuro(g, 0, 'sawtooth', 210, 330, .12, .05, .02); }],
    soco: [.7, g => { baque(g, 0, 62, .16, .8); sopro(g, 0, 'lowpass', 5200, 500, .7, .07, .8); metal(g, .002, 310, .34, .2); }],
    forte: [1.4, g => { baque(g, 0, 40, .42, 1); sopro(g, 0, 'lowpass', 7500, 240, .6, .22, 1); metal(g, .004, 172, .95, .3); metal(g, .05, 415, .5, .13, 1.2); for (let i = 0; i < 5; i++) metal(g, .16 + Math.random() * .5, 900 + Math.random() * 1500, .14, .035); }],
    defesa: [.9, g => { metal(g, 0, 640, .6, .24, 1.25); sopro(g, 0, 'highpass', 4200, 6500, .8, .06, .45); baque(g, 0, 95, .08, .4); }],
    pulo: [.5, g => { sopro(g, 0, 'bandpass', 2600, 700, .9, .28, .4, .01); tomPuro(g, 0, 'square', 95, 240, .16, .09); }],
    queda: [1, g => { baque(g, 0, 38, .34, .9); sopro(g, 0, 'lowpass', 1500, 160, .6, .26, .7); metal(g, .02, 140, .5, .17); }],
    passo: [.3, g => { baque(g, 0, 70, .07, .34); metal(g, .003, 480, .09, .05); sopro(g, 0, 'bandpass', 1900, 1200, 2, .05, .1); }],
    raio: [1.2, g => { for (let i = 0; i < 12; i++) { const t = i * .032 * (1 + Math.random() * .6); sopro(g, t, 'highpass', 2200 + Math.random() * 4200, 1500, 1, .05, .6 * (1 - i / 15)); tomPuro(g, t, 'sawtooth', 1900 - i * 120 + Math.random() * 600, 110, .07, .2); } tomPuro(g, 0, 'sawtooth', 118, 58, .6, .2); baque(g, 0, 46, .3, .6); }],
    serra: [1.3, g => { for (const [f, v] of [[410, .13], [823, .1], [1655, .06], [3320, .04]]) { const o = g.a.createOscillator(), n = env(g, 0, v, 1.05, .1); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .5, 0); o.frequency.exponentialRampToValueAtTime(f * 1.5, .3); o.frequency.exponentialRampToValueAtTime(f * 1.15, 1.1); o.connect(n).connect(g.s); o.start(0); o.stop(1.2); } sopro(g, 0, 'bandpass', 3200, 6400, 2.2, 1, .3, .08); metal(g, 0, 900, .5, .1); }],
    ima: [1.2, g => { for (const d of [0, 1.5, -1.5]) tomPuro(g, 0, 'sawtooth', 48 + d, 210 + d * 4, .85, .15, .1); tomPuro(g, 0, 'sine', 60, 880, .85, .22, .2); sopro(g, 0, 'bandpass', 200, 2400, 5, .85, .6, .3); baque(g, .84, 45, .25, .8); }],
    motor: [1.1, g => { const w = sujo(g, 4), v = env(g, 0, .4, .95, .06); w.connect(v).connect(g.s); const o = g.a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(38, 0); o.frequency.exponentialRampToValueAtTime(135, .7); o.connect(w); o.start(0); o.stop(1); const o2 = g.a.createOscillator(); o2.type = 'square'; o2.frequency.setValueAtTime(19, 0); o2.frequency.exponentialRampToValueAtTime(67, .7); o2.connect(w); o2.start(0); o2.stop(1); sopro(g, 0, 'lowpass', 400, 1800, 1, .8, .45, .1); }],
    terremoto: [2.2, g => { baque(g, 0, 28, 1, 1); sopro(g, 0, 'lowpass', 900, 70, .7, 1.7, 1); metal(g, 0, 96, 1.3, .24); for (let i = 0; i < 9; i++) sopro(g, .1 + Math.random(), 'bandpass', 500 + Math.random() * 1600, 300, 3, .06, .5); }],
    tambor: [1, g => { baque(g, 0, 44, .4, 1); metal(g, 0, 128, .6, .26); sopro(g, 0, 'lowpass', 1400, 200, .8, .14, .8); }],
    rugido: [1.5, g => { const w = sujo(g, 5), v = env(g, 0, .5, 1.2, .09); w.connect(v).connect(g.s); for (const [f, k] of [[95, 1], [142, .6], [71, .8]]) { const o = g.a.createOscillator(), n = g.a.createGain(), tr = g.a.createOscillator(), tg = g.a.createGain(); n.gain.value = k * .4; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, 0); o.frequency.linearRampToValueAtTime(f * 1.7, .25); o.frequency.exponentialRampToValueAtTime(f * .6, 1.25); tr.frequency.value = 27; tg.gain.value = f * .12; tr.connect(tg).connect(o.frequency); tr.start(0); tr.stop(1.4); o.connect(n).connect(w); o.start(0); o.stop(1.4); } sopro(g, 0, 'bandpass', 500, 1100, 1.4, 1.1, .7, .08); metal(g, .05, 210, .9, .07); }],
    madeira: [.9, g => { baque(g, 0, 90, .12, .8); for (let i = 0; i < 7; i++) { const t = i ? Math.random() * .22 : 0; sopro(g, t, 'bandpass', 900 + Math.random() * 1700, 500, 3, .05, .8); tomPuro(g, t, 'triangle', 260 + Math.random() * 300, 130, .07, .25); } }],
    lata: [1.2, g => { baque(g, 0, 70, .14, .6); metal(g, 0, 215, .7, .3, 1.1); metal(g, .03, 530, .4, .16, 1.3); sopro(g, 0, 'bandpass', 2600, 900, 1.2, .16, .7); for (let i = 0; i < 4; i++) metal(g, .12 + Math.random() * .4, 700 + Math.random() * 1400, .12, .05); }],
    sino: [2.4, g => { for (const t of [0, .17]) { metal(g, t, 780, 1.9, .2, .8); sopro(g, t, 'highpass', 5000, 7000, 1, .02, .3); } }],
    toque: [.25, g => { metal(g, 0, 1250, .1, .12); tomPuro(g, 0, 'square', 420, 640, .06, .08); }],
    nocaute: [3, g => { baque(g, 0, 32, .9, 1); sopro(g, 0, 'lowpass', 9000, 120, .6, 1.3, 1); metal(g, 0, 118, 2, .32); metal(g, .06, 277, 1.4, .18); tomPuro(g, .1, 'sawtooth', 620, 28, 1.7, .16); for (let i = 0; i < 16; i++) metal(g, .25 + Math.random() * 1.6, 500 + Math.random() * 2200, .2, .05); }],
    vitoria: [3.2, g => { [[0, 0], [.16, 0], [.32, 0], [.48, 5], [.8, 3], [.96, 5], [1.12, 12]].forEach(([t, n], i, l) => { for (const [k, v] of [[0, .13], [7, .09], [12, .08], [-12, .12]]) { const f = 220 * Math.pow(2, (n + k) / 12); tomPuro(g, t, 'sawtooth', f, f, i === l.length - 1 ? 1.5 : .2, v, .01); } baque(g, t, 55, .12, .4); }); metal(g, 1.12, 420, 1.6, .1); }],
    derrota: [2.8, g => { [[0, 0], [.35, -1], [.7, -3], [1.05, -8]].forEach(([t, n], i) => { for (const k of [0, -12, 3]) { const f = 196 * Math.pow(2, (n + k) / 12); tomPuro(g, t, 'sawtooth', f, f * .97, i === 3 ? 1.3 : .32, .12, .02); } }); baque(g, 1.05, 36, .7, .7); }],
    grito: [2.6, g => torcedores(g, 2.4, .9, true)],
  };
  // multidão: ruído passando por "vogais" que sobem e descem
  function torcedores(g, dur, vol, sobe) {
    for (let i = 0; i < 9; i++) for (const [f, q, v] of [[480 + i * 45, 5, .5], [980 + i * 75, 6, .28], [2500, 3, .07]]) {
      const s = g.a.createBufferSource(), b = g.a.createBiquadFilter(), n = g.a.createGain(); s.buffer = g.r; s.loop = true; s.playbackRate.value = .7 + Math.random() * .6; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, 0); if (sobe) b.frequency.linearRampToValueAtTime(f * 1.3, .45);
      n.gain.setValueAtTime(sobe ? .0001 : v * vol * .4, 0); if (sobe) { n.gain.linearRampToValueAtTime(v * vol, .25 + Math.random() * .25); n.gain.linearRampToValueAtTime(.0001, dur); } else for (let t = .5; t < dur; t += .5) n.gain.linearRampToValueAtTime(v * vol * (.25 + Math.random() * .35), t);
      s.connect(b).connect(n).connect(g.s); s.start(0, Math.random()); s.stop(dur);
    }
  }

  // ---------- músicas: uma por arena + menu ----------
  // tons em meios-tons a partir da nota base; cada acorde dura um compasso
  const MUSICAS = {
    menu: { bpm: 96, base: 41.2, acordes: [0, 0, -4, -2, 0, 0, 3, -2], leve: true, mel: '0.7.a.7.3...2...|0.7.a.c.a...7...' },
    0: { bpm: 126, base: 41.2, acordes: [0, 0, 3, -2, 0, 0, -4, -2], mel: 'c..c.f.c.a..7...|7..a.7.5.3......|c..c.f.h.f..c...|f.e.c.a.7.......' },
    1: { bpm: 118, base: 43.65, acordes: [0, 5, 0, 3, 0, 5, 3, -2], mel: '7.7a..7.5.3.5...|c.ca..7.a.......|7.7a..c.a.7.5...|3.5.7.5.3.0.....', gingado: true },
    2: { bpm: 138, base: 36.71, acordes: [0, 0, 1, 0, 0, 0, 6, 5], mel: '0.0.c.0.0.a.0.7.|1.1.d.1.1.a.8.6.|c...a...7...6...|6.6.i.6.5.5.h.5.', pesado: true },
    3: { bpm: 142, base: 43.65, acordes: [0, -4, 3, -2, 0, -4, -2, 0], mel: 'c...7.c.f...e.c.|c...8.c.f...h...|a...7.a.e...c.a.|c.e.f.h.j...h...' },
  };
  function compoe(g, m) {
    const passo = 60 / m.bpm / 4, freq = n => m.base * Math.pow(2, n / 12), mel = m.mel.split('|'), seco = g.s;
    const guitarra = g.a.createGain(), dist = sujo(g, m.pesado ? 9 : 6), corta = g.a.createBiquadFilter(); corta.type = 'lowpass'; corta.frequency.value = 3000; const nivel = g.a.createGain(); nivel.gain.value = m.leve ? .04 : .066; guitarra.connect(dist).connect(corta).connect(nivel).connect(seco);
    const caixaEco = g.a.createGain(), atraso = g.a.createDelay(1), volta = g.a.createGain(); atraso.delayTime.value = passo * 3; volta.gain.value = .32; caixaEco.connect(seco); caixaEco.connect(atraso); atraso.connect(volta); volta.connect(atraso); volta.connect(seco);
    m.acordes.forEach((ac0, c) => { for (let p = 0; p < 16; p++) {
      const t = (c * 16 + p) * passo + (m.gingado && p % 2 ? passo * .28 : 0), virada = c % 4 === 3 && p >= 12;
      // bateria
      if (!m.leve || c > 1) {
        const bumbo = m.pesado ? [0, 2, 3, 6, 8, 10, 11, 14] : [0, 6, 8, 11]; if (bumbo.includes(p)) { tomPuro(g, t, 'sine', 165, 42, .17, m.leve ? .4 : .75); sopro(g, t, 'highpass', 3000, 3000, 1, .008, .25); }
        if (p % 8 === 4 || virada) { sopro(g, t, 'bandpass', 1900, 1300, .6, .15, .5); tomPuro(g, t, 'triangle', 240, 150, .1, .32); if (!m.leve) sopro(g, t, 'highpass', 3500, 5000, .7, .11, .22); }
        if (p % 2 === 0 || !m.leve) sopro(g, t, 'highpass', 8500, 9500, 1, p % 4 === 2 ? .11 : .03, p % 4 === 2 ? .15 : .08);
        if (c % 4 === 0 && p === 0) sopro(g, t, 'highpass', 5000, 7500, .5, .95, .26);
      }
      if (m.gingado && p % 4 === 2) metal(g, t, 1150, .07, .05); // serrote e martelo na percussão
      // baixo
      const f = freq(ac0 + (p === 7 || p === 15 ? 12 : 0)); if (m.leve ? p % 4 === 0 : ![4, 12].includes(p)) { const o = g.a.createOscillator(), fl = g.a.createBiquadFilter(), v = env(g, t, .3, passo * (m.leve ? 3 : .95), .004); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.Q.value = 5; fl.frequency.setValueAtTime(1100, t); fl.frequency.exponentialRampToValueAtTime(170, t + passo); o.connect(fl).connect(v).connect(seco); o.start(t); o.stop(t + passo * 4); tomPuro(g, t, 'sine', f, f, passo * 1.1, .2); }
      // guitarra em quintas
      const bate = m.leve ? p === 0 : [0, 3, 6, 10, 12].includes(p); if (bate) for (const k of [12, 19, 24]) for (const d of [.997, 1.003]) { const o = g.a.createOscillator(), dur = passo * (m.leve ? 15 : p === 12 ? 3.6 : 1.8), v = env(g, t, .2, dur, .005); o.type = 'sawtooth'; o.frequency.value = freq(ac0 + k) * d; o.connect(v).connect(guitarra); o.start(t); o.stop(t + dur + .05); }
      // melodia: entra na segunda metade
      const ch = mel[c % mel.length][p]; if (ch !== '.' && (m.leve || c >= 4 || c % 4 === 3)) { const fr = freq(parseInt(ch, 36) + (m.leve ? 36 : 36)), o = { ...g, s: caixaEco }; for (const d of [.996, 1.004]) tomPuro(o, t, m.leve ? 'triangle' : 'square', fr * d, fr * d, passo * 2.4, m.leve ? .13 : .1, .008); }
    } });
    return m.acordes.length * 16 * passo;
  }

  function ruidoEm(a, s = 2) { const b = a.createBuffer(1, TX * s, TX), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  async function grava(dur, canais, fn) {
    const a = new Off(canais, Math.ceil(TX * dur), TX), c = a.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.attack.value = .002; c.release.value = .12; c.connect(a.destination);
    fn({ a, s: c, r: ruidoEm(a) });
    return new Promise((ok, erro) => { a.oncomplete = e => ok(e.renderedBuffer); const p = a.startRendering(); if (p && p.then) p.then(ok, erro); });
  }
  function ajusta(b, alvo) { let m = 0; for (let k = 0; k < b.numberOfChannels; k++) for (const v of b.getChannelData(k)) if (Math.abs(v) > m) m = Math.abs(v); if (m) for (let k = 0; k < b.numberOfChannels; k++) { const d = b.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] *= alvo / m; } return b; }
  const gravaEfeito = n => grava(EFEITOS[n][0], 1, EFEITOS[n][1]).then(b => ajusta(b, .9));
  async function gravaMusica(n) { // o final do eco é somado ao começo, para a volta não ter emenda
    const m = MUSICAS[n], L = m.acordes.length * 16 * 60 / m.bpm / 4, b = ajusta(await grava(L + 1.5, 1, g => compoe(g, m)), .85), fim = Math.round(L * TX), d = b.getChannelData(0), out = new Float32Array(fim); out.set(d.subarray(0, fim)); for (let i = fim; i < d.length; i++) out[i - fim] += d[i]; return out;
  }

  const feitas = {}; // músicas já gravadas
  const pegaMusica = n => (feitas[n] ||= gravaMusica(n));

  const VOLUMES = { vento: .28, soco: .75, forte: 1, defesa: .6, pulo: .35, queda: .8, passo: .16, raio: .7, serra: .5, ima: .65, motor: .65, tambor: .9, rugido: .9, madeira: .8, lata: .75, terremoto: 1, sino: .5, toque: .35, nocaute: 1, vitoria: .6, derrota: .55, grito: .5 };

  function liga() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !Off) return;
      ac = new AC(); geral = ac.createGain(); geral.gain.value = mudo ? 0 : .85; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 12; lim.attack.value = .002; geral.connect(lim).connect(ac.destination);
      canalFx = ac.createGain(); canalFx.connect(geral); canalMusica = ac.createGain(); canalMusica.gain.value = .3; canalMusica.connect(geral); canalTorcida = ac.createGain(); canalTorcida.gain.value = 0; canalTorcida.connect(geral);
      // eco de ginásio
      eco = ac.createConvolver(); const ir = ac.createBuffer(2, ac.sampleRate * 1.4, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.4); } eco.buffer = ir; const molhado = ac.createGain(); molhado.gain.value = .2; canalFx.connect(eco).connect(molhado).connect(geral);
      (async () => { for (const n of ['toque', 'soco', 'forte', 'defesa', 'vento', 'passo', 'sino', ...Object.keys(EFEITOS)]) if (!pronto[n]) try { pronto[n] = await gravaEfeito(n); } catch { } try { const b = await grava(6, 1, g => torcedores(g, 6, .7, false)); torcida = ac.createBufferSource(); torcida.buffer = ajusta(b, .7); torcida.loop = true; torcida.loopStart = .5; torcida.loopEnd = 5.5; torcida.connect(canalTorcida); torcida.start(); } catch { } })();
      if (querMusica !== -1) comecaMusica(querMusica);
    }
    if (ac.state !== 'running') ac.resume();
  }
  function tocar(n, { x = 0, grave = 1, vol = 1 } = {}) { // x: -1 esquerda .. 1 direita | grave: maior = robô maior
    if (!ac || mudo || !pronto[n] || document.hidden) return;
    const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = pronto[n]; s.playbackRate.value = (n === 'vitoria' || n === 'derrota' ? 1 : .94 + Math.random() * .12) / grave; v.gain.value = (VOLUMES[n] ?? .6) * vol; s.connect(v);
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, x)); v.connect(p).connect(canalFx); } else v.connect(canalFx); s.start();
  }
  async function comecaMusica(n) {
    const minha = ++geracao; paraMusica(); if (!ac) return;
    let d; try { d = await pegaMusica(n); } catch { return; } if (minha !== geracao || querMusica !== n) return;
    const b = ac.createBuffer(1, d.length, TX); b.getChannelData(0).set(d); const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; s.loop = true; v.gain.setValueAtTime(0, ac.currentTime); v.gain.linearRampToValueAtTime(1, ac.currentTime + .4); s.connect(v).connect(canalMusica); s.start(); tocando = { s, v };
  }
  function paraMusica() { if (!tocando) return; const { s, v } = tocando; tocando = null; v.gain.setTargetAtTime(0, ac.currentTime, .12); s.stop(ac.currentTime + .8); }
  // narrador: usa a voz do próprio aparelho
  function fala(t) {
    if (mudo || !ac || !window.speechSynthesis) return;
    try { speechSynthesis.cancel(); const f = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().find(v => /^pt[-_]BR/i.test(v.lang)); if (v) f.voice = v; f.lang = 'pt-BR'; f.pitch = .35; f.rate = 1.12; f.volume = 1; speechSynthesis.speak(f); } catch { }
  }
  return {
    liga, tocar, fala,
    adianta(n) { if (ac) pegaMusica(n).catch(() => { }); },
    musica(n) { if (n === querMusica) return; querMusica = n; if (n === -1) { geracao++; paraMusica(); } else comecaMusica(n); },
    abafa(sim) { if (ac) canalMusica.gain.setTargetAtTime(sim ? .07 : .3, ac.currentTime, .15); },
    animo(v) { if (ac) canalTorcida.gain.setTargetAtTime(v < 0 ? 0 : .05 + Math.min(1.4, v) * .2, ac.currentTime, .2); },
    pausa(sim) { if (ac) sim ? ac.suspend() : ac.resume(); },
    mudar() { mudo = !mudo; if (geral) geral.gain.value = mudo ? 0 : .85; if (mudo && window.speechSynthesis) speechSynthesis.cancel(); return mudo; },
    _teste: { EFEITOS, MUSICAS, gravaEfeito, gravaMusica },
  };
})();
