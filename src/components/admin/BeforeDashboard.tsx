import React from 'react'

const card: React.CSSProperties = {
  padding: '18px 20px',
  borderRadius: 10,
  background: 'var(--theme-elevation-50)',
  border: '1px solid var(--theme-elevation-100)',
}

export const BeforeDashboard: React.FC = () => (
  <div style={{ marginBottom: 32 }}>
    <h2 style={{ margin: '0 0 6px' }}>Willkommen bei Sultan Ahmet 👋</h2>
    <p style={{ margin: '0 0 18px', opacity: 0.75 }}>
      Hier pflegen Sie Speisekarte, Öffnungszeiten und Inhalte. Änderungen sind nach dem Speichern sofort online.
    </p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
      <a href="/admin/collections/menu-items" style={{ ...card, textDecoration: 'none' }}>
        <strong>Preise & Gerichte</strong>
        <div style={{ opacity: 0.7, marginTop: 4 }}>Preis ändern, Gericht ausblenden, Foto hochladen</div>
      </a>
      <a href="/admin/collections/menu-categories" style={{ ...card, textDecoration: 'none' }}>
        <strong>Kategorien sortieren</strong>
        <div style={{ opacity: 0.7, marginTop: 4 }}>Reihenfolge per Drag & Drop festlegen</div>
      </a>
      <a href="/admin/globals/site-settings" style={{ ...card, textDecoration: 'none' }}>
        <strong>Öffnungszeiten & Hinweise</strong>
        <div style={{ opacity: 0.7, marginTop: 4 }}>Urlaub, Feiertage, Hinweisleiste oben</div>
      </a>
    </div>
  </div>
)
