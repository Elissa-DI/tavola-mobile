import type { ServeTiming } from './index'

export interface LineProblem {
  code: 'unavailable' | 'choose_again'
  message: string
}

/** A dish in the order being put together. Prices are only for showing. */
export interface DraftLine {
  uid: string
  menu_item_id: string
  name: string
  variant_id?: string
  variant_name?: string
  unit_price_cents: number
  modifiers: { id: string; name: string; price_cents: number }[]
  quantity: number
  notes: string
  image_url: string
  /** Where it is prepared: mixed orders ask when the drinks should come. */
  station_id?: string | null
  /** Set when the server refused this line; the rest of the order stays. */
  problem?: LineProblem
}

export interface OrderDraft {
  type: 'dine_in' | 'takeaway'
  tableId: string | null
  guestName: string
  notes: string
  drinks: ServeTiming
  /** Counts only where the venue lets guests decide when they pay. */
  payFirst: boolean
  lines: DraftLine[]
}
