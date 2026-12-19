#!/usr/bin/env bash
set -e
cd /opt/sultan-ahmet
docker compose down
clpctl site:delete --domainName=sultanahmet.yildirim.solutions --force
echo "✔ Offline (Daten bleiben erhalten)"
