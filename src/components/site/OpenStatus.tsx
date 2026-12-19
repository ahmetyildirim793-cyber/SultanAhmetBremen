'use client'

import { useEffect, useState } from 'react'
import { openState, type HoursRow } from '@/lib/hours'

export function OpenStatus({ hours, light }: { hours: HoursRow[]; light?: boolean }) {
  const [state, setState] = useState<{ open: boolean; text: string } | null>(null)

  useEffect(() => {
    const update = () => setState(openState(hours))
    update()
    const t = setInterval(update, 60_000)
    return () => clearInterval(t)
  }, [hours])

  return (
    <span
      className={['status-pill', state ? (state.open ? 'open' : 'closed') : '', light ? 'light' : ''].join(' ')}
      aria-live="polite"
    >
      <span className="dot" />
      {state ? state.text : 'Öffnungszeiten werden geladen …'}
    </span>
  )
}
