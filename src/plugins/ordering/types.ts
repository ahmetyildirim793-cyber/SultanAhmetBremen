/**
 * Ordering plugin – shared types.
 *
 * The plugin knows nothing about a specific restaurant. Everything
 * project-specific (product collection, product shape, fallback hours,
 * branding) is passed in via OrderingPluginOptions.
 */
import type { Payload } from 'payload'

export type FulfillmentType = 'pickup' | 'delivery'

export type OrderStatus =
  | 'new'
  | 'accepted'
  | 'ready'
  | 'out_for_delivery'
  | 'completed'
  | 'rejected'
  | 'cancelled'

export const OPEN_STATUSES: OrderStatus[] = ['new', 'accepted', 'ready', 'out_for_delivery']

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type HoursRow = { days: string[]; open: string; close: string }

/** Normalised product as the ordering logic sees it. */
export type Product = {
  id: string | number
  name: string
  variants: { label?: string | null; price: number }[]
  choices: string[]
  available: boolean
  orderable: boolean
}

/** Maps a document of the product collection to a Product. */
export type ProductAdapter = (doc: Record<string, any>, orderableField: string) => Product

export type DeliveryZone = {
  zip: string
  area?: string | null
  minOrderValue: number
  fee: number
  freeDeliveryFrom?: number | null
}

export type OrderingPluginOptions = {
  /** Set to false to keep the schema but disable endpoints & admin views. Default: true */
  enabled?: boolean
  /** Slug of the collection that holds the orderable products (e.g. 'menu-items'). */
  productsCollection: string
  /** Maps a product document to the plugin's Product shape. Default fits {name, prices[{label,price}], choices[{label}], available}. */
  productAdapter?: ProductAdapter
  /** Adds a checkbox to the products collection that controls online orderability. Default: { name: 'orderable' } */
  orderableField?: { name?: string; defaultValue?: boolean } | false
  /** Opening hours to fall back on when no ordering hours are configured. */
  getFallbackHours?: (payload: Payload) => Promise<HoursRow[]>
  /** Fallback contact data (used in emails and status page). */
  getShopContact?: (payload: Payload) => Promise<{ name?: string | null; phone?: string | null; email?: string | null; address?: string | null }>
  /** IANA time zone of the shop. Default: 'Europe/Berlin' */
  timezone?: string
  /** Default: 'de-DE' */
  locale?: string
  /** Default: 'EUR' */
  currency?: string
  /** Public base URL (no trailing slash). Default: process.env.SITE_URL */
  siteUrl?: string
  /** Path of the public order status page. Default: token => `/bestellung/${token}` */
  statusPath?: (token: string) => string
  /** Path of the kitchen board inside the admin. Default: '/bestellungen' */
  boardPath?: `/${string}`
  /** Admin group label for orders & settings. Default: 'Bestellungen' */
  adminGroup?: string
  /** Import-map base path of this plugin's admin components. Default: '/plugins/ordering' */
  componentsBasePath?: string
  /** Brand colour used in emails. Default: '#942900' */
  accentColor?: string
  /** Rate limit for checkout per IP. Default: 5 orders / 10 min */
  rateLimit?: { windowMs: number; max: number }
  slugs?: { orders?: string; settings?: string }
}

export type ResolvedOrderingOptions = Required<
  Omit<OrderingPluginOptions, 'getFallbackHours' | 'getShopContact' | 'orderableField' | 'slugs' | 'siteUrl'>
> & {
  getFallbackHours?: OrderingPluginOptions['getFallbackHours']
  getShopContact?: OrderingPluginOptions['getShopContact']
  orderableField: { name: string; defaultValue: boolean } | false
  slugs: { orders: string; settings: string }
  siteUrl: string
  /** true when the Payload config has an email adapter (e.g. SMTP) */
  emailEnabled: boolean
}

/** Public, non-sensitive configuration delivered to the storefront. */
export type PublicFulfillmentConfig = {
  enabled: boolean
  paused: boolean
  /** Can a customer order right now (ASAP)? */
  openNow: boolean
  /** Can a customer place an order at all right now (ASAP or a later slot today)? */
  available: boolean
  leadTimeMinutes: number
  minOrderValue: number
  /** ISO timestamps of selectable pre-order slots */
  slots: string[]
  instructions?: string | null
  /** Human readable hint when unavailable, e.g. "Bestellungen ab 11:00 Uhr" */
  hint?: string | null
}

export type PublicOrderingConfig = {
  enabled: boolean
  shopName: string
  currency: string
  locale: string
  requireEmail: boolean
  /** false = no mails are sent → storefront hides the e-mail field */
  emailEnabled: boolean
  maxItemsPerOrder: number
  orderButtonLabel: string
  legalNote?: string | null
  checkoutNotice?: string | null
  pickup: PublicFulfillmentConfig
  delivery: PublicFulfillmentConfig & { zones: DeliveryZone[] }
}

export type CartLineInput = {
  productId: string | number
  variantIndex?: number
  choice?: string | null
  quantity: number
  note?: string | null
}

export type CheckoutInput = {
  fulfillment: FulfillmentType
  /** ISO timestamp of a slot, or omitted / 'asap' */
  requestedFor?: string | null
  customer: { name: string; phone: string; email?: string | null }
  address?: { street: string; zip: string; city?: string | null; details?: string | null } | null
  note?: string | null
  items: CartLineInput[]
  /** Honeypot – must stay empty */
  website?: string
}

export type PricedLine = {
  product: string | number
  name: string
  variant: string | null
  choice: string | null
  quantity: number
  unitPrice: number
  lineTotal: number
  note: string | null
}
