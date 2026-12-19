import React from 'react'
import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/manrope/index.css'
import './globals.css'
import { getSettings } from '@/lib/data'
import { mapsHref, telHref } from '@/lib/format'
import { Header } from '@/components/site/Header'
import { Footer } from '@/components/site/Footer'
import { ActionBar } from '@/components/site/ActionBar'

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
  const tel = telHref(s.phone)
  const showAnnouncement = !!(s.announcement?.active && s.announcement.text)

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
        {showAnnouncement && <div className="announcement">{s.announcement!.text}</div>}
        <Header phone={s.phone} telHref={tel} hasAnnouncement={showAnnouncement} />
        <main id="inhalt">{children}</main>
        <Footer s={s} />
        <ActionBar tel={tel} maps={mapsHref(s.street, s.zip, s.city, s.name)} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  )
}
