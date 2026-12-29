import type { GuestDish, GuestMenuCategory } from '../interfaces'

/** The menu as one flat list, so only what is on screen is drawn. */
export type MenuRow =
  | { kind: 'bar'; key: string }
  | { kind: 'title'; key: string; category: GuestMenuCategory }
  | { kind: 'dish'; key: string; categoryId: string; dish: GuestDish; featured: boolean }
  | { kind: 'empty'; key: string }

export function menuRows(categories: GuestMenuCategory[]): MenuRow[] {
  const rows = categories.flatMap((category): MenuRow[] => [
    { kind: 'title', key: category.id, category },
    ...category.items.map((dish, i): MenuRow => ({
      kind: 'dish',
      key: `${category.id}:${dish.id}`,
      categoryId: category.id,
      dish,
      // A chapter opens with a big photo when its first dish has one.
      featured: i === 0 && !!dish.image_url && dish.available,
    })),
  ])
  return [{ kind: 'bar', key: 'bar' }, ...(rows.length > 0 ? rows : [EMPTY_ROW])]
}

const EMPTY_ROW: MenuRow = { kind: 'empty', key: 'empty' }

export const categoryOf = (row: MenuRow) =>
  row.kind === 'title' ? row.category.id : row.kind === 'dish' ? row.categoryId : null
