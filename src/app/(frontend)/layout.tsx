import React from 'react'
import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/manrope/index.css'
import '@/plugins/ordering/ui/ordering.css'
import './globals.css'
import { getSettings, payloadClient } from '@/lib/data'
import { getPublicOrderingConfig } from '@/plugins/ordering'
import { OrderingProvider, CartDrawer, FloatingCart } from '@/plugins/ordering/ui'
import { mapsHref, telHref } from '@/lib/format'
import { Header } from '@/components/site/Header'
import { Footer } from '@/components/site/Footer'
import { ActionBar } from '@/components/site/ActionBar'
import { TickerBar } from '@/components/site/NewsTicker'

export const dynamic = 'force-dynamic'

const noindex = process.env.NOINDEX === 'true'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'Sultan Ahmet Bremen – Döner, Grill & türkisches Frühstück am Schweizer Eck',
    template: '%s · Sultan Ahmet Bremen',
  },
  description:
    'Familienbetrieb seit 2004: Döner, Köfte, Lahmacun, Pizza und türkisches Frühstück – 100 % helal. Sankt-Gotthard-Straße 8A, 28325 Bremen (Schweizer Eck).',
  icons: { icon: '/favicon.png', apple: '/apple-icon.png' },
  openGraph: { type: 'website', locale: 'de_DE', siteName: 'Sultan Ahmet Bremen', images: ['/hero-doener.jpg'] },
  robots: noindex ? { index: false, follow: false } : undefined,
}

export const viewport: Viewport = { themeColor: '#1b1716' }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings()
  const ordering = await getPublicOrderingConfig(await payloadClient()).catch(() => null)
  const tel = telHref(s.phone)
  const ticker = (s.tickerMessages || []).map((m) => m.text?.trim()).filter(Boolean) as string[]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: s.name,
    servesCuisine: ['Türkisch', 'Döner', 'Frühstück'],
    telephone: s.phone,
    email: s.email,
    address: { '@type': 'PostalAddress', streetAddress: s.street, postalCode: s.zip, addressLocality: s.city, addressCountry: 'DE' },
    openingHoursSpecification: (s.openingHours || []).map((r) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: (r.days || []).map((d) => ({ mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' })[d]),
      opens: r.open,
      closes: r.close,
    })),
    menu: '/speisekarte',
  }

  return (
    <html lang="de">
      <body>
        <a href="#inhalt" className="sr-only">
          Zum Inhalt springen
        </a>
        <OrderingProvider initialConfig={ordering}>
          <Header phone={s.phone} telHref={tel} />
          <TickerBar messages={ticker} />
          <main id="inhalt">{children}</main>
          <Footer s={s} />
          <ActionBar tel={tel} maps={mapsHref(s.street, s.zip, s.city, s.name)} />
          <CartDrawer />
          <FloatingCart />
        </OrderingProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  )
}
