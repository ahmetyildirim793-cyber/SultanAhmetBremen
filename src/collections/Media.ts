import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Bild', plural: 'Bilder' },
  admin: {
    group: 'Inhalte',
    description: 'Fotos von Gerichten, Laden und Team. Ideal: Querformat, mind. 1200 px breit.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Bildbeschreibung (Alt-Text)',
      required: true,
      admin: { description: 'Kurz beschreiben, was zu sehen ist – wichtig für Google & Barrierefreiheit.' },
    },
  ],
  upload: {
    staticDir: process.env.MEDIA_DIR || 'media',
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumb', width: 240, height: 240, position: 'centre' },
      { name: 'card', width: 800, height: 560, position: 'centre' },
      { name: 'hero', width: 1920, withoutEnlargement: true },
    ],
    formatOptions: { format: 'webp', options: { quality: 90 } },
    adminThumbnail: 'thumb',
  },
}
