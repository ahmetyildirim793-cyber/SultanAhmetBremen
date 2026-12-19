#!/usr/bin/env bash
# Lädt die Original-Bilder von sultan-ahmet.de in Originalqualität nach seed-assets/.
# Läuft auf macOS (nutzt curl + sips). Aufruf aus dem Projektordner: ./scripts/fetch-original-images.sh
set -euo pipefail
cd "$(dirname "$0")/.."

BASE="https://www.sultan-ahmet.de/images"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p seed-assets

# JPG-Fotos: 1:1 übernehmen, keine neue Kompression
jpg() {
  curl -fsSL "$BASE/$1" -o "seed-assets/$2.jpg"
  echo "✔ $2.jpg"
}

# PNGs mit eingebackenen runden Ecken: mittig beschneiden, dann als JPEG (Qualität 95)
png() {
  local src="$1" name="$2" h="$3" w="$4"
  curl -fsSL "$BASE/$src" -o "$TMP/$name.png"
  sips -c "$h" "$w" "$TMP/$name.png" >/dev/null
  sips -s format jpeg -s formatOptions 95 "$TMP/$name.png" --out "seed-assets/$name.jpg" >/dev/null
  echo "✔ $name.jpg"
}

# Titel- und Tellerfotos (1680 × 810)
jpg slider/2.jpg hero-doener
jpg slider/3.jpg haehnchen-teller
jpg slider/7.jpg koefte-teller
jpg slider/9.jpg doener-orange
jpg p8.jpg gruender

# Kartenbilder (570 × 396 → 546 × 372, Ecken weg)
png card/img1.png  fruehstueck     372 546
png card/img2.png  kaffee          372 546
png card/img3.png  doener-ekmek    372 546
png card/img4.png  doener-klassik  372 546
png card/img5.png  lahmacun-duerum 372 546
png card/img6.png  pizza           372 546
png card/img7.png  burger-menue    372 546
png card/img8.png  currywurst      372 546
png card/img9.png  salat           372 546
png card/img10.png hotdog          372 546
png card/img11.png mokka           372 546

# Ladenfoto (264 × 198 → 248 × 182)
png 1.png laden 182 248

# Fallback-Titelbild für das Frontend
cp seed-assets/hero-doener.jpg public/hero-doener.jpg

echo "Fertig – $(ls seed-assets | wc -l | tr -d ' ') Bilder in seed-assets/"
