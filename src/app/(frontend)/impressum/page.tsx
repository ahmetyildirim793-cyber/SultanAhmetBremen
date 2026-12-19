import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getLegal } from '@/lib/data'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Impressum', robots: { index: false } }

export default async function Page() {
  const legal = await getLegal()
  return (
    <>
      <section className="page-hero on-dark patterned" style={{ position: 'relative' }}>
        <div className="container">
          <h1>Impressum</h1>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 56 }}>
        <div className="container prose">{legal.imprint ? <RichText data={legal.imprint} /> : <p>Inhalt folgt.</p>}</div>
      </section>
    </>
  )
}
