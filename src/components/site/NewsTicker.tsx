'use client'

import { usePathname } from 'next/navigation'
import React from 'react'

/** Laufband: Meldungen ziehen von rechts nach links. Ohne Meldungen wird nichts gerendert. */
export function NewsTicker({ messages, variant = 'hero' }: { messages: string[]; variant?: 'hero' | 'bar' }) {
  if (!messages.length) return null
  // Dauer an Textlänge koppeln, damit die Lesegeschwindigkeit konstant bleibt
  const chars = messages.join(' ').length
  const duration = Math.max(18, Math.round(chars * 0.28))

  const items = (hidden: boolean) => (
    <div className="ticker-group" aria-hidden={hidden || undefined}>
      {messages.map((m, i) => (
        <span className="ticker-item" key={i}>
          <span className="ticker-sep" aria-hidden="true" />
          {m}
        </span>
      ))}
    </div>
  )

  return (
    <div className={`news-ticker news-ticker--${variant}`} role="region" aria-label="Aktuelle Informationen">
      <span className="ticker-label">Aktuell</span>
      <div className="ticker-viewport">
        <div className="ticker-track" style={{ animationDuration: `${duration}s` }}>
          {items(false)}
          {items(true)}
        </div>
      </div>
    </div>
  )
}

/** Schmale Variante unter der Navigation – auf allen Seiten außer der Startseite */
export function TickerBar({ messages }: { messages: string[] }) {
  const pathname = usePathname()
  if (pathname === '/' || !messages.length) return null
  return <NewsTicker messages={messages} variant="bar" />
}
