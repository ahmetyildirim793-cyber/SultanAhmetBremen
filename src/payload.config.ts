import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { de } from '@payloadcms/translations/languages/de'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { MenuCategories } from './collections/MenuCategories'
import { MenuItems } from './collections/MenuItems'
import { SiteSettings } from './globals/SiteSettings'
import { HomePage } from './globals/HomePage'
import { LegalPages } from './globals/LegalPages'
import { migrations } from './migrations'
import { seed } from './seed'
import { orderingPlugin } from './plugins/ordering'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  serverURL: process.env.SITE_URL || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Sultan Ahmet',
      icons: [{ rel: 'icon', type: 'image/png', url: '/favicon.png' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Logo#Logo',
        Icon: '/components/admin/Icon#Icon',
      },
      afterNavLinks: ['/components/admin/ViewSiteLink#ViewSiteLink'],
      beforeDashboard: ['/components/admin/BeforeDashboard#BeforeDashboard'],
    },
  },
  i18n: {
    supportedLanguages: { de },
    fallbackLanguage: 'de',
  },
  collections: [MenuCategories, MenuItems, Media, Users],
  globals: [HomePage, SiteSettings, LegalPages],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URL || 'file:./data/sultan.db' },
    prodMigrations: migrations,
  }),
  sharp,
  // E-Mails (Bestellbestätigungen) – nur aktiv, wenn SMTP konfiguriert ist; sonst nur Log-Ausgabe
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || 'bestellung@sultan-ahmet.de',
        defaultFromName: process.env.SMTP_FROM_NAME || 'Sultan Ahmet',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
        },
      })
    : undefined,
  plugins: [
    orderingPlugin({
      productsCollection: 'menu-items',
      getFallbackHours: async (payload) => {
        const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
        return (s.openingHours || []).map((r) => ({ days: r.days || [], open: r.open, close: r.close }))
      },
      getShopContact: async (payload) => {
        const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
        return { name: s.name, phone: s.phone, email: s.email, address: `${s.street}, ${s.zip} ${s.city}` }
      },
    }),
  ],
  onInit: async (payload) => {
    if (process.env.SEED_DEMO_DATA === 'true') {
      await seed(payload)
    }
  },
})
