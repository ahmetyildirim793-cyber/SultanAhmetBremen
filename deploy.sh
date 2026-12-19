#!/usr/bin/env bash
# Update auf dem Server einspielen: neuesten Stand holen, neu bauen, neu starten.
# Aufruf auf dem VPS: /opt/sultan-ahmet/deploy.sh
set -euo pipefail
cd /opt/sultan-ahmet

echo "▶ Neuesten Stand von GitHub holen …"
git pull --ff-only

echo "▶ Bauen & starten …"
docker compose up -d --build

echo "▶ Alte Images aufräumen …"
docker image prune -f >/dev/null

echo "✔ Deploy fertig – $(git log -1 --format='%h %s')"
