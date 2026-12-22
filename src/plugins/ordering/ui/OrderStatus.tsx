'use client'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { FULFILLMENT_LABELS, STATUS_CUSTOMER } from '../labels'
import type { OrderStatus as Status } from '../types'

type StatusData = {
  order: {
    orderNumber: string
    status: Status
    fulfillment: 'pickup' | 'delivery'
    createdAt: string
    requestedFor: string | null
    estimatedReadyAt: string | null
    rejectionReason: string | null
    customerName: string
    deliveryAddress: { street?: string; zip?: string; city?: string; details?: string } | null
    items: { quantity: number; name: string; variant: string | null; choice: string | null; note: string | null; lineTotal: number }[]
    subtotal: number
    deliveryFee: number
    total: number
  }
  shop: { name: string; phone: string; address: string; pickupInstructions: string | null; emailEnabled?: boolean }
}

const FINAL: Status[] = ['completed', 'rejected', 'cancelled']

export function OrderStatus({ token, apiRoute = '/api', initial }: { token: string; apiRoute?: string; initial?: StatusData | null }) {
  const [data, setData] = useState<StatusData | null>(initial ?? null)
  const [missing, setMissing] = useState(false)
  const statusRef = useRef<Status | null>(initial?.order.status ?? null)
  useEffect(() => {
    statusRef.current = data?.order.status ?? null
  }, [data])

  useEffect(() => {
    let stop = false
    const load = async () => {
      try {
        const res = await fetch(`${apiRoute}/ordering/status/${encodeURIComponent(token)}`, { cache: 'no-store' })
        if (res.status === 404) return setMissing(true)
        const d = await res.json()
        if (!stop && d.ok) setData(d)
      } catch {
        /* retry next tick */
      }
    }
    if (!initial) void load()
    const id = setInterval(() => {
      if (!statusRef.current || !FINAL.includes(statusRef.current)) void load()
    }, 15_000)
    return () => {
      stop = true
      clearInterval(id)
    }
  }, [token, apiRoute, initial])

  const fmt = useMemo(() => {
    const money = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
    const time = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' })
    return { money: (n: number) => money.format(n), time: (iso: string) => time.format(new Date(iso)) }
  }, [])

  if (missing) {
    return (
      <div className="oc-panel oc-center">
        <h2>Bestellung nicht gefunden</h2>
        <p>Bitte prüfe den Link aus deiner Bestätigungs-E-Mail.</p>
      </div>
    )
  }
  if (!data) return <div className="oc-panel oc-center">Lade Bestellung …</div>

  const { order: o, shop } = data
  const delivery = o.fulfillment === 'delivery'
  const steps: { key: Status; label: string }[] = [
    { key: 'new', label: 'Eingegangen' },
    { key: 'accepted', label: 'Bestätigt' },
    delivery ? { key: 'out_for_delivery', label: 'Unterwegs' } : { key: 'ready', label: 'Abholbereit' },
    { key: 'completed', label: delivery ? 'Geliefert' : 'Abgeholt' },
  ]
  const failed = o.status === 'rejected' || o.status === 'cancelled'
  const idx = steps.findIndex((s) => s.key === o.status)
  const tel = shop.phone ? `tel:${shop.phone.replace(/[^\d+]/g, '')}` : null

  return (
    <div className="oc-status">
      <div className={`oc-panel oc-status__hero ${failed ? 'is-failed' : ''}`}>
        <p className="oc-status__no">Bestellung {o.orderNumber}</p>
        <h2>{STATUS_CUSTOMER[o.status]}</h2>
        {o.status === 'new' && <p>Wir haben deine Bestellung erhalten und bestätigen gleich die Uhrzeit. Diese Seite aktualisiert sich automatisch.</p>}
        {!shop.emailEnabled && !FINAL.includes(o.status) && (
          <p className="oc-hint">Tipp: Lass diese Seite offen oder speichere den Link – hier siehst du den aktuellen Stand deiner Bestellung.</p>
        )}
        {o.estimatedReadyAt && !failed && o.status !== 'completed' && (
          <p className="oc-status__eta">
            {delivery ? 'Lieferung gegen' : 'Abholbereit um'} <b>{fmt.time(o.estimatedReadyAt)} Uhr</b>
          </p>
        )}
        {!o.estimatedReadyAt && o.requestedFor && !failed && <p>Deine Wunschzeit: {fmt.time(o.requestedFor)} Uhr</p>}
        {failed && (
          <p>
            {o.rejectionReason ? `Grund: ${o.rejectionReason}. ` : ''}Es entstehen dir keine Kosten.
          </p>
        )}
        {!failed && (
          <ol className="oc-steps">
            {steps.map((s, i) => (
              <li key={s.key} className={i < idx ? 'is-done' : i === idx ? 'is-current' : ''}>
                <span className="oc-steps__dot" />
                {s.label}
              </li>
            ))}
          </ol>
        )}
        {tel && (
          <a className="oc-btn oc-btn--outline" href={tel}>
            Fragen? {shop.phone} anrufen
          </a>
        )}
      </div>

      <div className="oc-panel">
        <h3>
          {FULFILLMENT_LABELS[o.fulfillment]} · {o.customerName}
        </h3>
        <p className="oc-small">
          {delivery && o.deliveryAddress
            ? `${o.deliveryAddress.street}, ${o.deliveryAddress.zip} ${o.deliveryAddress.city || ''}`
            : `${shop.name}${shop.address ? ', ' + shop.address : ''}`}
        </p>
        {!delivery && shop.pickupInstructions && <p className="oc-small">{shop.pickupInstructions}</p>}
        <ul className="oc-lines oc-lines--summary">
          {o.items.map((i, k) => (
            <li key={k} className="oc-line oc-line--static">
              <div className="oc-line__main">
                <b>
                  {i.quantity}× {i.name}
                </b>
                {(i.variant || i.choice) && <small>{[i.variant, i.choice].filter(Boolean).join(' · ')}</small>}
                {i.note && <em>„{i.note}“</em>}
              </div>
              <span className="oc-line__price">{fmt.money(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        {delivery && (
          <div className="oc-sum">
            <span>Liefergebühr</span>
            <span>{o.deliveryFee ? fmt.money(o.deliveryFee) : 'kostenlos'}</span>
          </div>
        )}
        <div className="oc-sum oc-sum--total">
          <span>Gesamt – bar bezahlen</span>
          <b>{fmt.money(o.total)}</b>
        </div>
      </div>
    </div>
  )
}
