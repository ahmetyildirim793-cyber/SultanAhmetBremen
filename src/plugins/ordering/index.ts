/**
 * @module ordering
 * Online ordering (pickup and/or delivery, cash payment) for Payload CMS 3.
 *
 *   plugins: [orderingPlugin({ productsCollection: 'menu-items' })]
 *
 * Adds: `orders` collection, `order-settings` global, an "orderable" checkbox on
 * the products collection, REST endpoints under /api/ordering/*, a kitchen board
 * in the admin and transactional e-mails. See ./README.md.
 */
import type { Config, Payload, Plugin } from 'payload'
import type { OrderingPluginOptions } from './types'
import { resolveOptions, setRuntimeOptions, getRuntimeOptions } from './options'
import { createOrders } from './collections/Orders'
import { createOrderSettings } from './globals/OrderSettings'
import { createEndpoints } from './endpoints'
import { loadOrderSettings, toPublicConfig } from './lib/settings'

export type * from './types'
export { defaultProductAdapter } from './options'

export const orderingPlugin =
  (options: OrderingPluginOptions): Plugin =>
  (incoming: Config): Config => {
    const o = resolveOptions(options)
    // Without an email adapter no mails are sent (Payload would otherwise log them incl. customer data).
    o.emailEnabled = Boolean(incoming.email)
    setRuntimeOptions(o)
    const config: Config = { ...incoming }

    // 1) Schema – always registered so migrations stay stable even when disabled.
    config.collections = (config.collections || []).map((c) => {
      if (c.slug !== o.productsCollection || !o.orderableField) return c
      const field = o.orderableField
      return {
        ...c,
        fields: [
          ...c.fields,
          {
            name: field.name,
            type: 'checkbox',
            label: 'Online bestellbar',
            defaultValue: field.defaultValue,
            admin: { position: 'sidebar', description: 'Kann im Online-Shop in den Warenkorb gelegt werden.' },
          },
        ],
      }
    })
    if (!config.collections.some((c) => c.slug === o.productsCollection)) {
      throw new Error(`[ordering] products collection "${o.productsCollection}" not found`)
    }
    config.collections.push(createOrders(o))
    config.globals = [...(config.globals || []), createOrderSettings(o)]

    if (!o.enabled) return config

    // 2) API
    config.endpoints = [...(config.endpoints || []), ...createEndpoints(o)]

    // 3) Admin: kitchen board view + nav link
    const base = o.componentsBasePath
    config.admin = {
      ...config.admin,
      components: {
        ...config.admin?.components,
        views: {
          ...config.admin?.components?.views,
          orderingBoard: {
            Component: `${base}/admin/OrdersBoardView#OrdersBoardView`,
            path: o.boardPath,
            exact: true,
            meta: { title: 'Bestell-Board' },
          },
        },
        afterNavLinks: [
          { path: `${base}/admin/BoardNavLink#BoardNavLink`, clientProps: { href: `/admin${o.boardPath}` } },
          ...(config.admin?.components?.afterNavLinks || []),
        ],
      },
    }
    return config
  }

/** Server-side helper for storefront pages (same data as GET /api/ordering/config). */
export async function getPublicOrderingConfig(payload: Payload) {
  const o = getRuntimeOptions()
  return toPublicConfig(await loadOrderSettings(payload, o), o)
}
