'use client'

import { useEffect, useState } from 'react'
import { todayKey, type HoursRow } from '@/lib/hours'

export function HoursTable({ title, rows }: { title: string; rows: HoursRow[] }) {
  const [today, setToday] = useState<string | null>(null)
  useEffect(() => setToday(todayKey()), [])
  if (!rows?.length) return null
  return (
    <div className="hours-group">
      <h4>{title}</h4>
      <table className="hours-table">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={today && r.days?.includes(today) ? 'today' : undefined}>
              <td>{r.label}</td>
              <td>
                {r.open} – {r.close} Uhr
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
