import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="page-hero on-dark patterned" style={{ position: 'relative', minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
      <div className="container">
        <span className="kicker">Fehler 404</span>
        <h1>Hier gibt’s leider nichts.</h1>
        <p>Aber auf unserer Speisekarte bestimmt.</p>
        <div style={{ marginTop: 28 }}>
          <Link href="/speisekarte" className="btn btn-primary">
            Zur Speisekarte
          </Link>
        </div>
      </div>
    </section>
  )
}
