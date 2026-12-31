<?php
// ============================================================
//  SALA — só apresenta um celular para o outro.
//  Guarda por pouco tempo o código da sala e os recados que os dois precisam trocar para
//  se ligarem. A luta não passa por aqui: vai direto de um celular para o outro.
// ============================================================
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sem I, L, O, 0 e 1, que confundem
const VALIDADE = 1800;      // sala parada some depois de 30 minutos
const MAX_SALAS = 300, MAX_ERROS = 40, MAX_CRIAR = 60, MAX_RECADO = 12000, MAX_FILA = 12;

header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff');
function diz($m) { echo json_encode($m); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); diz(['erro' => 'metodo']); }
$p = json_decode(file_get_contents('php://input', false, null, 0, 20000), true); if (!is_array($p)) { http_response_code(400); diz(['erro' => 'pedido']); }

$dir = sys_get_temp_dir() . '/steel-rumble-' . substr(md5(__DIR__), 0, 12); if (!is_dir($dir)) @mkdir($dir, 0700, true);
if (!is_dir($dir) || !is_writable($dir)) { http_response_code(500); diz(['erro' => 'gravar']); }

// abre um arquivo com trava, deixa a função mexer e grava de volta (null = apaga)
function mexe($arq, $fn, $cria = false) {
  $f = @fopen($arq, $cria ? 'c+' : 'r+'); if (!$f) return $fn(null)[1];
  flock($f, LOCK_EX); $d = json_decode(stream_get_contents($f), true); [$novo, $volta] = $fn($d);
  if ($novo === null) @unlink($arq); else { rewind($f); ftruncate($f, 0); fwrite($f, json_encode($novo)); fflush($f); }
  flock($f, LOCK_UN); fclose($f); return $volta;
}
// limita quantas vezes o mesmo endereço cria sala ou erra o código, a cada 10 minutos
function passou($dir, $tipo, $max, $soma = 1) {
  $arq = "$dir/ip-" . substr(hash('sha256', $tipo . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 24);
  return mexe($arq, function ($d) use ($max, $soma) { if (!$d || time() - $d['h'] > 600) $d = ['h' => time(), 'n' => 0]; $d['n'] += $soma; return [$d, $d['n'] > $max]; }, true);
}
if (random_int(1, 20) === 1) foreach (glob("$dir/*") as $a) if (time() - @filemtime($a) > VALIDADE) @unlink($a);

$acao = $p['acao'] ?? ''; $codigo = strtoupper((string)($p['codigo'] ?? '')); $chave = (string)($p['chave'] ?? '');
if ($acao !== 'criar' && !preg_match('/^[' . LETRAS . ']{4}$/', $codigo)) diz(['erro' => 'naoexiste']);
$arq = "$dir/sala-$codigo";
$velha = function ($d) { return !$d || time() - $d['h'] > VALIDADE; };

if ($acao === 'criar') {
  if (passou($dir, 'criar', MAX_CRIAR)) diz(['erro' => 'calma']);
  if (count(glob("$dir/sala-*")) >= MAX_SALAS) diz(['erro' => 'cheio']);
  $chave = bin2hex(random_bytes(12));
  for ($i = 0; $i < 20; $i++) {
    $codigo = ''; for ($k = 0; $k < 4; $k++) $codigo .= LETRAS[random_int(0, strlen(LETRAS) - 1)];
    $f = @fopen("$dir/sala-$codigo", 'x'); if (!$f) continue;
    fwrite($f, json_encode(['h' => time(), 'chave' => [$chave, null], 'rele' => $rele = bin2hex(random_bytes(12)), 'fila' => [[], []], 'visto' => [time(), 0]])); fclose($f); diz(['codigo' => $codigo, 'chave' => $chave, 'lado' => 0, 'rele' => $rele]);
  }
  diz(['erro' => 'cheio']);
}
if ($acao === 'entrar') {
  if (passou($dir, 'erro', MAX_ERROS, 0)) diz(['erro' => 'calma']);
  $nova = bin2hex(random_bytes(12));
  $r = mexe($arq, function ($d) use ($nova, $velha) {
    if ($velha($d)) return [null, ['erro' => 'naoexiste']]; if ($d['chave'][1]) return [$d, ['erro' => 'ocupada']];
    $d['chave'][1] = $nova; $d['visto'][1] = $d['h'] = time(); return [$d, ['chave' => $nova, 'lado' => 1, 'rele' => $d['rele']]];
  });
  if (($r['erro'] ?? '') === 'naoexiste') passou($dir, 'erro', MAX_ERROS); else if (!isset($r['erro'])) $r['codigo'] = $codigo;
  diz($r);
}
// daqui para baixo, só quem tem a chave da sala
diz(mexe($arq, function ($d) use ($acao, $chave, $p, $velha) {
  if ($velha($d)) return [null, ['erro' => 'acabou']];
  $lado = $chave === '' ? false : array_search($chave, $d['chave'], true); if ($lado === false) return [$d, ['erro' => 'acabou']];
  if ($acao === 'sair') return [null, ['ok' => 1]];
  $d['visto'][$lado] = $d['h'] = time(); $outro = 1 - $lado;
  if (isset($p['recado'])) { $r = json_encode($p['recado']); if (strlen($r) > MAX_RECADO) return [$d, ['erro' => 'pedido']]; $d['fila'][$outro][] = $p['recado']; $d['fila'][$outro] = array_slice($d['fila'][$outro], -MAX_FILA); }
  if ($acao !== 'olha') return [$d, ['ok' => 1]];
  $recados = $d['fila'][$lado]; $d['fila'][$lado] = [];
  return [$d, ['recados' => $recados, 'outro' => $d['visto'][$outro] ? time() - $d['visto'][$outro] : -1]];
}));
