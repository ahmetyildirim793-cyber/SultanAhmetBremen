import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-sqlite'
import { categories } from '../seed/data'

/**
 * Daten-Migration: gleicht Texte & Darstellung einer bestehenden Datenbank mit den aktuellen Startdaten ab
 * (Beschreibungen, Füllmengen, Sorten, Kategorie-Darstellung). Preise, Fotos und Verfügbarkeit bleiben unangetastet.
 * Auf einer leeren Datenbank passiert nichts – dort legt der Seed ohnehin alles korrekt an.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const cat of categories) {
    const found = await payload.find({
      collection: 'menu-categories',
      where: { slug: { equals: cat.slug } },
      limit: 1,
      depth: 0,
      req,
    })
    const doc = found.docs[0]
    if (!doc) continue

    await payload.update({
      collection: 'menu-categories',
      id: doc.id,
      data: { layout: cat.layout || 'list', subtitle: cat.subtitle, note: cat.note },
      req,
    })

    for (const item of cat.items) {
      const items = await payload.find({
        collection: 'menu-items',
        where: { and: [{ category: { equals: doc.id } }, { name: { equals: item.name } }] },
        limit: 1,
        depth: 0,
        req,
      })
      const it = items.docs[0]
      if (!it) continue
      await payload.update({
        collection: 'menu-items',
        id: it.id,
        data: {
          description: item.description ?? null,
          size: item.size ?? null,
          choices: (item.choices || []).map((label) => ({ label })),
        },
        req,
      })
    }
  }
  payload.logger.info('Content-Sync: Texte, Füllmengen, Sorten und Darstellung aktualisiert.')
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // reine Inhaltsanpassung – kein Rückbau nötig
}
