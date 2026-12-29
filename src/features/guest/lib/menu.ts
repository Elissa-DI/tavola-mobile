import { formatCents } from '@/lib/format'

import type { GuestDish, GuestMenu, GuestMenuCategory, TableInfo } from '../interfaces'
import { allergensOf, allergensOverlap, dietsOf, fold } from './menu-tags'

export interface MenuFilters {
  query: string
  /** Dietary tags a dish must carry, all of them. */
  diets: string[]
  /** Allergens a dish must not list. */
  avoid: string[]
}

export const NO_FILTERS: MenuFilters = { query: '', diets: [], avoid: [] }

function matchesQuery(dish: GuestDish, category: GuestMenuCategory, words: string[]) {
  if (words.length === 0) return true
  const text = fold(
    [
      dish.name,
      dish.description,
      category.name,
      ...dietsOf(dish).map((t) => t.label),
      ...(dish.variants ?? []).map((v) => v.name),
    ].join(' '),
  )
  return words.every((word) => text.includes(word))
}

function suitsDiets(dish: GuestDish, wanted: string[]) {
  const has = new Set(dietsOf(dish).map((t) => t.key))
  // A dish tagged only "vegan" is vegetarian too.
  return wanted.every((key) => has.has(key) || (key === 'vegetarian' && has.has('vegan')))
}

function listsAllergen(dish: GuestDish, avoid: string[]) {
  const listed = allergensOf(dish)
  return avoid.some((key) => listed.some((tag) => allergensOverlap(tag.key, key)))
}

/** Categories with their matching dishes. Empty categories are dropped. */
export function filterMenu(
  categories: GuestMenuCategory[],
  { query, diets, avoid }: MenuFilters,
): GuestMenuCategory[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  return categories
    .map((category) => ({
      ...category,
      items: category.items.filter(
        (dish) =>
          matchesQuery(dish, category, words) &&
          suitsDiets(dish, diets) &&
          !listsAllergen(dish, avoid),
      ),
    }))
    .filter((category) => category.items.length > 0)
}

/** The price of a size replaces the price of the dish. */
export function priceOf(dish: GuestDish): string {
  const prices = (dish.variants ?? []).map((v) => v.price_cents)
  if (prices.length === 0) return formatCents(dish.price_cents, dish.currency)
  const lowest = Math.min(...prices)
  const text = formatCents(lowest, dish.currency)
  return Math.max(...prices) > lowest ? `from ${text}` : text
}

export const findDish = (menu: GuestMenu | undefined, id: string) =>
  menu?.categories.flatMap((c) => c.items).find((dish) => dish.id === id)

/** "4" or "T4" reads as "Table 4", a named space ("Patio") stands alone. */
export function tableName({ label, kind }: Pick<TableInfo, 'label' | 'kind'>): string {
  const name = label.trim()
  if (/[A-Za-zÀ-ÿ]{3,}/.test(name)) return name
  return `${kind === 'room' ? 'Room' : 'Table'} ${name}`.trim()
}
