import { ReceiptText, Send, Wallet } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { useConfirm } from '@/components/common'
import { Button, Icon, Text } from '@/components/ui'
import { BillSheet } from '@/features/bills'
import { useVenueSettings } from '@/features/venue-settings'
import { useCan } from '@/store/session.store'

import { useReleaseOrder } from '../../hooks/use-order-actions'
import type { Order } from '../../interfaces'
import { placeOf } from '../../lib/place'
import { awaitsPayment } from '../../lib/status'

/** One sentence: where the money stands, and who does something about it. */
function adviceFor(order: Order, canBill: boolean, billed: boolean) {
  const others = canBill ? '' : ' A cashier or manager does this.'
  if (awaitsPayment(order)) {
    return {
      title: 'Take the payment first',
      text: `The kitchen and bar get this order as soon as it is paid.${others}`,
    }
  }
  if (order.status === 'served') {
    return billed
      ? {
          title: 'Take the payment',
          text: `The bill is ready. Once it is paid, ${placeOf(order)} is finished.${others}`,
        }
      : {
          title: 'Bring the bill',
          text: `Everything is on the table. Create the bill when the guests ask.${others}`,
        }
  }
  return { title: 'The bill', text: 'The guest can pay now, or once everything is served.' }
}

/** The bill, the payment, and the exception for guests who pay later. */
export function NextStep({ order }: { order: Order }) {
  const canBill = useCan('invoices.manage')
  const manages = useCan('stations.manage')
  const canCreate = useCan('orders.create')
  const rule = useVenueSettings().data?.pay_timing
  const confirm = useConfirm()
  const release = useReleaseOrder()
  const [open, setOpen] = useState(false)

  const waiting = awaitsPayment(order)
  const due = waiting || order.status === 'served'
  const billed = order.bill?.status === 'open' || order.bill?.status === 'draft'
  const settled = order.bill?.status === 'paid' || order.bill?.status === 'refunded'
  // Where paying first is the rule, a manager makes the exception.
  const canRelease = waiting && (rule === 'any' || rule === 'after' ? canCreate : manages)
  const over = order.status === 'cancelled' || order.status === 'completed'

  // The sheet outlives the last payment, so it can close by itself.
  const sheet = open && <BillSheet order={order} onClose={() => setOpen(false)} />
  if (over || settled || (!due && !canBill)) return sheet || null

  const { title, text } = adviceFor(order, canBill, billed)
  const prepareNow = async () => {
    const ok = await confirm({
      title: 'Prepare it before it is paid?',
      description: 'The kitchen and bar get the order now, and the guest pays at the end.',
      confirmLabel: 'Prepare now',
      icon: Send,
    })
    if (ok) release.mutate(order.id)
  }

  return (
    <View
      className={
        due
          ? 'mt-4 gap-4 rounded-4xl border border-primary bg-card p-5'
          : 'mt-4 gap-4 rounded-4xl border border-border bg-card p-5'
      }
    >
      <View className="flex-row items-start gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-2xl bg-primary/10">
          <Icon as={Wallet} size={18} className="text-primary" />
        </View>
        <View className="flex-1">
          <Text className="font-semibold">{title}</Text>
          <Text variant="label" tone="muted" className="font-sans">
            {text}
          </Text>
        </View>
      </View>
      {canBill && (
        <Button
          label={billed ? 'Take payment' : 'Create the bill'}
          icon={billed ? Wallet : ReceiptText}
          variant={due ? 'primary' : 'outline'}
          onPress={() => setOpen(true)}
        />
      )}
      {canRelease && (
        <Button
          label="Prepare now, pay later"
          icon={Send}
          variant="outline"
          loading={release.isPending}
          onPress={() => void prepareNow()}
        />
      )}
      {sheet}
    </View>
  )
}
