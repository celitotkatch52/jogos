<?php
// ============================================================
//  ATUALIZAR — busca no GitHub a versão aprovada (ramo master) e coloca nesta pasta.
//  Não tem senha: só sabe baixar deste repositório e só escreve dentro desta pasta.
//  Por isso, quem abrir este endereço no máximo publica o que já estava aprovado.
// ============================================================
const ORIGEM = 'https://codeload.github.com/celitotkatch52/jogos/zip/refs/heads/master';
const IGNORA = ['.github', 'repetidor', 'README.md', '.gitignore'];
const TIPOS = ['html', 'js', 'css', 'jpg', 'png', 'webp', 'svg', 'woff2', 'mp3', 'json', 'txt', 'webmanifest'];
const LIMITE = 60 * 1024 * 1024;

header('Content-Type: text/plain; charset=utf-8'); header('Cache-Control: no-store');
function fim($codigo, $texto) { http_response_code($codigo); echo $texto, "\n"; exit; }

$destino = __DIR__; $tmp = sys_get_temp_dir(); $marca = $tmp . '/jogos-' . md5($destino);
if (!class_exists('ZipArchive')) fim(500, 'Falta a extensão zip no PHP. Ative em Configuração PHP.');
if (!is_writable($destino)) fim(500, 'O PHP não tem permissão para escrever nesta pasta.');
$trava = fopen($marca . '.lock', 'c'); if (!$trava || !flock($trava, LOCK_EX | LOCK_NB)) fim(429, 'Já tem uma atualização em andamento.');
if (is_file($marca . '.hora') && time() - filemtime($marca . '.hora') < 20) fim(429, 'Acabou de atualizar. Espere uns segundos.');
touch($marca . '.hora');

$origem = PHP_SAPI === 'cli' && getenv('ORIGEM') ? getenv('ORIGEM') : ORIGEM; $zip = $marca . '.zip';
if (function_exists('curl_init') && strpos($origem, 'https://') === 0) {
  $f = fopen($zip, 'wb'); $c = curl_init($origem);
  curl_setopt_array($c, [CURLOPT_FILE => $f, CURLOPT_FOLLOWLOCATION => false, CURLOPT_FAILONERROR => true, CURLOPT_TIMEOUT => 60, CURLOPT_USERAGENT => 'fliperama']);
  $ok = curl_exec($c); $erro = curl_error($c); fclose($f);
} else { $ok = @copy($origem, $zip); $erro = 'não consegui baixar'; }
if (!$ok) fim(502, "Não consegui buscar no GitHub: $erro");

// primeiro lê tudo; só mexe no site se o pacote estiver inteiro
$z = new ZipArchive; if ($z->open($zip, ZipArchive::CHECKCONS) !== true) fim(502, 'O pacote veio com defeito. Nada mudou.');
$novos = []; $total = 0;
for ($i = 0; $i < $z->numFiles; $i++) {
  $nome = $z->getNameIndex($i); $p = strpos($nome, '/'); $rel = $p === false ? '' : substr($nome, $p + 1);
  if ($rel === '' || substr($rel, -1) === '/') continue;
  if (in_array(explode('/', $rel)[0], IGNORA, true)) continue;
  if (preg_match('#(^|/)\.\.(/|$)|^/|\\\\#', $rel)) fim(502, 'Nome de arquivo estranho no pacote. Nada mudou.');
  if (!in_array($rel, ['.htaccess', 'atualizar.php', 'steel-rumble/sala.php', 'jungle-rush/ranking.php', 'conta.php'], true) && !in_array(strtolower(pathinfo($rel, PATHINFO_EXTENSION)), TIPOS, true)) continue;
  $dado = $z->getFromIndex($i); if ($dado === false || ($total += strlen($dado)) > LIMITE) fim(502, 'O pacote veio com defeito. Nada mudou.');
  $novos[$rel] = $dado;
}
$z->close(); unlink($zip);
if (!isset($novos['index.html'])) fim(502, 'O pacote veio sem a vitrine. Nada mudou.');

$mudou = 0;
foreach ($novos as $rel => $dado) {
  $alvo = $destino . '/' . $rel; $pasta = dirname($alvo);
  if (is_file($alvo) && md5_file($alvo) === md5($dado)) continue;
  if (!is_dir($pasta) && !mkdir($pasta, 0755, true)) fim(500, "Não consegui criar a pasta de $rel");
  $parte = $alvo . '.novo'; if (file_put_contents($parte, $dado) !== strlen($dado) || !rename($parte, $alvo)) fim(500, "Não consegui gravar $rel");
  @chmod($alvo, 0644); $mudou++;
}
// a página padrão da KingHost ficaria na frente da vitrine
$velha = $destino . '/index.htm'; if (is_file($velha) && stripos(file_get_contents($velha), 'kinghost') !== false) { unlink($velha); $mudou++; }
fim(200, "Tudo certo! Arquivos no site: " . count($novos) . ". Mudaram agora: $mudou.");
