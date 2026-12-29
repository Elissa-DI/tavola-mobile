import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { toast, useConfirm } from '@/components/common'
import { getApiErrorMessage } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { useCan } from '@/store/session.store'

import { orderService } from '../api/order.service'

const queryKey = queryKeys.orders.availability

export function useAvailability() {
  return useQuery({
    queryKey,
    queryFn: orderService.getAvailability,
    enabled: useCan('orders.update'),
    // A planned shift starts and ends by itself, with nothing on screen to tell.
    refetchInterval: 30_000,
  })
}

/** Goes on or off shift. Leaving with things to carry asks first. */
export function useShiftSwitch({ carrying }: { carrying: number }) {
  const client = useQueryClient()
  const confirm = useConfirm()
  const mutation = useMutation({
    mutationFn: orderService.setAvailability,
    onMutate: async (available) => {
      await client.cancelQueries({ queryKey })
      const before = client.getQueryData<boolean>(queryKey)
      client.setQueryData(queryKey, available)
      return { before }
    },
    onSuccess: (_done, available) =>
      available
        ? toast.success('You are on shift', 'Deliveries and calls now come to you.')
        : toast.success('You are off shift', 'Enjoy your break.'),
    onError: (error, _available, context) => {
      client.setQueryData(queryKey, context?.before)
      toast.error(getApiErrorMessage(error, 'Could not change your shift'))
    },
    onSettled: () => {
      // Coming on shift hands out what was waiting, leaving hands it on.
      void client.invalidateQueries({ queryKey })
      void client.invalidateQueries({ queryKey: queryKeys.orders.myTickets })
      void client.invalidateQueries({ queryKey: queryKeys.orders.calls })
    },
  })

  const change = async (available: boolean) => {
    if (!available && carrying > 0) {
      const ok = await confirm({
        title: 'Go off shift now?',
        description:
          carrying === 1
            ? 'You still have something to take care of. It goes to a colleague.'
            : `You still have ${carrying} things to take care of. They go to your colleagues.`,
        confirmLabel: 'Go off shift',
        cancelLabel: 'Stay on shift',
      })
      if (!ok) return
    }
    mutation.mutate(available)
  }

  return { change: (available: boolean) => void change(available), pending: mutation.isPending }
}
