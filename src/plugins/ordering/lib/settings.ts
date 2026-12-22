import type { Payload } from 'payload'
import type {
  DeliveryZone,
  FulfillmentType,
  HoursRow,
  PublicFulfillmentConfig,
  PublicOrderingConfig,
  ResolvedOrderingOptions,
} from '../types'
import { buildSlots, canOrderAsap, nextOpeningHint } from './schedule'

export type FulfillmentSettings = {
  enabled: boolean
  paused: boolean
  leadTimeMinutes: number
  minOrderValue: number
  hours: HoursRow[]
  instructions: string | null
}

export type OrderSettings = {
  enabled: boolean
  shopName: string
  notificationEmail: string | null
  requireEmail: boolean
  sendCustomerEmails: boolean
  emailEnabled: boolean
  slotIntervalMinutes: number
  maxItemsPerOrder: number
  checkoutNotice: string | null
  orderButtonLabel: string
  legalNote: string | null
  pickup: FulfillmentSettings
  delivery: FulfillmentSettings & { zones: DeliveryZone[] }
  shop: { name: string; phone: string; email: string; address: string }
}

const rows = (v: any): HoursRow[] =>
  (Array.isArray(v) ? v : [])
    .filter((r) => r && Array.isArray(r.days) && r.open && r.close)
    .map((r) => ({ days: r.days, open: r.open, close: r.close }))

const num = (v: any, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d)

/** Loads the settings global and resolves fallbacks (hours, shop contact). */
export async function loadOrderSettings(payload: Payload, o: ResolvedOrderingOptions): Promise<OrderSettings> {
  const g: any = await payload.findGlobal({ slug: o.slugs.settings as any, depth: 0, overrideAccess: true })
  const contact = (await o.getShopContact?.(payload).catch(() => undefined)) || {}
  let general = rows(g?.orderHours)
  if (general.length === 0 && o.getFallbackHours) general = rows(await o.getFallbackHours(payload).catch(() => []))

  const fulfillment = (raw: any, type: FulfillmentType): FulfillmentSettings => {
    const own = rows(raw?.hours)
    return {
      enabled: raw?.enabled ?? type === 'pickup',
      paused: Boolean(raw?.paused),
      leadTimeMinutes: num(raw?.leadTimeMinutes, type === 'delivery' ? 45 : 20),
      minOrderValue: num(raw?.minOrderValue, 0),
      hours: own.length ? own : general,
      instructions: raw?.instructions?.trim() || null,
    }
  }

  const shopName = g?.shopName?.trim() || contact.name || 'Restaurant'
  return {
    enabled: Boolean(g?.enabled),
    shopName,
    notificationEmail: g?.notificationEmail || null,
    requireEmail: o.emailEnabled && (g?.requireEmail ?? true),
    sendCustomerEmails: o.emailEnabled && (g?.sendCustomerEmails ?? true),
    emailEnabled: o.emailEnabled,
    slotIntervalMinutes: num(g?.slotIntervalMinutes, 15),
    maxItemsPerOrder: num(g?.maxItemsPerOrder, 40),
    checkoutNotice: g?.checkoutNotice?.trim() || null,
    orderButtonLabel: g?.orderButtonLabel?.trim() || 'Zahlungspflichtig bestellen',
    legalNote: g?.legalNote?.trim() || null,
    pickup: fulfillment(g?.pickup, 'pickup'),
    delivery: {
      ...fulfillment(g?.delivery, 'delivery'),
      zones: (Array.isArray(g?.delivery?.zones) ? g.delivery.zones : [])
        .filter((z: any) => z?.zip)
        .map((z: any) => ({
          zip: String(z.zip).trim(),
          area: z.area || null,
          minOrderValue: num(z.minOrderValue, 0),
          fee: num(z.fee, 0),
          freeDeliveryFrom: typeof z.freeDeliveryFrom === 'number' ? z.freeDeliveryFrom : null,
        })),
    },
    shop: {
      name: shopName,
      phone: contact.phone || '',
      email: contact.email || '',
      address: contact.address || '',
    },
  }
}

export function fulfillmentState(
  s: OrderSettings,
  type: FulfillmentType,
  o: ResolvedOrderingOptions,
  now = new Date(),
): PublicFulfillmentConfig {
  const f = s[type]
  const active = s.enabled && f.enabled
  const schedule = {
    rows: f.hours,
    now,
    tz: o.timezone,
    leadTimeMinutes: f.leadTimeMinutes,
    slotIntervalMinutes: s.slotIntervalMinutes,
  }
  const openNow = active && !f.paused && canOrderAsap(schedule)
  const slots = active && !f.paused ? buildSlots(schedule).map((d) => d.toISOString()) : []
  let hint: string | null = null
  if (active && f.paused) hint = 'Gerade pausiert – bitte später erneut versuchen oder anrufen.'
  else if (active && !openNow && slots.length === 0) {
    const next = nextOpeningHint(f.hours, now, o.timezone, f.leadTimeMinutes)
    hint = next ? `Bestellungen wieder ${next}.` : 'Derzeit keine Bestellungen möglich.'
  } else if (active && !openNow) hint = 'Gerade geschlossen – du kannst für später vorbestellen.'
  return {
    enabled: active,
    paused: f.paused,
    openNow,
    available: openNow || slots.length > 0,
    leadTimeMinutes: f.leadTimeMinutes,
    minOrderValue: f.minOrderValue,
    slots,
    instructions: f.instructions,
    hint,
  }
}

export function toPublicConfig(s: OrderSettings, o: ResolvedOrderingOptions, now = new Date()): PublicOrderingConfig {
  const pickup = fulfillmentState(s, 'pickup', o, now)
  const delivery = fulfillmentState(s, 'delivery', o, now)
  return {
    enabled: s.enabled && (pickup.enabled || delivery.enabled),
    shopName: s.shopName,
    currency: o.currency,
    locale: o.locale,
    requireEmail: s.requireEmail,
    emailEnabled: s.emailEnabled,
    maxItemsPerOrder: s.maxItemsPerOrder,
    orderButtonLabel: s.orderButtonLabel,
    legalNote: s.legalNote,
    checkoutNotice: s.checkoutNotice,
    pickup,
    delivery: { ...delivery, zones: delivery.enabled ? s.delivery.zones : [] },
  }
}
