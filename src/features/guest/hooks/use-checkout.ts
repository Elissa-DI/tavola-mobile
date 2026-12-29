import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { registerGuestPush } from '@/features/notifications'
import { haptics } from '@/lib/haptics'
import { queryKeys } from '@/lib/query-keys'

import { describeOrderFailure } from '../lib/errors'
import { refusedLines } from '../lib/refused-lines'
import { checkoutSchema, type CheckoutValues } from '../schemas/checkout.schema'
import { useCart } from '../store/cart.store'
import { useGuestProfile } from '../store/guest-profile.store'
import type { GuestVenue } from '../store/guest-table.store'
import { useMyOrders } from '../store/orders.store'
import { usePlaceOrder } from './use-guest-queries'

/** The form under the cart, and sending the order. */
export function useCheckout(venue: GuestVenue) {
  const { slug, name: venueName, table } = venue
  const router = useRouter()
  const client = useQueryClient()
  const placeOrder = usePlaceOrder(slug, table?.code ?? '')
  const [failure, setFailure] = useState('')
  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      guest_name: useGuestProfile.getState().name,
      guest_phone: '',
      notes: '',
      drinks_timing: 'immediate',
    },
  })

  const submit = form.handleSubmit(
    async (values) => {
      const { lines, keyFor, flag, clear } = useCart.getState()
      if (!table || placeOrder.isPending || lines.length === 0) return
      setFailure('')
      useGuestProfile.getState().setName(values.guest_name)
      const body = {
        guest_name: values.guest_name,
        guest_phone: values.guest_phone || undefined,
        notes: values.notes || undefined,
        drinks_timing: values.drinks_timing,
        lines: lines.map((l) => ({
          menu_item_id: l.menu_item_id,
          variant_id: l.variant_id,
          quantity: l.quantity,
          notes: l.notes || undefined,
          modifier_ids: l.modifiers.length > 0 ? l.modifiers.map((m) => m.id) : undefined,
        })),
      }
      try {
        const client_key = keyFor({ table: table.code, ...body })
        const { token, code } = await placeOrder.mutateAsync({ ...body, client_key })
        haptics.success()
        useMyOrders.getState().remember({ slug, token, code, venueName, table, lines })
        clear()
        form.reset({ ...values, notes: '' })
        // Updates on the lock screen are a bonus: the order is placed either way.
        void Promise.resolve(registerGuestPush(slug, token)).catch(() => undefined)
        router.push({
          pathname: '/track/[slug]/[token]',
          params: { slug, token, placed: '1' },
        })
      } catch (error) {
        haptics.error()
        const refused = refusedLines(error)
        if (!refused) return setFailure(describeOrderFailure(error))
        flag(refused)
        // The menu and the table on this phone are out of date.
        void client.invalidateQueries({ queryKey: queryKeys.guest.menu(slug) })
      }
    },
    () => haptics.error(),
  )

  return { form, submit, failure, sending: placeOrder.isPending }
}
