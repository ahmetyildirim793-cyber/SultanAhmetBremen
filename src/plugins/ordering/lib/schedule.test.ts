import { describe, expect, it } from 'vitest'
import { buildSlots, canOrderAsap, currentWindow, isValidSlot, nextOpeningHint, windowsForToday } from './schedule'

const TZ = 'Europe/Berlin'
const daily = [{ days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], open: '11:00', close: '22:00' }]
// Monday 2026-12-21 (winter time, UTC+1)
const at = (hhmm: string, date = '2026-12-21') => new Date(`${date}T${hhmm}:00+01:00`)
const local = (d: Date) => new Intl.DateTimeFormat('de-DE', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(d)

describe('schedule', () => {
  it('detects the open window', () => {
    expect(currentWindow(daily, at('12:00'), TZ)).not.toBeNull()
    expect(currentWindow(daily, at('10:59'), TZ)).toBeNull()
    expect(currentWindow(daily, at('22:00'), TZ)).toBeNull()
  })

  it('ASAP only if order can be finished before closing', () => {
    const base = { rows: daily, tz: TZ, leadTimeMinutes: 30, slotIntervalMinutes: 15 }
    expect(canOrderAsap({ ...base, now: at('21:30') })).toBe(true)
    expect(canOrderAsap({ ...base, now: at('21:31') })).toBe(false)
    expect(canOrderAsap({ ...base, now: at('10:30') })).toBe(false)
  })

  it('builds grid-aligned slots after lead time', () => {
    const slots = buildSlots({ rows: daily, tz: TZ, now: at('12:07'), leadTimeMinutes: 20, slotIntervalMinutes: 15 })
    expect(local(slots[0])).toBe('12:30')
    expect(local(slots[slots.length - 1])).toBe('22:00')
  })

  it('offers pre-order slots before opening', () => {
    const slots = buildSlots({ rows: daily, tz: TZ, now: at('09:00'), leadTimeMinutes: 20, slotIntervalMinutes: 15 })
    expect(local(slots[0])).toBe('11:30')
  })

  it('handles windows past midnight', () => {
    const late = [{ days: ['fri'], open: '18:00', close: '02:00' }]
    expect(windowsForToday(late, 6 /* sat */)).toEqual([{ start: -360, end: 120 }])
    // Saturday 00:30 → still inside Friday's window
    expect(currentWindow(late, at('00:30', '2026-12-26'), TZ)).not.toBeNull()
  })

  it('validates requested slots', () => {
    const input = { rows: daily, tz: TZ, now: at('12:07'), leadTimeMinutes: 20, slotIntervalMinutes: 15 }
    expect(isValidSlot(input, at('13:00'))).toBe(true)
    expect(isValidSlot(input, at('12:15'))).toBe(false)
    expect(isValidSlot(input, at('13:07'))).toBe(false)
  })

  it('works across DST (summer time)', () => {
    const summer = new Date('2026-07-06T12:07:00+02:00')
    const slots = buildSlots({ rows: daily, tz: TZ, now: summer, leadTimeMinutes: 20, slotIntervalMinutes: 15 })
    expect(local(slots[0])).toBe('12:30')
  })

  it('gives a next-opening hint', () => {
    expect(nextOpeningHint(daily, at('09:00'), TZ)).toBe('heute ab 11:00 Uhr')
    expect(nextOpeningHint(daily, at('23:00'), TZ)).toBe('morgen ab 11:00 Uhr')
    expect(nextOpeningHint(daily, at('12:00'), TZ)).toBeNull()
  })
})
