import type { Metadata } from 'next'
import { Checkout } from '@/plugins/ordering/ui'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Bestellen', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <>
      <section className="page-hero on-dark patterned page-hero--compact" style={{ position: 'relative' }}>
        <div className="container">
          <span className="kicker">Online bestellen · Barzahlung</span>
          <h1>Kasse</h1>
          <p>Abholen oder liefern lassen – du bezahlst bar, wenn du dein Essen bekommst.</p>
        </div>
      </section>
      <section className="checkout-page">
        <div className="container">
          <Checkout />
        </div>
      </section>
    </>
  )
}
