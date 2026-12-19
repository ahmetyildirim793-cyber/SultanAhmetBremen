#!/usr/bin/env bash
# Update auf dem Server einspielen: Backup, neuesten Stand holen, neu bauen, neu starten.
# Aufruf auf dem VPS: /opt/sultan-ahmet/deploy.sh
set -euo pipefail
cd /opt/sultan-ahmet

BACKUP_DIR=/opt/backups/sultan-ahmet
mkdir -p "$BACKUP_DIR"

echo "▶ Backup von Datenbank & Bildern …"
docker run --rm \
  -v sultan-ahmet_sultan_data:/data:ro \
  -v sultan-ahmet_sultan_media:/media:ro \
  -v "$BACKUP_DIR":/backup \
  alpine tar czf "/backup/backup-$(date +%F_%H-%M).tar.gz" /data /media
# nur die letzten 10 Backups behalten
ls -1t "$BACKUP_DIR"/backup-*.tar.gz | tail -n +11 | xargs -r rm --

echo "▶ Neuesten Stand von GitHub holen …"
git pull --ff-only

echo "▶ Bauen & starten (Migrationen laufen automatisch, Daten bleiben erhalten) …"
docker compose up -d --build

echo "▶ Alte Images aufräumen …"
docker image prune -f >/dev/null

echo "✔ Deploy fertig – $(git log -1 --format='%h %s')"
