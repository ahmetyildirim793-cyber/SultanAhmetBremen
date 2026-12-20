import Link from 'next/link'
import { getMenu, getSettings, mediaUrl } from '@/lib/data'
import { ADDITIVES, ALLERGENS } from '@/lib/constants'
import type { HoursRow } from '@/lib/hours'
import { MenuBoard, type BoardCategory } from './MenuBoard'
import { OpenStatus } from './OpenStatus'
import { KoskSign } from './KoskSign'

export async function MenuPage({ menu }: { menu: 'main' | 'breakfast' }) {
  const [cats, s] = await Promise.all([getMenu(menu), getSettings()])
  const breakfast = menu === 'breakfast'

  const board: BoardCategory[] = cats.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    subtitle: c.subtitle,
    note: c.note,
    image: mediaUrl(c.image, 'card'),
    layout: c.layout === 'compact' || c.layout === 'table' ? c.layout : 'list',
    items: c.menuItems.map((i) => ({
      id: i.id,
      name: i.name,
      description: i.description,
      size: i.size,
      prices: (i.prices || []).map((p) => ({ label: p.label, price: p.price })),
      allergens: (i.allergens || []) as string[],
      additives: (i.additives || []) as string[],
      badges: (i.badges || []) as string[],
      choices: (i.choices || []).map((c) => c.label),
    })),
  }))

  const hours = ((breakfast ? s.breakfastHours : s.openingHours) || []) as HoursRow[]
  const allergenNames = Object.fromEntries(ALLERGENS.map((a) => [a.value, a.label]))
  const additiveNames = Object.fromEntries(ADDITIVES.map((a) => [a.value, a.label]))

  return (
    <>
      <section className="page-hero on-dark patterned" style={{ position: 'relative' }}>
        <div className="container">
          {breakfast && <KoskSign />}
          <span className="kicker">{breakfast ? 'Kahvaltı · Çay · Türk Kahvesi' : 'Alles frisch & 100 % helal'}</span>
          <h1>{breakfast ? 'Frühstück & Café' : 'Speisekarte'}</h1>
          <p>
            {breakfast
              ? 'Willkommen im Köşk: türkisches Frühstück, Tost, Eierspeisen, frischer Çay und Mokka aus dem heißen Sand – der beste Start in den Tag am Schweizer Eck.'
              : 'Döner, Dürüm, Köfte, Lahmacun, Pizza & mehr – zum Hieressen oder Mitnehmen. Vorbestellung unter ' + s.phone + '.'}
          </p>
          <div style={{ marginTop: 22 }}>
            <OpenStatus hours={hours} />
          </div>
          <div className="menu-tabs" role="tablist">
            <Link href="/speisekarte" aria-current={!breakfast ? 'page' : undefined}>
              Speisekarte
            </Link>
            <Link href="/fruehstueck" aria-current={breakfast ? 'page' : undefined}>
              Köşk · Frühstück
            </Link>
          </div>
        </div>
      </section>

      <MenuBoard categories={board} allergenNames={allergenNames} additiveNames={additiveNames} />

      <div className="container" style={{ paddingBottom: 96 }}>
        <aside className="legend" aria-labelledby="legend-h">
          <h2 id="legend-h">Allergene & Zusatzstoffe</h2>
          <div className="legend-cols">
            <div>
              <h3>Allergene</h3>
              <ul>
                {ALLERGENS.map((a) => (
                  <li key={a.value}>
                    <b>{a.value}</b> {a.label}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Zusatzstoffe</h3>
              <ul>
                {ADDITIVES.map((a) => (
                  <li key={a.value}>
                    <b>{a.value}</b> {a.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="halal-note">
            <span className="halal-seal">
              100%
              <br />
              helal
            </span>
            <div>
              {s.halalNote && <p>{s.halalNote}</p>}
              {s.menuFootnote && <p style={{ fontWeight: 400, color: 'var(--ink-soft)', marginTop: 6 }}>{s.menuFootnote}</p>}
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
