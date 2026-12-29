import { useCallback, useState, type ReactNode } from 'react'

import { DishSheet } from '../components/dish-sheet'
import type { CartLine, GuestDish } from '../interfaces'
import { useCart } from '../store/cart.store'

interface Shown {
  dish: GuestDish
  editing?: CartLine
  /** A new number starts the choices afresh. */
  visit: number
}

/** Opens a dish to add it, or a cart line to change it. Render `sheet` in the screen. */
export function useDishSheet(slug: string, canOrder: boolean) {
  const [shown, setShown] = useState<Shown | null>(null)
  const [open, setOpen] = useState(false)

  const show = useCallback((dish: GuestDish, editing?: CartLine) => {
    setShown((last) => ({ dish, editing, visit: (last?.visit ?? 0) + 1 }))
    setOpen(true)
  }, [])

  // The dish stays while the sheet slides away, so it does not go blank.
  const sheet: ReactNode = shown && (
    <DishSheet
      key={shown.visit}
      dish={shown.dish}
      editing={shown.editing}
      open={open}
      onClose={() => setOpen(false)}
      onDone={
        canOrder
          ? (line) => {
              const cart = useCart.getState()
              if (shown.editing) cart.replace(shown.editing.uid, line)
              else cart.add(slug, line)
              setOpen(false)
            }
          : undefined
      }
    />
  )
  return { show, sheet }
}
