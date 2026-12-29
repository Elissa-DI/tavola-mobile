import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'

import { billService } from '../api/bill.service'
import type { Bill, PayPayload } from '../interfaces'

export function useBill(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.bills.detail(id ?? 'none'),
    queryFn: () => billService.get(id!),
    enabled: !!id,
  })
}

/** An order carries its bill, and paying one moves the order and its table. */
function useBillChanged() {
  const client = useQueryClient()
  return (bill: Bill) => {
    client.setQueryData(queryKeys.bills.detail(bill.id), bill)
    void client.invalidateQueries({ queryKey: queryKeys.orders.all })
    void client.invalidateQueries({ queryKey: queryKeys.orders.myTickets })
    void client.invalidateQueries({ queryKey: queryKeys.tables.all })
  }
}

export function useCreateBill() {
  return useMutation({ mutationFn: billService.create, onSuccess: useBillChanged() })
}

export function usePayBill() {
  return useMutation({
    mutationFn: ({ id, ...body }: PayPayload & { id: string }) => billService.pay(id, body),
    onSuccess: useBillChanged(),
  })
}
