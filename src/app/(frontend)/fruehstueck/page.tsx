import type { Metadata } from 'next'
import { MenuPage } from '@/components/site/MenuPage'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Frühstückskarte',
  description: 'Türkisches Frühstück, Tostlar, Menemen, Çay und Türk Kahvesi – täglich ab 8:30 Uhr bei Sultan Ahmet am Schweizer Eck.',
}

export default function Page() {
  return <MenuPage menu="breakfast" />
}
