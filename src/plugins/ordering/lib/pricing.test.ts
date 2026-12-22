import { describe, expect, it } from 'vitest'
import { findZone, priceCart } from './pricing'
import type { Product } from '../types'

const products = new Map<string, Product>([
  ['1', { id: 1, name: 'Döner', variants: [{ label: null, price: 7.5 }], choices: [], available: true, orderable: true }],
  [
    '2',
    {
      id: 2,
      name: 'Softdrink',
      variants: [
        { label: '0,33 l', price: 2 },
        { label: '0,5 l', price: 2.5 },
      ],
      choices: ['Coca-Cola', 'Fanta Orange'],
      available: true,
      orderable: true,
    },
  ],
  ['3', { id: 3, name: 'Ausverkauft', variants: [{ price: 3 }], choices: [], available: false, orderable: true }],
  ['4', { id: 4, name: 'Nur im Laden', variants: [{ price: 3 }], choices: [], available: true, orderable: false }],
])
const zones = [{ zip: '28325', area: 'Tenever', minOrderValue: 15, fee: 2, freeDeliveryFrom: 30 }]
const base = { products, fulfillment: 'pickup' as const, minOrderValue: 0, maxItemsPerOrder: 40 }

describe('priceCart', () => {
  it('computes totals in cents without float errors', () => {
    const r = priceCart({
      ...base,
      lines: [
        { productId: 1, quantity: 3 },
        { productId: 2, variantIndex: 1, choice: 'Fanta Orange', quantity: 3 },
      ],
    })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.subtotal).toBe(30)
      expect(r.total).toBe(30)
      expect(r.items[1]).toMatchObject({ variant: '0,5 l', choice: 'Fanta Orange', unitPrice: 2.5, lineTotal: 7.5 })
    }
  })

  it('ignores client prices and rejects unknown variants/choices', () => {
    expect(priceCart({ ...base, lines: [{ productId: 2, variantIndex: 5, choice: 'Coca-Cola', quantity: 1 }] }).ok).toBe(false)
    expect(priceCart({ ...base, lines: [{ productId: 2, variantIndex: 0, choice: 'Pepsi', quantity: 1 }] }).ok).toBe(false)
    expect(priceCart({ ...base, lines: [{ productId: 2, variantIndex: 0, quantity: 1 }] }).ok).toBe(false)
  })

  it('rejects unavailable / not orderable products and bad quantities', () => {
    expect(priceCart({ ...base, lines: [{ productId: 3, quantity: 1 }] }).ok).toBe(false)
    expect(priceCart({ ...base, lines: [{ productId: 4, quantity: 1 }] }).ok).toBe(false)
    expect(priceCart({ ...base, lines: [{ productId: 1, quantity: 0 }] }).ok).toBe(false)
    expect(priceCart({ ...base, lines: [{ productId: 1, quantity: 51 }] }).ok).toBe(false)
    expect(priceCart({ ...base, lines: [{ productId: 99, quantity: 1 }] }).ok).toBe(false)
  })

  it('applies delivery zone minimum, fee and free delivery', () => {
    const zone = findZone(zones, ' 28325 ')
    const small = priceCart({ ...base, fulfillment: 'delivery', zone, lines: [{ productId: 1, quantity: 1 }] })
    expect(small.ok).toBe(false)
    const mid = priceCart({ ...base, fulfillment: 'delivery', zone, lines: [{ productId: 1, quantity: 2 }] })
    expect(mid.ok && mid.deliveryFee).toBe(2)
    expect(mid.ok && mid.total).toBe(17)
    const big = priceCart({ ...base, fulfillment: 'delivery', zone, lines: [{ productId: 1, quantity: 4 }] })
    expect(big.ok && big.deliveryFee).toBe(0)
    const outside = priceCart({ ...base, fulfillment: 'delivery', zone: findZone(zones, '28195'), lines: [{ productId: 1, quantity: 4 }] })
    expect(outside.ok).toBe(false)
  })

  it('enforces max items per order', () => {
    const r = priceCart({ ...base, maxItemsPerOrder: 5, lines: [{ productId: 1, quantity: 6 }] })
    expect(r.ok).toBe(false)
  })
})
