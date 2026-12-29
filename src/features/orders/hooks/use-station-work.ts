import { useQuery } from '@tanstack/react-query'

import { POLL_MS } from '@/features/calls'
import { queryKeys } from '@/lib/query-keys'
import { useCan } from '@/store/session.store'

import { orderService } from '../api/order.service'
import type { Ticket } from '../interfaces'

/** The stations this person works at, and what is on them. Managers get all of them. */
export function useBoard() {
  const canView = useCan('stations.view')
  const canUpdate = useCan('orders.update')
  return useQuery({
    queryKey: queryKeys.orders.board,
    queryFn: orderService.board,
    enabled: canView && canUpdate,
    refetchInterval: POLL_MS,
  })
}

/** Who may start a ticket and call it done, the same rule as on the server. */
export function useCanPrepare() {
  const manages = useCan('stations.manage')
  const stations = useBoard().data?.stations
  return (ticket: Ticket) => manages || !!stations?.some((s) => s.id === ticket.station_id)
}
