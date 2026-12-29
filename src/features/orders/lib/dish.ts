import { randomUUID } from 'expo-crypto'

import { env } from '@/config/env'

import type { DraftLine, MenuItem, MenuModifierGroup } from '../interfaces'

export const MAX_QUANTITY = 20
export const NOTE_MAX = 500

export const groupsOf = (dish: MenuItem) =>
  (dish.modifier_groups ?? []).filter((g) => (g.modifiers ?? []).length > 0)

/** True when a dish has something to choose before it can be ordered. */
export const hasOptions = (dish: MenuItem) =>
  (dish.variants ?? []).length > 0 || groupsOf(dish).length > 0

/** One of a dish with nothing chosen. */
export function plainLine(dish: MenuItem): DraftLine {
  return {
    uid: randomUUID(),
    menu_item_id: dish.id,
    name: dish.name,
    unit_price_cents: dish.price_cents,
    modifiers: [],
    quantity: 1,
    notes: '',
    image_url: dish.image_url,
    station_id: dish.station_id,
  }
}

/** The server works out the real price; this is what people see until then. */
export function lineCents(line: DraftLine): number {
  const extras = line.modifiers.reduce((sum, m) => sum + m.price_cents, 0)
  return Math.max(0, line.unit_price_cents + extras) * line.quantity
}

export const totalCents = (lines: DraftLine[]) => lines.reduce((sum, l) => sum + lineCents(l), 0)
export const countOf = (lines: DraftLine[]) => lines.reduce((sum, l) => sum + l.quantity, 0)

/** The choices of a line in words: "Large, no ice". */
export const choicesOf = (line: DraftLine) =>
  [line.variant_name, ...line.modifiers.map((m) => m.name)].filter(Boolean).join(', ')

/** Everything prepared in one known place has nothing to wait for. */
export const isMixed = (lines: DraftLine[]) =>
  new Set(lines.map((l) => l.station_id ?? 'unknown')).size > 1 || lines.some((l) => !l.station_id)

/** The rule of an option group in numbers and words. */
export function ruleOf(group: MenuModifierGroup) {
  const min = Math.max(group.min_select, group.required ? 1 : 0)
  const max = group.max_select
  let text = `Pick at least ${min}`
  if (min === 0)
    text = max === 1 ? 'Optional, pick one' : max > 0 ? `Optional, up to ${max}` : 'Optional'
  else if (max === min) text = `Pick ${min}`
  else if (max > 0) text = `Pick ${min} to ${max}`
  return { min, max, text }
}

/** Photos uploaded to Tavola are saved as a path on the API's own address. */
export const photoUrl = (src: string) =>
  src.startsWith('/') ? new URL(env.apiBaseUrl).origin + src : src
