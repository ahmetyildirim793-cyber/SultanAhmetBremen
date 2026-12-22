import type { Metadata } from 'next'
import { OrderStatus } from '@/plugins/ordering/ui'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Deine Bestellung', robots: { index: false, follow: false } }

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return (
    <>
      <section className="page-hero on-dark patterned page-hero--compact" style={{ position: 'relative' }}>
        <div className="container">
          <span className="kicker">Bestellstatus</span>
          <h1>Deine Bestellung</h1>
        </div>
      </section>
      <section className="checkout-page">
        <div className="container">
          <OrderStatus token={token} />
        </div>
      </section>
    </>
  )
}
