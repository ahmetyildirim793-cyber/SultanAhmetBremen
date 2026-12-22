import type { CheckoutInput } from '../types'

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)
/** At least 6 digits, only common phone characters. */
export const isPhone = (s: string) => /^[+\d][\d\s/().-]{5,24}$/.test(s) && s.replace(/\D/g, '').length >= 6

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')

export type ParsedCheckout = { ok: true; data: CheckoutInput } | { ok: false; errors: string[] }

/** Structural validation of the raw request body (business rules are checked later). */
export function parseCheckout(body: unknown, opts: { requireEmail: boolean }): ParsedCheckout {
  const errors: string[] = []
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, any>

  const fulfillment = b.fulfillment === 'delivery' ? 'delivery' : b.fulfillment === 'pickup' ? 'pickup' : null
  if (!fulfillment) errors.push('Bitte Abholung oder Lieferung wählen.')

  const name = str(b.customer?.name, 80)
  const phone = str(b.customer?.phone, 30)
  const email = str(b.customer?.email, 120).toLowerCase()
  if (name.length < 2) errors.push('Bitte deinen Namen angeben.')
  if (!isPhone(phone)) errors.push('Bitte eine gültige Telefonnummer angeben.')
  if (opts.requireEmail && !email) errors.push('Bitte deine E-Mail-Adresse angeben.')
  if (email && !isEmail(email)) errors.push('Die E-Mail-Adresse ist ungültig.')

  let address: CheckoutInput['address'] = null
  if (fulfillment === 'delivery') {
    const street = str(b.address?.street, 120)
    const zip = str(b.address?.zip, 10)
    if (street.length < 3 || !/\d/.test(street)) errors.push('Bitte Straße und Hausnummer angeben.')
    if (!zip) errors.push('Bitte die Postleitzahl wählen.')
    address = { street, zip, city: str(b.address?.city, 60) || null, details: str(b.address?.details, 160) || null }
  }

  const requestedFor =
    typeof b.requestedFor === 'string' && b.requestedFor !== 'asap' && !Number.isNaN(Date.parse(b.requestedFor))
      ? b.requestedFor
      : null

  const items = Array.isArray(b.items) ? b.items.slice(0, 100) : []
  if (items.length === 0) errors.push('Der Warenkorb ist leer.')

  if (errors.length) return { ok: false, errors }
  return {
    ok: true,
    data: {
      fulfillment: fulfillment!,
      requestedFor,
      customer: { name, phone, email: email || null },
      address,
      note: str(b.note, 300) || null,
      items: items.map((i: any) => ({
        productId: typeof i?.productId === 'number' || typeof i?.productId === 'string' ? i.productId : '',
        variantIndex: Number.isInteger(i?.variantIndex) ? i.variantIndex : 0,
        choice: typeof i?.choice === 'string' ? i.choice : null,
        quantity: Number(i?.quantity),
        note: typeof i?.note === 'string' ? i.note : null,
      })),
      website: typeof b.website === 'string' ? b.website : '',
    },
  }
}
