import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { CartLine } from '../interfaces'

/** An order this phone placed. The token is the only key to it. */
export interface MyOrder {
  slug: string
  token: string
  code: string
  venueName: string
  table: { code: string; label: string }
  /** What was in the cart, to order it again. */
  lines: CartLine[]
  at: number
  /** Nothing will change any more, so nobody has to ask the server. */
  finished: boolean
}

const KEEP_MS = 7 * 24 * 60 * 60 * 1000
const MOST = 20

const recent = (orders: MyOrder[]) =>
  orders.filter((o) => Date.now() - o.at < KEEP_MS).slice(0, MOST)

export const useMyOrders = create<{
  /** Newest first. */
  orders: MyOrder[]
  remember: (order: Omit<MyOrder, 'at' | 'finished'>) => void
  finish: (token: string) => void
}>()(
  persist(
    (set) => ({
      orders: [],
      remember: (order) =>
        set((s) => ({
          orders: recent([
            { ...order, at: Date.now(), finished: false },
            ...s.orders.filter((o) => o.token !== order.token),
          ]),
        })),
      finish: (token) =>
        set((s) =>
          s.orders.some((o) => o.token === token && !o.finished)
            ? { orders: s.orders.map((o) => (o.token === token ? { ...o, finished: true } : o)) }
            : s,
        ),
    }),
    {
      name: 'tavola.guest-orders',
      storage: createJSONStorage(() => AsyncStorage),
      merge: (saved, current) => ({
        ...current,
        orders: recent((saved as { orders?: MyOrder[] } | undefined)?.orders ?? []),
      }),
    },
  ),
)
