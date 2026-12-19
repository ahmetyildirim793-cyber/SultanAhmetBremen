import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media, MenuCategory, MenuItem } from '@/payload-types'

export const payloadClient = cache(async () => getPayload({ config }))

export const getSettings = cache(async () => {
  const payload = await payloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 0 })
})

export const getHome = cache(async () => {
  const payload = await payloadClient()
  return payload.findGlobal({ slug: 'home-page', depth: 1 })
})

export const getLegal = cache(async () => {
  const payload = await payloadClient()
  return payload.findGlobal({ slug: 'legal-pages', depth: 0 })
})

export type CategoryWithItems = MenuCategory & { menuItems: MenuItem[] }

export const getMenu = cache(async (menu: 'main' | 'breakfast'): Promise<CategoryWithItems[]> => {
  const payload = await payloadClient()
  const [cats, items] = await Promise.all([
    payload.find({
      collection: 'menu-categories',
      where: { and: [{ menu: { equals: menu } }, { active: { equals: true } }] },
      sort: '_order',
      depth: 1,
      limit: 100,
      joins: false,
    }),
    payload.find({
      collection: 'menu-items',
      where: { available: { equals: true } },
      sort: '_order',
      depth: 1,
      limit: 1000,
    }),
  ])
  return cats.docs
    .map((c) => ({
      ...c,
      menuItems: items.docs.filter((i) => (typeof i.category === 'object' ? i.category?.id : i.category) === c.id),
    }))
    .filter((c) => c.menuItems.length > 0)
})

export const getFeatured = cache(async () => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'menu-items',
    where: { and: [{ featured: { equals: true } }, { available: { equals: true } }] },
    sort: '_order',
    depth: 1,
    limit: 8,
  })
  return res.docs
})

export function mediaUrl(m: unknown, size?: 'thumb' | 'card' | 'hero'): string | undefined {
  if (!m || typeof m !== 'object') return undefined
  const media = m as Media
  const url = (size && media.sizes?.[size]?.url) || media.url
  // relative URLs, damit Bilder unabhängig von Domain/Port funktionieren
  return url ? url.replace(/^https?:\/\/[^/]+/, '') : undefined
}
