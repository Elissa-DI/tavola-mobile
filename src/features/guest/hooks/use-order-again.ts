import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useState } from 'react'

import { toast } from '@/components/common'
import { getApiErrorMessage } from '@/lib/api-error'

import { renewLine } from '../lib/cart-lines'
import type { MyOrder } from '../store/orders.store'
import { useCart } from '../store/cart.store'
import { useGuestTable } from '../store/guest-table.store'
import { menuQuery } from './use-guest-queries'

/** Puts the dishes of an earlier order in the cart, as far as they still exist. */
export function useOrderAgain() {
  const client = useQueryClient()
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)

  const orderAgain = async (order: MyOrder) => {
    if (useGuestTable.getState().venue?.slug !== order.slug) {
      return toast.error(
        `You are not at ${order.venueName}`,
        'Scan a table there first, then order again.',
      )
    }
    setBusy(order.token)
    try {
      const menu = await client.fetchQuery(menuQuery(order.slug))
      const lines = order.lines.map((l) => renewLine(l, menu)).filter((l) => l !== null)
      if (lines.length === 0)
        return toast.error('These dishes are not available today', 'Have a look at the menu.')
      lines.forEach((line) => useCart.getState().add(order.slug, line))
      const gone = order.lines.length - lines.length
      if (gone > 0) {
        toast.success(
          'Added to your cart',
          gone === 1 ? 'One dish is not available any more.' : `${gone} dishes are not available.`,
        )
      } else toast.success('Added to your cart')
      router.navigate('/cart')
    } catch (error) {
      toast.error('That did not work', getApiErrorMessage(error, 'Please try again.'))
    } finally {
      setBusy(null)
    }
  }

  return { orderAgain, busy }
}
