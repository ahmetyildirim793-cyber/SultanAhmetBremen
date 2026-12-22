/**
 * Server-side cart pricing (pure → unit tested).
 * Prices sent by the browser are never trusted; everything is recomputed
 * from the product documents. Internally all math runs in integer cents.
 */
import type { CartLineInput, DeliveryZone, FulfillmentType, PricedLine, Product } from '../types'

export const toCents = (euro: number) => Math.round(Number(euro) * 100)
export const fromCents = (cents: number) => Math.round(cents) / 100

export const MAX_QTY_PER_LINE = 50
export const MAX_NOTE_LENGTH = 200

export type PricingResult =
  | {
      ok: true
      items: PricedLine[]
      itemCount: number
      subtotal: number
      deliveryFee: number
      total: number
    }
  | { ok: false; errors: string[] }

export type PricingInput = {
  lines: CartLineInput[]
  products: Map<string, Product>
  fulfillment: FulfillmentType
  minOrderValue: number
  zone?: DeliveryZone | null
  maxItemsPerOrder: number
}

const clean = (s: unknown, max: number) =>
  typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, max) || null : null

export function priceCart(input: PricingInput): PricingResult {
  const { lines, products, fulfillment, zone, maxItemsPerOrder } = input
  const errors: string[] = []
  const items: PricedLine[] = []

  if (!Array.isArray(lines) || lines.length === 0) return { ok: false, errors: ['Der Warenkorb ist leer.'] }

  let subtotalCents = 0
  let itemCount = 0

  for (const line of lines) {
    const product = products.get(String(line.productId))
    if (!product) {
      errors.push('Ein Artikel ist nicht mehr verfügbar. Bitte Warenkorb prüfen.')
      continue
    }
    if (!product.available || !product.orderable) {
      errors.push(`„${product.name}“ kann derzeit nicht online bestellt werden.`)
      continue
    }
    const qty = Math.floor(Number(line.quantity))
    if (!Number.isFinite(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) {
      errors.push(`Ungültige Menge bei „${product.name}“.`)
      continue
    }
    const vIdx = Number.isInteger(line.variantIndex) ? Number(line.variantIndex) : 0
    const variant = product.variants[vIdx]
    if (!variant) {
      errors.push(`Die gewählte Variante von „${product.name}“ gibt es nicht mehr.`)
      continue
    }
    let choice: string | null = null
    if (product.choices.length > 0) {
      choice = clean(line.choice, 80)
      if (!choice || !product.choices.includes(choice)) {
        errors.push(`Bitte eine Sorte für „${product.name}“ wählen.`)
        continue
      }
    }
    const unit = toCents(variant.price)
    subtotalCents += unit * qty
    itemCount += qty
    items.push({
      product: product.id,
      name: product.name,
      variant: variant.label?.trim() || null,
      choice,
      quantity: qty,
      unitPrice: fromCents(unit),
      lineTotal: fromCents(unit * qty),
      note: clean(line.note, MAX_NOTE_LENGTH),
    })
  }

  if (itemCount > maxItemsPerOrder) {
    errors.push(`Maximal ${maxItemsPerOrder} Artikel pro Online-Bestellung. Für größere Bestellungen bitte anrufen.`)
  }

  let feeCents = 0
  let minCents = toCents(input.minOrderValue || 0)
  if (fulfillment === 'delivery') {
    if (!zone) {
      errors.push('Für diese Postleitzahl liefern wir leider nicht.')
    } else {
      minCents = Math.max(minCents, toCents(zone.minOrderValue || 0))
      const freeFrom = zone.freeDeliveryFrom ? toCents(zone.freeDeliveryFrom) : null
      feeCents = freeFrom !== null && subtotalCents >= freeFrom ? 0 : toCents(zone.fee || 0)
    }
  }
  if (subtotalCents < minCents) {
    errors.push(`Der Mindestbestellwert beträgt ${(minCents / 100).toFixed(2).replace('.', ',')} €.`)
  }

  if (errors.length) return { ok: false, errors: Array.from(new Set(errors)) }
  return {
    ok: true,
    items,
    itemCount,
    subtotal: fromCents(subtotalCents),
    deliveryFee: fromCents(feeCents),
    total: fromCents(subtotalCents + feeCents),
  }
}

export const findZone = (zones: DeliveryZone[], zip: string | null | undefined) =>
  zones.find((z) => z.zip.trim() === String(zip || '').trim()) ?? null
