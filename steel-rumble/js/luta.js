// ============================================================
//  LUTA — movimento, golpes, especiais e o cérebro do computador.
// ============================================================
const PAREDE = 600, DISTANCIA_MAX = 480;
// toca um som na posição de um robô; robô maior soa mais grave
const somEm = (luta, n, r, vol = 1) => { if (!luta.calada) Som.tocar(n, { x: r.x / 620, grave: r.def ? Math.pow(r.def.escala, 1.3) : 1, vol }); };
const MEMBRO = { soco1: 'bf', soco2: 'bt', soco3: 'bf', chute: 'pf', voadora: 'pf' };
const comandoVazio = () => ({ esq: 0, dir: 0, pulo: 0, defesa: 0, soco: 0, chute: 0, especial: 0, agarra: 0 });

class Lutador {
  constructor(def, x, lado) {
    this.def = def; this.vitorias = 0; this.tempo = Math.floor(sorte(0, 90));
    this.novoRound(x, lado);
  }
  novoRound(x, lado) {
    Object.assign(this, {
      x, y: 0, vx: 0, vy: 0, lado, vida: 100, vidaFantasma: 100, energia: this.energia ? Math.min(this.energia, 50) : 0, guarda: 100,
      estado: 'livre', t: 0, golpe: null, acertou: false, combo: 0, comboT: 0, recebidos: 0, giro: 0, passo: 0,
      defendendo: false, branco: 0, fila: null, filaT: 0, invencivel: 0, semCabeca: false, semBraco: false, noAr: false, rastro: [], sombras: null,
      pose: copiaPose(POSES.parado),
    });
  }
  muda(estado, extra) { this.estado = estado; this.t = 0; this.sombras = null; Object.assign(this, extra); }
  get livre() { return this.estado === 'livre'; }

  atualiza(cmd, outro, luta) {
    this.tempo++; this.t++;
    if (this.branco > 0) this.branco--;
    if (this.invencivel > 0) this.invencivel--;
    if (this.comboT > 0) this.comboT--; else this.combo = 0;
    this.guarda = Math.min(100, this.guarda + (this.defendendo ? .05 : .35));
    this.vidaFantasma = Math.max(this.vida, this.vidaFantasma - .45);

    // guarda o botão por alguns quadros: apertou um pouco cedo, ainda vale
    for (const b of ['especial', 'agarra', 'chute', 'soco']) if (cmd[b]) { this.fila = b; this.filaT = 9; }
    if (this.filaT > 0) this.filaT--; else this.fila = null;

    this.defendendo = false;
    const chao = this.y >= 0, vel = this.def.velocidade;

    if (this.livre) {
      if (chao) this.lado = outro.x >= this.x ? 1 : -1;
      const dir = (cmd.dir ? 1 : 0) - (cmd.esq ? 1 : 0);
      if (chao) {
        this.defendendo = !!cmd.defesa;
        this.vx = this.defendendo ? 0 : dir * vel * (dir === this.lado ? 1 : .8);
        if (cmd.pulo && !this.defendendo) { this.vy = -REGRAS.pulo; this.vx = dir * vel * 1.15; this.y = -1; somEm(luta, 'pulo', this); poeira(this.x, 4); }
      } else this.vx = misto(this.vx, dir * vel * 1.1, .06);
      if (this.fila) this.comecaGolpe(this.fila, chao, luta);
      if (chao && dir && !this.defendendo) { const antes = Math.floor(this.passo / Math.PI); this.passo += .055 * vel * dir * this.lado; if (Math.floor(this.passo / Math.PI) !== antes) { somEm(luta, 'passo', this); if (this.def.escala > 1.05) poeira(this.x, 2); } }
    } else if (this.estado === 'ataque') this.atualizaAtaque(outro, luta, chao);
    else if (this.estado === 'especial') this.atualizaEspecial(outro, luta);
    else if (this.estado === 'tonto') { this.vx *= chao ? .88 : .99; if (this.t > this.tonto && chao) { this.recebidos = 0; this.muda('livre'); } }
    else if (this.estado === 'caindo') {
      this.giro = misto(this.giro, -Math.PI / 2, .16); this.vx *= chao ? .85 : 1;
      if (chao && this.t > 40) this.muda('levantando');
    } else if (this.estado === 'levantando') { this.vx = 0; this.giro *= .8; if (this.t > 16) { this.giro = 0; this.recebidos = 0; this.invencivel = 28; this.muda('livre'); } }
    else if (this.estado === 'ko') { this.giro = misto(this.giro, -Math.PI / 2, .12); this.vx *= chao ? .9 : 1; if (this.tempo % 7 === 0) fumaca(this.x - this.lado * 40, -30); }
    else if (this.estado === 'agarra') {
      this.vx = this.t < 12 ? this.lado * 3.5 : this.vx * .7;
      if (this.t >= 6 && this.t < 13) luta.agarra(this, outro);
      if (this.estado === 'agarra' && this.t > 34) this.muda('livre'); // errou: fica aberto
    } else if (this.estado === 'arremesso') this.atualizaArremesso(outro, luta);
    else if (this.estado === 'preso') { this.vx = this.vy = 0; if (outro.estado !== 'arremesso') this.muda('caindo'); }
    else if (this.estado === 'vitoria') this.vx = 0;

    // física
    const antes = this.y;
    if (this.estado !== 'preso' && (this.y < 0 || this.vy < 0)) { this.vy += REGRAS.gravidade; this.y += this.vy; }
    if (this.y >= 0 && this.estado !== 'preso') {
      if (antes < 0) {
        poeira(this.x, 6);
        if (['caindo', 'ko'].includes(this.estado)) { somEm(luta, 'queda', this); luta.tremor = Math.max(luta.tremor, 7); }
        if (this.estado === 'ataque') this.muda('livre', { golpe: null });
      }
      this.y = 0; this.vy = 0;
    }
    this.x = limite(this.x + this.vx, -PAREDE, PAREDE);
    this.noAr = this.y < 0;
    if (this.vida < 30 && this.estado !== 'ko' && this.tempo % 13 === 0) fumaca(this.x - this.lado * 18, this.y - 165 * this.def.escala);
    if (this.vida < 45 && this.estado !== 'ko' && this.tempo % 41 === 0) faiscas(this.x + sorte(-25, 25), this.y - sorte(70, 150) * this.def.escala, 6, '#ffc860', .5);
    this.animaPose();
    // rastro de luz do golpe
    const g = this.golpe && GOLPES[this.golpe];
    if (this.estado === 'ataque' && g && this.t >= g.prepara - 1 && this.t < g.prepara + g.ativo + 3) this.rastro.push(ponta(this, MEMBRO[this.golpe])); else this.rastro.shift();
    if (this.rastro.length > 7) this.rastro.shift();
  }

  comecaGolpe(b, chao, luta) {
    this.fila = null; this.defendendo = false;
    if (b === 'agarra') { if (chao) { this.muda('agarra', { golpe: null }); somEm(luta, 'vento', this); } return; }
    if (b === 'especial') {
      if (this.energia < REGRAS.custoEspecial || !chao) return;
      this.energia -= REGRAS.custoEspecial; this.vx = 0; this.muda('especial', { acertou: false, golpe: null });
      impacto(this.x, this.y - 110, 70, this.def.olho); return;
    }
    let nome = b === 'chute' ? 'chute' : 'soco' + (this.combo % 3 + 1);
    if (!chao) nome = 'voadora'; else this.vx = this.lado * 2;
    this.muda('ataque', { golpe: nome, acertou: false }); somEm(luta, 'vento', this);
  }
  atualizaAtaque(outro, luta, chao) {
    const g = GOLPES[this.golpe], t = this.t;
    if (chao) this.vx = t < g.prepara + g.ativo ? this.lado * 3 : this.vx * .7;
    if (!this.acertou && t >= g.prepara && t < g.prepara + g.ativo && this.alcanca(outro, g.alcance)) {
      this.acertou = true; luta.acerta(this, outro, g);
      if (this.golpe.startsWith('soco')) { this.combo++; this.comboT = 40; }
    }
    // soco que acertou pode emendar no próximo golpe
    const emenda = this.acertou && this.golpe !== 'soco3' && this.golpe !== 'chute' && chao && this.fila && t > g.prepara + g.ativo + 2;
    if (emenda) return this.comecaGolpe(this.fila, true, luta);
    if (t > g.prepara + g.ativo + g.volta) this.muda('livre', { golpe: null });
  }
  alcanca(outro, alcance) {
    const d = (outro.x - this.x) * this.lado;
    return d > -30 && d < alcance * this.def.escala + 26 * outro.def.escala && Math.abs(outro.y - this.y) < 120;
  }

  // ergue o outro acima da cabeça e joga longe
  atualizaArremesso(outro, luta) {
    const t = this.t; this.vx = 0;
    if (t < 24) {
      if (outro.estado !== 'preso') return this.muda('livre');
      if (t === 14 && PAREDE - this.lado * this.x < 260) this.lado *= -1; // perto da parede, vira e joga para o lado livre
      const k = Math.min(1, t / 13); outro.x = limite(this.x + this.lado * 62 * (1 - k), -PAREDE, PAREDE); outro.y = -k * 182 * this.def.escala * (this.def.bracos ? 1.08 : 1); outro.giro = -k * Math.PI / 2;
    } else if (t === 24) {
      const L = this.lado; outro.lado = -L; outro.muda('caindo'); outro.vx = L * 12.5; outro.vy = -9; outro.branco = 4;
      outro.vida = Math.max(0, outro.vida - REGRAS.danoArremesso * this.def.forca / outro.def.defesa);
      outro.energia = Math.min(100, outro.energia + 10); this.energia = Math.min(100, this.energia + 12);
      somEm(luta, 'forte', this); luta.tremor = Math.max(luta.tremor, 9); luta.animo = Math.min(1, luta.animo + .5); faiscas(outro.x, outro.y, 14, this.def.olho);
      if (outro.vida <= 0) { luta.nocaute(this, outro, L); outro.vx = L * 12; }
    } else if (t > 44) this.muda('livre');
  }

  atualizaEspecial(outro, luta) {
    const t = this.t, tipo = this.def.especial, L = this.lado;
    if (tipo === 'investida') {
      if (t === 10) somEm(luta, 'motor', this);
      if (t > 14 && t < 46) {
        this.vx = L * 13; if (t % 3 === 0) poeira(this.x - L * 30, 2);
        if (!this.acertou && this.alcanca(outro, 66)) { this.acertou = true; luta.acerta(this, outro, { dano: 20, empurra: 13, tonto: 34, levanta: 10, especial: true }); this.t = 40; }
      } else this.vx *= .8;
      if (t > 64) this.muda('livre');
    } else if (tipo === 'raio') {
      if (t === 16) { somEm(luta, 'raio', this); luta.projeteis.push({ tipo, dono: this, x: this.x + L * 85, y: -112 * this.def.escala, vx: L * 13, vida: 70, golpe: { dano: 18, empurra: 9, tonto: 36, especial: true } }); }
      if (t > 40) this.muda('livre');
    } else if (tipo === 'serra') {
      if (t === 16) { somEm(luta, 'serra', this); luta.projeteis.push({ tipo, dono: this, x: this.x + L * 85, y: -92, vx: L * 12, freio: -L * .24, vida: 100, acertos: 0, golpe: { dano: 10, empurra: 5, tonto: 26, especial: true } }); }
      if (t > 40) this.muda('livre');
    } else if (tipo === 'ima') {
      if (t === 10) somEm(luta, 'ima', this);
      if (t > 12 && t < 42) {
        const d = (outro.x - this.x) * L;
        if (!outro.invencivel && !['caindo', 'levantando', 'ko'].includes(outro.estado)) {
          outro.muda('tonto', { tonto: 14 }); outro.vx = 0; outro.golpe = null;
          if (d > 92) outro.x = limite(outro.x - L * Math.min(17, d - 90), -PAREDE, PAREDE);
          outro.y = Math.min(0, outro.y * .8);
        }
        if (t % 3 === 0) particulas.push({ tipo: 'faisca', x: this.x + L * sorte(140, 340), y: sorte(-190, -30), vx: -L * 12, vy: 0, vida: 18, max: 18, cor: this.def.olho });
      }
      if (t === 46 && this.alcanca(outro, 125)) luta.acerta(this, outro, { dano: 17, empurra: 9, tonto: 30, levanta: 13, especial: true });
      if (t > 66) this.muda('livre');
    } else if (tipo === 'arrancada') { // dispara, derruba e passa direto
      if (t === 8) somEm(luta, 'motor', this);
      if (t > 12 && t < 36) {
        this.vx = L * 20; faiscas(this.x - L * 20, this.y - 4, 3, t % 2 ? this.def.cor : this.def.olho, .8); if (t % 4 === 0) poeira(this.x - L * 30, 2);
        this.sombras = [...(this.sombras || []), { x: this.x, pose: copiaPose(this.pose) }].slice(-5);
        if (!this.acertou && this.alcanca(outro, 70)) { this.acertou = true; if (outro.defendendo) this.t = 36; luta.acerta(this, outro, { dano: 19, empurra: 4, tonto: 30, levanta: 12, especial: true }); }
      } else { this.vx *= .78; if (this.sombras) this.sombras.shift(); }
      if (t > 54) { this.muda('livre'); }
    } else if (tipo === 'tambor') { // três batidas no peito e uma pancada, para os dois lados
      const i = [16, 26, 36, 52].indexOf(t);
      if (i >= 0) {
        const fim = i === 3; somEm(luta, 'tambor', this, fim ? 1 : .8); luta.tremor = Math.max(luta.tremor, fim ? 16 : 6); if (fim) poeira(this.x, 14);
        novaP('anel', this.x, -100 * this.def.escala, 0, 0, 20, { tam: fim ? 290 : 230, cor: this.def.olho });
        if (Math.abs(outro.x - this.x) < 185 && outro.y > -130) luta.acerta(this, outro, fim ? { dano: 10, empurra: 12, tonto: 30, levanta: 13, especial: true } : { dano: 4, empurra: 1, tonto: 24, especial: true });
      }
      if (t > 78) this.muda('livre');
    } else if (tipo === 'rugido') { // onda de som: dói pouco, mas deixa zonzo
      if (t === 16) { somEm(luta, 'rugido', this); luta.tremor = Math.max(luta.tremor, 10); }
      if (t === 20) luta.projeteis.push({ tipo, dono: this, x: this.x + L * 80, y: -125 * this.def.escala, vx: L * 10, vida: 55, golpe: { dano: 17, empurra: 5, tonto: 52, especial: true } });
      if (t > 48) this.muda('livre');
    } else {
      if (t === 12) { this.vy = -15; this.y = -1; this.vx = L * 3.5; somEm(luta, 'motor', this); }
      if (t > 14 && this.y >= 0 && !this.acertou) {
        this.acertou = true; this.vx = 0; this.t = 60; luta.tremor = 20; somEm(luta, 'terremoto', this); porcas(this.x, -10, 10); poeira(this.x, 16);
        for (const s of [-1, 1]) luta.projeteis.push({ tipo: 'onda', dono: this, x: this.x + s * 50, y: 0, vx: s * 11, vida: 34, golpe: { dano: 20, empurra: 8, tonto: 30, levanta: 12, especial: true } });
      }
      if (this.acertou && t > 92) this.muda('livre');
    }
  }

  animaPose() {
    let alvo = POSES.parado, v = .28; const t = this.t;
    if (this.estado === 'ataque') {
      const g = GOLPES[this.golpe];
      if (this.golpe === 'voadora') { alvo = POSES.voadora; v = .5; }
      else if (t < g.prepara) { alvo = POSES[this.golpe + 'a']; v = .5; }
      else if (t < g.prepara + g.ativo + 4) { alvo = POSES[this.golpe + 'b']; v = .72; }
      else v = .2;
    } else if (this.estado === 'especial') {
      const e = this.def.especial;
      if (t < 14) alvo = POSES.carrega;
      else if (e === 'investida') alvo = t < 46 ? POSES.investida : POSES.parado;
      else if (e === 'terremoto') alvo = this.y < 0 && this.vy < 2 ? POSES.vitoria : POSES.esmaga;
      else if (e === 'arrancada') alvo = t < 36 ? POSES[t % 12 < 6 ? 'galope1' : 'galope2'] : POSES.esmaga;
      else if (e === 'tambor') alvo = t < 42 ? POSES[t % 20 < 10 ? 'peito1' : 'peito2'] : t < 50 ? POSES.vitoria : t < 66 ? POSES.esmaga : POSES.parado;
      else if (e === 'rugido') alvo = POSES.ruge;
      else if (e === 'ima' && t > 42) alvo = POSES.soco3b;
      else alvo = POSES.lanca;
      v = .45;
    } else if (this.estado === 'agarra') { alvo = POSES.pega; v = .45; }
    else if (this.estado === 'arremesso') { alvo = t < 22 ? POSES.ergue : POSES.joga; v = t < 22 ? .35 : .6; }
    else if (this.estado === 'preso') alvo = POSES.preso;
    else if (this.estado === 'tonto') { alvo = POSES.tonto; v = .5; }
    else if (['caindo', 'ko'].includes(this.estado)) alvo = POSES.caido;
    else if (this.estado === 'vitoria') alvo = POSES.vitoria;
    else if (this.defendendo) { alvo = POSES.defesa; v = .5; }
    else if (this.y < 0) alvo = POSES.pulo;
    aproxima(this.pose, alvo, v);
    if (alvo === POSES.parado) {
      if (Math.abs(this.vx) > .5) {
        const s = Math.sin(this.passo), c = Math.cos(this.passo);
        aproxima(this.pose, { tronco: .16, cab: 0, bf: [.5 - s * .4, 1.4], bt: [.7 + s * .4, 1.2], pf: [s * .62, -.25 - Math.max(0, c) * .75], pt: [-s * .62, -.25 - Math.max(0, -c) * .75] }, .6);
      } else { const s = Math.sin(this.tempo * .09); this.pose.pf[1] -= .02 * s; this.pose.pt[1] -= .02 * s; this.pose.bf[1] += .02 * s; }
    }
  }
}

class Luta {
  constructor(a, b, arena) {
    this.a = new Lutador(a, -150, 1); this.b = new Lutador(b, 150, -1);
    this.arena = arena; this.projeteis = []; this.pecas = []; this.tremor = 0; this.congela = 0; this.lento = 0; this.animo = 0; this.clarao = 0; this.calada = false; this.tempo = 0; this.contagem = { a: 0, b: 0 }; this.objetos = criaObjetos(arena); this.cacos = [];
  }
  novoRound() { this.a.novoRound(-150, 1); this.b.novoRound(150, -1); this.projeteis = []; this.pecas = []; particulas = []; this.objetos = criaObjetos(this.arena); this.cacos = []; }

  // o agarrão pega até quem está defendendo; para escapar, pule ou se afaste
  agarra(quem, alvo) {
    const d = (alvo.x - quem.x) * quem.lado;
    if (d < -20 || d > 62 * quem.def.escala + 30 * alvo.def.escala || alvo.y < -20 || alvo.invencivel > 0 || ['caindo', 'levantando', 'ko', 'vitoria', 'preso', 'arremesso'].includes(alvo.estado)) return;
    if (alvo.estado === 'agarra' && alvo.t < 14) { // os dois tentaram juntos: se soltam
      for (const [r, s] of [[quem, -1], [alvo, 1]]) { r.muda('tonto', { tonto: 12 }); r.vx = s * quem.lado * 9; }
      somEm(this, 'defesa', quem); faiscas((quem.x + alvo.x) / 2, -120, 12, '#bfe6ff'); return;
    }
    alvo.muda('preso', { golpe: null, defendendo: false, noAr: true }); quem.muda('arremesso'); somEm(this, 'defesa', alvo); somEm(this, 'motor', quem, .6); this.congela = 4;
  }
  // robô esbarrou, bateu ou foi jogado em cima de alguma coisa da arena
  quebraCoisas() {
    for (const o of this.objetos) {
      if (o.treme > 0) o.treme--; if (o.espera > 0) o.espera--; if (o.vida <= 0) continue;
      let dano = 0, dir = 1;
      for (const r of [this.a, this.b]) {
        const d = o.x - r.x, meio = o.largura / 2, perto = Math.abs(d) < meio + 20 * r.def.escala && r.y > -o.altura - 30, g = r.estado === 'ataque' && GOLPES[r.golpe]; let m = 0;
        if (perto && ['caindo', 'ko'].includes(r.estado) && Math.abs(r.vx) > 2.5) { m = 3; if (r.estado === 'caindo' && !o.espera) r.vida = Math.max(1, r.vida - 3); }
        else if (perto && r.estado === 'especial' && (Math.abs(r.vx) > 8 || r.acertou)) m = 2;
        else if (g && r.t >= g.prepara && r.t < g.prepara + g.ativo && d * r.lado > -meio && d * r.lado < meio + g.alcance * r.def.escala * .75 && r.y > -o.altura - 40) m = 1;
        else if (perto && Math.abs(r.vx) > 2 && (r.livre || r.estado === 'tonto')) m = 1;
        if (m > dano) { dano = m; dir = Math.sign(r.vx) || r.lado; }
      }
      for (const p of this.projeteis) if (!dano && Math.abs(p.x - o.x) < o.largura / 2) { dano = 1; dir = Math.sign(p.vx) || 1; }
      if (!dano || o.espera) continue;
      const antes = o.vida; o.vida = Math.max(0, o.vida - dano); o.espera = o.tipo === 'carro' ? 34 : 22;
      somEm(this, o.som, o, o.vida ? .7 : 1); this.tremor = Math.max(this.tremor, o.vida ? 3 : 8); if (!o.vida) this.animo = Math.min(1, this.animo + .3);
      estragosDoObjeto(this, o, antes, dir);
    }
  }

  acerta(quem, alvo, g) {
    if (alvo.invencivel > 0 || ['caindo', 'levantando', 'ko', 'vitoria', 'preso'].includes(alvo.estado)) return false;
    const px = misto(quem.x, alvo.x, .68), py = alvo.y - (g.levanta ? 130 : 105) * alvo.def.escala, dir = Math.sign(alvo.x - quem.x) || quem.lado;
    let dano = g.dano * quem.def.forca / alvo.def.defesa;
    if (alvo.defendendo) {
      dano *= REGRAS.danoNaDefesa; alvo.guarda -= g.dano * 2.6; alvo.vx = dir * 5; alvo.x = limite(alvo.x + dir * 9, -PAREDE, PAREDE);
      faiscas(px, py, 7, '#bfe6ff', .7); somEm(this, 'defesa', alvo); this.congela = 3; alvo.energia = Math.min(100, alvo.energia + 4);
      if (alvo.guarda <= 0) { alvo.guarda = 60; alvo.muda('tonto', { tonto: 50 }); impacto(px, py, 80, '#7fc8ff'); somEm(this, 'forte', alvo); this.aviso && this.aviso('GUARDA QUEBRADA', quem); }
    } else {
      alvo.recebidos++;
      dano *= Math.max(.5, 1 - (alvo.recebidos - 1) * .1); // combos longos doem cada vez menos
      const forte = g.levanta || g.dano >= 9;
      alvo.golpe = null; alvo.vx = dir * g.empurra; alvo.branco = 5; this.animo = Math.min(1, this.animo + (forte ? .5 : .2));
      if (g.levanta) { alvo.vy = -g.levanta; alvo.y = Math.min(alvo.y, -1); alvo.lado = -dir; alvo.muda('caindo'); }
      else alvo.muda('tonto', { tonto: g.tonto });
      impacto(px, py, forte ? 66 : 40, quem.def.olho); faiscas(px, py, forte ? 20 : 9, '#ffd76a'); if (forte) porcas(px, py, g.especial ? 6 : 2);
      somEm(this, forte ? 'forte' : 'soco', alvo); if (forte) this.clarao = Math.max(this.clarao, .22); if (g.especial) somEm(this, 'grito', alvo, .6); this.congela = forte ? 8 : 4; this.tremor = Math.max(this.tremor, forte ? 12 : 5);
      quem.energia = Math.min(100, quem.energia + (g.especial ? 0 : g.dano * 1.5)); alvo.energia = Math.min(100, alvo.energia + g.dano * .8);
      if (alvo.recebidos >= 3 && this.aviso) this.aviso(alvo.recebidos + ' GOLPES', quem);
    }
    alvo.vida = Math.max(0, alvo.vida - dano);
    if (alvo.vida <= 0) this.nocaute(quem, alvo, dir);
    return true;
  }
  nocaute(quem, alvo, dir) {
    alvo.muda('ko'); alvo.lado = -dir; alvo.vy = -12; alvo.y = Math.min(alvo.y, -1); alvo.vx = dir * 7; alvo.semCabeca = true; alvo.semBraco = true;
    const e = alvo.def.escala, base = { r: alvo, lado: alvo.lado };
    this.pecas.push({ ...base, tipo: 'cabeca', x: alvo.x, y: -170 * e, vx: dir * 5, vy: -17, giro: 0, vg: dir * .22, raio: 20 * e });
    this.pecas.push({ ...base, tipo: 'mao', x: alvo.x, y: -120 * e, vx: dir * 10, vy: -12, giro: 0, vg: dir * .3, raio: 16 * e });
    porcas(alvo.x, -110, 16); faiscas(alvo.x, -120, 40, '#ffb03a', 1.5); impacto(alvo.x, -120, 130, '#ff8a2a');
    somEm(this, 'nocaute', alvo); somEm(this, 'grito', alvo); this.clarao = .9; this.congela = 14; this.lento = 70; this.tremor = 24; this.animo = 1.6;
  }

  atualiza(ca, cb) {
    this.tempo++; this.tremor *= .87; this.clarao *= .86; this.animo = Math.max(0, this.animo - .006);
    if (this.congela > 0) { this.congela--; return; }
    if (this.lento > 0 && this.lento-- % 3) return;
    const { a, b } = this;
    a.atualiza(ca, b, this); b.atualiza(cb, a, this);

    // robôs não atravessam um ao outro
    const solido = r => !['ko', 'caindo', 'preso'].includes(r.estado);
    if (solido(a) && solido(b) && Math.abs(a.y - b.y) < 110) {
      const min = 34 * (a.def.escala + b.def.escala), d = b.x - a.x;
      if (Math.abs(d) < min) { const s = d >= 0 ? 1 : -1, e = (min - Math.abs(d)) / 2; a.x = limite(a.x - s * e, -PAREDE, PAREDE); b.x = limite(b.x + s * e, -PAREDE, PAREDE); }
    }
    // a câmera precisa ver os dois
    const d = b.x - a.x;
    if (Math.abs(d) > DISTANCIA_MAX) { const e = (Math.abs(d) - DISTANCIA_MAX) / 2 * Math.sign(d); a.x += e; b.x -= e; }

    this.quebraCoisas();
    for (const p of this.projeteis) {
      p.vida--; p.x += p.vx; if (p.freio) p.vx += p.freio;
      const alvo = p.dono === a ? b : a, alto = p.tipo === 'onda' ? 30 : 125;
      if (p.espera > 0) p.espera--;
      else if (Math.abs(alvo.x - p.x) < 44 * alvo.def.escala && alvo.y > -alto && this.acerta({ x: p.x - Math.sign(p.vx) * 20, lado: Math.sign(p.vx), def: p.dono.def, energia: 0 }, alvo, p.golpe)) {
        if (p.tipo === 'serra' && ++p.acertos < 3) p.espera = 16; else p.vida = 0;
      }
      if (p.tipo === 'raio' && p.vida % 2) faiscas(p.x, p.y, 1, p.dono.def.olho, .5);
      if (p.tipo === 'onda') poeira(p.x, 2);
      if (p.tipo === 'serra' && p.vx * p.dono.lado < 0 && Math.abs(p.x - p.dono.x) < 40) p.vida = 0;
    }
    this.projeteis = this.projeteis.filter(p => p.vida > 0);
    for (const p of this.pecas) { p.vy += .75; p.x += p.vx; p.y += p.vy; p.giro += p.vg; if (p.y > -p.raio) { p.y = -p.raio; if (p.vy > 4) somEm(this, 'defesa', p, .6); p.vy *= -.45; p.vx *= .7; p.vg *= .6; } }
    andaCacos(this); atualizaParticulas();
  }

  desenha(c, simples) {
    const { a, b } = this;
    // reflexo no piso
    if (!simples) for (const r of [a, b]) { c.save(); c.globalAlpha = .17; c.translate(r.x, -r.y * .5 + 6); c.scale(1, -.5); desenhaRobo(c, r); c.restore(); }
    desenhaObjetos(c, this);
    for (const r of [a, b]) { // sombra: some quando o robô sobe
      const l = (['ko', 'caindo'].includes(r.estado) ? 125 : 84) * r.def.escala * (1 + r.y / 700); c.globalAlpha = .95 * (1 + r.y / 420); c.drawImage(halo('#000000'), r.x - l, -15, l * 2, 38); c.drawImage(halo('#000000'), r.x - l * .8, -9, l * 1.6, 26); c.globalAlpha = 1;
      if (r.estado === 'especial') brilha(c, r.x, 4, 190, r.def.olho, .5, .2);
    }
    for (const p of this.projeteis) brilha(c, p.x, 5, 130, p.tipo === 'onda' ? '#ff9a30' : p.dono.def.olho, .6, .2);
    const ordem = ['ataque', 'especial', 'agarra', 'arremesso'].includes(b.estado) ? [a, b] : [b, a];
    for (const r of ordem) {
      if (r.sombras) r.sombras.forEach((s, i) => { c.save(); c.globalAlpha = .1 + i * .08; c.translate(s.x, r.y); desenhaRobo(c, { ...r, pose: s.pose }); c.restore(); });
      const e = r.def.escala; c.save(); c.translate(r.x + (r.branco ? sorte(-4, 4) : 0), r.y);
      if (r.estado === 'especial') { brilha(c, 0, -95 * e, 190 + Math.sin(this.tempo * .5) * 18, r.def.olho, .75); if (r.t % 3 === 0 && r.t < 40) novaP('faisca', r.x + sorte(-70, 70), sorte(-20, 0), 0, sorte(-9, -4), 22, { cor: r.def.olho }); }
      if (r.invencivel && r.tempo % 6 < 3) c.globalAlpha = .55;
      desenhaRobo(c, r); c.globalAlpha = 1;
      if (r.defendendo) this.escudo(c, r);
      if (r.estado === 'tonto' && r.tonto > 40) for (let i = 0; i < 3; i++) { const g = this.tempo * .12 + i * TAU / 3; parafuso(c, Math.cos(g) * 38, -200 * e + Math.sin(g) * 9, 7); }
      c.restore(); desenhaRastro(c, r.rastro, r.def.olho);
    }
    desenhaCacos(c, this);
    for (const p of this.pecas) { c.save(); c.translate(p.x, p.y); c.scale(p.lado * p.r.def.escala, p.r.def.escala); c.rotate(p.giro); if (p.tipo === 'cabeca') { c.translate(0, 26); cabeca(c, p.r.def, p.r); } else { c.translate(0, -12); mao(c, p.r.def, 0); } c.restore(); }
    for (const p of this.projeteis) {
      c.save(); c.translate(p.x, p.y);
      if (p.tipo === 'serra') { for (let i = 3; i > 0; i--) { c.save(); c.globalAlpha = .16 * (4 - i) / 2; c.translate(-p.vx * i * 1.6, 0); serraCircular(c, 28, this.tempo * .6 - i); c.restore(); } brilha(c, 0, 0, 74, '#ffb060', .6); serraCircular(c, 28, this.tempo * .6); if (this.tempo % 3 === 0) faiscas(p.x, p.y, 1, '#ffd070', .6); }
      else if (p.tipo === 'raio') {
        const cor = p.dono.def.cor; brilha(c, 0, 0, 125, cor, .9); brilha(c, 0, 0, 62, p.dono.def.olho, 1); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round';
        for (let k = 0; k < 3; k++) for (const [cr, lw] of [[cor, 8], ['#ffffff', 2.6]]) { c.strokeStyle = cr; c.lineWidth = lw; c.beginPath(); for (let i = -5; i <= 5; i++) c.lineTo(i * 13, (acaso(i + this.tempo * 1.7 + k * 40) - .5) * (58 - Math.abs(i) * 9)); c.stroke(); }
      } else if (p.tipo === 'rugido') {
        const s = Math.sign(p.vx); brilha(c, 0, 0, 120, p.dono.def.olho, .7); c.scale(s, 1); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        for (let i = 0; i < 4; i++) { const q = 34 + i * 15 + this.tempo * 2 % 15; c.globalAlpha = .35 + i * .18; for (const [cr, lw] of [[p.dono.def.olho, 9], ['#ffffff', 2.5]]) { c.strokeStyle = cr; c.lineWidth = lw; c.beginPath(); c.ellipse(-50, 0, q, q * .95, 0, -.95, .95); c.stroke(); } }
      } else { // onda de choque: chapas do piso levantando
        const s = Math.sign(p.vx); brilha(c, 0, -18, 95, '#ff8a28', .9); c.scale(s, 1); this.lasca ||= assa(-22, -64, 44, 76, [{ p: poli(2, -15, 8, -9, -44, 3, -58, 14, 8), cor: '#7a6a60', raio: 5, metal: .5, gasto: 1 }], 1.4);
        for (const [x, g, e] of [[-34, -.5, .6], [-10, -.1, .85], [16, .35, 1]]) { c.save(); c.translate(x, 2); c.rotate(g); c.scale(e, e); carimba(c, this.lasca); c.restore(); }
      }
      c.restore();
    }
    desenhaParticulas(c);
  }
  escudo(c, r) { // campo de força em hexágonos
    const e = r.def.escala, f = r.guarda / 100, cor = r.guarda > 35 ? '#6fd0ff' : '#ff7a50', L = r.lado; c.save(); c.translate(L * 14, -92 * e); c.scale(L, 1); c.globalCompositeOperation = 'lighter';
    brilha(c, 62 * e, 0, 105 * e, cor, .35 + f * .3); c.strokeStyle = cor;
    for (const [rr, w, al] of [[98, 7, .55], [90, 2.5, .8]]) { c.globalAlpha = al * (.4 + f * .6); c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, rr * e * .74, rr * e, 0, -1.12, 1.12); c.stroke(); }
    c.globalAlpha = .34 * (.4 + f); c.lineWidth = 1.6; for (let i = -3; i < 4; i++) { const y = i * 25 * e, x = Math.sqrt(Math.max(0, 1 - (y / (98 * e)) ** 2)) * 60 * e; c.beginPath(); for (let k = 0; k < 7; k++) c.lineTo(x + Math.cos(k * TAU / 6) * 7, y + Math.sin(k * TAU / 6) * 14); c.stroke(); } c.restore();
  }
}

// ---------- CÉREBRO DO COMPUTADOR ----------
// nivel: 0 = bobinho, 1 = mestre
class Cerebro {
  constructor(nivel) { this.nivel = nivel; this.espera = 30; this.plano = comandoVazio(); this.duracao = 0; }
  pensa(eu, outro, luta) {
    const n = this.nivel, d = Math.abs(outro.x - eu.x), frente = outro.x > eu.x ? 'dir' : 'esq', tras = frente === 'dir' ? 'esq' : 'dir';
    const cmd = comandoVazio();
    // reação: defender ou pular quando vem golpe
    const perigo = (outro.estado === 'ataque' && outro.t < 7 && d < 170) || (outro.estado === 'especial' && outro.t === 14);
    const tiro = luta.projeteis.find(p => p.dono === outro && Math.abs(p.x - eu.x) < 150 && (eu.x - p.x) * p.vx > 0);
    if (perigo && !this.viu) { this.viu = true; if (Math.random() < .08 + n * .55) { this.plano = { ...comandoVazio(), defesa: 1 }; this.duracao = 16 + n * 12; } }
    if (!perigo) this.viu = false;
    if (tiro && !tiro.visto) { tiro.visto = true; if (Math.random() < .1 + n * .65) { this.plano = { ...comandoVazio(), [tiro.tipo === 'onda' ? 'pulo' : 'defesa']: 1 }; this.duracao = tiro.tipo === 'onda' ? 2 : 22; } }

    if (this.duracao > 0) { this.duracao--; return { ...this.plano }; }
    if (--this.espera > 0) { if (d > 125 && this.andar) cmd[frente] = 1; return cmd; }
    this.espera = Math.round(sorte(8, 20) + (1 - n) * sorte(14, 44));
    this.andar = Math.random() < .55 + n * .4;
    const s = Math.random();
    if (eu.energia >= REGRAS.custoEspecial && s < .12 + n * .38 && (eu.def.especial !== 'ima' || d > 110) && (eu.def.especial !== 'tambor' || d < 165)) return { ...cmd, especial: 1 };
    if (['caindo', 'levantando'].includes(outro.estado)) { this.plano = { ...cmd, [s < .5 ? tras : frente]: 1 }; this.duracao = 14; return cmd; }
    if (d < 105 && outro.y >= 0 && Math.random() < (outro.defendendo ? .2 + n * .45 : .07 + n * .07)) return { ...comandoVazio(), agarra: 1 };
    if (d < 135) {
      if (outro.defendendo && s < .35) { this.plano = { ...cmd, [tras]: 1 }; this.duracao = 16; }
      else if (s < .58) { cmd.soco = 1; if (Math.random() < .2 + n * .75) this.espera = 9; }
      else if (s < .82) cmd.chute = 1;
      else if (s < .92) { this.plano = { ...cmd, [tras]: 1 }; this.duracao = 18; }
      else { cmd.pulo = 1; cmd[frente] = 1; }
    } else if (d < 260 && s < .16 + n * .16) { cmd.pulo = 1; cmd[frente] = 1; this.espera = 17; this.ar = true; }
    else { this.plano = { ...cmd, [frente]: 1 }; this.duracao = Math.round(sorte(8, 26)); }
    if (eu.y < 0 && d < 150) cmd.chute = 1;
    return cmd;
  }
}
