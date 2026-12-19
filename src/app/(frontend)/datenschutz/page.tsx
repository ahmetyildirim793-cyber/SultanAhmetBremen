import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getLegal } from '@/lib/data'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Datenschutz', robots: { index: false } }

export default async function Page() {
  const legal = await getLegal()
  return (
    <>
      <section className="page-hero on-dark patterned" style={{ position: 'relative' }}>
        <div className="container">
          <h1>Datenschutz</h1>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 56 }}>
        <div className="container prose">{legal.privacy ? <RichText data={legal.privacy} /> : <p>Inhalt folgt.</p>}</div>
      </section>
    </>
  )
}
