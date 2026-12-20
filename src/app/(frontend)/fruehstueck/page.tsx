import type { Metadata } from 'next'
import { MenuPage } from '@/components/site/MenuPage'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Köşk – Frühstück & Café',
  description: 'Köşk bei Sultan Ahmet: türkisches Frühstück, Tost, Menemen, Çay und Türk Kahvesi – täglich ab 8:30 Uhr am Schweizer Eck in Bremen.',
}

export default function Page() {
  return <MenuPage menu="breakfast" />
}
