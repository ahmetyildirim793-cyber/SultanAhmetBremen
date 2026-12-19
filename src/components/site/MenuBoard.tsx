'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './Icon'

export type BoardItem = {
  id: number
  name: string
  description?: string | null
  prices: { label?: string | null; price: number }[]
  allergens: string[]
  additives: string[]
  badges: string[]
  choices: string[]
}
export type BoardCategory = {
  id: number
  slug: string
  name: string
  subtitle?: string | null
  note?: string | null
  image?: string
  layout: 'list' | 'compact'
  items: BoardItem[]
}

const BADGE: Record<string, { label: string; icon: string }> = {
  vegetarian: { label: 'Veggie', icon: 'leaf' },
  spicy: { label: 'Scharf', icon: 'flame' },
  homemade: { label: 'Hausgemacht', icon: 'chef' },
  new: { label: 'Neu', icon: 'halal' },
}

const fmt = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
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
            <ul className={'menu-list' + (c.layout === 'compact' ? ' compact' : '')}>
              {c.items.map((i) => {
                const compact = c.layout === 'compact'
                const sizes = i.prices.length > 2
                return (
                  <li key={i.id} className={'menu-item no-thumb' + (sizes ? ' has-sizes' : '')}>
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
          </section>
        ))}
      </div>
    </>
  )
}
