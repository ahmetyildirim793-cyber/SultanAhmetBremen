import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-sqlite'
import { categories } from '../seed/data'

// Umbenennungen laut neuer Frühstückskarte („Köşk“, 12/2026): alter Name → neuer Name
const RENAME_ITEMS: Record<string, string> = {
  'Frühstück vegetarisch': 'Frühstück Vegetarisch',
  'Frühstück mit Aufschnitt': 'Frühstück Classic',
  'Sucuk mit Ei': 'Sucuk Ei',
  'Käse Toast (Peynirli Tost)': 'Peynirli Tost',
  'Sucuk Toast (Sucuklu Tost)': 'Sucuklu Tost',
  'Pastırma Toast': 'Pastırma Tost',
  'Ayvalık Toast': 'Ayvalık Tost',
  'Käse Toast Menü': 'Peynirli Tost Menü',
  'Sucuk Toast Menü': 'Sucuklu Tost Menü',
  'Ayvalık Toast Menü': 'Ayvalık Tost Menü',
  'Çay – türkischer Tee': 'Çay (Türkischer Schwarztee)',
  Beuteltee: 'Teebeutel',
  'Türk Kahvesi „Kumda“': 'Türk Kahvesi (Kumda)',
  'Café Crema': 'Café Crème',
}

/** Korrigierte Preise laut neuer Karte (nur diese – andere Preise bleiben, wie im Admin gepflegt) */
const PRICE_FIX: Record<string, number> = { 'Sucuk Ei': 4.5 }

/**
 * Daten-Migration: übernimmt die aktuelle Frühstückskarte in eine bestehende Datenbank
 * (Namen, Beschreibungen, Kennzeichnungen, korrigierte Preise). Auf einer leeren DB passiert nichts.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const breakfast = categories.filter((c) => c.menu === 'breakfast')

  for (const cat of breakfast) {
    const found = await payload.find({ collection: 'menu-categories', where: { slug: { equals: cat.slug } }, limit: 1, depth: 0, req })
    const doc = found.docs[0]
    if (!doc) continue

    await payload.update({
      collection: 'menu-categories',
      id: doc.id,
      data: { name: cat.name, subtitle: cat.subtitle ?? null, note: cat.note ?? null, layout: cat.layout || 'list' },
      req,
    })

    const existing = await payload.find({ collection: 'menu-items', where: { category: { equals: doc.id } }, limit: 200, depth: 0, req })
    for (const it of existing.docs) {
      const newName = RENAME_ITEMS[it.name] || it.name
      const seed = cat.items.find((i) => i.name === newName)
      if (!seed) continue
      const single = it.prices?.length === 1 && !it.prices[0].label
      await payload.update({
        collection: 'menu-items',
        id: it.id,
        data: {
          name: newName,
          description: seed.description ?? null,
          allergens: (seed.allergens || []) as never,
          additives: (seed.additives || []) as never,
          badges: (seed.badges || []) as never,
          ...(PRICE_FIX[newName] !== undefined && single ? { prices: [{ price: PRICE_FIX[newName] }] } : {}),
        },
        req,
      })
    }
  }
  payload.logger.info('Frühstückskarte aktualisiert (Köşk 12/2026).')
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // reine Inhaltsanpassung – kein Rückbau
}
