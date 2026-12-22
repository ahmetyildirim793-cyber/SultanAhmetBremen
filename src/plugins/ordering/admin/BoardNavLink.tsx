'use client'
import React from 'react'
import { usePathname } from 'next/navigation'

export const BoardNavLink: React.FC<{ href: string }> = ({ href }) => {
  const active = usePathname() === href
  return (
    <a
      href={href}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        margin: '0 0 12px',
        padding: '10px 14px',
        borderRadius: 6,
        border: '1px solid var(--theme-elevation-150)',
        background: active ? 'var(--theme-elevation-100)' : 'var(--theme-elevation-0)',
        color: 'var(--theme-text)',
        textDecoration: 'none',
        fontWeight: 600,
      }}
    >
      <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 2h12v20l-3-2-3 2-3-2-3 2z" />
        <path d="M9 7h6M9 11h6M9 15h4" />
      </svg>
      Bestell-Board
    </a>
  )
}
