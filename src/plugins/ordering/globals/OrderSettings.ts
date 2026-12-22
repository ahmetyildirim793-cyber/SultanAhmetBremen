import type { Field, GlobalConfig } from 'payload'
import type { ResolvedOrderingOptions } from '../types'
import { hoursField } from '../fields/hours'

const fulfillmentFields = (type: 'pickup' | 'delivery'): Field[] => {
  const isDelivery = type === 'delivery'
  const fields: Field[] = [
    {
      type: 'row',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: isDelivery ? 'Lieferung anbieten' : 'Abholung anbieten',
          defaultValue: !isDelivery,
          admin: { width: '50%', description: 'Unabhängig von der anderen Bestellart ein- und ausschaltbar.' },
        },
        {
          name: 'paused',
          type: 'checkbox',
          label: 'Vorübergehend pausieren',
          defaultValue: false,
          admin: {
            width: '50%',
            description: 'Für volle Stoßzeiten – auch direkt im Bestell-Board umschaltbar.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'leadTimeMinutes',
          type: 'number',
          label: 'Vorlaufzeit (Minuten)',
          required: true,
          defaultValue: isDelivery ? 45 : 20,
          min: 0,
          max: 240,
          admin: {
            width: '50%',
            description: isDelivery
              ? 'Übliche Zeit von Bestellung bis Lieferung. Bestimmt die frühesten Wunschzeiten.'
              : 'Übliche Zeit von Bestellung bis abholbereit.',
          },
        },
        {
          name: 'minOrderValue',
          type: 'number',
          label: 'Mindestbestellwert (€)',
          defaultValue: 0,
          min: 0,
          admin: {
            width: '50%',
            step: 0.5,
            description: isDelivery ? 'Gilt zusätzlich zum Mindestwert je Liefergebiet (der höhere zählt).' : undefined,
          },
        },
      ],
    },
    hoursField(
      'hours',
      isDelivery ? 'Eigene Lieferzeiten' : 'Eigene Abholzeiten',
      'Optional. Leer = es gelten die allgemeinen Bestellzeiten.',
    ),
    {
      name: 'instructions',
      type: 'textarea',
      label: 'Hinweis für Kunden',
      admin: {
        placeholder: isDelivery ? 'z. B. Unser Fahrer hat Wechselgeld bis 50 € dabei.' : 'z. B. Bitte an der Theke melden.',
      },
    },
  ]
  if (isDelivery) {
    fields.push({
      name: 'zones',
      type: 'array',
      label: 'Liefergebiete',
      labels: { singular: 'Liefergebiet', plural: 'Liefergebiete' },
      admin: { description: 'Geliefert wird nur in die hier eingetragenen Postleitzahlen.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'zip', type: 'text', label: 'PLZ', required: true, admin: { width: '20%' } },
            { name: 'area', type: 'text', label: 'Gebiet / Stadtteil', admin: { width: '30%' } },
            { name: 'minOrderValue', type: 'number', label: 'Mindestwert €', defaultValue: 15, min: 0, admin: { width: '16%' } },
            { name: 'fee', type: 'number', label: 'Liefergebühr €', defaultValue: 0, min: 0, admin: { width: '16%' } },
            {
              name: 'freeDeliveryFrom',
              type: 'number',
              label: 'Gratis ab €',
              min: 0,
              admin: { width: '18%', description: 'Optional' },
            },
          ],
        },
      ],
    })
  }
  return fields
}

export const createOrderSettings = (o: ResolvedOrderingOptions): GlobalConfig => ({
  slug: o.slugs.settings,
  label: 'Bestell-Einstellungen',
  admin: { group: o.adminGroup },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Allgemein',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              label: 'Online-Bestellungen aktiv',
              defaultValue: false,
              admin: {
                description:
                  'Hauptschalter. Aus = Speisekarte ohne Warenkorb, keine Bestellungen möglich.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'shopName',
                  type: 'text',
                  label: 'Name in Bestellungen & E-Mails',
                  admin: { width: '50%', description: 'Leer = Name aus den Website-Einstellungen.' },
                },
                {
                  name: 'notificationEmail',
                  type: 'email',
                  label: 'Benachrichtigung an',
                  admin: {
                    width: '50%',
                    description: 'Optional: bekommt bei jeder neuen Bestellung eine E-Mail (nur mit SMTP).',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'requireEmail',
                  type: 'checkbox',
                  label: 'E-Mail-Adresse ist Pflicht',
                  defaultValue: true,
                  admin: {
                    width: '50%',
                    description: 'Nötig, damit Kunden eine Bestätigung bekommen. Ohne SMTP wird das E-Mail-Feld an der Kasse ausgeblendet.',
                  },
                },
                {
                  name: 'sendCustomerEmails',
                  type: 'checkbox',
                  label: 'Kunden per E-Mail informieren',
                  defaultValue: true,
                  admin: {
                    width: '50%',
                    description: 'Eingang, Bestätigung mit Uhrzeit, Ablehnung. Wirkt nur, wenn SMTP in der .env eingerichtet ist.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'slotIntervalMinutes',
                  type: 'number',
                  label: 'Raster für Wunschzeiten (Min.)',
                  defaultValue: 15,
                  min: 5,
                  max: 60,
                  admin: { width: '50%' },
                },
                {
                  name: 'maxItemsPerOrder',
                  type: 'number',
                  label: 'Max. Artikel pro Bestellung',
                  defaultValue: 40,
                  min: 1,
                  admin: { width: '50%', description: 'Schutz vor Spaß-Bestellungen – große Bestellungen telefonisch.' },
                },
              ],
            },
            hoursField(
              'orderHours',
              'Bestellzeiten',
              'Leer = es gelten die Öffnungszeiten der Website.',
            ),
            {
              name: 'checkoutNotice',
              type: 'textarea',
              label: 'Hinweis an der Kasse',
              admin: { placeholder: 'z. B. Heute nur Barzahlung, Kartenzahlung folgt.' },
            },
          ],
        },
        { label: 'Abholung', fields: [{ name: 'pickup', type: 'group', label: false, fields: fulfillmentFields('pickup') }] },
        { label: 'Lieferung', fields: [{ name: 'delivery', type: 'group', label: false, fields: fulfillmentFields('delivery') }] },
        {
          label: 'Rechtliches',
          fields: [
            {
              name: 'orderButtonLabel',
              type: 'text',
              label: 'Beschriftung Bestell-Button',
              defaultValue: 'Zahlungspflichtig bestellen',
              required: true,
              admin: {
                description:
                  'Gesetzlich muss der Button eindeutig auf die Zahlungspflicht hinweisen (§ 312j BGB). Nur ändern, wenn klar bleibt, dass bezahlt wird.',
              },
            },
            {
              name: 'legalNote',
              type: 'textarea',
              label: 'Hinweis unter dem Bestell-Button',
              defaultValue:
                'Bezahlt wird bar bei Abholung bzw. Lieferung. Alle Preise inkl. MwSt. Mit der Bestellung werden deine Angaben zur Abwicklung verarbeitet – Details in der Datenschutzerklärung.',
            },
          ],
        },
      ],
    },
  ],
})
