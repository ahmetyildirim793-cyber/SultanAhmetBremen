# Sultan Ahmet Bremen – Website mit Online-Speisekarte

Neue Website für **Sultan Ahmet** (Imbiss am Schweizer Eck, Bremen) mit pflegbarer Speise- und Frühstückskarte.

| | |
|---|---|
| **Frontend** | Next.js 16 (App Router, React Server Components) |
| **CMS / Admin** | Payload CMS 3 – läuft im selben Prozess, Admin unter `/admin` (deutsch) |
| **Datenbank** | SQLite (Datei im Docker-Volume, Migrationen laufen beim Start automatisch) |
| **Bilder** | Uploads mit automatischer WebP-Konvertierung + Thumbnails (sharp) |
| **Schriften** | Fraunces + Manrope, lokal ausgeliefert (kein Google-Fonts-Request → DSGVO) |

## Seiten
- `/` Startseite: Hero mit Live-Öffnungsstatus, Service, Klassiker, Frühstück, Über uns, Anfahrt
- `/speisekarte` und `/fruehstueck`: Kategorie-Navigation (sticky), Suche, Veggie-Filter, Allergene/Zusatzstoffe mit Tooltip
- `/kontakt`: Formular (noch ohne Versand), Kontakt & Öffnungszeiten
- `/impressum`, `/datenschutz`: im Admin pflegbar
- `/bestellen` (Kasse) und `/bestellung/<token>` (Live-Status), nur aktiv, wenn die Online-Bestellung eingeschaltet ist
- Mobil: feste Aktionsleiste (Anrufen · Speisekarte · Route)

## Admin-Panel (`/admin`)
- **Speisekarte → Gerichte**: Name, Beschreibung, beliebig viele Preisvarianten (klein/groß, 0,33 l/0,5 l, to go), Allergene, Zusatzstoffe, Kennzeichen (vegetarisch, scharf, hausgemacht, neu), Foto, „verfügbar“, „auf Startseite zeigen“
- **Speisekarte → Kategorien**: Reihenfolge per Drag & Drop, Untertitel, Hinweis, Bild, ein-/ausblenden
- **Inhalte → Startseite**: Hero-Texte & -Bild, Vorteile, Über-uns-Text, Frühstücksteaser, Galerie
- **Einstellungen → Restaurant & Kontakt**: Adresse, Telefon, Social Links, Öffnungs- & Frühstückszeiten, Hinweisleiste (z. B. Betriebsurlaub)
- **Einstellungen → Impressum & Datenschutz**

- **Bestellungen → Bestell-Board** (`/admin/bestellungen`): Küchenansicht fürs Tablet
- **Bestellungen → Bestell-Einstellungen**: Hauptschalter, Abholung und Lieferung (unabhängig voneinander), Zeiten, Liefergebiete (PLZ), E-Mails

## Online-Bestellung (Barzahlung)
Das Bestellsystem ist ein eigenständiges, wiederverwendbares Plugin: [`src/plugins/ordering`](src/plugins/ordering/README.md).
Nach dem Deploy ist es **ausgeschaltet**. So schaltest du es ein:
1. Optional: für Bestätigungs-Mails die `SMTP_*`-Werte in der `.env` setzen (siehe `.env.example`) und neu deployen. Ohne SMTP läuft alles über die Live-Statusseite, das E-Mail-Feld an der Kasse wird ausgeblendet
2. Im Admin unter **Bestell-Einstellungen**: „Online-Bestellungen aktiv“ anhaken, Abholung und/oder Lieferung einstellen und die Liefer-PLZ eintragen
3. Am Tablet `/admin/bestellungen` öffnen und „Ton aktivieren“ antippen

Beim allerersten Aufruf von `/admin` legt man den ersten Benutzer an (Payload „Create first user“).

## Lokal entwickeln
```bash
cp .env.example .env      # SITE_URL=http://localhost:3000 setzen
pnpm install
pnpm dev                  # http://localhost:3000 · Admin: /admin
```
Im Dev-Modus synchronisiert Payload das Schema automatisch. Nach Schemaänderungen für Produktion:
```bash
pnpm payload migrate:create <name>
```

## Deployment auf dem VPS (Docker + CloudPanel)

Repo: https://github.com/ahmetyildirim793-cyber/SultanAhmetBremen · Server-Pfad: `/opt/sultan-ahmet` · Port: `127.0.0.1:3020`

### Workflow
```bash
# Mac: Änderungen committen & pushen
git add -A && git commit -m "…" && git push

# Server: Update einspielen
ssh root@217.154.149.42 /opt/sultan-ahmet/deploy.sh
```

### Ersteinrichtung auf einem neuen Server
```bash
git clone https://github.com/ahmetyildirim793-cyber/SultanAhmetBremen.git /opt/sultan-ahmet
cd /opt/sultan-ahmet
cp .env.example .env
sed -i "s/^PAYLOAD_SECRET=.*/PAYLOAD_SECRET=$(openssl rand -hex 32)/" .env
docker compose up -d --build
```
CloudPanel: Reverse-Proxy-Site auf `http://127.0.0.1:3020`, Let's-Encrypt-Zertifikat, vHost aus `deploy/cloudpanel-vhost.conf`. Danach unter `/admin` den ersten Benutzer anlegen.

### Skripte
| Skript | Zweck |
|---|---|
| `deploy.sh` | `git pull` + Neubau + Neustart |
| `online.sh` | Container starten + CloudPanel-Site + SSL anlegen |
| `offline.sh` | Container stoppen + CloudPanel-Site löschen (Daten bleiben) |
| `scripts/fetch-original-images.sh` | Originalbilder von sultan-ahmet.de nach `seed-assets/` holen (macOS) |

### Backup
Alles Wichtige liegt in zwei Volumes (`sultan_data` = Datenbank, `sultan_media` = Bilder):
```bash
docker run --rm -v sultan-ahmet_sultan_data:/d -v sultan-ahmet_sultan_media:/m -v $PWD:/b alpine \
  tar czf /b/backup-$(date +%F).tar.gz /d /m
```

### Hinweise
- `.env` liegt nur auf dem Server und ist nicht im Repo (`.gitignore`).
- `NOINDEX=true` hält die Präsentationsinstanz aus Google heraus. Für den echten Livegang auf `false` setzen.
- `SEED_DEMO_DATA=true` legt Startdaten nur an, wenn die Datenbank leer ist.
- Kontaktformular ist bewusst noch ohne Versand (zeigt Hinweis + Telefonnummer).
