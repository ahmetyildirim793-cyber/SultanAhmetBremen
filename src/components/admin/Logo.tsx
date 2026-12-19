import React from 'react'

export const Logo: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/logo-600.png" alt="Sultan Ahmet" style={{ width: 220, height: 'auto' }} />
    <span style={{ fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.7 }}>
      Verwaltung
    </span>
  </div>
)
