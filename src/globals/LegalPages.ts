import type { GlobalConfig } from 'payload'

export const LegalPages: GlobalConfig = {
  slug: 'legal-pages',
  label: 'Impressum & Datenschutz',
  admin: { group: 'Einstellungen' },
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Impressum', fields: [{ name: 'imprint', type: 'richText', label: 'Impressum' }] },
        { label: 'Datenschutz', fields: [{ name: 'privacy', type: 'richText', label: 'Datenschutzerklärung' }] },
      ],
    },
  ],
}
