<?php
// ============================================================
//  CONTA — cadastro único do fliperama: apelido e senha de 4 números.
//  Guarda só o apelido, a senha embaralhada e o progresso nos jogos. Nada de e-mail, telefone ou nome completo.
//  Cada conta é um arquivo em dados/, que começa com "exit": aberto pelo navegador, não mostra nada.
//  Gerente: a conta que está em GERENTES pode liberar senha nova para quem esqueceu.
//  Só coloque ali um apelido que já tenha dono: php -r "echo hash('sha256','apelido');" (minúsculo, sem acento).
// ============================================================
const JOGOS = ['vespeiro-recorde', 'rasante-recorde', 'carcara-recorde', 'steel-rumble', 'fuga-recorde', 'fuga-cofre', 'fuga-missoes', 'fuga-skin']; // o que acompanha a conta
const GERENTES = ['096b3764d961902778a5be89d855dba5968443126cd74effcd5280989e2673a6'];
const TRAVA = "<?php exit; ?>\n", BISCOITO = 'fliperama', DURA = 31536000, MAX_SESSOES = 10, MAX_CONTAS = 5000;
const FEIAS = '/(porra|caralh|merda|bucet|puta|viad|cuzao|foder|fodas|arromb|piroca|pintoduro|nazi|hitler|estupr)/';
const RESERVADOS = '/(admin|gerente|jatoba|fliperama)/';

header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff');
function diz($m, $c = 200) { http_response_code($c); echo json_encode($m, JSON_UNESCAPED_UNICODE); exit; }
function erro($t, $c = 400) { diz(['erro' => $t], $c); }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') erro('Pedido desconhecido', 405);
// só aceita pedido feito por uma página deste mesmo site
$de = $_SERVER['HTTP_ORIGIN'] ?? ''; if ($de !== '' && parse_url($de, PHP_URL_HOST) . (($q = parse_url($de, PHP_URL_PORT)) ? ":$q" : '') !== ($_SERVER['HTTP_HOST'] ?? '')) erro('Pedido de outro site', 403);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) erro('Pedido inválido');
$p = json_decode(file_get_contents('php://input', false, null, 0, 40000), true); if (!is_array($p)) erro('Pedido inválido');

$pasta = __DIR__ . '/dados'; if (!is_dir($pasta)) @mkdir($pasta, 0755); if (!is_writable($pasta)) erro('Sem lugar para guardar', 500);

const ACENTOS = ['Á'=>'a','À'=>'a','Â'=>'a','Ã'=>'a','Ä'=>'a','á'=>'a','à'=>'a','â'=>'a','ã'=>'a','ä'=>'a','É'=>'e','È'=>'e','Ê'=>'e','Ë'=>'e','é'=>'e','è'=>'e','ê'=>'e','ë'=>'e','Í'=>'i','Ì'=>'i','Î'=>'i','Ï'=>'i','í'=>'i','ì'=>'i','î'=>'i','ï'=>'i','Ó'=>'o','Ò'=>'o','Ô'=>'o','Õ'=>'o','Ö'=>'o','ó'=>'o','ò'=>'o','ô'=>'o','õ'=>'o','ö'=>'o','Ú'=>'u','Ù'=>'u','Û'=>'u','Ü'=>'u','ú'=>'u','ù'=>'u','û'=>'u','ü'=>'u','Ç'=>'c','ç'=>'c','Ñ'=>'n','ñ'=>'n'];
// "João", "joao" e "JOÃO" são a mesma pessoa
function chave($t) { return preg_replace('/[^a-z0-9]/', '', strtolower(strtr($t, ACENTOS))); }
function apelido($t) {
  if (!is_string($t) || !preg_match('//u', $t)) return null; $t = trim(preg_replace('/\s+/u', ' ', $t));
  $n = count(preg_split('//u', $t, -1, PREG_SPLIT_NO_EMPTY)); if ($n < 2 || $n > 12 || preg_match('/[^a-z0-9 _.\-]/i', strtr($t, ACENTOS)) || strlen(chave($t)) < 2) return null; return $t;
}
function arquivo($chave) { global $pasta; return $pasta . '/u-' . substr(hash('sha256', $chave), 0, 32) . '.php'; }
// abre com trava, deixa mexer e grava. $fn recebe os dados (null = não existe) e devolve [dados novos ou false para não gravar, resposta]
function mexe($arq, $fn, $cria = false) {
  $f = @fopen($arq, $cria ? 'c+' : 'r+'); if (!$f) return $fn(null)[1]; flock($f, LOCK_EX);
  $d = json_decode(substr((string)stream_get_contents($f), strlen(TRAVA)), true); [$novo, $volta] = $fn(is_array($d) ? $d : null);
  if ($novo === null) @unlink($arq); elseif ($novo !== false) { $t = TRAVA . json_encode($novo, JSON_UNESCAPED_UNICODE); rewind($f); fwrite($f, $t); ftruncate($f, strlen($t)); fflush($f); }
  flock($f, LOCK_UN); fclose($f); return $volta;
}
function passou($tipo, $max, $soma = 1) { // freio por endereço, por hora
  $arq = sys_get_temp_dir() . '/conta-' . substr(hash('sha256', __DIR__ . $tipo . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 28);
  return mexe($arq, function ($d) use ($max, $soma) { if (!$d || time() - $d['h'] > 3600) $d = ['h' => time(), 'n' => 0]; $d['n'] += $soma; return [$d, $d['n'] > $max]; }, true);
}
function senhaOk($s) { return is_string($s) && preg_match('/^\d{4}$/', $s) === 1; }
function facil($s) { return preg_match('/^(\d)\1{3}$/', $s) || in_array($s, ['1234', '4321', '0123', '1212'], true); }
function biscoito($v, $dura) {
  $seguro = ($_SERVER['HTTPS'] ?? '') !== '' && $_SERVER['HTTPS'] !== 'off' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https' || !preg_match('/^(localhost|127\.)/', $_SERVER['HTTP_HOST'] ?? '');
  setcookie(BISCOITO, $v, ['expires' => $dura ? time() + $dura : 1, 'path' => rtrim(dirname($_SERVER['SCRIPT_NAME']), '/') . '/', 'secure' => $seguro, 'httponly' => true, 'samesite' => 'Lax']);
}
function abreSessao(&$d, $chave) { $s = bin2hex(random_bytes(24)); $d['sessoes'][] = ['h' => hash('sha256', $s), 't' => time()]; $d['sessoes'] = array_slice($d['sessoes'], -MAX_SESSOES); biscoito("$chave.$s", DURA); }
function gerente($chave) { return in_array(hash('sha256', $chave), GERENTES, true); }
function mostra($d, $chave) { return ['apelido' => $d['apelido'], 'v' => $d['v'], 'dados' => (object)$d['dados'], 'ops' => $d['ops'], 'gerente' => gerente($chave)]; }

$acao = $p['acao'] ?? '';
if ($acao === 'criar') {
  $nome = apelido($p['apelido'] ?? null); $senha = $p['senha'] ?? null;
  if ($nome === null) erro('O apelido precisa ter de 2 a 12 letras ou números.'); $c = chave($nome);
  if (preg_match(FEIAS, $c) || preg_match(RESERVADOS, $c)) erro('Escolha outro apelido.'); if (!senhaOk($senha)) erro('A senha são 4 números.'); if (facil($senha)) erro('Essa senha é fácil demais. Escolha outros números.');
  if (passou('criar', 30)) erro('Muitas contas criadas agora há pouco. Tente mais tarde.', 429); if (count(glob("$pasta/u-*.php")) >= MAX_CONTAS) erro('O fliperama está lotado.', 503);
  $h = password_hash($senha, PASSWORD_DEFAULT);
  $r = mexe(arquivo($c), function ($d) use ($nome, $c, $h) {
    if ($d) return [false, ['erro' => 'Esse apelido já tem dono. Se for você, toque em Entrar.']];
    $d = ['apelido' => $nome, 'senha' => $h, 'criado' => time(), 'sessoes' => [], 'v' => 0, 'dados' => [], 'ops' => [], 'erros' => 0, 'ate' => 0]; abreSessao($d, $c); return [$d, mostra($d, $c)];
  }, true);
  diz($r, isset($r['erro']) ? 409 : 200);
}
// o ranking sai dos recordes guardados nas contas; a conta pronta vale por 15 segundos
if ($acao === 'ranking') {
  $j = $p['jogo'] ?? ''; if (!in_array($j, ['rasante-recorde', 'carcara-recorde', 'vespeiro-recorde'], true)) erro('Pedido desconhecido'); $arq = "$pasta/ranking-$j.php";
  if (!is_file($arq) || time() - filemtime($arq) > 15) {
    $l = []; foreach (glob("$pasta/u-*.php") as $u) { $d = json_decode(substr((string)@file_get_contents($u), strlen(TRAVA)), true); $n = (int)($d['dados'][$j] ?? 0); if ($n > 0 && $n < 100000000) $l[] = ['apelido' => $d['apelido'], 'pontos' => $n]; }
    usort($l, function ($a, $b) { return $b['pontos'] - $a['pontos']; }); file_put_contents($arq, TRAVA . json_encode(array_slice($l, 0, 50), JSON_UNESCAPED_UNICODE), LOCK_EX);
  }
  diz(['lista' => json_decode(substr((string)file_get_contents($arq), strlen(TRAVA)), true) ?: []]);
}
if ($acao === 'entrar') {
  $c = chave(is_string($p['apelido'] ?? null) ? $p['apelido'] : ''); $senha = $p['senha'] ?? null; if ($c === '' || !senhaOk($senha)) erro('Digite o apelido e os 4 números.');
  if (passou('errou', 40, 0)) erro('Muitas tentativas. Espere uma hora.', 429);
  $r = mexe(arquivo($c), function ($d) use ($c, $senha) {
    if (!$d) return [false, ['erro' => 'Apelido ou senha não conferem.']]; if ($d['ate'] > time()) return [false, ['erro' => 'Muitas tentativas. Espere ' . ceil(($d['ate'] - time()) / 60) . ' min.', 'espera' => 1]];
    if (!password_verify($senha, $d['senha'])) { $d['erros']++; if ($d['erros'] % 5 === 0) $d['ate'] = time() + min(7200, 600 * 2 ** ($d['erros'] / 5 - 1)); return [$d, ['erro' => 'Apelido ou senha não conferem.']]; }
    $d['erros'] = 0; $d['ate'] = 0; abreSessao($d, $c); return [$d, mostra($d, $c)];
  });
  if (isset($r['erro']) && !isset($r['espera'])) passou('errou', 40); diz($r, isset($r['erro']) ? 403 : 200);
}

// ---- daqui para baixo, só quem está na conta ----
[$c, $s] = array_pad(explode('.', (string)($_COOKIE[BISCOITO] ?? ''), 2), 2, ''); if ($c === '' || $c !== chave($c) || $s === '') erro('Entre na sua conta.', 401); $h = hash('sha256', $s);
$r = mexe(arquivo($c), function ($d) use ($acao, $p, $c, $h, $pasta) {
  if (!$d) return [false, ['sai' => 1]]; $k = false; foreach ($d['sessoes'] as $i => $x) if (hash_equals($x['h'], $h) && time() - $x['t'] < DURA) $k = $i; if ($k === false) return [false, ['sai' => 1]];
  if ($acao === 'eu') return [false, mostra($d, $c)];
  if ($acao === 'guarda') {
    if (($p['v'] ?? -1) !== $d['v']) return [false, mostra($d, $c) + ['mudou' => 1]]; // outro aparelho guardou antes: o jogo junta e manda de novo
    if (!is_array($p['dados'] ?? null) || !is_string($p['op'] ?? null) || strlen($p['op']) > 40) return [false, ['erro' => 'Pedido inválido']];
    foreach ($p['dados'] as $n => $v) { if (!in_array($n, JOGOS, true) || !is_string($v) || strlen($v) > 6000) return [false, ['erro' => 'Pedido inválido']]; if (is_file("$pasta/ranking-$n.php")) @unlink("$pasta/ranking-$n.php"); $d['dados'][$n] = $v; }
    $d['v']++; $d['ops'][] = $p['op']; $d['ops'] = array_slice($d['ops'], -12); return [$d, mostra($d, $c)];
  }
  if ($acao === 'sair') { array_splice($d['sessoes'], $k, 1); return [$d, ['sai' => 2]]; }
  if ($acao === 'trocar' || $acao === 'apagar') {
    if ($d['ate'] > time() || !password_verify(is_string($p['senha'] ?? null) ? $p['senha'] : '', $d['senha'])) { $d['erros']++; if ($d['erros'] % 5 === 0) $d['ate'] = time() + 600; return [$d, ['erro' => $d['ate'] > time() ? 'Muitas tentativas. Espere 10 min.' : 'A senha de agora não confere.']]; }
    if ($acao === 'apagar') return [null, ['sai' => 2]];
    $n = $p['nova'] ?? null; if (!senhaOk($n)) return [false, ['erro' => 'A senha são 4 números.']]; if (facil($n)) return [false, ['erro' => 'Essa senha é fácil demais. Escolha outros números.']];
    $d['senha'] = password_hash($n, PASSWORD_DEFAULT); $d['erros'] = 0; $d['sessoes'] = [$d['sessoes'][$k]]; return [$d, ['ok' => 1]];
  }
  if ($acao === 'liberar') return [false, gerente($c) ? ['pode' => 1] : ['erro' => 'Só o gerente pode fazer isso.']];
  return [false, ['erro' => 'Pedido desconhecido']];
});
if (isset($r['sai'])) { biscoito('', 0); $r['sai'] === 1 ? erro('Entre na sua conta.', 401) : diz(['ok' => 1]); }
if (isset($r['pode'])) {
  $o = chave(is_string($p['apelido'] ?? null) ? $p['apelido'] : ''); do { $n = str_pad((string)random_int(0, 9999), 4, '0', STR_PAD_LEFT); } while (facil($n));
  $r = mexe(arquivo($o), function ($d) use ($n) { if (!$d) return [false, ['erro' => 'Não achei esse apelido.']]; $d['senha'] = password_hash($n, PASSWORD_DEFAULT); $d['sessoes'] = []; $d['erros'] = $d['ate'] = 0; return [$d, ['apelido' => $d['apelido'], 'nova' => $n]]; });
}
diz($r, isset($r['erro']) ? 400 : 200);
