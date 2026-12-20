import Link from 'next/link'
import type { SiteSetting } from '@/payload-types'
import { mapsHref, telHref } from '@/lib/format'
import { Icon } from './Icon'

export function Footer({ s }: { s: SiteSetting }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-600.png" alt="Sultan Ahmet" width={122} height={74} />
            <p>Familienbetrieb seit 2004 – Döner, Köfte, Lahmacun und türkisches Frühstück am Schweizer Eck. 100 % helal.</p>
            <div className="socials">
              {s.instagram && (
                <a href={s.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                  <Icon name="instagram" />
                </a>
              )}
              {s.facebook && (
                <a href={s.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                  <Icon name="facebook" />
                </a>
              )}
            </div>
          </div>
          <div>
            <h4>Besuchen</h4>
            <ul>
              <li>{s.street}</li>
              <li>
                {s.zip} {s.city}
              </li>
              <li>
                <a href={mapsHref(s.street, s.zip, s.city, s.name)} target="_blank" rel="noreferrer">
                  Route planen ↗
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Öffnungszeiten</h4>
            <ul>
              {(s.openingHours || []).map((r, i) => (
                <li key={i}>
                  {r.label}: {r.open} – {r.close}
                </li>
              ))}
              {(s.breakfastHours || []).length > 0 && (
                <li>
                  Köşk-Frühstück ab {s.breakfastHours![0].open} Uhr
                </li>
              )}
            </ul>
          </div>
          <div>
            <h4>Kontakt</h4>
            <ul>
              <li>
                <a href={telHref(s.phone)}>{s.phone}</a>
              </li>
              {s.email && (
                <li>
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </li>
              )}
              <li>
                <Link href="/kontakt">Kontaktformular</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Sultan Ahmet Bremen</span>
          <span>
            <Link href="/impressum">Impressum</Link> · <Link href="/datenschutz">Datenschutz</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
