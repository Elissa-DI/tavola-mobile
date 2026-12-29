import { useMutation } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

import { toast } from '@/components/common'
import { useVenueSettings, type PayTiming } from '@/features/venue-settings'
import { getApiErrorMessage } from '@/lib/api-error'
import { haptics } from '@/lib/haptics'

import { orderService } from '../api/order.service'
import type { CreateOrderPayload, Order, OrderDraft } from '../interfaces'
import { isMixed } from '../lib/dish'
import { refusedLines } from '../lib/refused-lines'
import { useDraft } from '../store/draft.store'
import { useInvalidateOrders } from './use-orders'

function toPayload(draft: OrderDraft, rule?: PayTiming): CreateOrderPayload {
  const dineIn = draft.type === 'dine_in'
  return {
    type: draft.type,
    table_id: dineIn ? (draft.tableId ?? undefined) : undefined,
    guest_name: dineIn ? undefined : draft.guestName.trim() || undefined,
    notes: draft.notes.trim() || undefined,
    drinks_timing: isMixed(draft.lines) ? draft.drinks : 'immediate',
    pay_first: rule === 'any' ? draft.payFirst : undefined,
    lines: draft.lines.map((l) => ({
      menu_item_id: l.menu_item_id,
      variant_id: l.variant_id,
      quantity: l.quantity,
      notes: l.notes || undefined,
      modifier_ids: l.modifiers.length > 0 ? l.modifiers.map((m) => m.id) : undefined,
    })),
  }
}

/** Sends the draft. Refused lines are marked, everything else stays as it was. */
export function usePlaceOrder(onPlaced: (order: Order) => void) {
  const invalidate = useInvalidateOrders()
  const rule = useVenueSettings().data?.pay_timing
  return useMutation({
    mutationFn: () => {
      const draft = useDraft.getState()
      const payload = toPayload(draft, rule)
      return orderService.create({ ...payload, client_key: draft.keyFor(payload) })
    },
    onSuccess: (order) => {
      haptics.success()
      useDraft.getState().reset()
      invalidate()
      onPlaced(order)
    },
    onError: (error) => {
      const refused = refusedLines(error)
      if (refused) {
        useDraft.getState().flag(refused)
        toast.error(
          refused.size === 1
            ? 'One dish needs another look'
            : `${refused.size} dishes need another look`,
          'Nothing was sent yet.',
        )
        return
      }
      // The key makes this safe: if the first try did arrive, the second finds it.
      if (isAxiosError(error) && !error.response) {
        toast.error('No answer from the server', 'Your order is kept. Send it again.')
        return
      }
      toast.error(getApiErrorMessage(error, 'Could not send the order'))
    },
  })
}
