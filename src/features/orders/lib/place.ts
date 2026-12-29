import { tableTitle } from '@/lib/format'

import type { OrderType, Ticket } from '../interfaces'

/** Where an order goes: "Table 4", "Patio", "Takeaway for Sam". */
export function placeOf(order: {
  table_label?: string
  type: OrderType
  guest_name?: string
}): string {
  if (order.table_label) return tableTitle(order.table_label)
  const kind = order.type === 'remote' ? 'Coming later' : 'Takeaway'
  return order.guest_name ? `${kind} for ${order.guest_name}` : kind
}

export const placeOfTicket = (t: Ticket) => placeOf({ ...t, type: t.order_type })

/** Tickets of the same order belong together: one walk, one card. */
export function byOrder(tickets: Ticket[]): Ticket[][] {
  const orders = new Map<string, Ticket[]>()
  for (const t of tickets) orders.set(t.order_id, [...(orders.get(t.order_id) ?? []), t])
  return [...orders.values()]
}

/** Since when a delivery has been waiting: its first ready ticket. */
export const readySince = (tickets: Ticket[]) =>
  tickets.map((t) => t.ready_at ?? t.assigned_at ?? t.queued_at).sort()[0]

export const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString()

/** "Main Bar", "Main Bar and Main Kitchen". */
export function joinNames(names: (string | undefined)[]): string {
  const unique = [...new Set(names.filter(Boolean))]
  if (unique.length < 2) return unique[0] ?? ''
  return `${unique.slice(0, -1).join(', ')} and ${unique[unique.length - 1]}`
}
