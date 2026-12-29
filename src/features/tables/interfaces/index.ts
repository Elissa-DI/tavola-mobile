/** Mirrored from the Go backend (internal/domain/table.go). */

export const TABLE_STATES = [
  'available',
  'seated',
  'ordering',
  'bill_requested',
  'booked',
  'out_of_service',
] as const

export type TableState = (typeof TABLE_STATES)[number]

export interface Table {
  id: string
  venue_id: string
  label: string
  kind: 'table' | 'room'
  zone: string
  seats: number
  public_code: string
  state: TableState
  held_until?: string | null
  active: boolean
}

/** What the floor needs to know about an order. The orders feature owns the rest. */
export interface TableOrder {
  id: string
  table_id?: string | null
  status: 'open' | 'in_progress' | 'ready' | 'served' | 'completed' | 'cancelled'
  guest_name?: string
  subtotal_cents: number
  currency: string
  placed_at: string
  created_by_name?: string
}
