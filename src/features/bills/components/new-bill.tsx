import { ReceiptText } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { Button, Input, Sheet, Text } from '@/components/ui'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCents } from '@/lib/format'

import { useCreateBill } from '../hooks/use-bill'
import type { Bill } from '../interfaces'
import { toCents } from '../lib/money'

export interface BillableOrder {
  id: string
  subtotal_cents: number
  currency: string
  guest_name?: string
  guest_phone?: string
  bill?: { id: string }
}

const EXTRAS = [
  { name: 'tip', label: 'Tip' },
  { name: 'tax', label: 'Tax' },
  { name: 'discount', label: 'Discount' },
] as const

/** First step: what comes on top of the dishes. All of it may stay empty. */
export function NewBill({
  order,
  onClose,
  onCreated,
}: {
  order: BillableOrder
  onClose: () => void
  onCreated: (bill: Bill) => void
}) {
  const create = useCreateBill()
  const [extras, setExtras] = useState({ tip: '', tax: '', discount: '' })
  const cents = {
    tip: toCents(extras.tip),
    tax: toCents(extras.tax),
    discount: toCents(extras.discount),
  }
  const valid = Object.values(cents).every((value) => value !== null)
  const total = Math.max(
    0,
    order.subtotal_cents + (cents.tip ?? 0) + (cents.tax ?? 0) - (cents.discount ?? 0),
  )

  const submit = () =>
    create.mutate(
      {
        order_id: order.id,
        tip_cents: cents.tip ?? 0,
        tax_cents: cents.tax ?? 0,
        discount_cents: cents.discount ?? 0,
        guest_name: order.guest_name || undefined,
        guest_phone: order.guest_phone || undefined,
      },
      { onSuccess: onCreated },
    )

  return (
    <Sheet
      open
      onClose={onClose}
      title="Create the bill"
      description={`The order comes to ${formatCents(order.subtotal_cents, order.currency)}. Add a tip, tax or discount if there is one.`}
      footer={
        <>
          {create.isError && (
            <Text variant="label" tone="destructive" accessibilityLiveRegion="polite">
              {getApiErrorMessage(create.error, 'Could not create the bill')}
            </Text>
          )}
          <Button
            label={`Create the bill, ${formatCents(total, order.currency)}`}
            icon={ReceiptText}
            disabled={!valid}
            loading={create.isPending}
            onPress={submit}
          />
        </>
      }
    >
      <View className="flex-row gap-3">
        {EXTRAS.map(({ name, label }) => (
          <Input
            key={name}
            label={label}
            containerClassName="flex-1"
            keyboardType="decimal-pad"
            placeholder="0.00"
            value={extras[name]}
            onChangeText={(text) => setExtras((old) => ({ ...old, [name]: text }))}
            error={cents[name] === null ? 'Not an amount' : undefined}
          />
        ))}
      </View>
    </Sheet>
  )
}
