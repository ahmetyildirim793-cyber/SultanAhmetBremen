import type { Metadata } from 'next'
import { MenuPage } from '@/components/site/MenuPage'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Speisekarte',
  description: 'Döner, Dürüm, Köfte, Lahmacun, Pizza, Burger und Tellergerichte – die komplette Speisekarte von Sultan Ahmet Bremen.',
}

export default function Page() {
  return <MenuPage menu="main" />
}
