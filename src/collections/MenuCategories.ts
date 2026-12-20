import type { CollectionConfig } from 'payload'

export const MenuCategories: CollectionConfig = {
  slug: 'menu-categories',
  labels: { singular: 'Kategorie', plural: 'Kategorien' },
  orderable: true,
  defaultSort: '_order',
  admin: {
    group: 'Speisekarte',
    useAsTitle: 'name',
    defaultColumns: ['name', 'subtitle', 'menu', 'active'],
    description: 'Reihenfolge per Drag & Drop ändern. Inaktive Kategorien werden auf der Website ausgeblendet.',
  },
  access: { read: () => true },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', label: 'Name', required: true, admin: { width: '50%' } },
        {
          name: 'subtitle',
          type: 'text',
          label: 'Untertitel',
          admin: { width: '50%', placeholder: 'z. B. Im Fladenbrot' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'menu',
          type: 'select',
          label: 'Karte',
          required: true,
          defaultValue: 'main',
          options: [
            { label: 'Speisekarte', value: 'main' },
            { label: 'Köşk (Frühstück & Café)', value: 'breakfast' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'slug',
          type: 'text',
          label: 'Anker (URL)',
          required: true,
          unique: true,
          admin: { width: '50%', description: 'Kleinbuchstaben, ohne Leerzeichen – z. B. ekmek-doener' },
        },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      label: 'Hinweis unter der Überschrift',
      admin: { placeholder: 'z. B. Alle Pizzen mit Goudakäse, Tomatensauce und Zwiebeln' },
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Kategoriebild' },
    {
      name: 'layout',
      type: 'select',
      label: 'Darstellung',
      defaultValue: 'list',
      options: [
        { label: 'Liste (Standard)', value: 'list' },
        { label: 'Kompakt, zweispaltig (Extras, Saucen)', value: 'compact' },
        { label: 'Tabelle (Getränke)', value: 'table' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'active',
      type: 'checkbox',
      label: 'Auf der Website anzeigen',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'items',
      type: 'join',
      collection: 'menu-items',
      on: 'category',
      label: 'Gerichte in dieser Kategorie',
      defaultSort: '_order',
      admin: { defaultColumns: ['name', 'prices', 'available'] },
    },
  ],
}
