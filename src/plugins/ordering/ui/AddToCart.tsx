'use client'
import React, { useEffect, useId, useRef, useState } from 'react'
import { useOrderingOptional, type CartProduct } from './context'

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

/**
 * "+" button for a product. Products with one price and no choices are added
 * directly; otherwise a small dialog asks for size, flavour and a note.
 * Renders nothing when online ordering is inactive.
 */
export function AddToCart({ product, label, className = '' }: { product: CartProduct; label?: string; className?: string }) {
  const ctx = useOrderingOptional()
  const [open, setOpen] = useState(false)
  const [added, setAdded] = useState(false)
  if (!ctx?.active || product.variants.length === 0) return null

  const simple = product.variants.length === 1 && product.choices.length === 0
  const onClick = () => {
    if (simple) {
      ctx.add(product)
      setAdded(true)
      setTimeout(() => setAdded(false), 1200)
    } else setOpen(true)
  }

  return (
    <>
      <button
        type="button"
        className={`oc-add ${added ? 'is-added' : ''} ${className}`}
        onClick={onClick}
        aria-label={`${product.name} in den Warenkorb`}
        title="In den Warenkorb"
      >
        {added ? <CheckIcon /> : <PlusIcon />}
        {label && <span>{label}</span>}
      </button>
      {open && <ProductDialog product={product} onClose={() => setOpen(false)} />}
    </>
  )
}

function ProductDialog({ product, onClose }: { product: CartProduct; onClose: () => void }) {
  const ctx = useOrderingOptional()!
  const [variantIndex, setVariant] = useState(0)
  const [choice, setChoice] = useState<string | null>(product.choices.length === 1 ? product.choices[0] : null)
  const [note, setNote] = useState('')
  const [qty, setQty] = useState(1)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    const d = dialogRef.current
    d?.showModal()
    const onCancel = (e: Event) => {
      e.preventDefault()
      onClose()
    }
    d?.addEventListener('cancel', onCancel)
    return () => d?.removeEventListener('cancel', onCancel)
  }, [onClose])

  const needsChoice = product.choices.length > 0 && !choice
  const price = product.variants[variantIndex]?.price ?? 0

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (needsChoice) return
    ctx.add(product, { variantIndex, choice, note, quantity: qty })
    onClose()
  }

  return (
    <dialog ref={dialogRef} className="oc-dialog" aria-labelledby={`${id}-t`} onClick={(e) => e.target === dialogRef.current && onClose()}>
      <form onSubmit={submit} className="oc-dialog__inner">
        <header className="oc-dialog__head">
          <h3 id={`${id}-t`}>{product.name}</h3>
          <button type="button" className="oc-icon-btn" onClick={onClose} aria-label="Schließen">
            ×
          </button>
        </header>

        {product.variants.length > 1 && (
          <fieldset className="oc-fieldset">
            <legend>Größe / Variante</legend>
            <div className="oc-options">
              {product.variants.map((v, i) => (
                <label key={i} className={`oc-option ${variantIndex === i ? 'is-selected' : ''}`}>
                  <input type="radio" name="variant" checked={variantIndex === i} onChange={() => setVariant(i)} />
                  <span>{v.label || 'Standard'}</span>
                  <b>{ctx.money(v.price)}</b>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {product.choices.length > 0 && (
          <fieldset className="oc-fieldset">
            <legend>Sorte wählen</legend>
            <div className="oc-options oc-options--wrap">
              {product.choices.map((c) => (
                <label key={c} className={`oc-option oc-option--chip ${choice === c ? 'is-selected' : ''}`}>
                  <input type="radio" name="choice" checked={choice === c} onChange={() => setChoice(c)} required />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <label className="oc-field">
          <span>Sonderwunsch (optional)</span>
          <input
            type="text"
            maxLength={120}
            placeholder="z. B. ohne Zwiebeln, extra scharf"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>

        <footer className="oc-dialog__foot">
          <Stepper value={qty} onChange={setQty} label={product.name} />
          <button type="submit" className="oc-btn oc-btn--primary" disabled={needsChoice}>
            {needsChoice ? 'Bitte Sorte wählen' : `Hinzufügen · ${ctx.money(price * qty)}`}
          </button>
        </footer>
      </form>
    </dialog>
  )
}

export function Stepper({ value, onChange, label, min = 1 }: { value: number; onChange: (n: number) => void; label: string; min?: number }) {
  return (
    <div className="oc-stepper" role="group" aria-label={`Menge ${label}`}>
      <button type="button" onClick={() => onChange(Math.max(min - 1, value - 1))} aria-label="weniger">
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(Math.min(50, value + 1))} aria-label="mehr">
        +
      </button>
    </div>
  )
}
