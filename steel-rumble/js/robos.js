// ============================================================
//  ROBÔS — comece por aqui! Mude os números e veja o que acontece.
//
//  forca       quanto dói o golpe        (1 = normal)
//  velocidade  quanto anda por quadro    (3 = lento, 6 = rápido)
//  defesa      quanto aguenta            (1 = normal)
//  escala      tamanho do robô           (1 = normal)
//  especial    investida | raio | serra | ima | terremoto | arrancada | tambor | rugido
//  cabeca      cabine | antena | viseira | cupula | chifres | guepardo | gorila | leao
//  corpo       caixa | cunha | barril | nucleo | felino | peitoral
//  mao         punho | garra | serra | ima | pata
//  Se quiser:  pintas (cor das manchas), rabo (guepardo | leao), bracos (1 = normal)
// ============================================================
const ROBOS = [
  {
    id: 'trator', nome: 'TRATOR', frase: 'Bate devagar. Só precisa de uma.',
    cor: '#f2b01e', cor2: '#3b3f46', olho: '#ff5a36',
    forca: 1.16, velocidade: 3.3, defesa: 1.08, escala: 1.1,
    especial: 'investida', nomeEspecial: 'Investida',
    cabeca: 'cabine', corpo: 'caixa', mao: 'punho',
  },
  {
    id: 'faisca', nome: 'FAÍSCA', frase: 'Pisca e você já levou três.',
    cor: '#19b5c9', cor2: '#e9eef0', olho: '#fff27a',
    forca: 1.1, velocidade: 5.6, defesa: 1.08, escala: 0.95,
    especial: 'raio', nomeEspecial: 'Raio',
    cabeca: 'antena', corpo: 'cunha', mao: 'garra',
  },
  {
    id: 'serrote', nome: 'SERROTE', frase: 'Veio da marcenaria. Corta tudo.',
    cor: '#d8472b', cor2: '#c9a272', olho: '#9dffb0',
    forca: 1.1, velocidade: 4.4, defesa: 1.04, escala: 1,
    especial: 'serra', nomeEspecial: 'Serra Voadora',
    cabeca: 'viseira', corpo: 'barril', mao: 'serra',
  },
  {
    id: 'ima', nome: 'ÍMÃ', frase: 'Não adianta fugir dele.',
    cor: '#7d55c7', cor2: '#cfd3dc', olho: '#ff7ad1',
    forca: 1.0, velocidade: 4.1, defesa: 1.08, escala: 1.02,
    especial: 'ima', nomeEspecial: 'Puxão',
    cabeca: 'cupula', corpo: 'nucleo', mao: 'ima',
  },
  {
    id: 'guepardo', nome: 'GUEPARDO', frase: 'Quando você viu, ele já passou.',
    cor: '#1d5be0', cor2: '#e8dcc0', olho: '#ffc21f', pintas: '#0b1d4f', rabo: 'guepardo',
    forca: 1.05, velocidade: 6.4, defesa: 1.0, escala: 0.97,
    especial: 'arrancada', nomeEspecial: 'Arrancada',
    cabeca: 'guepardo', corpo: 'felino', mao: 'pata',
  },
  {
    id: 'gorila', nome: 'GORILA', frase: 'Bate no peito antes. Depois, em você.',
    cor: '#454c5a', cor2: '#b4bcc7', olho: '#ff8a1f', bracos: 1.2,
    forca: 1.1, velocidade: 3.5, defesa: 1.08, escala: 1.12,
    especial: 'tambor', nomeEspecial: 'Batida no Peito',
    cabeca: 'gorila', corpo: 'peitoral', mao: 'punho',
  },
  {
    id: 'leao', nome: 'LEÃO', frase: 'Um rugido e a arena cala.',
    cor: '#d9962b', cor2: '#8f3318', olho: '#5dffc0', rabo: 'leao',
    forca: 1.14, velocidade: 4.7, defesa: 1.06, escala: 1.04,
    especial: 'rugido', nomeEspecial: 'Rugido',
    cabeca: 'leao', corpo: 'felino', mao: 'pata',
  },
  {
    // Chefão: só aparece para jogar depois que você vence o torneio
    id: 'tita', nome: 'TITÃ', frase: 'O dono da arena.', chefe: true,
    cor: '#4d5a52', cor2: '#c8442c', olho: '#ff2e2e',
    forca: 1.3, velocidade: 3.4, defesa: 1.3, escala: 1.28,
    especial: 'terremoto', nomeEspecial: 'Terremoto',
    cabeca: 'chifres', corpo: 'caixa', mao: 'punho',
  },
];

// Golpes. Tempos em quadros (60 quadros = 1 segundo).
//  prepara: antes de acertar | ativo: enquanto acerta | volta: descanso
const GOLPES = {
  soco1:  { prepara: 5,  ativo: 4, volta: 9,  dano: 5,  alcance: 92,  empurra: 3,  tonto: 17 },
  soco2:  { prepara: 5,  ativo: 4, volta: 10, dano: 5,  alcance: 96,  empurra: 3,  tonto: 18 },
  soco3:  { prepara: 7,  ativo: 5, volta: 20, dano: 9,  alcance: 92,  empurra: 6,  tonto: 30, levanta: 11 },
  chute:  { prepara: 9,  ativo: 5, volta: 16, dano: 9,  alcance: 118, empurra: 10, tonto: 22 },
  voadora:{ prepara: 4,  ativo: 18,volta: 6,  dano: 8,  alcance: 92,  empurra: 7,  tonto: 22 },
};

const REGRAS = {
  tempoDoRound: 60,       // segundos
  vitoriasParaVencer: 2,  // rounds
  custoEspecial: 50,      // energia gasta (o máximo é 100)
  danoArremesso: 13,      // agarrão: pega o outro e joga longe
  danoNaDefesa: 0.18,     // quanto passa quando o robô defende
  gravidade: 0.85,
  pulo: 16,
};
