import AsyncStorage from '@react-native-async-storage/async-storage'
import { randomUUID } from 'expo-crypto'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { CartLine, LineProblem, NewLine } from '../interfaces'
import { MAX_QUANTITY, signature } from '../lib/cart-lines'

interface CartState {
  /** The venue these dishes belong to. */
  slug: string | null
  lines: CartLine[]
  /** The last order that was tried, see `keyFor`. */
  attempt: { body: string; key: string } | null
  add: (slug: string, line: NewLine) => void
  /** Puts a line with new choices where the old one was. */
  replace: (uid: string, line: NewLine) => void
  /** Zero removes the line. */
  setQuantity: (uid: string, quantity: number) => void
  /** Marks the refused lines, by their position in the order that was sent. */
  flag: (problems: Map<number, LineProblem>) => void
  /** The same key while the order is unchanged, so a retry cannot order twice. */
  keyFor: (body: unknown) => string
  clear: () => void
}

const EMPTY = { slug: null, lines: [], attempt: null }

/** The same dish with the same choices joins its existing line. */
function join(lines: CartLine[], line: NewLine): CartLine[] {
  const same = lines.find((l) => signature(l) === signature(line))
  if (!same) return [...lines, { ...line, uid: randomUUID() }]
  const quantity = Math.min(MAX_QUANTITY, same.quantity + line.quantity)
  return lines.map((l) => (l === same ? { ...l, quantity, problem: undefined } : l))
}

/** The order being put together. It survives closing the app. */
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      ...EMPTY,
      add: (slug, line) =>
        set((s) => ({ slug, lines: join(s.slug === slug ? s.lines : [], line) })),
      replace: (uid, line) =>
        set((s) => {
          const rest = s.lines.filter((l) => l.uid !== uid)
          const joins = rest.some((l) => signature(l) === signature(line))
          return {
            lines: joins
              ? join(rest, line)
              : s.lines.map((l) => (l.uid === uid ? { ...line, uid } : l)),
          }
        }),
      setQuantity: (uid, quantity) =>
        set((s) => ({
          lines:
            quantity < 1
              ? s.lines.filter((l) => l.uid !== uid)
              : s.lines.map((l) =>
                  l.uid === uid ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) } : l,
                ),
        })),
      flag: (problems) =>
        set((s) => ({ lines: s.lines.map((l, i) => ({ ...l, problem: problems.get(i) })) })),
      keyFor: (body) => {
        const text = JSON.stringify(body)
        const last = get().attempt
        if (last?.body === text) return last.key
        const attempt = { body: text, key: randomUUID() }
        set({ attempt })
        return attempt.key
      },
      clear: () => set(EMPTY),
    }),
    { name: 'tavola.guest-cart', storage: createJSONStorage(() => AsyncStorage) },
  ),
)
