import type { BillStatus } from '@/features/bills'

/**
 * Mirrored from the Go backend (internal/domain/order.go). Money is whole minor
 * units (`*_cents`), times are UTC ISO strings.
 */
export type * from './draft'
export type * from './menu'

export type OrderType = 'dine_in' | 'takeaway' | 'remote'

export type OrderStatus = 'open' | 'in_progress' | 'ready' | 'served' | 'completed' | 'cancelled'

export type TicketStatus = 'queued' | 'preparing' | 'ready' | 'served' | 'cancelled'
export type ServeTiming = 'immediate' | 'with_order'

export interface OrderItem {
  id: string
  ticket_id?: string | null
  name: string
  variant_name?: string
  unit_price_cents: number
  quantity: number
  line_total_cents: number
  notes?: string
  modifiers?: { modifier_id: string; name: string; price_cents: number }[]
}

export interface Ticket {
  id: string
  order_id: string
  station_id?: string | null
  status: TicketStatus
  serve_timing: ServeTiming
  assigned_waiter_id?: string | null
  assigned_at?: string | null
  /** Closed by the system because nobody tapped "served". */
  auto_served: boolean
  est_prep_minutes: number
  queued_at: string
  preparing_at?: string | null
  ready_at?: string | null
  served_at?: string | null
  cancelled_at?: string | null
  station_name?: string
  station_kind?: 'kitchen' | 'bar' | 'other'
  assigned_waiter_name?: string
  order_type: OrderType
  order_notes?: string
  guest_name?: string
  table_label?: string
  placed_at: string
  created_by?: string | null
  created_by_name?: string
  items?: OrderItem[]
}

export interface Order {
  id: string
  table_id?: string | null
  type: OrderType
  status: OrderStatus
  guest_name?: string
  guest_phone?: string
  notes?: string
  subtotal_cents: number
  currency: string
  created_by?: string | null
  created_by_name?: string
  placed_at: string
  ready_at?: string | null
  served_at?: string | null
  completed_at?: string | null
  cancelled_at?: string | null
  cancel_reason?: string
  source: 'staff' | 'guest'
  drinks_timing: ServeTiming
  /** Has to be paid before the stations get it. */
  pay_first?: boolean
  released_at?: string | null
  table_label?: string
  /** Its bill, once there is one. */
  bill?: { id: string; number: string; status: BillStatus }
  /** Only on list reads. */
  station_names?: string[]
  /** Only on single reads. */
  tickets?: Ticket[]
}

export interface Station {
  id: string
  name: string
}

/** GET /me/board: the live tickets of the stations somebody works at. */
export interface Board {
  stations: Station[]
  tickets: Ticket[]
}

/** Request body for POST /orders. */
export interface CreateOrderPayload {
  type: OrderType
  table_id?: string
  guest_name?: string
  notes?: string
  drinks_timing?: ServeTiming
  /** Counts only where the venue lets guests decide when they pay. */
  pay_first?: boolean
  /** The same key on a retry returns the first order instead of a second one. */
  client_key?: string
  lines: {
    menu_item_id: string
    variant_id?: string
    quantity: number
    notes?: string
    modifier_ids?: string[]
  }[]
}
