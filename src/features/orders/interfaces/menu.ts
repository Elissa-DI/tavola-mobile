/** Mirrored from the Go backend (internal/domain/menu.go). */

export interface MenuCategory {
  id: string
  name: string
  description: string
  sort_order: number
  active: boolean
}

export interface MenuVariant {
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
  modifiers?: { id: string; name: string; price_cents: number }[]
}

export interface MenuItem {
  id: string
  category_id: string
  station_id?: string | null
  name: string
  description: string
  price_cents: number
  currency: string
  available: boolean
  dietary_tags: string[] | null
  allergens: string[] | null
  image_url: string
  sort_order: number
  /** Sizes and options come with GET /menu/items/:id, not with the list. */
  variants?: MenuVariant[]
  modifier_groups?: MenuModifierGroup[]
}
