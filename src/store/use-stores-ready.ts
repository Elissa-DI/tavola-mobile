import { useSyncExternalStore } from 'react'

import { useCart } from '@/features/guest/store/cart.store'
import { useGuestProfile } from '@/features/guest/store/guest-profile.store'
import { useGuestTable } from '@/features/guest/store/guest-table.store'
import { useMyOrders } from '@/features/guest/store/orders.store'

import { useApp } from './app.store'
import { useSession } from './session.store'

const stores = [useApp, useSession, useGuestTable, useCart, useMyOrders, useGuestProfile]

/** True once what was saved on the phone is back in memory. */
export const useStoresReady = () =>
  useSyncExternalStore(
    (notify) => {
      const stops = stores.map((store) => store.persist.onFinishHydration(notify))
      return () => stops.forEach((stop) => stop())
    },
    () => stores.every((store) => store.persist.hasHydrated()),
    () => false,
  )
