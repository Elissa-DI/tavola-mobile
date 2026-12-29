/** Mirrored from the Go backend (internal/domain/order.go). Times are UTC ISO strings. */

export type WaiterCallStatus = 'pending' | 'acknowledged' | 'resolved'

export interface WaiterCall {
  id: string
  venue_id: string
  table_id?: string | null
  table_label: string
  waiter_id?: string | null
  waiter_name?: string
  note?: string
  status: WaiterCallStatus
  created_at: string
  acknowledged_at?: string | null
  resolved_at?: string | null
}
