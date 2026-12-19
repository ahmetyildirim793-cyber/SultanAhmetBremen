export type HoursRow = { label: string; days: string[]; open: string; close: string }

const KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const NAMES: Record<string, string> = {
  mon: 'Montag', tue: 'Dienstag', wed: 'Mittwoch', thu: 'Donnerstag', fri: 'Freitag', sat: 'Samstag', sun: 'Sonntag',
}

/** Aktuelle Zeit in Bremen (unabhängig von Server-/Browser-Zeitzone) */
export function berlinNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = get('weekday').toLowerCase().slice(0, 3)
  const minutes = Number(get('hour')) * 60 + Number(get('minute'))
  return { day, minutes }
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export const todayKey = () => berlinNow().day

export function openState(rows: HoursRow[], date = new Date()) {
  const { day, minutes } = berlinNow(date)
  const today = rows.find((r) => r.days?.includes(day))
  if (today && minutes >= toMin(today.open) && minutes < toMin(today.close)) {
    return { open: true, text: `Jetzt geöffnet · bis ${today.close} Uhr` }
  }
  if (today && minutes < toMin(today.open)) {
    return { open: false, text: `Geschlossen · öffnet heute um ${today.open} Uhr` }
  }
  // nächster Öffnungstag
  const idx = KEYS.indexOf(day)
  for (let i = 1; i <= 7; i++) {
    const key = KEYS[(idx + i) % 7]
    const row = rows.find((r) => r.days?.includes(key))
    if (row) {
      const when = i === 1 ? 'morgen' : NAMES[key]
      return { open: false, text: `Geschlossen · öffnet ${when} um ${row.open} Uhr` }
    }
  }
  return { open: false, text: 'Derzeit geschlossen' }
}
