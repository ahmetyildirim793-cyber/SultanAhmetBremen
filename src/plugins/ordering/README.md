# Ordering-Plugin (Online-Bestellung, Barzahlung)

Ein eigenständiges Plugin für **Payload CMS 3 + Next.js**, mit dem Kunden online bestellen und
**bar bei Abholung oder Lieferung** bezahlen. Es enthält nichts, was nur für Sultan Ahmet gilt,
und lässt sich in andere Payload-Projekte übernehmen.

## Funktionen

| Bereich | Was es kann |
|---|---|
| Bestellarten | **Abholung** und **Lieferung** sind komplett unabhängig: jede einzeln an/aus, eigene Zeiten, Vorlaufzeit, Mindestbestellwert, Pause-Schalter und Kundenhinweis |
| Liefergebiete | PLZ-Liste mit Mindestbestellwert, Liefergebühr und „gratis ab“ je Gebiet |
| Zeiten | Sofort-Bestellung oder Vorbestellung im 15-Min.-Raster (einstellbar), auch über Mitternacht, mit Zeitzone und Sommerzeit |
| Warenkorb | „+“ an jedem Produkt, Dialog für Größe, Sorte und Sonderwunsch, Warenkorb-Leiste, wird im Browser gespeichert |
| Kasse | Kontaktdaten, Lieferadresse, Wunschzeit, Button „Zahlungspflichtig bestellen“ (§ 312j BGB), Honeypot gegen Spam |
| Sicherheit | Preise werden **immer serverseitig** neu berechnet; Bestellungen lassen sich nicht über die REST-API anlegen; Rate-Limit je IP |
| Küchen-Board | `/admin/bestellungen`: live (alle 10 s), Ton bei neuen Bestellungen, Annehmen mit Zeit (10–60 Min.), Ablehnen mit Grund, Status-Buttons, Bon-Druck (80 mm), Abholung/Lieferung mit einem Tipp pausieren |
| Kunden-Info | Statusseite mit Live-Fortschritt; E-Mails bei Eingang, Bestätigung (mit Uhrzeit), Abholbereit, Ablehnung/Storno; optional eine Benachrichtigung an den Laden |

## Einbinden

```ts
// payload.config.ts
import { orderingPlugin } from './plugins/ordering'

plugins: [
  orderingPlugin({
    productsCollection: 'menu-items',             // Pflicht
    getFallbackHours: async (payload) => [...],   // Öffnungszeiten, falls keine Bestellzeiten gepflegt sind
    getShopContact: async (payload) => ({ name, phone, email, address }),
    // optional: productAdapter, timezone, locale, currency, siteUrl, statusPath,
    //           boardPath, adminGroup, accentColor, rateLimit, slugs, orderableField
  }),
]
```

Danach ausführen: `pnpm generate:types && pnpm generate:importmap && pnpm payload migrate:create ordering`.

**Produkt-Schema:** Ohne Anpassung erwartet das Plugin `name`, `prices[{label, price}]`, `choices[{label}]` und
`available`. Bei einem anderen Schema übergibst du einen eigenen `productAdapter`.
Das Plugin ergänzt die Checkbox **„Online bestellbar“** (`orderable`) am Produkt.

**Frontend** (siehe `src/app/(frontend)/layout.tsx`):

```tsx
import '@/plugins/ordering/ui/ordering.css'
import { getPublicOrderingConfig } from '@/plugins/ordering'
import { OrderingProvider, CartDrawer, FloatingCart, CartButton, AddToCart, Checkout, OrderStatus } from '@/plugins/ordering/ui'
```

- `OrderingProvider` umschließt die Seite (`initialConfig` kommt von `getPublicOrderingConfig(payload)`)
- `<AddToCart product={{ id, name, variants, choices }} />` an jedem Produkt
- Seiten: `/bestellen` → `<Checkout />`, `/bestellung/[token]` → `<OrderStatus token />`
- Ist der Shop im Admin ausgeschaltet, zeigt keine dieser Komponenten etwas an

**Design** über CSS-Variablen: `--oc-accent`, `--oc-accent-hover`, `--oc-ink`, `--oc-muted`, `--oc-surface`,
`--oc-panel`, `--oc-border`, `--oc-radius`, `--oc-font-display`, `--oc-success`.

**Texte** für Status, Ablehnungsgründe usw. stehen gesammelt in `labels.ts`.

## E-Mail (SMTP)

Der Versand läuft über den Payload-Email-Adapter (`@payloadcms/email-nodemailer`). Ein fehlgeschlagener Versand blockiert die Bestellung nie.

**Ohne SMTP** (kein Email-Adapter in der Payload-Config) erkennt das Plugin das automatisch:
es verschickt keine Mails und schreibt sie auch nicht ins Log, blendet das E-Mail-Feld an der Kasse aus
(Datensparsamkeit) und weist Kunden auf die Live-Statusseite hin. Sobald SMTP eingerichtet ist, ist alles wieder aktiv.

```
SMTP_HOST=smtp.ionos.de
SMTP_PORT=587
SMTP_USER=bestellung@example.de
SMTP_PASS=…
SMTP_FROM=bestellung@example.de
SMTP_FROM_NAME=Restaurant XY
```

## API

| Methode | Pfad | Zugriff |
|---|---|---|
| GET | `/api/ordering/config` | öffentlich – Verfügbarkeit, Zeitfenster, Liefergebiete |
| POST | `/api/ordering/checkout` | öffentlich – legt eine Bestellung an (Preise serverseitig) |
| GET | `/api/ordering/status/:token` | öffentlich mit geheimem Token |
| GET | `/api/ordering/board-state` | angemeldet |
| POST | `/api/ordering/pause` | angemeldet – `{ type: 'pickup'\|'delivery', paused }` |

Den Status ändert das Board per `PATCH /api/orders/:id`. Die Hooks schreiben dabei den Verlauf und verschicken die Mails.

## Tests

`pnpm test` prüft die Preisberechnung (Cent-genau, Mindestwert, Liefergebühr, Manipulation) und die
Zeitlogik (Zeitraster, Vorlaufzeit, über Mitternacht, Sommerzeit).

## Bewusst (noch) nicht enthalten / Ausbau

- Extras mit Aufpreis (z. B. „+ Käse 1 €“) – heute nur über Freitext-Sonderwunsch
- Online-Zahlung (Stripe/PayPal) – die Struktur ist vorbereitet (`paymentMethod`)
- Druck direkt auf einen Bon-Drucker ohne Dialog (ESC/POS) – heute über den Druckdialog des Browsers
- Automatisches Ablehnen, wenn eine Bestellung nicht angenommen wird
- Mehrere Filialen bzw. Mandanten in einer Instanz
