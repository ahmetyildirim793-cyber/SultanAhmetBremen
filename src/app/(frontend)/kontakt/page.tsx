import type { Metadata } from 'next'
import { getSettings } from '@/lib/data'
import { mapsHref, telHref } from '@/lib/format'
import type { HoursRow } from '@/lib/hours'
import { ContactForm } from '@/components/site/ContactForm'
import { HoursTable } from '@/components/site/HoursTable'
import { Icon } from '@/components/site/Icon'
import { OpenStatus } from '@/components/site/OpenStatus'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Kontakt & Anfahrt' }

export default async function Page() {
  const s = await getSettings()
  const tel = telHref(s.phone)
  const hours = (s.openingHours || []) as HoursRow[]
  return (
    <>
      <section className="page-hero on-dark patterned" style={{ position: 'relative' }}>
        <div className="container">
          <span className="kicker">Kontakt & Anfahrt</span>
          <h1>Wir freuen uns auf dich</h1>
          <p>Vorbestellungen am schnellsten telefonisch – oder komm einfach vorbei.</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 64 }}>
        <div className="container contact-grid">
          <ContactForm phone={s.phone} telHref={tel} />
          <div className="visit-card contact-aside">
            <div style={{ marginBottom: 24 }}>
              <OpenStatus hours={hours} />
            </div>
            <div className="contact-lines">
              <a className="contact-line" href={tel}>
                <Icon name="phone" />
                <span>
                  <strong>{s.phone}</strong>
                  <small>Anrufen & vorbestellen</small>
                </span>
              </a>
              {s.email && (
                <a className="contact-line" href={`mailto:${s.email}`}>
                  <Icon name="mail" />
                  <span>
                    <strong>{s.email}</strong>
                    <small>E-Mail</small>
                  </span>
                </a>
              )}
              <a className="contact-line" href={mapsHref(s.street, s.zip, s.city, s.name)} target="_blank" rel="noreferrer">
                <Icon name="pin" />
                <span>
                  <strong>
                    {s.street}, {s.zip} {s.city}
                  </strong>
                  <small>{s.directions || 'Route planen'}</small>
                </span>
              </a>
            </div>
            <HoursTable title="Speisen" rows={hours} />
            <HoursTable title="Köşk · Frühstück" rows={(s.breakfastHours || []) as HoursRow[]} />
          </div>
        </div>
      </section>
    </>
  )
}
