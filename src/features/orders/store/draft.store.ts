import AsyncStorage from '@react-native-async-storage/async-storage'
import { randomUUID } from 'expo-crypto'
import { useSyncExternalStore } from 'react'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { useSession } from '@/store/session.store'

import type { DraftLine, LineProblem, OrderDraft } from '../interfaces'
import { MAX_QUANTITY } from '../lib/dish'

const signature = (l: DraftLine) =>
  JSON.stringify([l.menu_item_id, l.variant_id, l.modifiers.map((m) => m.id).sort(), l.notes])

const empty: OrderDraft & { sent: { body: string; key: string } | null } = {
  type: 'dine_in',
  tableId: null,
  guestName: '',
  notes: '',
  drinks: 'immediate',
  payFirst: false,
  lines: [],
  sent: null,
}

interface DraftState extends OrderDraft {
  /** The last body that was sent and its key. */
  sent: { body: string; key: string } | null
  set: (part: Partial<Omit<OrderDraft, 'lines'>>) => void
  /** The same dish with the same choices joins its existing line. */
  add: (line: DraftLine) => void
  /** Zero removes the line. */
  setQuantity: (uid: string, quantity: number) => void
  /** Puts a line with new choices where the old one was. */
  replace: (uid: string, line: DraftLine) => void
  /** Marks refused lines, by their position in the order that was sent. */
  flag: (problems: Map<number, LineProblem>) => void
  /**
   * The same key while the body is unchanged, so sending again after a timeout
   * cannot order twice.
   */
  keyFor: (body: unknown) => string
  reset: () => void
}

/** The order being put together. It survives other tabs and a restart of the app. */
export const useDraft = create<DraftState>()(
  persist(
    (set, get) => ({
      ...empty,
      set: (part) => set(part),
      add: (line) =>
        set(({ lines }) => {
          const same = lines.find((l) => signature(l) === signature(line))
          if (!same) return { lines: [...lines, line] }
          const quantity = Math.min(MAX_QUANTITY, same.quantity + line.quantity)
          return {
            lines: lines.map((l) => (l === same ? { ...l, quantity, problem: undefined } : l)),
          }
        }),
      setQuantity: (uid, quantity) =>
        set(({ lines }) => ({
          lines:
            quantity < 1
              ? lines.filter((l) => l.uid !== uid)
              : lines.map((l) =>
                  l.uid === uid ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) } : l,
                ),
        })),
      replace: (uid, line) =>
        set(({ lines }) => ({ lines: lines.map((l) => (l.uid === uid ? { ...line, uid } : l)) })),
      flag: (problems) =>
        set(({ lines }) => ({ lines: lines.map((l, i) => ({ ...l, problem: problems.get(i) })) })),
      keyFor: (body) => {
        const text = JSON.stringify(body)
        const { sent } = get()
        if (sent?.body === text) return sent.key
        const key = randomUUID()
        set({ sent: { body: text, key } })
        return key
      },
      reset: () => set(empty),
    }),
    { name: 'tavola.order-draft', storage: createJSONStorage(() => AsyncStorage) },
  ),
)

// The next person on this phone must not find somebody else's order.
useSession.subscribe((now, before) => {
  if (before.accessToken && !now.accessToken) useDraft.getState().reset()
})

/** False until the saved draft is back in memory. */
export const useDraftReady = () =>
  useSyncExternalStore(
    (notify) => useDraft.persist.onFinishHydration(notify),
    () => useDraft.persist.hasHydrated(),
    () => false,
  )
