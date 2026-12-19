import type { Field, GlobalConfig } from 'payload'
import { WEEKDAYS } from '../lib/constants'

const hoursFields: Field[] = [
  {
    type: 'row',
    fields: [
      {
        name: 'label',
        type: 'text',
        label: 'Anzeige',
        required: true,
        admin: { width: '25%', placeholder: 'Mo – Sa' },
      },
      {
        name: 'days',
        type: 'select',
        hasMany: true,
        label: 'Tage',
        required: true,
        options: WEEKDAYS.map((d) => ({ ...d })),
        admin: { width: '35%' },
      },
      {
        name: 'open',
        type: 'text',
        label: 'von',
        required: true,
        admin: { width: '20%', placeholder: '11:00' },
        validate: (v: unknown) => (typeof v === 'string' && /^\d{2}:\d{2}$/.test(v)) || 'Format HH:MM',
      },
      {
        name: 'close',
        type: 'text',
        label: 'bis',
        required: true,
        admin: { width: '20%', placeholder: '22:00' },
        validate: (v: unknown) => (typeof v === 'string' && /^\d{2}:\d{2}$/.test(v)) || 'Format HH:MM',
      },
    ],
  },
]

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Restaurant & Kontakt',
  admin: { group: 'Einstellungen' },
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Kontakt',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'name', type: 'text', label: 'Name', required: true, defaultValue: 'Sultan Ahmet', admin: { width: '50%' } },
                { name: 'locationName', type: 'text', label: 'Standortbezeichnung', admin: { width: '50%', placeholder: 'Schweizer Eck' } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'phone', type: 'text', label: 'Telefon (Anzeige)', required: true, admin: { width: '50%' } },
                { name: 'email', type: 'email', label: 'E-Mail', admin: { width: '50%' } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'street', type: 'text', label: 'Straße & Nr.', required: true, admin: { width: '50%' } },
                { name: 'zip', type: 'text', label: 'PLZ', required: true, admin: { width: '20%' } },
                { name: 'city', type: 'text', label: 'Ort', required: true, admin: { width: '30%' } },
              ],
            },
            {
              name: 'directions',
              type: 'textarea',
              label: 'Anfahrt / ÖPNV',
              admin: { placeholder: 'z. B. Haltestelle Schweizer Eck – Straßenbahn 1, Bus 25 & 37' },
            },
            {
              type: 'row',
              fields: [
                { name: 'instagram', type: 'text', label: 'Instagram-URL', admin: { width: '50%' } },
                { name: 'facebook', type: 'text', label: 'Facebook-URL', admin: { width: '50%' } },
              ],
            },
          ],
        },
        {
          label: 'Öffnungszeiten',
          fields: [
            {
              name: 'openingHours',
              type: 'array',
              label: 'Öffnungszeiten (Speisen)',
              labels: { singular: 'Zeitraum', plural: 'Zeiträume' },
              fields: hoursFields,
            },
            {
              name: 'breakfastHours',
              type: 'array',
              label: 'Frühstückszeiten',
              labels: { singular: 'Zeitraum', plural: 'Zeiträume' },
              fields: hoursFields,
            },
            {
              name: 'hoursNote',
              type: 'text',
              label: 'Hinweis',
              admin: { placeholder: 'z. B. An Feiertagen Frühstück 10–13 Uhr' },
            },
          ],
        },
        {
          label: 'Hinweise',
          fields: [
            {
              name: 'tickerMessages',
              type: 'array',
              label: 'Laufband – aktuelle Infos',
              labels: { singular: 'Meldung', plural: 'Meldungen' },
              admin: {
                description:
                  'Läuft auf der Startseite oben durchs Bild (auf Unterseiten unter der Navigation). Keine Meldung eingetragen = kein Laufband. Beispiele: „Heute Ruhetag“, „Neu: Iskender am Wochenende“.',
              },
              fields: [{ name: 'text', type: 'text', label: 'Text', required: true, maxLength: 160 }],
            },
            {
              name: 'halalNote',
              type: 'text',
              label: 'Helal-Versprechen',
              defaultValue: 'Wir versichern, dass all unsere Produkte helal sind. Dafür stehen wir mit unserem Namen.',
            },
            {
              name: 'menuFootnote',
              type: 'textarea',
              label: 'Fußnote unter der Speisekarte',
            },
          ],
        },
      ],
    },
  ],
}
