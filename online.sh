#!/usr/bin/env bash
set -e
DOMAIN=sultanahmet.yildirim.solutions
cd /opt/sultan-ahmet

echo "▶ Container starten …"
docker compose up -d

echo "▶ CloudPanel-Site anlegen …"
clpctl site:add:reverse-proxy \
  --domainName=$DOMAIN \
  --reverseProxyUrl='http://127.0.0.1:3020' \
  --siteUser=sultanahmet \
  --siteUserPassword="$(openssl rand -base64 24)"

echo "▶ SSL-Zertifikat …"
clpctl lets-encrypt:install:certificate --domainName=$DOMAIN

echo "✔ Online: https://$DOMAIN"
