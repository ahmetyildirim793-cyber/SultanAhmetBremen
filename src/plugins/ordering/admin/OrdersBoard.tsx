'use client'
/**
 * Kitchen board: live list of incoming orders with one-tap actions.
 * Polls the REST API (no websockets needed), plays a sound for new orders,
 * prints 80 mm receipts and lets staff pause pickup / delivery independently.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FULFILLMENT_LABELS, STATUS_LABELS } from '../labels'
import type { OrderStatus } from '../types'
import { printReceipt } from './receipt'
import './board.css'

type Item = { quantity: number; name: string; variant?: string | null; choice?: string | null; note?: string | null; lineTotal: number }
export type BoardOrder = {
  id: number | string
  orderNumber: string
  status: OrderStatus
  fulfillment: 'pickup' | 'delivery'
  customerName: string
  customerPhone: string
  customerEmail?: string | null
  deliveryAddress?: { street?: string; zip?: string; city?: string; details?: string } | null
  customerNote?: string | null
  items: Item[]
  subtotal: number
  deliveryFee?: number
  total: number
  requestedFor?: string | null
  estimatedReadyAt?: string | null
  rejectionReason?: string | null
  createdAt: string
  updatedAt: string
}
type ModeState = { enabled: boolean; paused: boolean; leadTimeMinutes: number; openNow: boolean }
type BoardState = {
  enabled: boolean
  pickup: ModeState
  delivery: ModeState
  rejectionReasons: string[]
  locale: string
  timezone: string
  currency: string
  ordersSlug: string
}

const POLL_MS = 10_000
const ACTIVE: OrderStatus[] = ['new', 'accepted', 'ready', 'out_for_delivery']

export function OrdersBoard({ apiRoute, adminRoute }: { apiRoute: string; adminRoute: string }) {
  const [state, setState] = useState<BoardState | null>(null)
  const [orders, setOrders] = useState<BoardOrder[]>([])
  const [done, setDone] = useState<BoardOrder[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | number | null>(null)
  const [sound, setSound] = useState(false)
  const [, tick] = useState(0)
  const audioRef = useRef<AudioContext | null>(null)

  const slug = state?.ordersSlug ?? 'orders'

  const fmt = useMemo(() => {
    const locale = state?.locale ?? 'de-DE'
    const tz = state?.timezone ?? 'Europe/Berlin'
    const money = new Intl.NumberFormat(locale, { style: 'currency', currency: state?.currency ?? 'EUR' })
    const time = new Intl.DateTimeFormat(locale, { timeZone: tz, hour: '2-digit', minute: '2-digit' })
    return { money: (n?: number) => money.format(n || 0), time: (iso?: string | null) => (iso ? time.format(new Date(iso)) : '') }
  }, [state])

  const load = useCallback(async () => {
    try {
      const st = await fetch(`${apiRoute}/ordering/board-state`, { credentials: 'include', cache: 'no-store' })
      if (st.status === 401) {
        window.location.href = `${adminRoute}/login`
        return
      }
      const s: BoardState = await st.json()
      setState(s)
      const active = new URLSearchParams({ sort: 'createdAt', limit: '100', depth: '0' })
      active.set('where[status][in]', ACTIVE.join(','))
      const since = new Date(Date.now() - 12 * 3600_000).toISOString()
      const fin = new URLSearchParams({ sort: '-updatedAt', limit: '30', depth: '0' })
      fin.set('where[and][0][status][in]', 'completed,rejected,cancelled')
      fin.set('where[and][1][updatedAt][greater_than]', since)
      const [a, f] = await Promise.all([
        fetch(`${apiRoute}/${s.ordersSlug}?${active}`, { credentials: 'include', cache: 'no-store' }).then((r) => r.json()),
        fetch(`${apiRoute}/${s.ordersSlug}?${fin}`, { credentials: 'include', cache: 'no-store' }).then((r) => r.json()),
      ])
      setOrders(a.docs || [])
      setDone(f.docs || [])
      setError(null)
    } catch {
      setError('Keine Verbindung – neuer Versuch in wenigen Sekunden …')
    }
  }, [apiRoute, adminRoute])

  useEffect(() => {
    load()
    const id = setInterval(load, POLL_MS)
    const clock = setInterval(() => tick((t) => t + 1), 30_000)
    const onVis = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      clearInterval(clock)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [load])

  const fresh = orders.filter((o) => o.status === 'new')

  // Title badge + repeating chime while new orders are waiting
  useEffect(() => {
    document.title = fresh.length ? `(${fresh.length}) Neue Bestellung · Bestell-Board` : 'Bestell-Board'
    if (!sound || fresh.length === 0) return
    const ring = () => chime(audioRef.current)
    ring()
    const id = setInterval(ring, 5000)
    return () => clearInterval(id)
  }, [fresh.length, sound])

  const enableSound = () => {
    if (!audioRef.current) audioRef.current = new AudioContext()
    void audioRef.current.resume()
    chime(audioRef.current)
    setSound(true)
  }

  const patch = async (order: BoardOrder, data: Partial<BoardOrder>) => {
    setBusy(order.id)
    try {
      const res = await fetch(`${apiRoute}/${slug}/${order.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      await load()
    } catch {
      setError('Änderung konnte nicht gespeichert werden. Bitte erneut versuchen.')
    } finally {
      setBusy(null)
    }
  }

  const togglePause = async (type: 'pickup' | 'delivery', paused: boolean) => {
    await fetch(`${apiRoute}/ordering/pause`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, paused }),
    })
    load()
  }

  const inProgress = orders
    .filter((o) => o.status === 'accepted')
    .sort((a, b) => (a.estimatedReadyAt || '').localeCompare(b.estimatedReadyAt || ''))
  const finishing = orders.filter((o) => o.status === 'ready' || o.status === 'out_for_delivery')

  return (
    <div className="ord-board">
      <header className="ord-board__head">
        <div>
          <h1>Bestell-Board</h1>
          <p className="ord-muted">
            {state && !state.enabled ? (
              <>
                Online-Bestellungen sind <b>ausgeschaltet</b> –{' '}
                <a href={`${adminRoute}/globals/order-settings`}>Einstellungen</a>
              </>
            ) : (
              'Aktualisiert sich automatisch alle 10 Sekunden.'
            )}
          </p>
        </div>
        <div className="ord-board__controls">
          {state &&
            (['pickup', 'delivery'] as const)
              .filter((t) => state[t].enabled)
              .map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`ord-toggle ${state[t].paused ? 'is-paused' : 'is-live'}`}
                  onClick={() => togglePause(t, !state[t].paused)}
                  title={state[t].paused ? 'Wieder Bestellungen annehmen' : 'Keine neuen Bestellungen annehmen'}
                >
                  <span className="ord-dot" />
                  {FULFILLMENT_LABELS[t]}: {state[t].paused ? 'pausiert' : state[t].openNow ? 'aktiv' : 'geschlossen'}
                </button>
              ))}
          <button type="button" className={`ord-toggle ${sound ? 'is-live' : ''}`} onClick={sound ? () => setSound(false) : enableSound}>
            <span className="ord-dot" />
            {sound ? 'Ton an' : 'Ton aktivieren'}
          </button>
        </div>
      </header>

      {error && <div className="ord-alert">{error}</div>}

      <div className="ord-columns">
        <Column title="Neu" count={fresh.length} accent="new">
          {fresh.length === 0 && <Empty text="Keine neuen Bestellungen" />}
          {fresh.map((o) => (
            <OrderCard key={o.id} order={o} fmt={fmt} busy={busy === o.id}>
              <AcceptPanel
                order={o}
                lead={state?.[o.fulfillment].leadTimeMinutes ?? 20}
                reasons={state?.rejectionReasons ?? []}
                fmt={fmt}
                onAccept={(eta) => patch(o, { status: 'accepted', estimatedReadyAt: eta })}
                onReject={(reason) => patch(o, { status: 'rejected', rejectionReason: reason })}
              />
            </OrderCard>
          ))}
        </Column>

        <Column title="In Zubereitung" count={inProgress.length} accent="accepted">
          {inProgress.length === 0 && <Empty text="Nichts in Arbeit" />}
          {inProgress.map((o) => (
            <OrderCard key={o.id} order={o} fmt={fmt} busy={busy === o.id}>
              <div className="ord-actions">
                {o.fulfillment === 'pickup' ? (
                  <button className="ord-btn ord-btn--primary" onClick={() => patch(o, { status: 'ready' })}>
                    Fertig – abholbereit
                  </button>
                ) : (
                  <button className="ord-btn ord-btn--primary" onClick={() => patch(o, { status: 'out_for_delivery' })}>
                    Fahrer ist unterwegs
                  </button>
                )}
                <button className="ord-btn" onClick={() => printReceipt(o, fmt, state)}>
                  Bon drucken
                </button>
                <button
                  className="ord-btn ord-btn--ghost"
                  onClick={() => {
                    const reason = window.prompt('Bestellung stornieren? Grund (wird dem Kunden mitgeteilt):')
                    if (reason !== null) patch(o, { status: 'cancelled', rejectionReason: reason || undefined })
                  }}
                >
                  Stornieren
                </button>
              </div>
            </OrderCard>
          ))}
        </Column>

        <Column title="Abholbereit / Unterwegs" count={finishing.length} accent="ready">
          {finishing.length === 0 && <Empty text="—" />}
          {finishing.map((o) => (
            <OrderCard key={o.id} order={o} fmt={fmt} busy={busy === o.id} compact>
              <div className="ord-actions">
                <button className="ord-btn ord-btn--primary" onClick={() => patch(o, { status: 'completed' })}>
                  {o.fulfillment === 'pickup' ? 'Abgeholt & bezahlt' : 'Geliefert & bezahlt'}
                </button>
              </div>
            </OrderCard>
          ))}
          {done.length > 0 && (
            <details className="ord-done">
              <summary>Erledigt heute ({done.length})</summary>
              <ul>
                {done.map((o) => (
                  <li key={o.id}>
                    <a href={`${adminRoute}/collections/${slug}/${o.id}`}>
                      #{shortNo(o.orderNumber)} · {o.customerName} · {fmt.money(o.total)}
                    </a>
                    <span className={`ord-chip ord-chip--${o.status}`}>{STATUS_LABELS[o.status]}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </Column>
      </div>
    </div>
  )
}

type Fmt = { money: (n?: number) => string; time: (iso?: string | null) => string }

const shortNo = (n?: string) => (n || '').split('-').pop() || n || ''
const minutesSince = (iso: string) => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000))
const minutesUntil = (iso: string) => Math.round((new Date(iso).getTime() - Date.now()) / 60_000)

function Column({ title, count, accent, children }: { title: string; count: number; accent: string; children: React.ReactNode }) {
  return (
    <section className={`ord-col ord-col--${accent}`}>
      <h2>
        {title} <span className="ord-count">{count}</span>
      </h2>
      <div className="ord-col__body">{children}</div>
    </section>
  )
}

const Empty = ({ text }: { text: string }) => <p className="ord-empty">{text}</p>

function OrderCard({
  order: o,
  fmt,
  busy,
  compact,
  children,
}: {
  order: BoardOrder
  fmt: Fmt
  busy: boolean
  compact?: boolean
  children: React.ReactNode
}) {
  const age = minutesSince(o.createdAt)
  const eta = o.estimatedReadyAt ? minutesUntil(o.estimatedReadyAt) : null
  const tel = o.customerPhone.replace(/[^\d+]/g, '')
  const addr = o.fulfillment === 'delivery' && o.deliveryAddress?.street ? o.deliveryAddress : null
  const maps = addr
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${addr.street}, ${addr.zip} ${addr.city || ''}`)}`
    : null
  return (
    <article className={`ord-card ${busy ? 'is-busy' : ''} ${o.status === 'new' && age >= 5 ? 'is-late' : ''}`}>
      <div className="ord-card__top">
        <span className="ord-no">#{shortNo(o.orderNumber)}</span>
        <span className={`ord-chip ord-chip--${o.fulfillment}`}>{FULFILLMENT_LABELS[o.fulfillment]}</span>
        <span className="ord-card__age">vor {age} Min.</span>
      </div>
      <div className="ord-card__when">
        {o.estimatedReadyAt ? (
          <>
            Zugesagt <b>{fmt.time(o.estimatedReadyAt)}</b>
            {eta !== null && <span className={eta < 0 ? 'ord-overdue' : ''}> · {eta < 0 ? `${-eta} Min. drüber` : `noch ${eta} Min.`}</span>}
          </>
        ) : o.requestedFor ? (
          <>
            Vorbestellt für <b>{fmt.time(o.requestedFor)} Uhr</b>
          </>
        ) : (
          <b>So schnell wie möglich</b>
        )}
      </div>
      <div className="ord-card__customer">
        <b>{o.customerName}</b> · <a href={`tel:${tel}`}>{o.customerPhone}</a>
        {addr && (
          <div>
            <a href={maps!} target="_blank" rel="noreferrer">
              {addr.street}, {addr.zip} {addr.city}
            </a>
            {addr.details && <span className="ord-muted"> · {addr.details}</span>}
          </div>
        )}
      </div>
      {!compact && (
        <ul className="ord-items">
          {o.items.map((i, idx) => (
            <li key={idx}>
              <span className="ord-qty">{i.quantity}×</span>
              <span>
                {i.name}
                {(i.variant || i.choice) && <small> {[i.variant, i.choice].filter(Boolean).join(' · ')}</small>}
                {i.note && <em>„{i.note}“</em>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {o.customerNote && <p className="ord-note">„{o.customerNote}“</p>}
      <div className="ord-card__total">
        Bar kassieren: <b>{fmt.money(o.total)}</b>
        {o.fulfillment === 'delivery' && o.deliveryFee ? <span className="ord-muted"> (inkl. {fmt.money(o.deliveryFee)} Lieferung)</span> : null}
      </div>
      {children}
    </article>
  )
}

function AcceptPanel({
  order,
  lead,
  reasons,
  fmt,
  onAccept,
  onReject,
}: {
  order: BoardOrder
  lead: number
  reasons: string[]
  fmt: Fmt
  onAccept: (etaIso: string) => void
  onReject: (reason: string) => void
}) {
  const [rejecting, setRejecting] = useState(false)
  const options = Array.from(new Set([10, 15, 20, 30, 45, 60, lead])).sort((a, b) => a - b)
  if (rejecting) {
    return (
      <div className="ord-reject">
        <p>Grund für die Ablehnung (geht an den Kunden):</p>
        <div className="ord-actions">
          {reasons.map((r) => (
            <button key={r} className="ord-btn" onClick={() => onReject(r)}>
              {r}
            </button>
          ))}
          <button
            className="ord-btn"
            onClick={() => {
              const r = window.prompt('Eigener Grund:')
              if (r) onReject(r)
            }}
          >
            Anderer Grund …
          </button>
          <button className="ord-btn ord-btn--ghost" onClick={() => setRejecting(false)}>
            Zurück
          </button>
        </div>
      </div>
    )
  }
  return (
    <div className="ord-accept">
      {order.requestedFor ? (
        <button className="ord-btn ord-btn--primary ord-btn--wide" onClick={() => onAccept(order.requestedFor!)}>
          Annehmen für {fmt.time(order.requestedFor)} Uhr
        </button>
      ) : (
        <>
          <p>{order.fulfillment === 'delivery' ? 'Annehmen – Lieferung in:' : 'Annehmen – abholbereit in:'}</p>
          <div className="ord-chips">
            {options.map((m) => (
              <button
                key={m}
                className={`ord-btn ord-btn--time ${m === lead ? 'is-default' : ''}`}
                onClick={() => onAccept(new Date(Date.now() + m * 60_000).toISOString())}
              >
                {m} Min.
              </button>
            ))}
          </div>
        </>
      )}
      <button className="ord-btn ord-btn--ghost ord-btn--danger" onClick={() => setRejecting(true)}>
        Ablehnen
      </button>
    </div>
  )
}

/** Short two-tone chime via Web Audio (no asset needed). */
function chime(ctx: AudioContext | null) {
  if (!ctx) return
  const now = ctx.currentTime
  ;[880, 1320].forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, now + i * 0.18)
    gain.gain.exponentialRampToValueAtTime(0.35, now + i * 0.18 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 0.35)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now + i * 0.18)
    osc.stop(now + i * 0.18 + 0.4)
  })
}
