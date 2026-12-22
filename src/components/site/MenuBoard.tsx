'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './Icon'
import { AddToCart, useOrderingOptional, type CartProduct } from '@/plugins/ordering/ui'

export type BoardItem = {
  id: number
  name: string
  description?: string | null
  size?: string | null
  prices: { label?: string | null; price: number }[]
  allergens: string[]
  additives: string[]
  badges: string[]
  choices: string[]
  /** online orderable (ordering plugin) */
  orderable?: boolean
}
export type BoardCategory = {
  id: number
  slug: string
  name: string
  subtitle?: string | null
  note?: string | null
  image?: string
  layout: 'list' | 'compact' | 'table'
  items: BoardItem[]
}

const BADGE: Record<string, { label: string; icon: string }> = {
  vegetarian: { label: 'Veggie', icon: 'leaf' },
  spicy: { label: 'Scharf', icon: 'flame' },
  homemade: { label: 'Hausgemacht', icon: 'chef' },
  new: { label: 'Neu', icon: 'halal' },
}

const fmt = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
const asProduct = (i: BoardItem): CartProduct => ({ id: i.id, name: i.name, variants: i.prices, choices: i.choices })
const norm = (s: string) =>
  s
    .toLocaleLowerCase('de')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')

export function MenuBoard({
  categories,
  allergenNames,
  additiveNames,
}: {
  categories: BoardCategory[]
  allergenNames: Record<string, string>
  additiveNames: Record<string, string>
}) {
  const ordering = useOrderingOptional()
  const canOrder = (i: BoardItem) => Boolean(ordering?.active && i.orderable !== false && i.prices.length > 0)
  const [q, setQ] = useState('')
  const [veg, setVeg] = useState(false)
  const [active, setActive] = useState(categories[0]?.slug)
  const navRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    const nq = norm(q.trim())
    return categories
      .map((c) => ({
        ...c,
        items: c.items.filter(
          (i) =>
            (!veg || i.badges.includes('vegetarian')) &&
            (!nq || norm(i.name).includes(nq) || norm(i.description || '').includes(nq) || norm(c.name).includes(nq)),
        ),
      }))
      .filter((c) => c.items.length > 0)
  }, [categories, q, veg])

  // aktive Kategorie beim Scrollen markieren
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-menu-section]'))
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-160px 0px -55% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [filtered])

  useEffect(() => {
    const el = navRef.current?.querySelector<HTMLElement>(`a[href="#${active}"]`)
    if (el && navRef.current) {
      const nav = navRef.current
      nav.scrollTo({ left: el.offsetLeft - nav.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
    }
  }, [active])

  const codeTitle = (i: BoardItem) =>
    [...i.allergens.map((a) => allergenNames[a]), ...i.additives.map((a) => additiveNames[a])].filter(Boolean).join(', ')

  return (
    <>
      <div className="menu-toolbar">
        <div className="container menu-toolbar-inner">
          <nav className="cat-nav" ref={navRef} aria-label="Kategorien">
            {filtered.map((c) => (
              <a key={c.id} href={`#${c.slug}`} className={active === c.slug ? 'active' : undefined}>
                {c.name}
              </a>
            ))}
          </nav>
          <button type="button" className="veg-toggle" aria-pressed={veg} onClick={() => setVeg((v) => !v)}>
            <Icon name="leaf" />
            <span>Vegetarisch</span>
          </button>
          <label className="menu-search">
            <span className="sr-only">Speisekarte durchsuchen</span>
            <Icon name="search" />
            <input type="search" placeholder="Suchen …" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="container menu-body">
        {filtered.length === 0 && (
          <div className="menu-empty">
            <strong>Nichts gefunden</strong>
            Versuch es mit einem anderen Begriff – z. B. „Döner“, „Köfte“ oder „Tost“.
          </div>
        )}
        {filtered.map((c) => (
          <section key={c.id} id={c.slug} data-menu-section className="menu-section" aria-labelledby={`h-${c.slug}`}>
            <header className="menu-section-head">
              <h2 id={`h-${c.slug}`}>{c.name}</h2>
              {c.subtitle && <p className="sub">{c.subtitle}</p>}
              {c.note && <p className="note">{c.note}</p>}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {c.image && <img src={c.image} alt="" loading="lazy" />}
            </header>
            {c.layout === 'table' ? (
              <DrinkTables category={c} codeTitle={codeTitle} canOrder={canOrder} />
            ) : (
            <ul className={'menu-list' + (c.layout === 'compact' ? ' compact' : '')}>
              {c.items.map((i) => {
                const compact = c.layout === 'compact'
                const sizes = i.prices.length > 2
                const orderable = canOrder(i)
                return (
                  <li key={i.id} className={'menu-item no-thumb' + (sizes ? ' has-sizes' : '') + (orderable ? ' has-add' : '')}>
                    <div className="menu-item-title">
                      <h3>{i.name}</h3>
                      {compact && i.description && <span className="inline-desc">{i.description}</span>}
                      {(i.allergens.length > 0 || i.additives.length > 0) && (
                        <abbr className="codes" title={codeTitle(i)}>
                          {[...i.allergens, ...i.additives].join(',')}
                        </abbr>
                      )}
                      {i.badges.length > 0 && (
                        <span className="badges">
                          {i.badges.map((b) =>
                            BADGE[b] ? (
                              <span key={b} className={`badge badge-${b}`}>
                                <Icon name={BADGE[b].icon} />
                                {BADGE[b].label}
                              </span>
                            ) : null,
                          )}
                        </span>
                      )}
                    </div>
                    {!sizes && (
                      <div className="prices">
                        {i.prices.length === 1 && !i.prices[0].label ? (
                          <span>{fmt.format(i.prices[0].price)}</span>
                        ) : (
                          i.prices.map((p, k) => (
                            <span className="variant" key={k}>
                              {p.label && <small>{p.label}</small>}
                              {fmt.format(p.price)}
                            </span>
                          ))
                        )}
                      </div>
                    )}
                    {!compact && i.description && <p className="menu-item-desc">{i.description}</p>}
                    {i.choices.length > 0 && (
                      <ul className="choices" aria-label="Sorten">
                        {i.choices.map((ch) => (
                          <li key={ch}>{ch}</li>
                        ))}
                      </ul>
                    )}
                    {orderable && (
                      <div className="menu-add">
                        <AddToCart product={asProduct(i)} />
                      </div>
                    )}
                    {sizes && (
                      <div className="size-pills">
                        {i.prices.map((p, k) => (
                          <span key={k}>
                            {p.label && <small>{p.label}</small>}
                            {fmt.format(p.price)}
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
            )}
          </section>
        ))}
      </div>
    </>
  )
}

function DrinkTables({
  category,
  codeTitle,
  canOrder,
}: {
  category: BoardCategory
  codeTitle: (i: BoardItem) => string
  canOrder: (i: BoardItem) => boolean
}) {
  // Getränke mit Sorten UND mehreren Größen → Preis-Matrix (Sorte × Größe)
  const matrix = category.items.filter((i) => i.prices.length > 1 && i.choices.length > 0)
  const rest = category.items.filter((i) => !matrix.includes(i))
  const showSize = rest.some((i) => i.size)
  const restOrderable = rest.some(canOrder)

  const codes = (i: BoardItem) =>
    i.allergens.length > 0 || i.additives.length > 0 ? (
      <abbr className="codes" title={codeTitle(i)}>
        {[...i.allergens, ...i.additives].join(',')}
      </abbr>
    ) : null

  return (
    <div className="drink-tables">
      {matrix.map((i) => (
        <div className="drink-block" key={i.id}>
          <div className="drink-head">
            <h3 className="drink-title">
              {i.name} {codes(i)}
            </h3>
            {canOrder(i) && <AddToCart product={asProduct(i)} label="Bestellen" />}
          </div>
          {i.description && <p className="drink-note">{i.description}</p>}
          <div className="table-card">
            <table className="drink-table">
              <thead>
                <tr>
                  <th scope="col">Sorte</th>
                  {i.prices.map((p, k) => (
                    <th scope="col" className="num unit" key={k}>
                      {p.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {i.choices.map((ch) => (
                  <tr key={ch}>
                    <th scope="row">{ch}</th>
                    {i.prices.map((p, k) => (
                      <td className="num" key={k}>
                        {fmt.format(p.price)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {rest.length > 0 && (
        <div className="drink-block">
          <h3 className="drink-title">{matrix.length > 0 ? `Weitere ${category.name}` : category.name}</h3>
          <div className="table-card">
            <table className="drink-table">
              <thead>
                <tr>
                  <th scope="col">Getränk</th>
                  {showSize && (
                    <th scope="col" className="num">
                      Größe
                    </th>
                  )}
                  <th scope="col" className="num">
                    Preis
                  </th>
                  {restOrderable && (
                    <th scope="col" className="add-col">
                      <span className="sr-only">Bestellen</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {rest.map((i) => {
                  const sub = [i.description, i.choices.join(' · ')].filter(Boolean).join(' · ')
                  return (
                    <tr key={i.id}>
                      <th scope="row">
                        <span className="drink-name">
                          {i.name} {codes(i)}
                        </span>
                        {sub && <span className="drink-sub">{sub}</span>}
                      </th>
                      {showSize && <td className="num unit">{i.size}</td>}
                      <td className="num price">
                        {i.prices.map((p, k) => (
                          <span key={k} className="drink-price">
                            {p.label && <small>{p.label}</small>}
                            {fmt.format(p.price)}
                          </span>
                        ))}
                      </td>
                      {restOrderable && <td className="add-col">{canOrder(i) && <AddToCart product={asProduct(i)} />}</td>}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
