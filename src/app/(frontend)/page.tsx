import Link from 'next/link'
import type { MenuCategory } from '@/payload-types'
import { getFeatured, getHome, getMenu, getSettings, mediaUrl } from '@/lib/data'
import { euro, mapsHref, telHref } from '@/lib/format'
import type { HoursRow } from '@/lib/hours'
import { Icon } from '@/components/site/Icon'
import { OpenStatus } from '@/components/site/OpenStatus'
import { NewsTicker } from '@/components/site/NewsTicker'
import { KoskSign } from '@/components/site/KoskSign'
import { HoursTable } from '@/components/site/HoursTable'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [home, s, featured, menu] = await Promise.all([getHome(), getSettings(), getFeatured(), getMenu('main')])
  const tel = telHref(s.phone)
  const maps = mapsHref(s.street, s.zip, s.city, s.name)
  const hours = (s.openingHours || []) as HoursRow[]
  const breakfast = (s.breakfastHours || []) as HoursRow[]
  const heroImg = mediaUrl(home.heroImage, 'hero') || '/hero-doener.jpg'
  const title = home.heroTitle || 'Döner, wie er sein soll.'
  const [t1, ...tRest] = title.split(',')
  const gallery = (home.gallery || []).map((g) => mediaUrl(g, 'card')).filter(Boolean) as string[]
  const visitImg = mediaUrl(home.visitImage, 'card')
  const ticker = (s.tickerMessages || []).map((m) => m.text?.trim()).filter(Boolean) as string[]

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="hero-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heroImg} alt="" fetchPriority="high" />
        </div>
        <div className="container hero-content">
          {ticker.length > 0 && <NewsTicker messages={ticker} />}
          <div className="hero-text">
            <OpenStatus hours={hours} />
            {home.heroKicker && (
              <p className="kicker light" style={{ margin: '28px 0 0' }}>
                {home.heroKicker}
              </p>
            )}
            <h1>
              {tRest.length ? (
                <>
                  {t1},<br />
                  <em>{tRest.join(',').trim()}</em>
                </>
              ) : (
                title
              )}
            </h1>
            {home.heroText && <p className="hero-lead">{home.heroText}</p>}
            <div className="hero-actions">
              <Link href="/speisekarte" className="btn btn-primary">
                Zur Speisekarte <Icon name="arrow" />
              </Link>
              <a href={tel} className="btn btn-ghost">
                <Icon name="phone" /> Vorbestellen
              </a>
            </div>
            <div className="hero-meta">
              <span>
                <Icon name="pin" /> {s.street}, {s.city}
              </span>
              <span>
                <Icon name="clock" /> {hours.map((h) => `${h.label} ${h.open}–${h.close}`).join(' · ')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Vorteile ---------- */}
      {home.features && home.features.length > 0 && (
        <section className="features on-dark" aria-label="Unser Service">
          <div className="container features-grid">
            {home.features.map((f, i) => (
              <div className="feature" key={i}>
                <div className="feature-icon">
                  <Icon name={f.icon} />
                </div>
                <div>
                  <h3>{f.title}</h3>
                  {f.text && <p>{f.text}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Klassiker ---------- */}
      <section className="section" id="klassiker">
        <div className="container">
          <div className="section-head center">
            <span className="kicker">Frisch vom Spieß & aus der Küche</span>
            <h2>Unsere Klassiker</h2>
            <p>Seit über 20 Jahren die Lieblinge am Schweizer Eck – frisch zubereitet, großzügig portioniert.</p>
          </div>
          <div className="dish-grid">
            {featured.map((item) => {
              const img = mediaUrl(item.image, 'card')
              const cat = item.category as MenuCategory
              const price = Math.min(...(item.prices || []).map((p) => p.price))
              const multi = (item.prices || []).length > 1
              return (
                <Link href={`/${cat?.menu === 'breakfast' ? 'fruehstueck' : 'speisekarte'}#${cat?.slug ?? ''}`} className="dish-card" key={item.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className={'dish-media' + (img ? '' : ' placeholder')}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img || '/logo-600.png'} alt={img ? item.name : ''} loading="lazy" />
                    <span className="price-tag">{multi ? 'ab ' : ''}{euro(price)}</span>
                  </div>
                  <div className="dish-body">
                    <span className="cat">{cat?.name}</span>
                    <h3>{item.name}</h3>
                    {item.description && <p>{item.description}</p>}
                  </div>
                </Link>
              )
            })}
          </div>
          <div className="cat-chips">
            {menu.map((c) => (
              <Link key={c.id} href={`/speisekarte#${c.slug}`} className="chip">
                {c.name}
              </Link>
            ))}
            <Link href="/speisekarte" className="chip" style={{ background: 'var(--rust)', color: '#fff', borderColor: 'var(--rust)' }}>
              Ganze Speisekarte →
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Frühstück ---------- */}
      <section className="section rust-band patterned" id="fruehstueck">
        <div className="container split">
          <div className="split-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaUrl(home.breakfastImage, 'card') || '/hero-doener.jpg'} alt="Türkisches Frühstück" loading="lazy" />
            <span className="split-media-sign">
              <KoskSign size="sm" />
            </span>
          </div>
          <div className="split-body">
            <span className="kicker">Köşk · Frühstück & Café</span>
            <h2>{home.breakfastTitle}</h2>
            {home.breakfastText && <p className="lead">{home.breakfastText}</p>}
            {breakfast.length > 0 && (
              <dl className="mini-hours">
                {breakfast.map((b, i) => (
                  <div key={i}>
                    <dt>{b.label}</dt>
                    <dd>
                      {b.open} – {b.close} Uhr
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <Link href="/fruehstueck" className="btn btn-primary">
              Zum Köşk <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Über uns ---------- */}
      <section className={'section' + (gallery.length > 1 ? ' has-gallery' : '')} id="ueber-uns">
        <div className="container split reverse">
          <figure className="split-media framed portrait" style={{ margin: 0, width: '100%', maxWidth: 460, justifySelf: 'center', position: 'relative', zIndex: 0 }}>
            <div className="frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(home.aboutImage, 'card') || '/logo-600.png'} alt={home.aboutImageCaption || ''} loading="lazy" />
            </div>
            {home.aboutImageCaption && <figcaption>{home.aboutImageCaption}</figcaption>}
          </figure>
          <div className="split-body">
            <span className="kicker">Über uns</span>
            <h2>{home.aboutTitle}</h2>
            {(home.aboutText || '').split(/\n\s*\n/).map((para, i) => (
              <p key={i} className={i === 0 ? 'lead' : undefined}>
                {para}
              </p>
            ))}
            <div className="stat-row">
              <div className="stat">
                <strong>2004</strong>
                <span>gegründet</span>
              </div>
              <div className="stat">
                <strong>30</strong>
                <span>Sitzplätze</span>
              </div>
              <div className="stat">
                <strong>100 %</strong>
                <span>helal</span>
              </div>
            </div>
          </div>
        </div>
        {gallery.length > 1 && (
          <div className="container gallery-wrap">
            <div className="gallery">
              {gallery.slice(0, 3).map((g, i) => (
                <div className="gallery-item" key={i}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt="" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ---------- Besuch ---------- */}
      <section className="section on-dark patterned" id="besuch">
        <div className="container">
          <div className="section-head">
            <span className="kicker">Besuch uns</span>
            <h2>Am Schweizer Eck</h2>
            {s.directions && <p>{s.directions}</p>}
          </div>
          <div className="visit-grid">
            <div className="visit-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={visitImg || heroImg} alt={`${s.name} am ${s.locationName}`} loading="lazy" />
              <div className="address-badge">
                <div>
                  <strong>{s.name}</strong>
                  <span>
                    {s.street}, {s.zip} {s.city}
                  </span>
                </div>
                <a href={maps} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                  <Icon name="route" /> Route planen
                </a>
              </div>
            </div>
            <div className="visit-card">
              <div style={{ marginBottom: 22 }}>
                <OpenStatus hours={hours} />
              </div>
              <HoursTable title="Speisen" rows={hours} />
              <HoursTable title="Köşk · Frühstück" rows={breakfast} />
              {s.hoursNote && <p style={{ marginTop: 18, fontSize: 14, opacity: 0.7 }}>{s.hoursNote}</p>}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 26 }}>
                <a href={tel} className="btn btn-primary">
                  <Icon name="phone" /> {s.phone}
                </a>
                <Link href="/kontakt" className="btn btn-ghost">
                  Kontakt
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
