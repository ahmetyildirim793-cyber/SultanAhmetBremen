import type { GlobalConfig } from 'payload'
import { FEATURE_ICONS } from '../lib/constants'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Startseite',
  admin: { group: 'Inhalte' },
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Titelbereich',
          fields: [
            { name: 'heroKicker', type: 'text', label: 'Überzeile', defaultValue: 'Seit 2004 am Schweizer Eck' },
            { name: 'heroTitle', type: 'text', label: 'Überschrift', required: true, defaultValue: 'Döner wie er sein soll.' },
            { name: 'heroText', type: 'textarea', label: 'Text' },
            { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Titelbild' },
          ],
        },
        {
          label: 'Vorteile',
          fields: [
            {
              name: 'features',
              type: 'array',
              label: 'Vorteile / Service',
              labels: { singular: 'Vorteil', plural: 'Vorteile' },
              maxRows: 8,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'icon', type: 'select', label: 'Symbol', options: FEATURE_ICONS.map((f) => ({ ...f })), required: true, admin: { width: '30%' } },
                    { name: 'title', type: 'text', label: 'Titel', required: true, admin: { width: '70%' } },
                  ],
                },
                { name: 'text', type: 'textarea', label: 'Text' },
              ],
            },
          ],
        },
        {
          label: 'Über uns',
          fields: [
            { name: 'aboutTitle', type: 'text', label: 'Überschrift', defaultValue: 'Eine Familiengeschichte' },
            { name: 'aboutText', type: 'textarea', label: 'Text', admin: { rows: 10, description: 'Absätze mit einer Leerzeile trennen.' } },
            { name: 'aboutImage', type: 'upload', relationTo: 'media', label: 'Bild' },
            { name: 'aboutImageCaption', type: 'text', label: 'Bildunterschrift' },
          ],
        },
        {
          label: 'Frühstück',
          fields: [
            { name: 'breakfastTitle', type: 'text', label: 'Überschrift', defaultValue: 'Türkisches Frühstück' },
            { name: 'breakfastText', type: 'textarea', label: 'Text' },
            { name: 'breakfastImage', type: 'upload', relationTo: 'media', label: 'Bild' },
          ],
        },
        {
          label: 'Galerie',
          fields: [
            {
              name: 'gallery',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              label: 'Fotos aus dem Laden',
              admin: { description: 'Echte Fotos aus dem Laden wirken am besten.' },
            },
            { name: 'visitImage', type: 'upload', relationTo: 'media', label: 'Foto für „Besuch uns“ (Ladenansicht)' },
          ],
        },
      ],
    },
  ],
}
