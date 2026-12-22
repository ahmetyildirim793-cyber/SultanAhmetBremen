'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Icon } from './Icon'
import { CartButton } from '@/plugins/ordering/ui'

const NAV = [
  { href: '/', label: 'Start' },
  { href: '/speisekarte', label: 'Speisekarte' },
  { href: '/fruehstueck', label: 'Frühstück' },
  { href: '/#ueber-uns', label: 'Über uns' },
  { href: '/kontakt', label: 'Kontakt' },
]

export function Header({ phone, telHref }: { phone: string; telHref: string }) {
  const pathname = usePathname()
  const overlay = pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  const isCurrent = (href: string) => (href === '/' ? pathname === '/' : pathname === href)

  const cls = ['site-header', overlay && 'is-overlay', scrolled && 'is-scrolled']
    .filter(Boolean)
    .join(' ')

  return (
    <>
      <header className={cls}>
        <div className="container header-inner">
          <Link href="/" className="brand" aria-label="Sultan Ahmet – Startseite">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-600.png" alt="" width={86} height={52} />
            <span className="brand-text">
              <strong>Sultan Ahmet</strong>
              <small>Döner · Grill · Frühstück</small>
            </span>
          </Link>
          <nav className="main-nav" aria-label="Hauptnavigation">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={isCurrent(n.href) ? 'page' : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <CartButton className="header-cart" />
          <a href={telHref} className="btn btn-primary btn-sm header-cta">
            <Icon name="phone" />
            {phone}
          </a>
          <button className="menu-toggle" aria-label="Menü öffnen" aria-expanded={open} onClick={() => setOpen(true)}>
            <Icon name="menu" />
          </button>
        </div>
      </header>

      {open && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="mobile-menu-top">
            <Link href="/" className="brand" onClick={() => setOpen(false)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-600.png" alt="Sultan Ahmet" width={74} height={45} style={{ height: 45, width: 'auto' }} />
            </Link>
            <button className="menu-toggle" style={{ display: 'inline-flex' }} aria-label="Menü schließen" onClick={() => setOpen(false)}>
              <Icon name="close" />
            </button>
          </div>
          <nav aria-label="Mobile Navigation">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={isCurrent(n.href) ? 'page' : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="mobile-menu-foot">
            <a href={telHref} className="btn btn-primary">
              <Icon name="phone" /> {phone} anrufen
            </a>
          </div>
        </div>
      )}
    </>
  )
}
