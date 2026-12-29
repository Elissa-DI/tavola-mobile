import { useQuery, useQueryClient } from '@tanstack/react-query'

import { POLL_MS } from '@/features/calls'
import { queryKeys } from '@/lib/query-keys'
import { useCan } from '@/store/session.store'

import { orderService } from '../api/order.service'

export function useOrders() {
  return useQuery({
    queryKey: queryKeys.orders.list(),
    queryFn: orderService.list,
    enabled: useCan('orders.view'),
    refetchInterval: POLL_MS,
  })
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: () => orderService.get(id),
    refetchInterval: POLL_MS,
  })
}

/** What the stations still have to make or hand over. */
export function useLiveTickets() {
  return useQuery({
    queryKey: [...queryKeys.orders.all, 'live-tickets'],
    queryFn: orderService.liveTickets,
    enabled: useCan('orders.view'),
    refetchInterval: POLL_MS,
  })
}

export function useMyTickets() {
  return useQuery({
    queryKey: queryKeys.orders.myTickets,
    queryFn: orderService.myTickets,
    enabled: useCan('orders.update'),
    refetchInterval: POLL_MS,
  })
}

/** After any change to an order: its lists, deliveries and the tables can all differ. */
export function useInvalidateOrders() {
  const client = useQueryClient()
  return () => {
    void client.invalidateQueries({ queryKey: queryKeys.orders.all })
    void client.invalidateQueries({ queryKey: queryKeys.orders.myTickets })
    void client.invalidateQueries({ queryKey: queryKeys.tables.all })
  }
}
