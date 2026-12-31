<?php
// Ranking de todos os jogadores, no site do fliperama. Faz o mesmo que netlify/functions/ranking.mjs, em PHP.
// Guarda só apelido e pontos: nada de e-mail, aparelho ou endereço.
//   GET  ranking.php              devolve a lista, do maior para o menor
//   POST ranking.php {nome,pts}   entra com uma corrida e devolve a lista nova
const LETRAS = 12, GUARDA = 50, MAXIMO = 3000000, POR_MINUTO = 60;
// enquanto o endereço antigo existir, os recordes feitos lá também entram aqui
const ANTIGO = 'https://fuga-da-onca.netlify.app/api/ranking', A_CADA = 600;
const FEIAS = '/(porra|caralh|merda|bucet|puta|viad|cuzao|foder|fodas|arromb|piroca|pinto duro|nazi|hitler|estupr)/';

header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff');
function responde($corpo, $status = 200) { http_response_code($status); echo json_encode($corpo, JSON_UNESCAPED_UNICODE); exit; }

function limpaNome($t) {
  if (!is_string($t) || !preg_match('//u', $t)) return '';
  $t = trim(preg_replace('/\s+/u', ' ', preg_replace('/[\p{C}<>]/u', '', $t)));
  return trim(implode('', array_slice(preg_split('//u', $t, -1, PREG_SPLIT_NO_EMPTY), 0, LETRAS)));
}
const MAIUSCULAS = ['Á'=>'á','À'=>'à','Â'=>'â','Ã'=>'ã','Ä'=>'ä','É'=>'é','È'=>'è','Ê'=>'ê','Ë'=>'ë','Í'=>'í','Ì'=>'ì','Î'=>'î','Ï'=>'ï','Ó'=>'ó','Ò'=>'ò','Ô'=>'ô','Õ'=>'õ','Ö'=>'ö','Ú'=>'ú','Ù'=>'ù','Û'=>'û','Ü'=>'ü','Ç'=>'ç','Ñ'=>'ñ'];
const SEM_ACENTO = ['á'=>'a','à'=>'a','â'=>'a','ã'=>'a','ä'=>'a','é'=>'e','è'=>'e','ê'=>'e','ë'=>'e','í'=>'i','ì'=>'i','î'=>'i','ï'=>'i','ó'=>'o','ò'=>'o','ô'=>'o','õ'=>'o','ö'=>'o','ú'=>'u','ù'=>'u','û'=>'u','ü'=>'u','ç'=>'c','ñ'=>'n'];
function minusculo($t) { return strtolower(strtr($t, MAIUSCULAS)); }
function feio($t) { return (bool)preg_match(FEIAS, preg_replace('/[^a-z ]/', '', strtr(minusculo(preg_replace('/\p{Mn}/u', '', $t)), SEM_ACENTO))); }
// cada nome aparece uma vez, com a melhor corrida; em empate, quem chegou primeiro fica na frente
function poe($lista, $nome, $pts) {
  $nova = []; foreach ($lista as $r) { if (minusculo($r['nome']) === minusculo($nome)) { if ($r['pts'] >= $pts) return $lista; continue; } $nova[] = $r; }
  $i = 0; while ($i < count($nova) && $nova[$i]['pts'] >= $pts) $i++;
  array_splice($nova, $i, 0, [['nome' => $nome, 'pts' => $pts]]); return array_slice($nova, 0, GUARDA);
}
function vale($pts) { return is_int($pts) && $pts > 0 && $pts <= MAXIMO; }

// o arquivo começa com "exit": mesmo que alguém abra o endereço dele, não aparece nada
$pasta = __DIR__ . '/dados'; if (!is_dir($pasta)) @mkdir($pasta, 0755);
$f = @fopen("$pasta/ranking.php", 'c+'); if (!$f) responde(['erro' => 'Sem lugar para guardar'], 500);
const TRAVA = "<?php exit; ?>\n";
function le($f) { rewind($f); $d = json_decode(substr((string)stream_get_contents($f), strlen(TRAVA)), true); return is_array($d) && isset($d['lista']) ? $d : ['lista' => [], 'buscou' => 0]; }
function grava($f, $d) { $t = TRAVA . json_encode($d, JSON_UNESCAPED_UNICODE); rewind($f); fwrite($f, $t); ftruncate($f, strlen($t)); fflush($f); }

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET'; $nova = null;
if ($metodo === 'POST') {
  $t = file_get_contents('php://input', false, null, 0, 400); $d = strlen($t) > 300 ? null : json_decode($t, true);
  $nome = is_array($d) ? limpaNome($d['nome'] ?? null) : ''; $pts = is_array($d) ? ($d['pts'] ?? null) : null;
  if ($nome === '' || !vale($pts)) responde(['erro' => 'Pedido inválido'], 400);
  if (feio($nome)) responde(['erro' => 'Escolha outro apelido'], 422);
  // freio: no máximo 60 corridas por minuto do mesmo lugar
  $c = @fopen(sys_get_temp_dir() . '/jr-' . substr(hash('sha256', __DIR__ . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 24), 'c+');
  if ($c) { flock($c, LOCK_EX); $q = json_decode(stream_get_contents($c), true); if (!$q || time() - $q[0] > 60) $q = [time(), 0]; $q[1]++; rewind($c); ftruncate($c, 0); fwrite($c, json_encode($q)); flock($c, LOCK_UN); fclose($c); if ($q[1] > POR_MINUTO) responde(['erro' => 'Devagar'], 429); }
  $nova = [$nome, $pts];
} elseif ($metodo !== 'GET') responde(['erro' => 'Pedido desconhecido'], 405);

flock($f, LOCK_EX); $d = le($f); $antes = $d;
$buscar = ANTIGO !== '' && time() - $d['buscou'] > A_CADA && function_exists('curl_init');
if ($buscar) $d['buscou'] = time(); // marca antes, para os outros não buscarem juntos
if ($nova) $d['lista'] = poe($d['lista'], $nova[0], $nova[1]);
if ($d !== $antes) grava($f, $d); flock($f, LOCK_UN);
if ($buscar) {
  $c = curl_init(getenv('RANKING_ANTIGO') ?: ANTIGO); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 4, CURLOPT_FAILONERROR => true]); $l = json_decode((string)curl_exec($c), true);
  if (is_array($l)) { flock($f, LOCK_EX); $d = le($f); $antes = $d; foreach ($l as $r) { $n = limpaNome($r['nome'] ?? null); $p = $r['pts'] ?? null; if ($n !== '' && vale($p) && !feio($n)) $d['lista'] = poe($d['lista'], $n, $p); } if ($d !== $antes) grava($f, $d); flock($f, LOCK_UN); }
}
fclose($f); responde($d['lista']);
