import type { ShiftColor, ShiftOccurrence } from '../interfaces'

/** The stripe of each shift colour. Fixed colours, the manager picks them on the web. */
export const STRIPE: Record<ShiftColor, string> = {
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  violet: 'bg-violet-500',
  slate: 'bg-slate-500',
}

/** Clock time at the venue, wherever the phone thinks it is. */
export function venueTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso),
  )
}

// Calendar days are handled in UTC so the phone's own timezone never shifts them.
const parse = (day: string) => new Date(`${day}T00:00:00Z`)

export function addDays(day: string, n: number): string {
  const d = parse(day)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** "Today", "Tomorrow", then "Friday 2 January". */
export function dayName(day: string, today: string): string {
  if (day === today) return 'Today'
  if (day === addDays(today, 1)) return 'Tomorrow'
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(parse(day))
}

export const minutesBetween = (from: string, to: string) =>
  Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 60_000))

export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h > 0 && `${h} h`, (m > 0 || h === 0) && `${m} min`].filter(Boolean).join(' ')
}

export const startsIn = (minutes: number) =>
  minutes < 1 ? 'Starting now' : `Starts in ${duration(minutes)}`

export interface ShiftDay {
  date: string
  shifts: ShiftOccurrence[]
}

export function byDay(shifts: ShiftOccurrence[], before: string): ShiftDay[] {
  const days = new Map<string, ShiftOccurrence[]>()
  for (const shift of shifts) {
    if (shift.date < before) days.set(shift.date, [...(days.get(shift.date) ?? []), shift])
  }
  return [...days].map(([date, list]) => ({ date, shifts: list }))
}
