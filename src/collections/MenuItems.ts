import type { CollectionConfig } from 'payload'
import { ADDITIVES, ALLERGENS, BADGES } from '../lib/constants'

export const MenuItems: CollectionConfig = {
  slug: 'menu-items',
  labels: { singular: 'Gericht', plural: 'Gerichte' },
  orderable: true,
  defaultSort: '_order',
  admin: {
    group: 'Speisekarte',
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'prices', 'available', 'featured'],
    listSearchableFields: ['name', 'description'],
    description: 'Preise, Beschreibungen und Kennzeichnungen pflegen. „Nicht verfügbar“ blendet ein Gericht vorübergehend aus.',
    pagination: { defaultLimit: 50 },
  },
  access: { read: () => true },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', label: 'Name', required: true, admin: { width: '50%' } },
        {
          name: 'category',
          type: 'relationship',
          relationTo: 'menu-categories',
          label: 'Kategorie',
          required: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Beschreibung',
      admin: { placeholder: 'z. B. mit Salat und Sauce' },
    },
    {
      name: 'size',
      type: 'text',
      label: 'Füllmenge / Größe',
      admin: { placeholder: 'z. B. 0,5 l', description: 'Optional – wird in der Getränketabelle als eigene Spalte gezeigt.' },
    },
    {
      name: 'prices',
      type: 'array',
      label: 'Preise',
      labels: { singular: 'Preis', plural: 'Preise' },
      minRows: 1,
      required: true,
      admin: {
        description: 'Ein Preis ohne Bezeichnung – oder mehrere Varianten wie „klein“ / „groß“ bzw. „0,33 l“ / „0,5 l“.',
        initCollapsed: false,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              label: 'Variante (optional)',
              admin: { width: '50%', placeholder: 'klein, groß, to go …' },
            },
            {
              name: 'price',
              type: 'number',
              label: 'Preis in €',
              required: true,
              min: 0,
              admin: { width: '50%', step: 0.1 },
            },
          ],
        },
      ],
    },
    {
      name: 'choices',
      type: 'array',
      label: 'Sorten / Auswahl',
      labels: { singular: 'Sorte', plural: 'Sorten' },
      admin: {
        description: 'Optional – z. B. Getränkesorten (Coca-Cola, Fanta …). Wird als kleine Liste unter dem Namen angezeigt.',
        initCollapsed: true,
      },
      fields: [{ name: 'label', type: 'text', label: 'Bezeichnung', required: true }],
    },
    {
      type: 'collapsible',
      label: 'Allergene & Zusatzstoffe',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'allergens',
              type: 'select',
              hasMany: true,
              label: 'Allergene',
              options: ALLERGENS.map((a) => ({ value: a.value, label: `${a.value}) ${a.label}` })),
              admin: { width: '50%' },
            },
            {
              name: 'additives',
              type: 'select',
              hasMany: true,
              label: 'Zusatzstoffe',
              options: ADDITIVES.map((a) => ({ value: a.value, label: `${a.value}. ${a.label}` })),
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Foto',
      admin: { description: 'Wird bei „Unsere Klassiker“ auf der Startseite gezeigt (nicht in der Speisekarten-Liste).' },
    },
    {
      name: 'available',
      type: 'checkbox',
      label: 'Verfügbar',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Haken entfernen = Gericht wird ausgeblendet.' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Auf der Startseite zeigen',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Erscheint unter „Unsere Klassiker“ (am besten mit Foto).' },
    },
    {
      name: 'badges',
      type: 'select',
      hasMany: true,
      label: 'Kennzeichen',
      options: BADGES.map((b) => ({ value: b.value, label: b.label })),
      admin: { position: 'sidebar' },
    },
  ],
}
