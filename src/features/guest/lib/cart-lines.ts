import type { CartLine, GuestDish, GuestMenu, MenuModifierGroup, NewLine } from '../interfaces'
import { findDish } from './menu'

export const MAX_QUANTITY = 20
/** The most different lines the server takes in one order. */
export const MAX_LINES = 30

export const unitCents = (line: NewLine) =>
  Math.max(
    0,
    line.modifiers.reduce((sum, m) => sum + m.price_cents, line.unit_price_cents),
  )
export const lineCents = (line: NewLine) => unitCents(line) * line.quantity
export const cartCount = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.quantity, 0)
export const cartCents = (lines: CartLine[]) => lines.reduce((sum, l) => sum + lineCents(l), 0)

export const extrasOf = (line: NewLine) =>
  [line.variant_name, ...line.modifiers.map((m) => m.name)].filter(Boolean).join(', ')

/** Two lines with the same signature are the same wish. */
export const signature = (l: NewLine) =>
  JSON.stringify([l.menu_item_id, l.variant_id, l.modifiers.map((m) => m.id).sort(), l.notes])

export const groupsOf = (dish: GuestDish) =>
  (dish.modifier_groups ?? []).filter((g) => (g.modifiers ?? []).length > 0)

/** How many choices a group asks for, and the same in words. */
export function ruleOf(group: MenuModifierGroup) {
  const min = Math.max(group.min_select, group.required ? 1 : 0)
  const max = group.max_select
  let text = max <= 0 ? `Pick at least ${min}` : max > min ? `Pick ${min} to ${max}` : `Pick ${min}`
  if (min === 0)
    text = max === 1 ? 'Optional, pick one' : max > 0 ? `Optional, up to ${max}` : 'Optional'
  return { min, max, text }
}

/** One of a dish with nothing chosen. */
export const plainLine = (dish: GuestDish): NewLine => ({
  menu_item_id: dish.id,
  name: dish.name,
  currency: dish.currency,
  image_url: dish.image_url,
  unit_price_cents: dish.price_cents,
  modifiers: [],
  quantity: 1,
  notes: '',
})

/**
 * The same wish on today's menu, or null when it cannot be made any more.
 * Editing a dish gives its sizes and options new ids, so names count as well.
 */
export function renewLine(line: CartLine, menu: GuestMenu): NewLine | null {
  const dish = findDish(menu, line.menu_item_id)
  if (!dish?.available) return null

  const sizes = dish.variants ?? []
  const size = sizes.find((v) => v.id === line.variant_id || v.name === line.variant_name)
  if (sizes.length > 0 ? !size : !!line.variant_id) return null

  const options = groupsOf(dish).flatMap((g) => g.modifiers ?? [])
  const modifiers = line.modifiers.map((m) =>
    options.find((o) => o.id === m.id || o.name === m.name),
  )
  if (modifiers.some((m) => !m)) return null
  const chosen = modifiers.filter((m) => m !== undefined)
  const missing = groupsOf(dish).some(
    (g) => (g.modifiers ?? []).filter((m) => chosen.includes(m)).length < ruleOf(g).min,
  )
  if (missing) return null

  return {
    ...plainLine(dish),
    variant_id: size?.id,
    variant_name: size?.name,
    unit_price_cents: size?.price_cents ?? dish.price_cents,
    modifiers: chosen.map(({ id, name, price_cents }) => ({ id, name, price_cents })),
    quantity: line.quantity,
    notes: line.notes,
  }
}
