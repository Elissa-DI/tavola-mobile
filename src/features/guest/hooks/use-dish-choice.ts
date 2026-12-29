import { useState } from 'react'

import { haptics } from '@/lib/haptics'

import type { CartLine, GuestDish, MenuModifierGroup, NewLine } from '../interfaces'
import { groupsOf, plainLine, ruleOf } from '../lib/cart-lines'

/** Choices of the line being changed that still exist on the dish. */
function startFrom(dish: GuestDish, line?: CartLine) {
  const wanted = line?.modifiers ?? []
  return {
    size: (dish.variants ?? []).find(
      (v) => v.id === line?.variant_id || v.name === line?.variant_name,
    )?.id,
    picked: groupsOf(dish)
      .flatMap((g) => g.modifiers ?? [])
      .filter((m) => wanted.some((w) => w.id === m.id || w.name === m.name))
      .map((m) => m.id),
  }
}

/** Size, options, note and quantity of one dish, and the cart line they make. */
export function useDishChoice(dish: GuestDish, editing?: CartLine) {
  const sizes = dish.variants ?? []
  const groups = groupsOf(dish)
  const [start] = useState(() => startFrom(dish, editing))
  const [sizeId, setSizeId] = useState(start.size)
  const [picked, setPicked] = useState(start.picked)
  const [quantity, setQuantity] = useState(editing?.quantity ?? 1)
  const [notes, setNotes] = useState(editing?.notes ?? '')
  const [tried, setTried] = useState(false)

  const size = sizes.find((v) => v.id === sizeId)
  const countIn = (group: MenuModifierGroup) =>
    (group.modifiers ?? []).filter((m) => picked.includes(m.id)).length
  const tooFew = (group: MenuModifierGroup) => countIn(group) < ruleOf(group).min
  const isFull = (group: MenuModifierGroup) => {
    const { max } = ruleOf(group)
    return max > 1 && countIn(group) >= max
  }

  const toggle = (group: MenuModifierGroup, id: string) => {
    const { min, max } = ruleOf(group)
    const mine = (group.modifiers ?? []).map((m) => m.id)
    setPicked((now) => {
      if (now.includes(id)) {
        // A required single choice is changed, not taken away.
        return max === 1 && min === 1 ? now : now.filter((x) => x !== id)
      }
      if (max === 1) return [...now.filter((x) => !mine.includes(x)), id]
      return isFull(group) ? now : [...now, id]
    })
  }

  const line: NewLine = {
    ...plainLine(dish),
    variant_id: size?.id,
    variant_name: size?.name,
    unit_price_cents: size?.price_cents ?? dish.price_cents,
    modifiers: groups
      .flatMap((g) => g.modifiers ?? [])
      .filter((m) => picked.includes(m.id))
      .map(({ id, name, price_cents }) => ({ id, name, price_cents })),
    quantity,
    notes: notes.trim(),
  }

  const sizeMissing = sizes.length > 0 && !size
  /** The line, or null with the missing choices marked. */
  const finish = (): NewLine | null => {
    if (sizeMissing || groups.some(tooFew)) {
      setTried(true)
      haptics.error()
      return null
    }
    return line
  }

  return {
    sizes,
    groups,
    sizeId,
    setSizeId,
    picked,
    toggle,
    isFull,
    quantity,
    setQuantity,
    notes,
    setNotes,
    line,
    finish,
    /** The first open question after a try, for next to the button. */
    missing: tried ? (sizeMissing ? 'a size' : groups.find(tooFew)?.name) : undefined,
    sizeMissing: tried && sizeMissing,
    isMissing: (group: MenuModifierGroup) => tried && tooFew(group),
  }
}

export type DishChoice = ReturnType<typeof useDishChoice>
