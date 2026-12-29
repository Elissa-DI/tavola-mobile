import { useMutation } from '@tanstack/react-query'

import { toast } from '@/components/common'
import { getApiErrorMessage } from '@/lib/api-error'

import { orderService } from '../api/order.service'
import type { ServeTiming } from '../interfaces'
import { useInvalidateOrders } from './use-orders'

/** "Bring the drinks now" and back, until a waiter has them. */
export function useSetServeTiming() {
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: ({ id, timing }: { id: string; timing: ServeTiming }) =>
      orderService.setServeTiming(id, timing),
    onSuccess: (ticket, { timing }) =>
      toast.success(
        timing === 'with_order'
          ? 'Going out with the food'
          : ticket.status === 'ready'
            ? 'Going out now'
            : 'Going out as soon as it is ready',
      ),
    onError: (error) =>
      toast.error(getApiErrorMessage(error, 'Could not change when this is served')),
    onSettled: invalidate,
  })
}

/** The kitchen and bar start now, although the guest pays later. */
export function useReleaseOrder() {
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: orderService.release,
    onSuccess: () => toast.success('Sent. The guest pays at the end'),
    onError: (error) => toast.error(getApiErrorMessage(error, 'Could not send the order')),
    onSettled: invalidate,
  })
}

/** Its errors are shown in the sheet that asks for the reason. */
export function useCancelOrder() {
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => orderService.cancel(id, reason),
    onSettled: invalidate,
  })
}
