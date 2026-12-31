#!/usr/bin/env bash
# Envia o site por FTP. Precisa de FTP_HOST, FTP_USUARIO e LFTP_PASSWORD.
# Serve para um usuário de FTP que só enxerga a pasta dos jogos (o recomendado) ou para um que enxerga o "www".
# Nunca escreve na pasta do site oficial: ou é "www/jogos", ou é a pasta própria do usuário restrito.
set -euo pipefail

# O FTP da KingHost não manda o certificado intermediário. Buscamos o que falta no endereço indicado pelo
# próprio certificado e só usamos se ele for reconhecido pelas autoridades do sistema. A conferência continua ligada.
ca=/etc/ssl/certs/ca-certificates.crt
if [ "${FTP_TLS:-yes}" = yes ]; then
  FTP_HOST=${FTP_HOST#ftp://}; FTP_HOST=${FTP_HOST%/}; t=$(mktemp -d)
  echo | timeout 30 openssl s_client -connect "$FTP_HOST:21" -starttls ftp -servername "$FTP_HOST" 2>/dev/null | openssl x509 -out "$t/site.pem"
  url=$(openssl x509 -in "$t/site.pem" -noout -text | sed -n 's/.*CA Issuers - URI://p' | head -1)
  if [ -n "$url" ] && curl -fsSL --max-time 30 "$url" -o "$t/meio.bin"; then
    openssl x509 -in "$t/meio.bin" -out "$t/meio.pem" 2>/dev/null || openssl x509 -inform DER -in "$t/meio.bin" -out "$t/meio.pem"
    openssl verify -CAfile "$ca" "$t/meio.pem" && cat "$ca" "$t/meio.pem" > "$t/ca.pem" && ca="$t/ca.pem"
  fi
fi
abre="set cmd:fail-exit yes; set ssl:verify-certificate yes; set ssl:check-hostname yes; set ssl:ca-file $ca; set ftp:ssl-force ${FTP_TLS:-yes}; set ftp:ssl-protect-data yes; set net:max-retries 3; set net:timeout 30; open --env-password -u '$FTP_USUARIO' 'ftp://$FTP_HOST';"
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
