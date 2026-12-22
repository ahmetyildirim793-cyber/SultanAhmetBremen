import type { OrderingPluginOptions, Product, ProductAdapter, ResolvedOrderingOptions } from './types'

/** Default adapter: { name, prices: [{label, price}], choices: [{label}], available } */
export const defaultProductAdapter: ProductAdapter = (doc, orderableField): Product => ({
  id: doc.id,
  name: String(doc.name ?? ''),
  variants: (Array.isArray(doc.prices) ? doc.prices : [])
    .filter((p: any) => typeof p?.price === 'number')
    .map((p: any) => ({ label: p.label ?? null, price: p.price })),
  choices: (Array.isArray(doc.choices) ? doc.choices : [])
    .map((c: any) => (typeof c === 'string' ? c : c?.label))
    .filter((c: unknown): c is string => typeof c === 'string' && c.trim().length > 0)
    .map((c: string) => c.trim()),
  available: doc.available !== false,
  orderable: orderableField ? doc[orderableField] !== false : true,
})

export function resolveOptions(o: OrderingPluginOptions): ResolvedOrderingOptions {
  const orderableField =
    o.orderableField === false
      ? false
      : { name: o.orderableField?.name ?? 'orderable', defaultValue: o.orderableField?.defaultValue ?? true }
  return {
    enabled: o.enabled ?? true,
    productsCollection: o.productsCollection,
    productAdapter: o.productAdapter ?? defaultProductAdapter,
    orderableField,
    getFallbackHours: o.getFallbackHours,
    getShopContact: o.getShopContact,
    timezone: o.timezone ?? 'Europe/Berlin',
    locale: o.locale ?? 'de-DE',
    currency: o.currency ?? 'EUR',
    siteUrl: (o.siteUrl ?? process.env.SITE_URL ?? '').replace(/\/$/, ''),
    statusPath: o.statusPath ?? ((token: string) => `/bestellung/${token}`),
    boardPath: o.boardPath ?? '/bestellungen',
    adminGroup: o.adminGroup ?? 'Bestellungen',
    componentsBasePath: (o.componentsBasePath ?? '/plugins/ordering').replace(/\/$/, ''),
    accentColor: o.accentColor ?? '#942900',
    rateLimit: o.rateLimit ?? { windowMs: 10 * 60_000, max: 5 },
    slugs: { orders: o.slugs?.orders ?? 'orders', settings: o.slugs?.settings ?? 'order-settings' },
    emailEnabled: false,
  }
}

/** Options are needed in endpoints/hooks at runtime – kept in a module-level registry. */
let current: ResolvedOrderingOptions | null = null
export const setRuntimeOptions = (o: ResolvedOrderingOptions) => {
  current = o
}
export const getRuntimeOptions = (): ResolvedOrderingOptions => {
  if (!current) throw new Error('[ordering] plugin options not initialised')
  return current
}
