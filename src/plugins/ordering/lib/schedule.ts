/**
 * Time-zone aware schedule helpers (pure, no Payload dependency → unit tested).
 *
 * Hours are wall-clock "HH:MM" strings in the shop's time zone.
 * A row whose close <= open runs past midnight (e.g. 11:00–01:00).
 */
import type { HoursRow } from '../types'

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const

export const toMinutes = (hhmm: string): number => {
  const m = /^(\d{1,2}):(\d{2})$/.exec((hhmm || '').trim())
  if (!m) return NaN
  return Number(m[1]) * 60 + Number(m[2])
}

export const formatMinutes = (min: number): string => {
  const n = ((min % 1440) + 1440) % 1440
  return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`
}

/** Weekday key and minutes since midnight of `date` in time zone `tz`. */
export function zonedNow(date: Date, tz: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = get('weekday').toLowerCase().slice(0, 3)
  const minutes = (Number(get('hour')) % 24) * 60 + Number(get('minute'))
  return { day, dayIndex: DAY_KEYS.indexOf(day as (typeof DAY_KEYS)[number]), minutes }
}

export type Window = { start: number; end: number }

/**
 * Opening windows relative to today's midnight (minutes; may be negative
 * for windows that started yesterday, or > 1440 for windows into tomorrow).
 */
export function windowsForToday(rows: HoursRow[], dayIndex: number): Window[] {
  const today = DAY_KEYS[dayIndex]
  const yesterday = DAY_KEYS[(dayIndex + 6) % 7]
  const out: Window[] = []
  for (const r of rows || []) {
    const open = toMinutes(r.open)
    const close = toMinutes(r.close)
    if (Number.isNaN(open) || Number.isNaN(close)) continue
    const overnight = close <= open
    if (r.days?.includes(today)) out.push({ start: open, end: overnight ? close + 1440 : close })
    if (overnight && r.days?.includes(yesterday)) out.push({ start: open - 1440, end: close })
  }
  return out.sort((a, b) => a.start - b.start)
}

export function currentWindow(rows: HoursRow[], now: Date, tz: string): Window | null {
  const { dayIndex, minutes } = zonedNow(now, tz)
  return windowsForToday(rows, dayIndex).find((w) => minutes >= w.start && minutes < w.end) ?? null
}

/** Converts "minutes relative to today's local midnight" into an absolute Date. */
function instantFor(now: Date, tz: string, targetMinutes: number): Date {
  const { minutes } = zonedNow(now, tz)
  const base = new Date(now)
  base.setSeconds(0, 0)
  return new Date(base.getTime() + (targetMinutes - minutes) * 60_000)
}

export type ScheduleInput = {
  rows: HoursRow[]
  now: Date
  tz: string
  leadTimeMinutes: number
  slotIntervalMinutes: number
  /** How far ahead slots are offered. Default 12 h */
  horizonMinutes?: number
}

/**
 * ASAP is possible when the shop is open and the order can be finished
 * (now + lead time) before closing.
 */
export function canOrderAsap({ rows, now, tz, leadTimeMinutes }: ScheduleInput): boolean {
  const { dayIndex, minutes } = zonedNow(now, tz)
  return windowsForToday(rows, dayIndex).some(
    (w) => minutes >= w.start && minutes + leadTimeMinutes <= w.end,
  )
}

/** Pre-order slots (absolute Dates) between now + lead time and the horizon. */
export function buildSlots(input: ScheduleInput): Date[] {
  const { rows, now, tz, leadTimeMinutes, slotIntervalMinutes, horizonMinutes = 720 } = input
  const step = Math.max(5, slotIntervalMinutes || 15)
  const { dayIndex, minutes } = zonedNow(now, tz)
  const earliest = minutes + leadTimeMinutes
  const latest = minutes + horizonMinutes
  // windows of today and tomorrow (tomorrow shifted by +1440)
  const windows = [
    ...windowsForToday(rows, dayIndex),
    ...windowsForToday(rows, (dayIndex + 1) % 7).map((w) => ({ start: w.start + 1440, end: w.end + 1440 })),
  ]
  const seen = new Set<number>()
  const slots: number[] = []
  for (const w of windows) {
    // first slot on the grid at/after max(window start + lead, earliest)
    const from = Math.max(w.start + leadTimeMinutes, earliest)
    let t = Math.ceil(from / step) * step
    for (; t <= w.end && t <= latest; t += step) {
      if (!seen.has(t)) {
        seen.add(t)
        slots.push(t)
      }
    }
  }
  return slots.sort((a, b) => a - b).map((m) => instantFor(now, tz, m))
}

/** Is the given absolute time a valid pre-order slot (tolerates small clock drift)? */
export function isValidSlot(input: ScheduleInput, requested: Date, toleranceMs = 60_000): boolean {
  return buildSlots(input).some((s) => Math.abs(s.getTime() - requested.getTime()) <= toleranceMs)
}

/** Short hint like "ab 11:00 Uhr" for the next opening, or null if open. */
export function nextOpeningHint(rows: HoursRow[], now: Date, tz: string, leadTimeMinutes = 0): string | null {
  const { dayIndex, minutes } = zonedNow(now, tz)
  for (let i = 0; i < 7; i++) {
    const wins = windowsForToday(rows, (dayIndex + i) % 7)
      .filter((w) => w.start >= 0) // windows that start on that day
      .map((w) => ({ start: w.start + i * 1440, end: w.end + i * 1440 }))
    const next = wins.find((w) => w.start + leadTimeMinutes > minutes || (w.start <= minutes && minutes + leadTimeMinutes <= w.end))
    if (next) {
      if (next.start <= minutes) return null
      const label = i === 0 ? 'heute' : i === 1 ? 'morgen' : DAY_NAMES[DAY_KEYS[(dayIndex + i) % 7]]
      return `${label} ab ${formatMinutes(next.start)} Uhr`
    }
  }
  return null
}

const DAY_NAMES: Record<string, string> = {
  mon: 'Montag',
  tue: 'Dienstag',
  wed: 'Mittwoch',
  thu: 'Donnerstag',
  fri: 'Freitag',
  sat: 'Samstag',
  sun: 'Sonntag',
}
