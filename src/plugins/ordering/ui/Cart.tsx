'use client'
import React, { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useOrderingOptional } from './context'
import { Stepper } from './AddToCart'
import { FULFILLMENT_LABELS } from '../labels'
import type { FulfillmentType } from '../types'

const BagIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M6 7h12l1 13H5L6 7z" />
    <path d="M9 7a3 3 0 0 1 6 0" />
  </svg>
)

/** Header button with item count. */
export function CartButton({ className = '' }: { className?: string }) {
  const ctx = useOrderingOptional()
  if (!ctx?.active) return null
  return (
    <button type="button" className={`oc-cart-btn ${className}`} onClick={ctx.openDrawer} aria-label={`Warenkorb, ${ctx.count} Artikel`}>
      <BagIcon />
      {ctx.count > 0 && <span className="oc-badge">{ctx.count}</span>}
    </button>
  )
}

/** Sticky summary pill shown while the cart has items. */
export function FloatingCart({ checkoutPath = '/bestellen' }: { checkoutPath?: string }) {
  const ctx = useOrderingOptional()
  const pathname = usePathname()
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!ctx?.lastAdded || !ref.current) return
    ref.current.classList.remove('is-bump')
    void ref.current.offsetWidth
    ref.current.classList.add('is-bump')
  }, [ctx?.lastAdded])
  if (!ctx?.active || ctx.count === 0 || ctx.drawerOpen || pathname?.startsWith(checkoutPath) || pathname?.startsWith('/bestellung/')) return null
  return (
    <button ref={ref} type="button" className="oc-floating" onClick={ctx.openDrawer}>
      <BagIcon />
      <span>
        Warenkorb · {ctx.count} {ctx.count === 1 ? 'Artikel' : 'Artikel'}
      </span>
      <b>{ctx.money(ctx.subtotal)}</b>
    </button>
  )
}

export function FulfillmentSwitch() {
  const ctx = useOrderingOptional()
  if (!ctx?.config) return null
  const modes = (['pickup', 'delivery'] as FulfillmentType[]).filter((m) => ctx.config![m].enabled)
  if (modes.length < 2) {
    return modes[0] ? <p className="oc-mode-single">{FULFILLMENT_LABELS[modes[0]]}</p> : null
  }
  return (
    <div className="oc-switch" role="radiogroup" aria-label="Bestellart">
      {modes.map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={ctx.fulfillment === m}
          className={ctx.fulfillment === m ? 'is-active' : ''}
          onClick={() => ctx.setFulfillment(m)}
        >
          {FULFILLMENT_LABELS[m]}
        </button>
      ))}
    </div>
  )
}

/** Slide-over cart. */
export function CartDrawer({ checkoutPath = '/bestellen' }: { checkoutPath?: string }) {
  const ctx = useOrderingOptional()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const open = Boolean(ctx?.drawerOpen)

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  if (!ctx?.active) return null
  const mode = ctx.config?.[ctx.fulfillment]
  const minOrder = ctx.fulfillment === 'delivery'
    ? Math.max(mode?.minOrderValue || 0, Math.min(...(ctx.config?.delivery.zones.map((z) => z.minOrderValue) || [0])))
    : mode?.minOrderValue || 0
  const missing = Math.max(0, minOrder - ctx.subtotal)

  return (
    <dialog
      ref={dialogRef}
      className="oc-drawer"
      aria-label="Warenkorb"
      onClose={ctx.closeDrawer}
      onClick={(e) => e.target === dialogRef.current && ctx.closeDrawer()}
    >
      <div className="oc-drawer__panel">
        <header className="oc-drawer__head">
          <h2>Dein Warenkorb</h2>
          <button type="button" className="oc-icon-btn" onClick={ctx.closeDrawer} aria-label="Schließen">
            ×
          </button>
        </header>

        <FulfillmentSwitch />
        {mode && !mode.available && <p className="oc-hint oc-hint--warn">{mode.hint || 'Gerade nicht verfügbar.'}</p>}
        {mode?.available && !mode.openNow && mode.hint && <p className="oc-hint">{mode.hint}</p>}

        {ctx.lines.length === 0 ? (
          <div className="oc-empty">
            <BagIcon />
            <p>Noch leer. Tippe in der Speisekarte auf <b>+</b>, um etwas hinzuzufügen.</p>
          </div>
        ) : (
          <ul className="oc-lines">
            {ctx.lines.map((l) => (
              <li key={l.key} className="oc-line">
                <div className="oc-line__main">
                  <b>{l.name}</b>
                  {(l.variantLabel || l.choice) && <small>{[l.variantLabel, l.choice].filter(Boolean).join(' · ')}</small>}
                  {l.note && <em>„{l.note}“</em>}
                </div>
                <span className="oc-line__price">{ctx.money(l.unitPrice * l.quantity)}</span>
                <Stepper value={l.quantity} onChange={(n) => ctx.setQuantity(l.key, n)} label={l.name} min={0} />
              </li>
            ))}
          </ul>
        )}

        {ctx.lines.length > 0 && (
          <footer className="oc-drawer__foot">
            <div className="oc-sum">
              <span>Zwischensumme</span>
              <b>{ctx.money(ctx.subtotal)}</b>
            </div>
            {ctx.fulfillment === 'delivery' && <p className="oc-hint">Liefergebühr je nach Postleitzahl – siehst du an der Kasse.</p>}
            {missing > 0 && (
              <p className="oc-hint oc-hint--warn">
                Noch {ctx.money(missing)} bis zum Mindestbestellwert von {ctx.money(minOrder)}.
              </p>
            )}
            <a
              href={checkoutPath}
              className={`oc-btn oc-btn--primary oc-btn--block ${missing > 0 || !mode?.available ? 'is-disabled' : ''}`}
              aria-disabled={missing > 0 || !mode?.available}
              onClick={(e) => {
                if (missing > 0 || !mode?.available) e.preventDefault()
                else ctx.closeDrawer()
              }}
            >
              Weiter zur Kasse
            </a>
            <p className="oc-small">Bezahlung bar bei {ctx.fulfillment === 'delivery' ? 'Lieferung' : 'Abholung'}.</p>
          </footer>
        )}
      </div>
    </dialog>
  )
}
