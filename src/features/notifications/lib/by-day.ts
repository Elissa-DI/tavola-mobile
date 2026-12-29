import type { NotificationItem } from '../interfaces'

export type InboxRow =
  | { type: 'day'; key: string; label: string }
  | { type: 'item'; key: string; item: NotificationItem }

function dayLabel(day: Date, now: Date): string {
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  // Rounded, because a day with a clock change has 23 or 25 hours.
  const ago = Math.round((start(now) - start(day)) / 86_400_000)
  if (ago <= 0) return 'Today'
  if (ago === 1) return 'Yesterday'
  if (ago < 7) return day.toLocaleDateString(undefined, { weekday: 'long' })
  return day.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' })
}

/** The inbox, newest first, with a heading above each day. */
export function byDay(items: NotificationItem[], now = new Date()): InboxRow[] {
  const rows: InboxRow[] = []
  let last = ''
  for (const item of items) {
    const label = dayLabel(new Date(item.created_at), now)
    if (label !== last) rows.push({ type: 'day', key: `day-${label}`, label })
    last = label
    rows.push({ type: 'item', key: item.id, item })
  }
  return rows
}
