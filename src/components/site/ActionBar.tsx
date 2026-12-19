import Link from 'next/link'
import { Icon } from './Icon'

export function ActionBar({ tel, maps }: { tel: string; maps: string }) {
  return (
    <nav className="action-bar" aria-label="Schnellzugriff">
      <a href={tel}>
        <Icon name="phone" />
        Anrufen
      </a>
      <Link href="/speisekarte">
        <Icon name="book" />
        Speisekarte
      </Link>
      <a href={maps} target="_blank" rel="noreferrer">
        <Icon name="route" />
        Route
      </a>
    </nav>
  )
}
