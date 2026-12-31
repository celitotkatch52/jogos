#!/usr/bin/env bash
# Envia o site por FTP. Precisa de FTP_HOST, FTP_USUARIO e LFTP_PASSWORD.
# Serve para um usuário de FTP que só enxerga a pasta dos jogos (o recomendado) ou para um que enxerga o "www".
# Nunca escreve na pasta do site oficial: ou é "www/jogos", ou é a pasta própria do usuário restrito.
set -euo pipefail
abre="set cmd:fail-exit yes; set ftp:ssl-force ${FTP_TLS:-yes}; set ftp:ssl-protect-data yes; set net:max-retries 3; set net:timeout 30; open --env-password -u '$FTP_USUARIO' 'ftp://$FTP_HOST';"
raiz=$(lftp -c "$abre cls -1")
if grep -qx 'www/\?' <<<"$raiz"; then
  pasta=www/jogos
  lftp -c "$abre cls -1 www" | grep -qx 'www/jogos/\?\|jogos/\?' || { echo "::error::Não achei a pasta www/jogos. Nada foi enviado."; exit 1; }
elif grep -qxE 'jogos/?' <<<"$raiz"; then
  echo "::error::Este usuário parece enxergar o site oficial. Limite ele à pasta www/jogos. Nada foi enviado."; exit 1
else
  pasta=.
fi
echo "Enviando para: $pasta"
lftp -c "$abre mirror --reverse --verbose --no-perms --exclude-glob .git/ --exclude-glob .github/ --exclude-glob README.md . $pasta"
