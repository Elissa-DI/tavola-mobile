/** Money is whole minor units (cents) everywhere in the API. */
export function formatCents(cents: number, currency = 'USD'): string {
  const amount = (cents ?? 0) / 100
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currency}`.trim()
  }
}

/** A short code people can read out: "#0DC5C784". */
export const orderCode = (id: string) => `#${id.slice(0, 8).toUpperCase()}`

/** "4" or "T4" reads as "Table 4"; a named space ("Patio") stands alone. */
export function tableTitle(label: string): string {
  const name = label.trim()
  return /[A-Za-zÀ-ÿ]{3,}/.test(name) ? name : `Table ${name}`
}

export function formatClock(iso?: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
}

/** Whole minutes between a time and now, never negative. */
export const minutesSince = (iso: string, now = Date.now()) =>
  Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000))

export function formatMinutes(minutes: number): string {
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  return hours < 24 ? `${hours} h ${minutes % 60} min` : `${Math.floor(hours / 24)} d`
}

export const initials = (first = '', last = '') =>
  `${first.charAt(0)}${last.charAt(0)}`.toUpperCase() || '?'
