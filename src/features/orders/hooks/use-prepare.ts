import { useMutation } from '@tanstack/react-query'

import { toast, useConfirm } from '@/components/common'
import { getApiErrorMessage } from '@/lib/api-error'

import { orderService } from '../api/order.service'
import type { Station, Ticket, TicketStatus } from '../interfaces'
import { useInvalidateOrders } from './use-orders'

const DONE: Partial<Record<TicketStatus, string>> = {
  preparing: 'Started preparing',
  ready: 'Done. A waiter is being sent',
  cancelled: 'Cancelled',
}

/** What the kitchen, the bar and managers do to a ticket, worded as on the web. */
export function usePrepare() {
  const invalidate = useInvalidateOrders()
  const confirm = useConfirm()
  const move = useMutation({
    mutationFn: ({ ticket, to }: { ticket: Ticket; to: TicketStatus }) =>
      orderService.setTicketStatus(ticket.id, to),
    onSuccess: (_ticket, { to }) => toast.success(DONE[to] ?? 'Saved'),
    onError: (error) => toast.error(getApiErrorMessage(error, 'Could not update this')),
    onSettled: invalidate,
  })
  const route = useMutation({
    mutationFn: ({ ticket, station }: { ticket: Ticket; station: Station }) =>
      orderService.setTicketStation(ticket.id, station.id),
    onSuccess: (_ticket, { station }) => toast.success(`Sent to ${station.name}`),
    onError: (error) => toast.error(getApiErrorMessage(error, 'Could not send it there')),
    onSettled: invalidate,
  })

  return {
    start: (ticket: Ticket) => move.mutate({ ticket, to: 'preparing' }),
    finish: (ticket: Ticket) => move.mutate({ ticket, to: 'ready' }),
    cancel: async (ticket: Ticket) => {
      const ok = await confirm({
        title: `Cancel the ${ticket.station_name || 'unassigned'} part?`,
        description:
          'The station stops working on it and it leaves the bill. This cannot be undone.',
        tone: 'destructive',
        confirmLabel: 'Cancel it',
        cancelLabel: 'Keep it',
      })
      if (ok) move.mutate({ ticket, to: 'cancelled' })
    },
    sendTo: (ticket: Ticket, station: Station) => route.mutate({ ticket, station }),
    /** The ticket that is being saved. */
    pendingId: move.isPending
      ? move.variables.ticket.id
      : route.isPending
        ? route.variables.ticket.id
        : undefined,
  }
}
