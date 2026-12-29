import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { POLL_MS } from '@/features/calls'
import { queryKeys } from '@/lib/query-keys'
import { useCan } from '@/store/session.store'

import { tableService } from '../api/table.service'
import type { Table, TableState } from '../interfaces'

export function useTables() {
  return useQuery({
    queryKey: queryKeys.tables.all,
    queryFn: tableService.list,
    enabled: useCan('tables.view'),
    refetchInterval: POLL_MS,
  })
}

export function useTableOrders() {
  return useQuery({
    queryKey: [...queryKeys.orders.all, 'on-tables'],
    queryFn: tableService.currentOrders,
    enabled: useCan('orders.view'),
    refetchInterval: POLL_MS,
  })
}

/** "Available" goes through release, which also ends a booking's hold. */
export function useSetTableState() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ table, state }: { table: Table; state: TableState }) =>
      state === 'available'
        ? tableService.release(table.id)
        : tableService.setState(table.id, state),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.tables.all }),
  })
}
