'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useOrdering } from './context'
import { FulfillmentSwitch } from './Cart'
import { Stepper } from './AddToCart'

type Props = { apiRoute?: string; menuPath?: string; privacyPath?: string }

const CONTACT_KEY = 'ordering:contact:v1'

export function Checkout({ apiRoute = '/api', menuPath = '/speisekarte', privacyPath = '/datenschutz' }: Props) {
  const ctx = useOrdering()
  const router = useRouter()
  const { config, fulfillment, lines, subtotal, money } = ctx
  const mode = config?.[fulfillment]

  const [when, setWhen] = useState<string>('asap')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [street, setStreet] = useState('')
  const [zip, setZip] = useState('')
  const [details, setDetails] = useState('')
  const [note, setNote] = useState('')
  const [website, setWebsite] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  // refresh availability/slots regularly
  useEffect(() => {
    void ctx.refreshConfig()
    const id = setInterval(() => void ctx.refreshConfig(), 60_000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // restore contact data (only if the customer opted in before)
  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(CONTACT_KEY) || 'null')
      if (c) {
        setName(c.name || '')
        setPhone(c.phone || '')
        setEmail(c.email || '')
        setStreet(c.street || '')
        setZip(c.zip || '')
        setDetails(c.details || '')
      }
    } catch {
      /* ignore */
    }
  }, [])

  // keep "when" valid
  useEffect(() => {
    if (!mode) return
    if (when === 'asap' && !mode.openNow && mode.slots.length) setWhen(mode.slots[0])
    if (when !== 'asap' && !mode.slots.includes(when)) setWhen(mode.openNow ? 'asap' : mode.slots[0] || 'asap')
  }, [mode, when])

  const timeFmt = useMemo(
    () => new Intl.DateTimeFormat(config?.locale || 'de-DE', { weekday: 'short', hour: '2-digit', minute: '2-digit' }),
    [config?.locale],
  )
  const todayKey = new Date().toDateString()
  const slotLabel = (iso: string) => {
    const d = new Date(iso)
    const t = timeFmt.format(d)
    return d.toDateString() === todayKey ? `heute, ${t.split(', ').pop()} Uhr` : `${t} Uhr`
  }

  const zones = config?.delivery.zones || []
  const zone = zones.find((z) => z.zip === zip) || null
  const fee =
    fulfillment === 'delivery' && zone ? (zone.freeDeliveryFrom && subtotal >= zone.freeDeliveryFrom ? 0 : zone.fee) : 0
  const minOrder = Math.max(mode?.minOrderValue || 0, fulfillment === 'delivery' ? zone?.minOrderValue || 0 : 0)
  const total = Math.round((subtotal + fee) * 100) / 100

  if (!config?.enabled) {
    return (
      <div className="oc-panel oc-center">
        <h2>Online-Bestellung derzeit nicht verfügbar</h2>
        <p>Bestell gern telefonisch oder komm vorbei.</p>
      </div>
    )
  }
  if (lines.length === 0) {
    return (
      <div className="oc-panel oc-center">
        <h2>Dein Warenkorb ist leer</h2>
        <p>Such dir in der Speisekarte etwas Leckeres aus.</p>
        <a className="oc-btn oc-btn--primary" href={menuPath}>
          Zur Speisekarte
        </a>
      </div>
    )
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors([])
    setSubmitting(true)
    try {
      const res = await fetch(`${apiRoute}/ordering/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fulfillment,
          requestedFor: when === 'asap' ? null : when,
          customer: { name, phone, email: config.emailEnabled ? email : '' },
          address: fulfillment === 'delivery' ? { street, zip, city: zone?.area || null, details } : null,
          note,
          website,
          items: lines.map((l) => ({
            productId: l.productId,
            variantIndex: l.variantIndex,
            choice: l.choice,
            quantity: l.quantity,
            note: l.note,
          })),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        setErrors(data.errors || ['Die Bestellung konnte nicht gesendet werden. Bitte erneut versuchen oder anrufen.'])
        void ctx.refreshConfig()
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      try {
        if (remember) localStorage.setItem(CONTACT_KEY, JSON.stringify({ name, phone, email, street, zip, details }))
        else localStorage.removeItem(CONTACT_KEY)
      } catch {
        /* ignore */
      }
      ctx.clear()
      router.push(data.statusUrl)
    } catch {
      setErrors(['Keine Verbindung. Bitte prüfe dein Internet und versuche es erneut.'])
    } finally {
      setSubmitting(false)
    }
  }

  const blocked = !mode?.available || subtotal < minOrder || (fulfillment === 'delivery' && zones.length === 0)

  return (
    <form className="oc-checkout" onSubmit={submit} noValidate={false}>
      <div className="oc-checkout__main">
        {errors.length > 0 && (
          <div className="oc-errors" role="alert">
            <b>Bitte prüfen:</b>
            <ul>
              {errors.map((er) => (
                <li key={er}>{er}</li>
              ))}
            </ul>
          </div>
        )}
        {config.checkoutNotice && <p className="oc-hint">{config.checkoutNotice}</p>}

        <section className="oc-panel">
          <h2>1. Abholung oder Lieferung</h2>
          <FulfillmentSwitch />
          {mode?.instructions && <p className="oc-small">{mode.instructions}</p>}
          {mode && !mode.available && <p className="oc-hint oc-hint--warn">{mode.hint}</p>}

          {mode?.available && (
            <div className="oc-field">
              <span>{fulfillment === 'delivery' ? 'Wann soll geliefert werden?' : 'Wann möchtest du abholen?'}</span>
              <select value={when} onChange={(e) => setWhen(e.target.value)}>
                {mode.openNow && <option value="asap">So schnell wie möglich (ca. {mode.leadTimeMinutes} Min.)</option>}
                {mode.slots.map((s) => (
                  <option key={s} value={s}>
                    {slotLabel(s)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </section>

        <section className="oc-panel">
          <h2>2. Deine Kontaktdaten</h2>
          <div className="oc-grid">
            <label className="oc-field">
              <span>Name *</span>
              <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
            </label>
            <label className="oc-field">
              <span>Telefon * <small>für Rückfragen</small></span>
              <input required type="tel" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} />
            </label>
            {config.emailEnabled && (
              <label className="oc-field oc-field--full">
                <span>E-Mail {config.requireEmail ? '*' : '(optional)'} <small>für die Bestellbestätigung</small></span>
                <input
                  type="email"
                  required={config.requireEmail}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={120}
                />
              </label>
            )}
          </div>
          {!config.emailEnabled && (
            <p className="oc-small">Nach dem Absenden siehst du auf der nächsten Seite live, wann deine Bestellung bestätigt und fertig ist.</p>
          )}
        </section>

        {fulfillment === 'delivery' && (
          <section className="oc-panel">
            <h2>3. Lieferadresse</h2>
            <div className="oc-grid">
              <label className="oc-field oc-field--full">
                <span>Straße und Hausnummer *</span>
                <input required autoComplete="street-address" value={street} onChange={(e) => setStreet(e.target.value)} maxLength={120} />
              </label>
              <label className="oc-field">
                <span>PLZ / Gebiet *</span>
                <select required value={zip} onChange={(e) => setZip(e.target.value)}>
                  <option value="">Bitte wählen</option>
                  {zones.map((z) => (
                    <option key={z.zip} value={z.zip}>
                      {z.zip}
                      {z.area ? ` ${z.area}` : ''}
                    </option>
                  ))}
                </select>
                <small className="oc-small">Deine PLZ fehlt? Dann liefern wir dort leider nicht – Abholung geht immer.</small>
              </label>
              <label className="oc-field">
                <span>Etage / Klingel (optional)</span>
                <input value={details} onChange={(e) => setDetails(e.target.value)} maxLength={160} />
              </label>
            </div>
            {zone && (
              <p className="oc-small">
                Mindestbestellwert {money(zone.minOrderValue)} · Liefergebühr {zone.fee ? money(zone.fee) : 'kostenlos'}
                {zone.freeDeliveryFrom ? ` · gratis ab ${money(zone.freeDeliveryFrom)}` : ''}
              </p>
            )}
          </section>
        )}

        <section className="oc-panel">
          <h2>{fulfillment === 'delivery' ? '4.' : '3.'} Anmerkung</h2>
          <label className="oc-field">
            <span>Hinweis zur Bestellung (optional)</span>
            <textarea rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="z. B. Besteck bitte mitgeben" />
          </label>
          <label className="oc-check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span>Kontaktdaten auf diesem Gerät für die nächste Bestellung merken</span>
          </label>
          {/* honeypot – invisible for humans */}
          <label className="oc-hp" aria-hidden>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </section>
      </div>

      <aside className="oc-checkout__side">
        <div className="oc-panel oc-summary">
          <h2>Deine Bestellung</h2>
          <ul className="oc-lines oc-lines--summary">
            {lines.map((l) => (
              <li key={l.key} className="oc-line">
                <div className="oc-line__main">
                  <b>{l.name}</b>
                  {(l.variantLabel || l.choice) && <small>{[l.variantLabel, l.choice].filter(Boolean).join(' · ')}</small>}
                  {l.note && <em>„{l.note}“</em>}
                </div>
                <span className="oc-line__price">{money(l.unitPrice * l.quantity)}</span>
                <Stepper value={l.quantity} onChange={(n) => ctx.setQuantity(l.key, n)} label={l.name} min={0} />
              </li>
            ))}
          </ul>
          <div className="oc-sum">
            <span>Zwischensumme</span>
            <span>{money(subtotal)}</span>
          </div>
          {fulfillment === 'delivery' && (
            <div className="oc-sum">
              <span>Liefergebühr</span>
              <span>{zone ? (fee ? money(fee) : 'kostenlos') : '–'}</span>
            </div>
          )}
          <div className="oc-sum oc-sum--total">
            <span>Gesamt (bar)</span>
            <b>{money(total)}</b>
          </div>
          {subtotal < minOrder && (
            <p className="oc-hint oc-hint--warn">Mindestbestellwert {money(minOrder)} – es fehlen noch {money(minOrder - subtotal)}.</p>
          )}
          <button type="submit" className="oc-btn oc-btn--primary oc-btn--block" disabled={submitting || blocked}>
            {submitting ? 'Wird gesendet …' : config.orderButtonLabel}
          </button>
          {config.legalNote && (
            <p className="oc-small">
              {config.legalNote} <a href={privacyPath}>Datenschutz</a>
            </p>
          )}
          <a className="oc-small oc-link" href={menuPath}>
            ← Weitere Artikel hinzufügen
          </a>
        </div>
      </aside>
    </form>
  )
}
