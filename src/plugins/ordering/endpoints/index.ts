import { addDataAndFileToRequest, type Endpoint, type PayloadRequest } from 'payload'
import type { FulfillmentType, Product, ResolvedOrderingOptions } from '../types'
import { loadOrderSettings, fulfillmentState, toPublicConfig } from '../lib/settings'
import { parseCheckout } from '../lib/validation'
import { findZone, priceCart } from '../lib/pricing'
import { isValidSlot } from '../lib/schedule'
import { clientIp, hit, rateLimit } from '../lib/rateLimit'
import { REJECTION_REASONS } from '../labels'

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

const fail = (errors: string[] | string, status = 400) =>
  json({ ok: false, errors: Array.isArray(errors) ? errors : [errors] }, status)

async function readBody(req: PayloadRequest): Promise<unknown> {
  await addDataAndFileToRequest(req)
  return req.data
}

export function createEndpoints(o: ResolvedOrderingOptions): Endpoint[] {
  /** Public storefront configuration (availability, slots, zones). */
  const config: Endpoint = {
    path: '/ordering/config',
    method: 'get',
    handler: async (req) => {
      const s = await loadOrderSettings(req.payload, o)
      return json(toPublicConfig(s, o))
    },
  }

  /** Places an order. All prices are recomputed server-side. */
  const checkout: Endpoint = {
    path: '/ordering/checkout',
    method: 'post',
    handler: async (req) => {
      const ip = clientIp(req.headers)
      // successful orders per IP (limit from options) + generous cap on attempts (typos etc.)
      if (
        !rateLimit(`attempt:${ip}`, 30, o.rateLimit.windowMs) ||
        !rateLimit(`order:${ip}`, o.rateLimit.max, o.rateLimit.windowMs, Date.now(), false)
      ) {
        return fail('Zu viele Bestellungen in kurzer Zeit. Bitte kurz warten oder anrufen.', 429)
      }

      const s = await loadOrderSettings(req.payload, o)
      if (!s.enabled) return fail('Online-Bestellungen sind derzeit nicht möglich.', 409)

      const parsed = parseCheckout(await readBody(req), { requireEmail: s.requireEmail })
      if (!parsed.ok) return fail(parsed.errors)
      const input = parsed.data
      if (input.website) return fail('Die Bestellung konnte nicht verarbeitet werden.')

      const type: FulfillmentType = input.fulfillment
      const state = fulfillmentState(s, type, o)
      const f = s[type]
      if (!state.enabled) return fail(type === 'delivery' ? 'Lieferung wird derzeit nicht angeboten.' : 'Abholung wird derzeit nicht angeboten.', 409)
      if (f.paused) return fail(state.hint || 'Bestellungen sind gerade pausiert.', 409)

      let requestedFor: string | null = null
      if (input.requestedFor) {
        const requested = new Date(input.requestedFor)
        const ok = isValidSlot(
          { rows: f.hours, now: new Date(), tz: o.timezone, leadTimeMinutes: f.leadTimeMinutes, slotIntervalMinutes: s.slotIntervalMinutes },
          requested,
        )
        if (!ok) return fail('Die gewählte Uhrzeit ist nicht mehr verfügbar. Bitte neu wählen.', 409)
        requestedFor = requested.toISOString()
      } else if (!state.openNow) {
        return fail(state.hint || 'Gerade keine Sofort-Bestellung möglich – bitte eine Uhrzeit wählen.', 409)
      }

      // Load products
      const ids = Array.from(new Set(input.items.map((i) => i.productId).filter((id) => id !== '')))
      const found = ids.length
        ? await req.payload.find({
            collection: o.productsCollection as any,
            where: { id: { in: ids } },
            depth: 0,
            limit: ids.length,
            pagination: false,
            overrideAccess: true,
          })
        : { docs: [] }
      const fieldName = o.orderableField ? o.orderableField.name : ''
      const products = new Map<string, Product>(
        found.docs.map((d: any) => [String(d.id), o.productAdapter(d, fieldName)]),
      )

      const zone = type === 'delivery' ? findZone(s.delivery.zones, input.address?.zip) : null
      const priced = priceCart({
        lines: input.items,
        products,
        fulfillment: type,
        minOrderValue: f.minOrderValue,
        zone,
        maxItemsPerOrder: s.maxItemsPerOrder,
      })
      if (!priced.ok) return fail(priced.errors, 422)

      const order = await req.payload.create({
        collection: o.slugs.orders as any,
        overrideAccess: true,
        data: {
          status: 'new',
          fulfillment: type,
          paymentMethod: 'cash',
          customerName: input.customer.name,
          customerPhone: input.customer.phone,
          customerEmail: input.customer.email || undefined,
          deliveryAddress:
            type === 'delivery' && input.address
              ? { ...input.address, city: input.address.city || zone?.area || null }
              : undefined,
          customerNote: input.note || undefined,
          items: priced.items,
          subtotal: priced.subtotal,
          deliveryFee: priced.deliveryFee,
          total: priced.total,
          requestedFor: requestedFor || undefined,
        } as any,
      })

      hit(`order:${ip}`)
      return json({
        ok: true,
        orderNumber: (order as any).orderNumber,
        token: (order as any).publicToken,
        statusUrl: o.statusPath((order as any).publicToken),
      }, 201)
    },
  }

  /** Public order status by secret token (no personal data beyond the order itself). */
  const status: Endpoint = {
    path: '/ordering/status/:token',
    method: 'get',
    handler: async (req) => {
      const token = String(req.routeParams?.token || '')
      if (token.length < 16) return fail('Nicht gefunden', 404)
      const result = await req.payload.find({
        collection: o.slugs.orders as any,
        where: { publicToken: { equals: token } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      const d: any = result.docs[0]
      if (!d) return fail('Nicht gefunden', 404)
      const s = await loadOrderSettings(req.payload, o)
      return json({
        ok: true,
        order: {
          orderNumber: d.orderNumber,
          status: d.status,
          fulfillment: d.fulfillment,
          createdAt: d.createdAt,
          requestedFor: d.requestedFor || null,
          estimatedReadyAt: d.estimatedReadyAt || null,
          rejectionReason: d.rejectionReason || null,
          customerName: d.customerName,
          deliveryAddress: d.fulfillment === 'delivery' ? d.deliveryAddress : null,
          items: (d.items || []).map((i: any) => ({
            quantity: i.quantity,
            name: i.name,
            variant: i.variant || null,
            choice: i.choice || null,
            note: i.note || null,
            lineTotal: i.lineTotal,
          })),
          subtotal: d.subtotal,
          deliveryFee: d.deliveryFee || 0,
          total: d.total,
        },
        shop: {
          name: s.shopName,
          phone: s.shop.phone,
          address: s.shop.address,
          pickupInstructions: s.pickup.instructions,
          emailEnabled: s.sendCustomerEmails,
        },
      })
    },
  }

  /** Staff only: state for the kitchen board. */
  const boardState: Endpoint = {
    path: '/ordering/board-state',
    method: 'get',
    handler: async (req) => {
      if (!req.user) return fail('Nicht angemeldet', 401)
      const s = await loadOrderSettings(req.payload, o)
      const pub = toPublicConfig(s, o)
      return json({
        enabled: s.enabled,
        pickup: { enabled: s.enabled && s.pickup.enabled, paused: s.pickup.paused, leadTimeMinutes: s.pickup.leadTimeMinutes, openNow: pub.pickup.openNow },
        delivery: { enabled: s.enabled && s.delivery.enabled, paused: s.delivery.paused, leadTimeMinutes: s.delivery.leadTimeMinutes, openNow: pub.delivery.openNow },
        rejectionReasons: REJECTION_REASONS,
        locale: o.locale,
        timezone: o.timezone,
        currency: o.currency,
        ordersSlug: o.slugs.orders,
      })
    },
  }

  /** Staff only: pause / resume one fulfillment type. */
  const pause: Endpoint = {
    path: '/ordering/pause',
    method: 'post',
    handler: async (req) => {
      if (!req.user) return fail('Nicht angemeldet', 401)
      const body: any = await readBody(req)
      const type = body?.type === 'delivery' ? 'delivery' : body?.type === 'pickup' ? 'pickup' : null
      if (!type) return fail('Ungültige Bestellart')
      const g: any = await req.payload.findGlobal({ slug: o.slugs.settings as any, depth: 0, overrideAccess: true })
      await req.payload.updateGlobal({
        slug: o.slugs.settings as any,
        data: { [type]: { ...(g?.[type] || {}), paused: Boolean(body?.paused) } } as any,
        overrideAccess: true,
        req,
      })
      return json({ ok: true, type, paused: Boolean(body?.paused) })
    },
  }

  return [config, checkout, status, boardState, pause]
}
