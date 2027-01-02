// ============================================================
//  CONTA — leva o progresso da pessoa de um aparelho para outro.
//  Os jogos não precisam saber disso: cada um continua guardando no aparelho, e esta peça copia de lá para a conta.
//  Na vitrine e na abertura de um jogo, traz o que mudou em outro aparelho. Durante o jogo, só envia.
// ============================================================
const Conta = (() => {
  const aqui = document.currentScript, SERVIDOR = new URL('conta.php', aqui.src).href, jogo = aqui.dataset.jogo || '';
  // como juntar quando dois aparelhos mudaram a mesma coisa
  const REGRAS = { 'vespeiro-recorde': 'maior', 'river-recorde': 'maior', 'asas-recorde': 'maior', 'bolotinha-recorde': 'maior', 'bolotinha-fases': 'estrelas', 'bolotinha-cofre': 'soma', 'bolotinha-loja': 'loja', 'fuga-recorde': 'maior', 'fuga-cofre': 'soma', 'steel-rumble': 'steel', 'fuga-missoes': 'ultimo', 'fuga-skin': 'ultimo' };
  const CHAVES = Object.keys(REGRAS), pega = k => { try { return localStorage.getItem(k); } catch { return null; } }, poe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
  const lista = k => { try { return JSON.parse(pega(k)) || {}; } catch { return {}; } }, num = v => Math.max(0, Math.floor(+v) || 0), obj = v => { try { return JSON.parse(v) || {}; } catch { return {}; } };
  let estado = null, ocupado = false, avisa = () => { };

  async function pede(m, extra) {
    const r = await fetch(SERVIDOR, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m), cache: 'no-store', credentials: 'same-origin', ...extra }), d = await r.json();
    if (r.status === 401) { poe('fliperama-conta', null); estado = null; avisa(); } if (!r.ok) throw Object.assign(new Error(d.erro || 'Não deu certo. Tente de novo.'), { status: r.status }); return d;
  }
  const retrato = () => Object.fromEntries(CHAVES.map(k => [k, pega(k)]).filter(([, v]) => v !== null));
  function junta(k, l, b, s) { // l = neste aparelho, b = como estava na última vez, s = na conta
    l ??= null; b ??= null; s ??= null; const r = REGRAS[k];
    if (r === 'maior') return l === null && s === null ? null : String(Math.max(num(l), num(s)));
    if (r === 'estrelas') { const e = v => { const x = obj(v); return Array.isArray(x) ? x : []; }, x = e(l), y = e(s); return l === null && s === null ? null : JSON.stringify(Array.from({ length: Math.max(x.length, y.length) }, (_, i) => Math.max(num(x[i]), num(y[i])))); }
    if (r === 'soma') return l === null && s === null ? null : String(Math.max(0, num(s) + num(l) - num(b)));
    const v = l !== b && l !== null ? l : s ?? l; if (r === 'loja') { const t = x => { const q = obj(x).tem; return Array.isArray(q) ? q : []; }; return v === null ? null : JSON.stringify({ tem: [...new Set([...t(s), ...t(l)])], usa: obj(v).usa || {} }); } // compra feita em qualquer aparelho vale nos dois
    if (r === 'steel' && v !== null && (obj(l).tita || obj(s).tita)) return JSON.stringify({ ...obj(v), tita: true }); return v;
  }
  // traz = função que diz, na hora de gravar, se ainda pode mexer neste aparelho. Devolve se algo mudou aqui
  async function sincroniza(traz, extra) {
    if (!pega('fliperama-conta') || ocupado) return false; ocupado = true;
    try {
      let e = await pede({ acao: 'eu' }, extra);
      for (let i = 0; i < 4; i++) {
        const envio = lista('fliperama-envio'); if (envio.op) { if (e.ops.includes(envio.op)) poe('fliperama-base', JSON.stringify(envio.retrato)); poe('fliperama-envio', null); } // o envio anterior chegou, mas a página fechou antes da resposta
        const b = lista('fliperama-base'), l = retrato(), certo = {}, muda = {};
        for (const k of CHAVES) { const v = junta(k, l[k], b[k], e.dados[k]); if (v !== null) { certo[k] = v; if (v !== (e.dados[k] ?? null)) muda[k] = v; } }
        if (Object.keys(muda).length) {
          const op = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); poe('fliperama-envio', JSON.stringify({ op, retrato: l }));
          e = await pede({ acao: 'guarda', v: e.v, op, dados: muda }, extra); if (e.mudou) { poe('fliperama-envio', null); continue; }
        }
        poe('fliperama-envio', null); estado = e; let mudou = false;
        if (traz && traz() && CHAVES.every(k => pega(k) === (l[k] ?? null))) { for (const k of CHAVES) if ((certo[k] ?? null) !== (l[k] ?? null)) { poe(k, certo[k]); mudou = true; } if (pega('fuga-nome') !== e.apelido) { poe('fuga-nome', e.apelido); mudou = true; } poe('fliperama-base', JSON.stringify(certo)); }
        else poe('fliperama-base', JSON.stringify(l));
        return mudou;
      }
      return false;
    } finally { ocupado = false; }
  }
  const limpa = () => { for (const k of [...CHAVES, 'fuga-nome', 'fliperama-base', 'fliperama-envio']) poe(k, null); };
  async function abre(e, nova) {
    const dono = pega('fliperama-dono');
    if (dono === e.apelido) { /* o que está aqui já é desta pessoa */ }
    else { if (dono) limpa(); else if (!nova) { poe('fliperama-visitante', JSON.stringify({ ...retrato(), 'fuga-nome': pega('fuga-nome') })); limpa(); } poe('fliperama-base', null); poe('fliperama-envio', null); } // conta nova leva o que já foi jogado neste aparelho
    poe('fliperama-dono', e.apelido); poe('fliperama-conta', e.apelido); estado = e; await sincroniza(() => true).catch(() => { }); avisa();
  }
  function fecha() { limpa(); for (const [k, v] of Object.entries(lista('fliperama-visitante'))) poe(k, v); for (const k of ['conta', 'dono', 'visitante']) poe('fliperama-' + k, null); estado = null; avisa(); }

  if (jogo) {
    // dentro de um jogo: se outro aparelho mudou algo, recarrega uma vez, logo na abertura
    const t = performance.now(), ja = 'fliperama-recarga'; let faz = false; try { faz = Date.now() - (+sessionStorage.getItem(ja) || 0) > 15000; } catch { }
    sincroniza(() => faz && performance.now() - t < 5000).then(mudou => { if (mudou) { try { sessionStorage.setItem(ja, Date.now()); } catch { return; } location.reload(); } }).catch(() => { });
    // sinal de vida para o painel do gerente: só o nome do jogo, e só enquanto alguém está mexendo
    const id = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); let mexeu = Date.now(); for (const e of ['pointerdown', 'pointermove', 'keydown', 'touchmove']) addEventListener(e, () => { mexeu = Date.now(); }, { passive: true, capture: true });
    const pulso = () => { if (!document.hidden && Date.now() - mexeu < 60000) pede({ acao: 'pulso', jogo, id }).catch(() => { }); }; pulso(); setInterval(pulso, 30000);
    setInterval(() => { if (!document.hidden) sincroniza().catch(() => { }); }, 45000);
    const envia = () => sincroniza(null, { keepalive: true }).catch(() => { }); document.addEventListener('visibilitychange', () => { if (document.hidden) envia(); }); addEventListener('pagehide', envia);
  }
  return {
    get apelido() { return pega('fliperama-conta'); }, get gerente() { return !!(estado && estado.gerente); }, escuta(fn) { avisa = fn; }, sincroniza, pega,
    async criar(apelido, senha) { await abre(await pede({ acao: 'criar', apelido, senha }), true); }, async entrar(apelido, senha) { await abre(await pede({ acao: 'entrar', apelido, senha }), false); },
    async ranking(jogo) { return (await pede({ acao: 'ranking', jogo })).lista; },
    painel: () => pede({ acao: 'painel' }),
    async sair() { await sincroniza().catch(() => { }); await pede({ acao: 'sair' }).catch(e => { if (e.status !== 401) throw e; }); fecha(); },
    async apagar(senha) { await pede({ acao: 'apagar', senha }); fecha(); }, trocar: (senha, nova) => pede({ acao: 'trocar', senha, nova }), liberar: apelido => pede({ acao: 'liberar', apelido }),
  };
})();
