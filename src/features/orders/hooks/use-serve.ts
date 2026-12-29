import { useMutation, useQueryClient } from '@tanstack/react-query'

import { toast } from '@/components/common'
import { getApiErrorMessage } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { useSession } from '@/store/session.store'

import { orderService } from '../api/order.service'
import type { Ticket } from '../interfaces'
import { placeOfTicket } from '../lib/place'
import { useInvalidateOrders } from './use-orders'

const SERVE = ['serve-tickets']
const mine = queryKeys.orders.myTickets

/** Who may tap "Served", the same rule as on the server. */
export const useCanServe = () =>
  useSession(
    ({ permissions: p }) =>
      p.includes('orders.update') && (p.includes('orders.create') || p.includes('stations.manage')),
  )

/** Some tickets may go through while others fail: only the failed ones come back. */
class ServeError extends Error {
  constructor(
    readonly failed: Ticket[],
    readonly reason: unknown,
  ) {
    super('Could not mark this as served')
  }
}

async function serve(tickets: Ticket[]) {
  const results = await Promise.allSettled(
    tickets.map((t) => orderService.setTicketStatus(t.id, 'served')),
  )
  const failed = tickets.filter((_, i) => results[i].status === 'rejected')
  const first = results.find((r) => r.status === 'rejected')
  if (first) throw new ServeError(failed, first.reason)
}

/** Marks tickets as served. The card goes at once, and returns if the server says no. */
export function useServe() {
  const client = useQueryClient()
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationKey: SERVE,
    mutationFn: serve,
    onMutate: async (tickets) => {
      await client.cancelQueries({ queryKey: mine })
      const ids = new Set(tickets.map((t) => t.id))
      client.setQueryData<Ticket[]>(mine, (list) => list?.filter((t) => !ids.has(t.id)))
    },
    onSuccess: (_done, tickets) => toast.success(`${placeOfTicket(tickets[0])} is served`),
    onError: (error, tickets) => {
      const failed = error instanceof ServeError ? error.failed : tickets
      const reason = error instanceof ServeError ? error.reason : error
      const { user } = useSession.getState()
      client.setQueryData<Ticket[]>(mine, (list = []) => [
        ...failed.filter(
          (t) => t.assigned_waiter_id === user?.id && !list.some((other) => other.id === t.id),
        ),
        ...list,
      ])
      toast.error(getApiErrorMessage(reason, 'Could not mark this as served'))
    },
    // A refresh between two quick taps would bring the second card back for a moment.
    onSettled: () => {
      if (client.isMutating({ mutationKey: SERVE }) === 1) invalidate()
    },
  })
}
