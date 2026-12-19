import fs from 'fs'
import path from 'path'
import type { Payload } from 'payload'
import { aboutText, categories, features } from './data'

const ASSET_DIR = path.resolve(process.cwd(), 'seed-assets')

const ALT: Record<string, string> = {
  'hero-doener.jpg': 'Döner im Fladenbrot mit Salat, Tomaten und Zwiebeln',
  'doener-ekmek.jpg': 'Döner Ekmek im Fladenbrot',
  'doener-orange.jpg': 'Großer Döner mit frischem Salat',
  'doener-klassik.jpg': 'Döner mit Rotkohl, Gurke und Tomate',
  'lahmacun-duerum.jpg': 'Lahmacun mit Salat und Zitrone',
  'haehnchen-teller.jpg': 'Hähnchen-Teller mit Pommes, Salat und Acı Ezme',
  'koefte-teller.jpg': 'Köfte-Teller mit Reis, Salat und gegrillter Peperoni',
  'burger-menue.jpg': 'Cheeseburger mit Pommes und Getränk',
  'currywurst.jpg': 'Currywurst mit Pommes',
  'hotdog.jpg': 'Hotdog mit Pommes',
  'pizza.jpg': 'Pizza Margherita',
  'salat.jpg': 'Frischer gemischter Salat',
  'fruehstueck.jpg': 'Türkisches Frühstück mit Sucuk-Ei, Käse, Oliven und Honig',
  'kaffee.jpg': 'Kaffeespezialitäten',
  'mokka.jpg': 'Türkischer Mokka wird in eine Tasse gegossen',
  'gruender.jpg': 'Gründer Ahmet Kendir',
  'laden.jpg': 'Sultan Ahmet am Schweizer Eck',
}

const p = (text: string, format = 0) => ({
  type: 'paragraph',
  version: 1,
  direction: 'ltr' as const,
  format: '' as const,
  indent: 0,
  textFormat: 0,
  children: text
    ? text.split('\n').flatMap((line, i, arr) => {
        const nodes: Record<string, unknown>[] = [
          { type: 'text', version: 1, text: line, format, style: '', mode: 'normal', detail: 0 },
        ]
        if (i < arr.length - 1) nodes.push({ type: 'linebreak', version: 1 })
        return nodes
      })
    : [],
})
const h = (text: string) => ({
  type: 'heading',
  tag: 'h2',
  version: 1,
  direction: 'ltr' as const,
  format: '' as const,
  indent: 0,
  children: [{ type: 'text', version: 1, text, format: 0, style: '', mode: 'normal', detail: 0 }],
})
const doc = (children: Record<string, unknown>[]) => ({
  root: { type: 'root', version: 1, direction: 'ltr' as const, format: '' as const, indent: 0, children },
})

export async function seed(payload: Payload): Promise<void> {
  const existing = await payload.count({ collection: 'menu-categories' })
  if (existing.totalDocs > 0) return

  payload.logger.info('🌱 Seed: Lege Startdaten an …')

  // Bilder
  const media: Record<string, number> = {}
  if (fs.existsSync(ASSET_DIR)) {
    for (const file of fs.readdirSync(ASSET_DIR).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
      const doc = await payload.create({
        collection: 'media',
        data: { alt: ALT[file] || file.replace(/[-_]/g, ' ').replace(/\.\w+$/, '') },
        filePath: path.join(ASSET_DIR, file),
      })
      media[file] = doc.id as number
    }
  }
  const img = (f?: string) => (f && media[f] ? media[f] : undefined)

  // Kategorien & Gerichte (Reihenfolge = Anlage-Reihenfolge)
  for (const cat of categories) {
    const category = await payload.create({
      collection: 'menu-categories',
      data: {
        name: cat.name,
        slug: cat.slug,
        subtitle: cat.subtitle,
        note: cat.note,
        menu: cat.menu,
        image: img(cat.image),
        layout: cat.layout || 'list',
        active: true,
      },
    })
    for (const item of cat.items) {
      await payload.create({
        collection: 'menu-items',
        data: {
          name: item.name,
          description: item.description,
          size: item.size,
          category: category.id,
          prices: item.prices.map((pr) => ({ label: pr.label, price: pr.price })),
          allergens: (item.allergens || []) as never,
          additives: (item.additives || []) as never,
          badges: (item.badges || []) as never,
          image: img(item.image),
          choices: (item.choices || []).map((label) => ({ label })),
          featured: !!item.featured,
          available: true,
        },
      })
    }
  }

  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      name: 'Sultan Ahmet',
      locationName: 'Schweizer Eck',
      phone: '0421 42 30 99',
      email: 'info@sultan-ahmet.de',
      street: 'Sankt-Gotthard-Straße 8A',
      zip: '28325',
      city: 'Bremen',
      directions: 'Haltestelle Schweizer Eck – Straßenbahn 1, Bus 25 und 37',
      instagram: 'https://www.instagram.com/sultan.ahmet.bremen/',
      facebook: 'https://www.facebook.com/sultanahmetimbiss/',
      openingHours: [
        { label: 'Mo – Sa', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'], open: '11:00', close: '22:00' },
        { label: 'Sonntag', days: ['sun'], open: '12:00', close: '22:00' },
      ],
      breakfastHours: [
        { label: 'Mo – Sa', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'], open: '08:30', close: '11:30' },
        { label: 'Sonntag', days: ['sun'], open: '10:00', close: '13:00' },
      ],
      hoursNote: 'An Feiertagen Frühstück von 10 bis 13 Uhr. Speisen solange der Vorrat reicht.',
      halalNote: 'Wir versichern, dass all unsere Produkte helal sind. Dafür stehen wir mit unserem Namen.',
      menuFootnote: 'Alle Preise in Euro inkl. MwSt. Vorbestellungen gerne telefonisch.',
      announcement: { active: false, text: '' },
    } as never,
  })

  await payload.updateGlobal({
    slug: 'home-page',
    data: {
      heroKicker: 'Seit 2004 am Schweizer Eck · Bremen',
      heroTitle: 'Döner, wie er sein soll.',
      heroText:
        'Frisch vom Spieß, im ofenwarmen Fladenbrot und zu 100 % helal. Dazu hausgemachte Köfte, Lahmacun und ab 8:30 Uhr echtes türkisches Frühstück.',
      heroImage: img('hero-doener.jpg'),
      features,
      aboutTitle: 'Vom Gastarbeiter zum Familienbetrieb',
      aboutText,
      aboutImage: img('gruender.jpg'),
      aboutImageCaption: 'Gründer Ahmet Kendir',
      breakfastTitle: 'Guten Morgen, Bremen.',
      breakfastText:
        'Täglich ab 8:30 Uhr: reichhaltiges türkisches Frühstück, knusprige Tostlar, Menemen und Sucuk mit Ei – dazu frisch aufgebrühter Çay oder Mokka, traditionell im heißen Sand zubereitet.',
      breakfastImage: img('fruehstueck.jpg'),
      gallery: [img('haehnchen-teller.jpg'), img('koefte-teller.jpg'), img('doener-klassik.jpg')].filter(Boolean),
      visitImage: img('laden.jpg'),
    } as never,
  })

  await payload.updateGlobal({
    slug: 'legal-pages',
    data: {
      imprint: doc([
        h('Angaben gemäß § 5 DDG'),
        p('Sultan Ahmet\nInhaber: Yunus Kendir\nSankt-Gotthard-Straße 8A\n28325 Bremen'),
        h('Kontakt'),
        p('Telefon: 0421 42 30 99\nE-Mail: info@sultan-ahmet.de'),
        h('Umsatzsteuer-ID'),
        p('Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz: DE 314236444'),
        h('Verbraucherstreitbeilegung'),
        p('Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'),
        h('Bildnachweise'),
        p('Eigene Aufnahmen sowie Pixabay (pixabay.com) und Picsart (picsart.com).'),
      ]),
      privacy: doc([
        p('Entwurf – vor Livegang rechtlich prüfen lassen.', 1),
        h('1. Verantwortlicher'),
        p('Sultan Ahmet, Yunus Kendir, Sankt-Gotthard-Straße 8A, 28325 Bremen, info@sultan-ahmet.de'),
        h('2. Hosting & Server-Logfiles'),
        p('Beim Aufruf dieser Website werden technisch notwendige Daten (IP-Adresse, Datum/Uhrzeit, aufgerufene Seite, Browser) in Server-Logfiles verarbeitet. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (sicherer Betrieb der Website). Die Logs werden nach spätestens 14 Tagen gelöscht.'),
        h('3. Keine Cookies, kein Tracking'),
        p('Diese Website setzt keine Tracking- oder Marketing-Cookies und bindet keine externen Dienste ein. Schriftarten werden lokal ausgeliefert, Google Maps wird nicht eingebettet – der Link „Route planen“ öffnet Google Maps erst nach Ihrem Klick.'),
        h('4. Kontaktaufnahme'),
        p('Wenn Sie uns per Telefon oder E-Mail kontaktieren, verarbeiten wir Ihre Angaben zur Bearbeitung der Anfrage (Art. 6 Abs. 1 lit. b DSGVO).'),
        h('5. Ihre Rechte'),
        p('Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht auf Beschwerde bei einer Aufsichtsbehörde (Landesbeauftragte für Datenschutz und Informationsfreiheit der Freien Hansestadt Bremen).'),
      ]),
    } as never,
  })

  payload.logger.info('🌱 Seed abgeschlossen.')
}
