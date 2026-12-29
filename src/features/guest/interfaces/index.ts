import type { PayTiming } from '@/features/venue-settings'

/** What the public guest endpoints answer, field for field. */
export interface MenuVariant {
  id: string
  name: string
  price_cents: number
}

export interface MenuModifier {
  id: string
  name: string
  price_cents: number
}

export interface MenuModifierGroup {
  id: string
  name: string
  min_select: number
  /** 0 means no limit. */
  max_select: number
  required: boolean
  modifiers?: MenuModifier[] | null
}

export interface GuestDish {
  id: string
  name: string
  description: string
  price_cents: number
  currency: string
  dietary_tags: string[] | null
  allergens: string[] | null
  image_url: string
  prep_minutes: number
  available: boolean
  variants?: MenuVariant[] | null
  modifier_groups?: MenuModifierGroup[] | null
}

export interface GuestMenuCategory {
  id: string
  name: string
  description: string
  items: GuestDish[]
}

/** GET /public/venues/:slug/menu */
export interface GuestMenu {
  venue_name: string
  /** When guests pay here. */
  pay_timing?: PayTiming
  categories: GuestMenuCategory[]
}

/** GET /public/venues/:slug/tables/:code */
export interface TableInfo {
  venue_slug: string
  venue_name: string
  label: string
  kind: 'table' | 'room'
  zone: string
  state: 'available' | 'booked' | 'seated' | 'ordering' | 'bill_requested' | 'out_of_service'
}

/** POST /public/venues/:slug/tables/:code/call-waiter */
export interface CallWaiterResult {
  /** False when no waiter was on shift to receive the call. */
  waiter_notified: boolean
  message: string
}

export type ServeTiming = 'immediate' | 'with_order'

/** POST /public/venues/:slug/tables/:code/orders */
export interface GuestOrderPayload {
  guest_name: string
  guest_phone?: string
  notes?: string
  drinks_timing: ServeTiming
  client_key: string
  lines: {
    menu_item_id: string
    variant_id?: string
    quantity: number
    notes?: string
    modifier_ids?: string[]
  }[]
}

export type TrackedStatus =
  'received' | 'preparing' | 'ready' | 'on_the_way' | 'served' | 'cancelled'

export interface TrackedItem {
  name: string
  variant_name?: string
  quantity: number
  modifiers: string[] | null
  notes?: string
  line_total_cents: number
}

export interface TrackedPart {
  name: string
  status: TrackedStatus
  items: TrackedItem[]
}

/** GET /public/venues/:slug/orders/:token */
export interface TrackedOrder {
  token: string
  code: string
  status: string
  venue_name: string
  table_label: string
  guest_name: string
  notes: string
  currency: string
  subtotal_cents: number
  drinks_timing: ServeTiming
  placed_at: string
  parts: TrackedPart[]
  /** Nothing is prepared until the guest has paid. */
  awaiting_payment?: boolean
}

/** A dish in the cart. Prices are only for show: the server works out its own. */
export interface CartLine {
  uid: string
  menu_item_id: string
  name: string
  currency: string
  image_url: string
  variant_id?: string
  variant_name?: string
  unit_price_cents: number
  modifiers: MenuModifier[]
  quantity: number
  notes: string
  /** Set when the server refused this line. The rest of the cart stays. */
  problem?: LineProblem
}

/** A line before it is in the cart. */
export type NewLine = Omit<CartLine, 'uid' | 'problem'>

export interface LineProblem {
  code: 'unavailable' | 'choose_again'
  message: string
}
