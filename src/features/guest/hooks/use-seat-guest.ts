import { useQueryClient } from '@tanstack/react-query'
import { ShoppingBag } from 'lucide-react-native'
import { useCallback } from 'react'

import { useConfirm } from '@/components/common'
import { statusOf } from '@/lib/api-error'
import { useApp } from '@/store/app.store'

import type { TableLink } from '../lib/links'
import { tableName } from '../lib/menu'
import type { SeatProblem } from '../lib/seat-problems'
import { useCart } from '../store/cart.store'
import { useGuestTable, type GuestVenue } from '../store/guest-table.store'
import { hydrated } from '../store/hydrated'
import { menuQuery, tableQuery } from './use-guest-queries'

export class SeatError extends Error {
  constructor(readonly problem: SeatProblem) {
    super(problem)
    this.name = 'SeatError'
  }
}

export const seatProblemOf = (error: unknown): SeatProblem =>
  error instanceof SeatError ? error.problem : 'offline'

const unreachable = (error: unknown) => new SeatError(statusOf(error) === 429 ? 'busy' : 'offline')

/**
 * Takes the guest to a table (or only to a venue). Resolves to false when they
 * chose to keep the cart of the place they were at.
 */
export function useSeatGuest() {
  const client = useQueryClient()
  const confirm = useConfirm()

  return useCallback(
    async ({ slug, code }: TableLink): Promise<boolean> => {
      const readVenue = async () => {
        try {
          return (await client.fetchQuery({ ...menuQuery(slug), staleTime: 0 })).venue_name
        } catch (error) {
          throw statusOf(error) === 404 ? new SeatError('venue') : unreachable(error)
        }
      }

      const readTable = async (tableCode: string): Promise<GuestVenue> => {
        try {
          const info = await client.fetchQuery({ ...tableQuery(slug, tableCode), staleTime: 0 })
          const table = { code: tableCode, label: tableName(info) }
          return { slug, name: info.venue_name, table }
        } catch (error) {
          if (statusOf(error) !== 404) throw unreachable(error)
          // The server says "not found" for both. An open menu means the table is wrong.
          await readVenue()
          throw new SeatError('table')
        }
      }

      await hydrated(useCart)
      const seated = useGuestTable.getState().venue
      // A link without a table does not take away the seat somebody already has.
      const kept = !code && seated?.slug === slug ? seated.table : null
      const venue = code ? await readTable(code) : { slug, name: await readVenue(), table: kept }

      const cart = useCart.getState()
      if (cart.lines.length > 0 && cart.slug !== slug) {
        const replace = await confirm({
          icon: ShoppingBag,
          title: `Start a new cart at ${venue.name}?`,
          description: 'Your cart has dishes from another place. They will be removed.',
          confirmLabel: 'Start a new cart',
          cancelLabel: 'Keep my cart',
        })
        if (!replace) return false
        cart.clear()
      }
      useGuestTable.getState().sit(venue)
      useApp.getState().setMode('guest')
      return true
    },
    [client, confirm],
  )
}
