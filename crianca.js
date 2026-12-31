// ============================================================
//  MODO CRIANÇA — igual ao do Jungle Rush: ninguém perde e a partida não vale para recorde.
//  Dura 10 minutos de jogo (a pausa não conta), avisa no último minuto e desliga sozinho.
// ============================================================
const MINUTOS_DO_MODO_CRIANCA = 10;
function Crianca(chave) {
  const total = MINUTOS_DO_MODO_CRIANCA * 60; let on = false, resta = total; try { on = localStorage.getItem(chave) === '1'; } catch { }
  const pinta = () => { for (const b of document.querySelectorAll('.crianca')) { b.textContent = 'Modo criança: ' + (on ? 'ligado' : 'desligado'); b.setAttribute('aria-pressed', on); } };
  const poe = v => { on = v; resta = total; try { localStorage.setItem(chave, v ? '1' : '0'); } catch { } pinta(); };
  for (const b of document.querySelectorAll('.crianca')) b.onclick = () => poe(!on); pinta();
  return {
    get ligado() { return on; }, get texto() { const s = Math.ceil(resta); return `Modo criança ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; },
    // chamado a cada passo do jogo; devolve um recado quando há o que avisar
    conta(dt) { if (!on) return null; const a = resta; resta -= dt; if (resta <= 0) { poe(false); return 'acabou'; } return a > 60 && resta <= 60 ? 'minuto' : null; },
  };
}
