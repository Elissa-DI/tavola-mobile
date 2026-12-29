import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import { statusOf } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'

import { guestService } from '../api/guest.service'
import type { GuestOrderPayload, TrackedOrder } from '../interfaces'
import { isFinished } from '../lib/tracking'
import { useMyOrders, type MyOrder } from '../store/orders.store'

const POLL_MS = 8000
/** Only a number on a tab depends on it, so it may lag a little. */
const SLOW_POLL_MS = 30_000

/**
 * `networkMode: 'always'` lets a request made offline fail and show a retry.
 * By default React Query pauses it, which would leave the skeleton up forever.
 */
export const menuQuery = (slug: string) => ({
  queryKey: queryKeys.guest.menu(slug),
  queryFn: ({ signal }: { signal: AbortSignal }) => guestService.menu(slug, signal),
  networkMode: 'always' as const,
  staleTime: 60_000,
})

export const tableQuery = (slug: string, code: string) => ({
  queryKey: queryKeys.guest.table(slug, code),
  queryFn: ({ signal }: { signal: AbortSignal }) => guestService.table(slug, code, signal),
  networkMode: 'always' as const,
  staleTime: 60_000,
})

export const useGuestMenu = (slug: string | undefined) =>
  useQuery({ ...menuQuery(slug ?? ''), enabled: !!slug })

export const useTableInfo = (slug: string | undefined, code: string | undefined) =>
  useQuery({ ...tableQuery(slug ?? '', code ?? ''), enabled: !!slug && !!code })

const orderQuery = (slug: string, token: string, pollMs: number | false) => ({
  queryKey: queryKeys.guest.order(slug, token),
  queryFn: ({ signal }: { signal: AbortSignal }) => guestService.trackOrder(slug, token, signal),
  networkMode: 'always' as const,
  refetchInterval: ({ state }: { state: { data?: TrackedOrder; error: unknown } }) =>
    statusOf(state.error) === 404 || (state.data && isFinished(state.data)) ? false : pollMs,
})

/** Follows an order until everything is served or cancelled. */
export function useTrackedOrder(slug: string, token: string, live: boolean) {
  const query = useQuery({
    ...orderQuery(slug, token, live ? POLL_MS : false),
    enabled: !!slug && !!token,
  })
  const finish = useMyOrders((s) => s.finish)
  const over = (query.data && isFinished(query.data)) || statusOf(query.error) === 404
  useEffect(() => {
    if (over) finish(token)
  }, [over, finish, token])
  return query
}

/**
 * The live state of several orders. Finished ones are asked for once, and only
 * where they are shown.
 */
export function useOrderStates(orders: MyOrder[], { fast }: { fast: boolean }) {
  const finish = useMyOrders((s) => s.finish)
  const results = useQueries({
    queries: orders.map((o) => ({
      ...orderQuery(o.slug, o.token, fast ? POLL_MS : SLOW_POLL_MS),
      staleTime: o.finished ? Infinity : POLL_MS,
    })),
  })
  const over = results
    .map((r, i) =>
      (r.data && isFinished(r.data)) || statusOf(r.error) === 404 ? orders[i].token : null,
    )
    .filter((token) => token !== null)
    .join(' ')
  useEffect(() => {
    if (over) over.split(' ').forEach(finish)
  }, [over, finish])
  return results
}

export function usePlaceOrder(slug: string, code: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: GuestOrderPayload) => guestService.placeOrder(slug, code, body),
    // Never queue an order made offline: it would be sent long after.
    networkMode: 'always',
    onSuccess: (order) => client.setQueryData(queryKeys.guest.order(slug, order.token), order),
  })
}
